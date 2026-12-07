// What a paid invoice is, decided without the database (2026-12-07, second
// A0 REVISE on #454). invoice.payment_succeeded asks three questions of a
// paid invoice and the answers used to live inline in index.ts, pinned only
// by source-string tests:
//   - is this the first charge after a trial (the purchase) or a renewal?
//   - which plan does it bill for, when no account row says?
//   - has this invoice already been recorded (a redelivered event)?
// Each is a function here, run by tests/stripe-webhook-invoice-money.test.js.
// The only import is another pure module.
import { startsAtTrialEnd } from "./payment-failed-email.ts";

type Recurring = { interval?: string | null; interval_count?: number | null } | null | undefined;
type PriceLike = { id?: string | null; recurring?: Recurring } | null | undefined;
type InvoiceLike = {
  id?: string | null;
  billing_reason?: string | null;
  subscription?: unknown;
  created?: number | null;
  lines?: { data?: Array<{ period?: { start?: number | null } | null; price?: PriceLike }> | null } | null;
};

// The plan a recurring price bills for, from its own interval. One place:
// the checkout's planFromInterval and the no-row invoice both read it.
export function intervalPlanType(recurring: Recurring): "annual" | "quarterly" | "monthly" | null {
  if (!recurring) return null;
  const count = recurring.interval_count || 1;
  if (recurring.interval === "year" && count === 1) return "annual";
  if (recurring.interval === "month" && count === 3) return "quarterly";
  if (recurring.interval === "month" && count === 1) return "monthly";
  return null;
}

// The plan an invoice bills for: the price id's mapping first (the
// STRIPE_PRICE_* secrets), then the price's interval; null when neither
// says — the caller writes "unknown", never a guess from the amount.
export function invoicePlanType(invoice: InvoiceLike | null | undefined, priceToPlanType: Record<string, string> = {}): string | null {
  const price = invoice?.lines?.data?.[0]?.price ?? null;
  const id = price?.id || "";
  return (id && priceToPlanType[id]) || intervalPlanType(price?.recurring) || null;
}

export function invoiceSubscriptionId(invoice: InvoiceLike | null | undefined): string | null {
  const s = invoice?.subscription;
  if (typeof s === "string" && s) return s;
  const id = (s as { id?: unknown } | null | undefined)?.id;
  return typeof id === "string" && id ? id : null;
}

// The first charge after a trial. Stripe's own record decides it: the
// subscription had a trial, and this invoice's period starts where the
// trial ended (a later renewal starts a whole interval after it). Only a
// subscription_cycle invoice is asked; anything else is not after a trial
// and reads nothing. A failed read THROWS — the caller decides whether it
// may fall back; the no-row branch never does (it lets Stripe redeliver).
export async function isAfterTrialCharge(
  invoice: InvoiceLike,
  retrieveSubscription: (id: string) => Promise<{ trial_end?: number | null } | null>,
): Promise<boolean> {
  const subscriptionId = invoiceSubscriptionId(invoice);
  if (invoice.billing_reason !== "subscription_cycle" || !subscriptionId) return false;
  const sub = await retrieveSubscription(subscriptionId);
  const periodStart = invoice.lines?.data?.[0]?.period?.start ?? invoice.created ?? null;
  return startsAtTrialEnd(periodStart, sub?.trial_end ?? null);
}

// pro_events.metadata is jsonb holding a JSON string (logProEvent
// stringifies), so PostgREST cannot filter on a key inside it. The branch
// reads the person's money rows and asks here.
export function parseMetadata(value: unknown): Record<string, unknown> {
  let v = value;
  for (let i = 0; i < 3 && typeof v === "string"; i += 1) {
    try { v = JSON.parse(v); } catch (_) { return {}; }
  }
  return v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
}

// A redelivered invoice.payment_succeeded: a money row for this invoice is
// already there. The matched branch has proTrialConvertedInvoice on the
// account; a payment no account holds has only pro_events to ask.
export function alreadyRecordedInvoice(rows: Array<{ metadata?: unknown }> | null | undefined, invoiceId: string | null | undefined): boolean {
  if (!invoiceId || !Array.isArray(rows)) return false;
  return rows.some((r) => parseMetadata(r?.metadata).invoice_id === invoiceId);
}

// Where this invoice stands in the person's rows (2026-12-07, A0 on #595):
//   "new"        — no row carries it;
//   "unapplied"  — only `applied: false` rows carry it: the no-row branch
//                  recorded the MONEY but extended nothing (W2: a second
//                  subscription moved stripeCustomerId on). Once the founder
//                  points the customer back at the account and resends the
//                  event, the matched branch must still extend — and must
//                  not write the money a second time;
//   "recorded"   — a row with `applied` true or missing carries it (an
//                  applied money row, or the UNAPPLIED_RESOLVED marker):
//                  access and money are both in, a redelivery does nothing.
export type InvoiceRecordState = "new" | "unapplied" | "recorded";

export function invoiceRecordState(rows: Array<{ metadata?: unknown }> | null | undefined, invoiceId: string | null | undefined): InvoiceRecordState {
  if (!invoiceId || !Array.isArray(rows)) return "new";
  let unapplied = false;
  for (const r of rows) {
    const m = parseMetadata(r?.metadata);
    if (m.invoice_id !== invoiceId) continue;
    if (m.applied === false) unapplied = true;
    else return "recorded";
  }
  return unapplied ? "unapplied" : "new";
}

// The non-money row the matched branch writes when it extends access for an
// invoice whose money an `applied: false` row already holds. It is not in any
// money reader's event list, so the invoice is still counted once (by the
// unapplied row); it carries the invoice_id without `applied: false`, so a
// further redelivery reads "recorded". docs/agent/metrics.md, "applied: false".
export const UNAPPLIED_RESOLVED = "pro_unapplied_resolved";
export const MONEY_ROW_EVENTS = ["pro_purchase_completed", "pro_renewal_completed", UNAPPLIED_RESOLVED];

// The read included, for both paid-invoice branches (2026-12-07).
// `readMoneyRows` is the person's rows from this webhook (a PostgREST result:
// { data, error }). A failed read THROWS: nothing has been written yet, so
// the handler answers non-2xx and Stripe redelivers — never a guessed "new"
// that writes the money twice, never a guessed "recorded" that drops it.
export type MoneyRowsResult = { data?: Array<{ metadata?: unknown }> | null; error?: { message?: string } | null } | null | undefined;

export async function readInvoiceRecordState(
  readMoneyRows: (username: string) => PromiseLike<MoneyRowsResult>,
  username: string,
  invoiceId: string | null | undefined,
): Promise<InvoiceRecordState> {
  const result = await readMoneyRows(username);
  if (result?.error) throw new Error(`pro_events read failed: ${result.error.message || "unknown error"}`);
  return invoiceRecordState(result?.data, invoiceId);
}

// The no-row branch's question: ANY row of this invoice, unapplied included,
// means the money is in (that branch extends nothing either way).
export async function invoiceAlreadyRecorded(
  readMoneyRows: (username: string) => PromiseLike<MoneyRowsResult>,
  username: string,
  invoiceId: string | null | undefined,
): Promise<boolean> {
  return (await readInvoiceRecordState(readMoneyRows, username, invoiceId)) !== "new";
}

// The plan and the days an UNAPPLIED invoice grants when it is applied to an
// account (2026-12-07, #595 review). The invoice is the money that was paid,
// so its own price decides (invoicePlanType: the id map, then the interval);
// the account's proType only when the price says nothing. Before this, a
// monthly invoice applied to an annual account granted 365 days. A plan with
// no days extends 30 as the floor, the same rule as the matched renewal.
export function appliedInvoicePlan(
  invoice: InvoiceLike | null | undefined,
  priceToPlanType: Record<string, string>,
  accountPlan: string | null | undefined,
  planDays: Record<string, number>,
): { planType: string | null; days: number; source: "invoice" | "account" | "none"; floor: boolean } {
  const fromInvoice = invoicePlanType(invoice, priceToPlanType);
  const planType = fromInvoice || accountPlan || null;
  const source = fromInvoice ? "invoice" : accountPlan ? "account" : "none";
  const days = planType ? planDays[planType] : undefined;
  return { planType, days: days || 30, source, floor: !days };
}

// Has this person already earned their referrer a conversion? (2026-12-07,
// #595 review.) Asked before the applied-from-unapplied path records one, so
// a person whose conversion is already in `referrals` is not awarded twice.
// The referral is not money truth: a failed read is null ("don't know") and
// the caller skips the award and logs it — never a throw, never a retry.
export async function referralAlreadyConverted(
  readConversions: (username: string) => PromiseLike<{ data?: unknown[] | null; error?: { message?: string } | null } | null | undefined>,
  username: string,
): Promise<boolean | null> {
  try {
    const result = await readConversions(username);
    if (result?.error) return null;
    return Array.isArray(result?.data) && result!.data!.length > 0;
  } catch (_) {
    return null;
  }
}
