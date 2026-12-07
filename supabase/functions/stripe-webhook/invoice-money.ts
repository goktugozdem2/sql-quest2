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

// The same question with the read included, for both paid-invoice branches
// (2026-12-07). `readMoneyRows` is the person's pro_events money rows from
// this webhook (a PostgREST result: { data, error }). A failed read THROWS:
// nothing has been written yet, so the handler answers non-2xx and Stripe
// redelivers — never a guessed "not recorded" that writes the money twice,
// never a guessed "recorded" that drops it.
//
// The matched renewal used to have no check at all: a redelivered
// subscription_cycle invoice extended proExpiry by a second period and
// wrote a second pro_renewal_completed. The after-trial purchase keeps its
// own stamp (proTrialConvertedInvoice) and is not asked here.
export type MoneyRowsResult = { data?: Array<{ metadata?: unknown }> | null; error?: { message?: string } | null } | null | undefined;

export async function invoiceAlreadyRecorded(
  readMoneyRows: (username: string) => PromiseLike<MoneyRowsResult>,
  username: string,
  invoiceId: string | null | undefined,
): Promise<boolean> {
  const result = await readMoneyRows(username);
  if (result?.error) throw new Error(`pro_events read failed: ${result.error.message || "unknown error"}`);
  return alreadyRecordedInvoice(result?.data, invoiceId);
}
