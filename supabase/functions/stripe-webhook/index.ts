// Supabase Edge Function: Stripe Webhook Handler
// Deploy: supabase functions deploy stripe-webhook --no-verify-jwt
// Stripe endpoint events (dashboard → Developers → Webhooks): checkout.session.completed,
// invoice.payment_succeeded, invoice.payment_failed, customer.subscription.deleted,
// checkout.session.expired, customer.subscription.updated, since
// 2026-09-20 charge.refunded, and since 2026-10-02 setup_intent.setup_failed
// (a card that failed 3D Secure on a trial). An event the endpoint does not subscribe to is
// an event this file never sees — adding a branch here is half the change.
//
// Trials (2026-09-26, with create-checkout-session): a card-required 7-day
// trial arrives as checkout.session.completed on a TRIALING subscription with
// amount_total 0. That grants Pro to the trial end and logs
// `pro_trial_started` — never `pro_purchase_completed`. The money arrives as
// invoice.payment_succeeded (billing_reason subscription_cycle) at the trial
// end, and THAT logs the one `pro_purchase_completed` (after_trial: true).
// A trial cancelled before paying logs `pro_trial_cancelled` and ends Pro at
// the trial end. No new endpoint events are needed for any of it.
//
// A failed charge after that (M-01, 2026-11-22): invoice.payment_failed mails
// the invoice's own Stripe page (hosted_invoice_url) and the Customer Portal,
// worded as the first charge after the free week or as a renewal; and
// customer.subscription.updated writes users.data.billingIssue = { since,
// invoiceUrl, subscriptionId } on past_due (the app's one-line fix link,
// src/utils/billing-issue.js), cleared on active and on
// customer.subscription.deleted. Server-owned: sq_save_user keeps it
// (migration 20261122130000). No new endpoint events.
//
// An expired session's recovery link (M-11, 2026-11-22):
// checkout.session.expired adds `recovery_url` (https on checkout.stripe.com
// or buy.stripe.com only), `recovery_expires_at`, and booleans
// `stripe_email_present` / `prefilled_email` / `promotions_consent` to
// `pro_checkout_expired` — never an email address. No new endpoint events.
//
// Who an event belongs to (2026-11-28, ./attribution.ts): the customer id
// alone picks the row a branch may write to. When no row holds it (a second
// subscription moved stripeCustomerId on, or an event raced the checkout's
// write) the pro_events row is still written under the person the
// subscription's metadata or its Checkout Session names — never "unknown" —
// and nothing is written to any account. Failure rows carry Stripe's decline
// code and 3D Secure facts (./decline.ts), measurement only. No new endpoint
// events.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.0";
import Stripe from "https://esm.sh/stripe@12.0.0?target=deno";
import { pickCustomerRow, customerRowsOrThrow } from "./customer-row.ts";
import { intervalPlanType, invoicePlanType, isAfterTrialCharge, invoiceAlreadyRecorded, readInvoiceRecordState, MONEY_ROW_EVENTS, appliedInvoicePlan, referralAlreadyConverted } from "./invoice-money.ts";
import { paymentFailedEmail, stripeInvoiceUrl, startsAtTrialEnd, failedChargeState, PORTAL_URL_DEFAULT } from "./payment-failed-email.ts";
import { expiredSessionMeta } from "../_shared/checkout-recovery.ts";
import { attributeEvent, subscriptionUsername, cleanUsername, unappliedPaymentRow } from "./attribution.ts";
import { paymentFailureFields, setupFailureFields, EMPTY_FAILURE_FIELDS } from "./decline.ts";
import { trialEmail, subscriptionCharge, type TrialEmailTemplate } from "./trial-email.ts";
import { firstPaymentEmail, firstPaymentGate, toHeader, FIRST_PAYMENT_TEMPLATE, FIRST_PAYMENT_DEDUPE_EVENTS } from "./first-payment-email.ts";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
);

async function logProEvent(event: string, username: string | null, reason: string, metadata: Record<string, unknown> = {}) {
  try {
    const { error } = await supabase.from("pro_events").insert({
      event,
      username: username || "unknown",
      reason,
      metadata: JSON.stringify(metadata),
      created_at: new Date().toISOString(),
    });
    if (error) console.warn("[stripe-webhook] pro_events insert failed:", error.message);
  } catch (err) {
    console.warn("[stripe-webhook] pro_events insert failed:", err);
  }
}

// After the reply (2026-12-10): this endpoint already answers in up to ~7 s
// on a slow event, and a reply Stripe gives up waiting for is redelivered —
// on the pending-checkout path that writes its rows twice. Email is never
// worth that, so the trial emails run after the response through the edge
// runtime's waitUntil; where it does not exist (a test harness, a local
// run) they are awaited as before. A failure inside is logged by the task
// itself and can never touch the reply.
function afterReply(task: () => Promise<unknown>): Promise<void> {
  const run = () => task().catch((err) => console.error("[stripe-webhook] after-reply task failed:", err));
  const rt = (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime;
  if (rt && typeof rt.waitUntil === "function") {
    rt.waitUntil(run());
    return Promise.resolve();
  }
  return run().then(() => undefined);
}

// The trial emails (./trial-email.ts, 2026-12-10): confirmation at the start,
// a reminder three days before the charge, a "you won't be charged" note on
// cancel. One send per subscription per template, keyed in email_events
// (meta->>subscription_id), so a redelivered event never mails twice.
// Best-effort: a failed send is logged (send_failed / not_sent) and never
// changes the webhook's answer — access and money rows come first.
async function sendTrialEmail(opts: {
  template: TrialEmailTemplate;
  subscription: Stripe.Subscription | null;
  subscriptionId: string | null;
  username: string | null;
  toEmail: string | null;
  name: string | null;
  planType: string | null;
  trialEndIso: string | null;
}) {
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  const subId = opts.subscriptionId || opts.subscription?.id || null;
  const to = (opts.toEmail || "").trim().toLowerCase() || null;
  try {
    if (subId) {
      const { data: prior } = await supabase
        .from("email_events")
        .select("id")
        .eq("template", opts.template)
        .filter("meta->>subscription_id", "eq", subId)
        .in("event", ["sent", "not_sent"])
        .limit(1);
      if (prior && prior.length > 0) {
        console.log(`[trial-email] ${opts.template} already handled for ${subId}`);
        return;
      }
    }
    const charge = subscriptionCharge(opts.subscription);
    // The subscription's own interval first; a stored plan type can be stale.
    const planType = charge.interval === "year" ? "annual" : charge.interval === "month" ? "monthly"
      : (opts.planType && opts.planType !== "unknown" ? opts.planType : null);
    // The cancel note states no amount, and a cancelled subscription has no
    // upcoming invoice to price: never read it there (a failed read would
    // mark the note not_sent and the dedupe would block it for good).
    const firstAmountCents = opts.template === "trial_cancelled" ? null : await firstChargeCents(opts.subscription);
    const daysLeft = opts.trialEndIso
      ? Math.max(0, Math.floor((Date.parse(opts.trialEndIso) - Date.now()) / 86400000)) : null;
    const mail = trialEmail({
      template: opts.template,
      name: opts.name,
      username: opts.username,
      planType,
      amountCents: charge.amountCents,
      firstAmountCents,
      discountDuration: discountDurationOf(opts.subscription),
      daysLeft,
      currency: charge.currency,
      trialEndIso: opts.trialEndIso,
      portalUrl: Deno.env.get("STRIPE_CUSTOMER_PORTAL_URL") || null,
    });
    const why = !to ? "no_address" : !RESEND_API_KEY ? "no_key"
      : !mail ? (firstAmountCents === 0 ? "discounted" : "missing_facts") : null;
    if (why || !mail || !to || !RESEND_API_KEY) {
      await supabase.from("email_events").insert({
        username: opts.username || "unknown", email: to, template: opts.template, event: "not_sent",
        resend_id: null, meta: { subscription_id: subId, why },
      });
      console.warn(`[trial-email] ${opts.template} not sent for ${subId}: ${why}`);
      return;
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: "Göktuğ at SQL Quest <noreply@sqlquest.app>",
        to,
        reply_to: "goktug@datrick.com",
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
      // A slow mail provider must not push the reply past Stripe's timeout:
      // a redelivered pending checkout would write its rows twice.
      signal: AbortSignal.timeout(5000),
    });
    let rid: string | null = null;
    try { rid = (await res.clone().json())?.id ?? null; } catch (_) { /* non-JSON body */ }
    await supabase.from("email_events").insert({
      username: opts.username || "unknown", email: to, template: opts.template,
      event: res.ok ? "sent" : "send_failed", resend_id: rid,
      meta: { subscription_id: subId, trial_end: opts.trialEndIso, plan_type: planType },
    });
    console.log(`[trial-email] ${opts.template} ${res.ok ? "sent" : "FAILED"} for ${subId}`);
  } catch (err) {
    console.error(`[trial-email] ${opts.template} error:`, err);
  }
}

// The thank-you on a first payment (./first-payment-email.ts, 2026-12-11),
// with the Trustpilot invitation in BCC when TRUSTPILOT_AFS_BCC is set.
// Who gets it is decided by firstPaymentGate (pure, tested by running it):
// once per person ever (email_events by username AND address), never a
// returning payer (earlier money in pro_events), never on a failed read.
// A `sending` row is written before the mail call, so a send that times out
// after Resend accepted it still blocks a second one. Best-effort, after
// the reply, like the trial emails.
async function sendFirstPaymentEmail(opts: {
  username: string | null;
  toEmail: string | null;
  name: string | null;
  planType: string | null;
  recurring?: boolean;
  optOut: boolean;
  source: "checkout" | "pending_checkout" | "after_trial" | "unapplied";
  subscriptionId: string | null;
  invoiceId?: string | null;
  sessionId?: string | null;
}) {
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  const to = (opts.toEmail || "").trim().toLowerCase() || null;
  try {
    const decision = await firstPaymentGate({
      username: opts.username,
      toEmail: to,
      optOut: opts.optOut,
      bccSecret: Deno.env.get("TRUSTPILOT_AFS_BCC"),
      hasKey: !!RESEND_API_KEY,
      currentIds: [opts.sessionId, opts.invoiceId],
      readPrior: (col, value) => supabase
        .from("email_events")
        .select("id")
        .eq("template", FIRST_PAYMENT_TEMPLATE)
        .eq(col, value)
        .in("event", FIRST_PAYMENT_DEDUPE_EVENTS)
        .limit(1),
      readMoneyRows: (username) => moneyRowsFor(username),
    });
    const meta = {
      source: opts.source,
      subscription_id: opts.subscriptionId,
      invoice_id: opts.invoiceId ?? null,
      stripe_session_id: opts.sessionId ?? null,
      // Whether the review invitation rode on it — never the address.
      trustpilot_invite: !!decision.bcc,
    };
    if (!decision.send || !to || !RESEND_API_KEY) {
      if (decision.log) {
        await supabase.from("email_events").insert({
          username: opts.username || "unknown", email: to, template: FIRST_PAYMENT_TEMPLATE, event: "not_sent",
          resend_id: null, meta: { ...meta, why: decision.why },
        });
      }
      console.log(`[first-payment] not sent for ${opts.username}: ${decision.why}`);
      return;
    }
    // The claim, before the call: from here on this person is handled.
    const { error: claimError } = await supabase.from("email_events").insert({
      username: opts.username || "unknown", email: to, template: FIRST_PAYMENT_TEMPLATE, event: "sending",
      resend_id: null, meta,
    });
    if (claimError) {
      console.warn(`[first-payment] claim row failed for ${opts.username}: ${claimError.message} — not sent`);
      return;
    }
    const mail = firstPaymentEmail({
      name: opts.name,
      username: opts.username,
      planType: opts.planType,
      recurring: opts.recurring,
      portalUrl: Deno.env.get("STRIPE_CUSTOMER_PORTAL_URL") || null,
      reviewInvite: !!decision.bcc,
    });
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: "Göktuğ at SQL Quest <noreply@sqlquest.app>",
        to: toHeader(opts.name, to),
        ...(decision.bcc ? { bcc: [decision.bcc] } : {}),
        reply_to: "goktug@datrick.com",
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
      signal: AbortSignal.timeout(5000),
    });
    let rid: string | null = null;
    try { rid = (await res.clone().json())?.id ?? null; } catch (_) { /* non-JSON body */ }
    await supabase.from("email_events").insert({
      username: opts.username || "unknown", email: to, template: FIRST_PAYMENT_TEMPLATE,
      event: res.ok ? "sent" : "send_failed", resend_id: rid, meta,
    });
    console.log(`[first-payment] ${res.ok ? "sent" : "FAILED"} for ${opts.username} (trustpilot_invite: ${!!decision.bcc})`);
  } catch (err) {
    console.error("[first-payment] error:", err);
  }
}

// Whether a person has turned email off, for a path that holds no row of
// theirs (pending checkout, unapplied payment). Every row matching the
// username, the email column or data->>email (two rows can share an address
// — that is exactly what sends a checkout down the pending path): ANY of
// them opted out means no review request. A failed read counts as opted
// out: the thank-you still goes, the review request does not.
async function optOutFor(username: string | null, email: string | null): Promise<boolean> {
  const addr = (email || "").trim().toLowerCase() || null;
  try {
    const lookups: Array<[string, string]> = [];
    if (username) lookups.push(["username", username]);
    if (addr) lookups.push(["email", addr], ["data->>email", addr]);
    for (const [col, val] of lookups) {
      const { data, error } = await supabase.from("users").select("data").eq(col, val).limit(20);
      if (error) return true;
      if ((data || []).some((r) => (r as { data?: { emailOptOut?: unknown } }).data?.emailOptOut === true)) return true;
    }
    return false;
  } catch (_) {
    return true;
  }
}

// The Stripe customer's own email and name (where the card was entered).
// Read once per event by the caller; a failed read falls back to the
// account's address.
async function readCustomer(customerId: string | null): Promise<{ email: string | null; name: string | null }> {
  if (!customerId) return { email: null, name: null };
  try {
    const c = await stripe.customers.retrieve(customerId);
    if (c && !(c as { deleted?: boolean }).deleted) {
      return { email: (c as Stripe.Customer).email || null, name: (c as Stripe.Customer).name || null };
    }
  } catch (_) { /* fall back below */ }
  return { email: null, name: null };
}
function rowEmail(row: { email?: unknown; data?: Record<string, unknown> } | null): string | null {
  return (row?.email as string) || (row?.data?.email as string) || null;
}

// The first charge when a discount changes it (review of #664): a promo
// code can make the first charge $49.50 or $0, and an email that says $99
// would be the surprise this exists to prevent. No discount: null (the plan
// price is the first charge). A discount Stripe cannot price for us: 0, and
// the email is not sent (trialEmail answers null on a $0 first charge).
async function firstChargeCents(sub: Stripe.Subscription | null): Promise<number | null> {
  if (!sub) return null;
  const discounts = (sub as { discounts?: unknown[] }).discounts;
  const hasDiscount = !!(sub as { discount?: unknown }).discount || (Array.isArray(discounts) && discounts.length > 0);
  if (!hasDiscount) return null;
  try {
    // 4 s at most: on the pending-checkout path a hang past Stripe's webhook
    // timeout would make Stripe redeliver and write that path's rows twice.
    const upcoming = await Promise.race([
      stripe.invoices.retrieveUpcoming({ subscription: sub.id }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("upcoming timeout")), 4000)),
    ]);
    return typeof upcoming.amount_due === "number" ? upcoming.amount_due : 0;
  } catch (_) {
    return 0;
  }
}

// The coupon's duration (once | repeating | forever) when Stripe's object
// carries it; null otherwise, and the email then uses the cautious wording.
function discountDurationOf(sub: Stripe.Subscription | null): string | null {
  const d = (sub as { discount?: { coupon?: { duration?: string } } } | null)?.discount?.coupon?.duration;
  return typeof d === "string" ? d : null;
}

// A person's money rows from this webhook (and the pro_unapplied_resolved
// marker), newest first: what readInvoiceRecordState (./invoice-money.ts)
// asks whether a paid invoice is already in. pro_events.metadata is a JSON string inside jsonb, so the
// invoice id cannot be filtered on here; the pure half reads it.
function moneyRowsFor(username: string) {
  return supabase
    .from("pro_events")
    .select("metadata")
    .eq("reason", "stripe_webhook")
    .eq("username", username)
    .in("event", MONEY_ROW_EVENTS)
    .order("created_at", { ascending: false })
    .limit(500);
}

// The person's referral conversions, if any (one row is enough to know):
// what referralAlreadyConverted (./invoice-money.ts) asks before the
// applied-from-unapplied path awards one.
function referralConversionsFor(username: string) {
  return supabase
    .from("referrals")
    .select("event_type")
    .eq("event_type", "pro_conversion")
    .eq("username", username)
    .limit(1);
}

// One lookup, one revocation. Four branches need "who is this Stripe
// customer" and three need "take Pro away now"; before 2026-09-20 each one
// carried its own copy and they had drifted (one forgot proAutoRenew, which
// is the flag `lapsed-pro` segments on).
//
// Several rows can hold one customer id (a guest who trialled, then
// registered — both rows carry it). `users[0]` of an unordered result picked
// either; pickCustomerRow (./customer-row.ts) prefers the registered account,
// then the row the subscription's metadata names, then the newest.
//
// A failed lookup THROWS (2026-12-07): the handler answers non-2xx and Stripe
// redelivers. Read as "no row" it filed a real subscriber's renewal as an
// unapplied payment, answered 200 and never extended them.
async function findUserByCustomer(customerId: string | null, hintUsername: string | null = null) {
  if (!customerId) return null;
  const users = customerRowsOrThrow(await supabase
    .from("users")
    .select("*")
    .filter("data->>stripeCustomerId", "eq", customerId));
  return pickCustomerRow(users, hintUsername);
}

// The Checkout Session that created a subscription names the person in
// client_reference_id — Payment Links included, which carry no subscription
// metadata. Read only when no row holds the customer id and the subscription
// names nobody; a failed read is "nobody", never an error.
async function sessionUsernameFor(subscriptionId: string | null): Promise<string | null> {
  if (!subscriptionId) return null;
  try {
    const list = await stripe.checkout.sessions.list({ subscription: subscriptionId, limit: 1 });
    return cleanUsername(list.data?.[0]?.client_reference_id);
  } catch (_) {
    return null;
  }
}

// Who an event belongs to (./attribution.ts). `row` is the customer-id match
// and the ONLY row a branch may write to; `username` is who the pro_events
// row is written under, which falls back to the subscription's own metadata
// and then its Checkout Session when no row holds the customer id any more
// (a second subscription moved stripeCustomerId on, or the event raced
// checkout.session.completed). Before 2026-11-28 those events were written
// as "unknown".
async function resolveSubscriber(customerId: string | null, stripeObject: unknown, subscriptionId: string | null) {
  const hint = subscriptionUsername(stripeObject);
  const row = await findUserByCustomer(customerId, hint);
  if (row || hint) return attributeEvent(row, hint);
  return attributeEvent(null, null, await sessionUsernameFor(subscriptionId));
}

// Stripe's own reason for a failed invoice charge (./decline.ts), read from
// its PaymentIntent and latest Charge. Measurement only: a failed read gives
// the empty fields and never stops the branch.
async function invoiceDeclineFields(invoice: Stripe.Invoice) {
  const piRef = (invoice as { payment_intent?: unknown }).payment_intent;
  const piId = typeof piRef === "string" ? piRef : (piRef as { id?: string } | null)?.id || null;
  if (!piId) return { ...EMPTY_FAILURE_FIELDS };
  try {
    const pi = await stripe.paymentIntents.retrieve(piId, { expand: ["latest_charge"] });
    return paymentFailureFields(pi);
  } catch (err) {
    console.warn("[stripe-webhook] decline read failed:", err);
    return { ...EMPTY_FAILURE_FIELDS };
  }
}

// proType is deliberately KEPT: pro-access.js needs it to tell a lapsed
// subscriber from someone who never had Pro, and the win-back copy depends
// on that difference.
async function revokeProAccess(userRecord: { username: string; data: Record<string, unknown> } | null) {
  if (!userRecord?.data) return false;
  const userData = userRecord.data as Record<string, unknown>;
  const had = userData.proStatus === true;
  userData.proStatus = false;
  userData.proExpiry = new Date().toISOString();
  userData.proAutoRenew = false;
  await supabase
    .from("users")
    .update({ data: userData, updated_at: new Date().toISOString() })
    .eq("username", userRecord.username);
  return had;
}

// Plan durations, in ONE place. Activation and renewal both read this: the
// renewal branch used to carry its own `if monthly +30 else if annual +365`,
// so any plan it did not name was extended by ZERO days — a quarterly
// subscriber would have paid every three months and watched their access
// expire anyway. Add a plan here and both paths learn it.
const PLAN_DAYS: Record<string, number> = {
  monthly: 30,
  quarterly: 90,
  annual: 365,
  lifetime: 36500,
};

// Product/price ID to plan mapping - set via Supabase Edge Function secrets:
//   STRIPE_PRODUCT_MONTHLY, STRIPE_PRODUCT_QUARTERLY, STRIPE_PRODUCT_ANNUAL,
//   STRIPE_PRODUCT_LIFETIME (and the STRIPE_PRICE_* twins)
//
// `quarterly` is $49 every 3 months (2026-09-14). It started life as a
// one-time "Interview Pass" the same day and became a subscription before it
// shipped — the founder's call: monthly, quarterly, annual.
const plan = (type: string) => ({ type, durationDays: PLAN_DAYS[type] });

const PRODUCT_TO_PLAN: Record<string, { type: string; durationDays: number }> = {
  [Deno.env.get("STRIPE_PRODUCT_MONTHLY") || ""]: plan("monthly"),
  [Deno.env.get("STRIPE_PRODUCT_QUARTERLY") || ""]: plan("quarterly"),
  [Deno.env.get("STRIPE_PRODUCT_ANNUAL") || ""]: plan("annual"),
  [Deno.env.get("STRIPE_PRODUCT_LIFETIME") || ""]: plan("lifetime"),
};

// The India prices (2026-09-26) are separate Price objects on the same plans.
// They are mapped by id here AND caught by the interval rule below, because
// the amount fallback would otherwise read a regional annual (well under
// $99) as a MONTH of access.
const PRICE_TO_PLAN: Record<string, { type: string; durationDays: number }> = {
  [Deno.env.get("STRIPE_PRICE_MONTHLY") || ""]: plan("monthly"),
  [Deno.env.get("STRIPE_PRICE_QUARTERLY") || ""]: plan("quarterly"),
  [Deno.env.get("STRIPE_PRICE_ANNUAL") || ""]: plan("annual"),
  [Deno.env.get("STRIPE_PRICE_LIFETIME") || ""]: plan("lifetime"),
  [Deno.env.get("STRIPE_PRICE_MONTHLY_IN") || ""]: plan("monthly"),
  [Deno.env.get("STRIPE_PRICE_ANNUAL_IN") || ""]: plan("annual"),
};
delete PRICE_TO_PLAN[""];
delete PRODUCT_TO_PLAN[""];

// The plan a recurring price bills for, read from the price itself. Runs
// AFTER the id maps and BEFORE the amount fallback: a price whose id no
// secret names still says how often it bills, and that is the truth the
// amount only guesses at. (The amount fallback turned any unmapped price
// under $49 into 30 days — a $39/yr regional annual would have been sold as
// a month.) A one-time price has no `recurring` and falls through.
function planFromInterval(price: Stripe.Price | null | undefined) {
  const type = intervalPlanType(price?.recurring);   // ./invoice-money.ts
  return type ? plan(type) : null;
}

// PRICE_TO_PLAN as plan names, for invoicePlanType (./invoice-money.ts).
const PRICE_TO_PLAN_TYPE: Record<string, string> = Object.fromEntries(
  Object.entries(PRICE_TO_PLAN).map(([id, p]) => [id, p.type]),
);

// A user record's affiliate conversion row. Written when money first
// arrives: at checkout for a paid purchase, at the first charge for a trial.
async function recordReferralConversion(
  userRecord: { username: string },
  userData: Record<string, unknown>,
  email: string | null,
  planType: string,
  amountCents: number | null,
  metadata: Record<string, unknown>,
) {
  // Affiliate attribution: if this user signed up via a referrer, log
  // the conversion. We read userData.refCode (stamped at signup, see
  // src/app.jsx → saveUserData) so this never depends on the client
  // round-tripping the ref code through Stripe metadata. Best-effort —
  // a missing refCode is normal (most users come direct).
  try {
    if (userData.refCode && typeof userData.refCode === "string") {
      await supabase.from("referrals").insert({
        ref_code:     userData.refCode.toLowerCase(),
        event_type:   "pro_conversion",
        username:     userRecord.username,
        email:        email || (userData.email as string) || null,
        plan_type:    planType,
        amount_cents: amountCents,
        metadata: {
          ...metadata,
          ref_code_at:       userData.refCodeAt || null,
          auto_renew:        userData.proAutoRenew,
        },
      });
    }
  } catch (err) {
    // Conversion logging is supplementary — never fail the Pro
    // activation because the referrals table couldn't be written.
    console.error("[stripe-webhook] referral insert failed:", err);
  }
}

// A plan that does not renew. Stripe sends no invoice for these, so
// proAutoRenew must be false — the 2026-09-07 incident was exactly an
// auto-renew flag on something that never renewed, pushing proExpiry forward
// on every login (src/utils/pro-access.js). Quarterly is NOT here: it bills
// every three months like the other two subscriptions.
const ONE_TIME_PLANS = new Set(["lifetime"]);

serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  if (!signature || !webhookSecret) {
    console.error("Missing signature or webhook secret");
    return new Response("Webhook signature missing", { status: 400 });
  }

  try {
    const body = await req.text();
    
    // Verify webhook signature. Must be the async variant: Deno's edge
    // runtime only exposes SubtleCrypto, and the sync constructEvent throws
    // "SubtleCryptoProvider cannot be used in a synchronous context" —
    // which our catch turned into a 400 on every real delivery.
    const event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    
    console.log(`Received event: ${event.type}`);

    // Handle checkout.session.completed (payment successful)
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      
      const email = session.customer_details?.email?.toLowerCase();
      const username = session.client_reference_id; // We pass this from the app
      // M-11: a session opened from an expired one's recovery link names the
      // expired session here — the read of checkout_abandonment joins on it.
      const recoveredFrom = session.recovered_from || null;
      
      if (!email && !username) {
        console.error("No email or username found in session");
        return new Response("No user identifier", { status: 400 });
      }

      // Get line items to determine the plan
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
      const priceId = lineItems.data[0]?.price?.id;
      const productId = lineItems.data[0]?.price?.product as string;
      
      // Determine plan type: the id maps, then the price's own billing
      // interval, and only then the amount.
      let planInfo = PRICE_TO_PLAN[priceId] || PRODUCT_TO_PLAN[productId]
        || planFromInterval(lineItems.data[0]?.price);
      
      // Fallback: determine by amount. Order matters — the old
      // `else { monthly }` meant ANY unmapped amount became 30 days, so a $49
      // quarterly would have taken the money and granted a month. If the
      // secret is unset the amount has to carry it, and it says so in the log
      // rather than guessing quietly.
      if (!planInfo) {
        const amount = session.amount_total || 0;
        if (amount >= 19900) {
          planInfo = plan("lifetime");
        } else if (amount >= 9900) {
          planInfo = plan("annual");
        } else if (amount >= 4900) {
          planInfo = plan("quarterly");
        } else {
          planInfo = plan("monthly");
        }
        console.warn(`No price/product mapping for ${priceId || productId}; fell back to ${planInfo.type} on amount ${amount}`);
      }

      // A trial? Only a $0 subscription checkout can be one, so the extra
      // Stripe read happens only then — a paid checkout never waits on it.
      // If the read fails we answer non-2xx and Stripe redelivers: guessing
      // here would either sell a trial as a purchase or a purchase as a trial.
      let trialEnd: number | null = null;
      let trialSub: Stripe.Subscription | null = null;
      const subscriptionId: string | null = (session.subscription as string) || null;
      if (session.mode === "subscription" && subscriptionId && (session.amount_total ?? 0) === 0) {
        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        if (sub.status === "trialing" && sub.trial_end) { trialEnd = sub.trial_end; trialSub = sub; }
      }
      // The confirmation goes to the address the card was entered under
      // (Stripe's own receipts go there too), the account's address second.
      const trialStartedMail = (rowUsername: string | null, rowEmail: string | null) => sendTrialEmail({
        template: "trial_started",
        subscription: trialSub,
        subscriptionId,
        username: rowUsername,
        toEmail: email || rowEmail,
        name: session.customer_details?.name || null,
        planType: planInfo?.type || null,
        trialEndIso: trialEnd ? new Date(trialEnd * 1000).toISOString() : null,
      });
      const isTrial = trialEnd !== null;

      // Calculate expiry date. A trial runs to its own end; the first charge
      // (invoice.payment_succeeded, below) extends it by the plan.
      const expiry = isTrial ? new Date((trialEnd as number) * 1000) : new Date();
      if (!isTrial) expiry.setDate(expiry.getDate() + planInfo.durationDays);

      console.log(`Activating ${planInfo.type} plan for ${username || email}, expires: ${expiry.toISOString()}`);

      // Find user by username first, then by email
      let userData = null;
      let userRecord = null;

      if (username) {
        const { data } = await supabase
          .from("users")
          .select("*")
          .eq("username", username)
          .single();
        userRecord = data;
        userData = data?.data;
      }

      if (!userRecord && email) {
        // Try by email column first
        let result = await supabase
          .from("users")
          .select("*")
          .eq("email", email)
          .single();
        
        if (!result.data) {
          // Try by data->email
          result = await supabase
            .from("users")
            .select("*")
            .eq("data->>email", email)
            .single();
        }
        
        userRecord = result.data;
        userData = result.data?.data;
      }

      if (!userRecord || !userData) {
        console.error(`User not found: ${username || email}`);
        // Store payment for later - user might not have signed up yet
        await supabase.from("pending_subscriptions").insert({
          email: email,
          username: username,
          plan_type: planInfo.type,
          expiry: expiry.toISOString(),
          stripe_session_id: session.id,
          created_at: new Date().toISOString(),
        });
        if (isTrial) {
          await logProEvent("pro_trial_started", username || null, "stripe_webhook", {
            plan_type: planInfo.type,
            trial_end: expiry.toISOString(),
            stripe_session_id: session.id,
            recovered_from: recoveredFrom,
            stripe_subscription_id: subscriptionId,
            pending: true,
          });
          await afterReply(() => trialStartedMail(username || null, null));
          return new Response("User not found, trial stored for later", { status: 200 });
        }
        await logProEvent("pro_purchase_pending", username || null, "stripe_webhook", {
          plan_type: planInfo.type,
          amount_cents: session.amount_total || null,
          stripe_session_id: session.id,
          recovered_from: recoveredFrom,
          has_email: !!email,
        });
        // The money is in even though no row holds it yet (the app claims
        // it later). The person is thanked now, at the checkout's address;
        // the claim never sends a second one (deduped by address). Accepted
        // gap: with no username there are no money rows to read, so a
        // returning payer on a Payment Link under a new address would be
        // thanked "for joining" (review of #675; rare, and harmless).
        if ((session.amount_total ?? 0) > 0) {
          await afterReply(async () => sendFirstPaymentEmail({
            username: username || null,
            toEmail: email || null,
            name: session.customer_details?.name || null,
            planType: planInfo.type,
            recurring: !ONE_TIME_PLANS.has(planInfo.type),
            optOut: await optOutFor(username || null, email || null),
            source: "pending_checkout",
            subscriptionId,
            sessionId: session.id,
          }));
        }
        return new Response("User not found, payment stored for later", { status: 200 });
      }

      // Redelivery: Stripe retries an event our reply did not acknowledge,
      // and the money truth must not count one session twice. The session id
      // is stamped in the same write that grants Pro, so a row that already
      // carries it has been processed.
      const alreadyProcessed = userData.stripeSessionId === session.id;

      if (alreadyProcessed) {
        console.log(`↺ checkout ${session.id} already processed for ${userRecord.username}`);
        return new Response("Already processed", { status: 200 });
      }

      // Update user's Pro status
      userData.proStatus = true;
      userData.proType = planInfo.type;
      userData.proExpiry = expiry.toISOString();
      userData.proAutoRenew = !ONE_TIME_PLANS.has(planInfo.type);
      userData.stripeCustomerId = session.customer as string;
      userData.stripeSessionId = session.id;
      if (isTrial) {
        userData.proTrial = true;
        userData.proTrialEnd = expiry.toISOString();
      } else {
        delete userData.proTrial;
        delete userData.proTrialEnd;
      }

      const { error } = await supabase
        .from("users")
        .update({ data: userData, updated_at: new Date().toISOString() })
        .eq("username", userRecord.username);

      if (error) {
        console.error("Failed to update user:", error);
        return new Response("Database update failed", { status: 500 });
      }

      // A trial is not money. It gets its own row, and the purchase row is
      // written when the first real charge lands (invoice.payment_succeeded,
      // after_trial: true). pro_purchase_completed/stripe_webhook is the only
      // money truth in this company — a $0 trial in it would be a sale that
      // never happened.
      if (isTrial) {
        console.log(`🧪 Trial started for ${userRecord.username} (${planInfo.type}) until ${expiry.toISOString()}`);
        await logProEvent("pro_trial_started", userRecord.username, "stripe_webhook", {
          plan_type: planInfo.type,
          trial_end: expiry.toISOString(),
          stripe_session_id: session.id,
          recovered_from: recoveredFrom,
          stripe_subscription_id: subscriptionId,
        });
        const startRowEmail = (userRecord.email as string) || (userData.email as string) || null;
        await afterReply(() => trialStartedMail(userRecord.username, startRowEmail));
        return new Response("Trial started", { status: 200 });
      }

      console.log(`✅ Successfully activated Pro for ${userRecord.username}`);
      await logProEvent("pro_purchase_completed", userRecord.username, "stripe_webhook", {
        plan_type: planInfo.type,
        amount_cents: session.amount_total || null,
        stripe_session_id: session.id,
        recovered_from: recoveredFrom,
        stripe_subscription_id: subscriptionId,
        stripe_customer_id: (session.customer as string) || null,
        auto_renew: userData.proAutoRenew,
      });

      await recordReferralConversion(userRecord, userData, email || null, planInfo.type, session.amount_total || null, {
        stripe_session_id: session.id,
      });

      // A paid checkout is the first payment (a trial's is the after_trial
      // charge below). Money only: a 100%-coupon checkout is not a payment.
      if ((session.amount_total ?? 0) > 0) {
        const paidRowEmail = rowEmail(userRecord);
        await afterReply(() => sendFirstPaymentEmail({
          username: userRecord.username,
          toEmail: email || paidRowEmail,
          name: session.customer_details?.name || null,
          planType: planInfo.type,
          recurring: !ONE_TIME_PLANS.has(planInfo.type),
          optOut: userData.emailOptOut === true,
          source: "checkout",
          subscriptionId,
          sessionId: session.id,
        }));
      }

      return new Response("Pro activated", { status: 200 });
    }

    // Handle subscription updates (for recurring payments)
    //
    // Three kinds of paid invoice arrive here, and only one of them is a
    // renewal (2026-09-26, with the trial):
    //   - $0 (the trial's opening invoice, or a 100% coupon): no money, no
    //     extension. Before this guard a trial's $0 invoice would have added
    //     a whole plan period on top of the trial.
    //   - billing_reason subscription_create: the FIRST invoice of a new
    //     subscription. checkout.session.completed owns activation and the
    //     purchase row; extending here as well granted a second period
    //     whenever this event happened to land after the checkout event.
    //   - subscription_cycle: a renewal — or, once, the first real charge
    //     after a trial, which is the purchase (after_trial: true).
    // invoice.paid is deliberately NOT handled: the endpoint subscribes to
    // invoice.payment_succeeded, and answering both would count one charge
    // twice.
    if (event.type === "invoice.payment_succeeded") {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;
      const amountPaid = invoice.amount_paid ?? 0;

      if (amountPaid <= 0) {
        console.log(`\u2139\uFE0F $0 invoice ${invoice.id} (${invoice.billing_reason}) — nothing to extend`);
        return new Response("Zero-amount invoice ignored", { status: 200 });
      }
      if (invoice.billing_reason === "subscription_create") {
        console.log(`\u2139\uFE0F first invoice ${invoice.id} — activation is checkout.session.completed's`);
        return new Response("Activation handled by checkout", { status: 200 });
      }

      // Find user by Stripe customer ID — the registered account when a
      // guest row shares it (findUserByCustomer / pickCustomerRow). Only that
      // row is extended; the subscriber's name (resolveSubscriber) also
      // covers a subscription no row holds the customer id of any more.
      const subscriber = await resolveSubscriber(customerId, invoice, (invoice.subscription as string) || null);
      const userRecord = subscriber.row;

      if (userRecord) {
        const userData = userRecord.data;

        // The first charge after a trial. Stripe's own record decides it:
        // the subscription had a trial, and this invoice's period starts
        // where the trial ended (later renewals start a whole interval
        // after it). The read is made only for cycle invoices; if it fails
        // for someone we know is trialing, answer non-2xx and let Stripe
        // redeliver rather than file a purchase as a renewal.
        let afterTrial = false;
        const subscriptionId = (invoice.subscription as string) || null;
        try {
          afterTrial = await isAfterTrialCharge(invoice, (id) => stripe.subscriptions.retrieve(id));
        } catch (err) {
          if (userData.proTrial === true) throw err;
          console.warn("[stripe-webhook] subscription read failed; treating as a renewal:", err);
        }

        // Redelivery of the conversion we already recorded.
        if (afterTrial && userData.proTrialConvertedInvoice === invoice.id) {
          return new Response("Already processed", { status: 200 });
        }

        // Redelivery (2026-12-07, #595). The renewal carries no stamp on the
        // row, so the person's own rows are asked whether this invoice is in:
        //   - "recorded" (an applied row, or the resolved marker): a
        //     redelivery — before this, a renewal extended proExpiry a
        //     second time and wrote a second pro_renewal_completed;
        //   - "unapplied" (only an `applied: false` row): the no-row branch
        //     recorded the money and extended NOTHING (W2's second
        //     subscription). Now that a row holds the customer — the founder
        //     fixed it and resent the event — extend, but write the money
        //     only once: the marker below, not a second money row. Asked
        //     for the after-trial charge too, because W2's was one.
        // A failed read throws — nothing is written yet, Stripe redelivers.
        const recordState = await readInvoiceRecordState(moneyRowsFor, userRecord.username, invoice.id);
        if (recordState === "recorded") {
          return new Response("Already recorded", { status: 200 });
        }
        const supersedesUnapplied = recordState === "unapplied";

        // Extend subscription
        const currentExpiry = new Date(userData.proExpiry || new Date());
        const newExpiry = new Date(Math.max(currentExpiry.getTime(), Date.now()));
        
        // PLAN_DAYS, not a second copy of the durations. An unknown plan
        // used to extend by nothing at all, which reads as "paid and lost
        // access" — so it now extends by a month and says so loudly rather
        // than silently doing nothing.
        //
        // An unapplied invoice being applied (#595 review) extends by the
        // plan its OWN price bills for (appliedInvoicePlan), the account's
        // proType only when the price says nothing: a monthly invoice on an
        // annual account is 30 days, not 365.
        const applied = supersedesUnapplied
          ? appliedInvoicePlan(invoice, PRICE_TO_PLAN_TYPE, userData.proType, PLAN_DAYS)
          : null;
        const extendPlan = applied ? applied.planType : userData.proType;
        const renewDays = applied ? (applied.floor ? 0 : applied.days) : PLAN_DAYS[userData.proType];
        if (!renewDays) {
          console.error(`[stripe-webhook] renewal for unknown plan "${extendPlan}" (${userRecord.username}) — extending 30 days as a floor`);
        }
        newExpiry.setDate(newExpiry.getDate() + (renewDays || 30));

        userData.proExpiry = newExpiry.toISOString();
        userData.proStatus = true;
        if (afterTrial) {
          userData.proTrial = false;
          userData.proTrialConvertedInvoice = invoice.id;
        }

        await supabase
          .from("users")
          .update({ data: userData, updated_at: new Date().toISOString() })
          .eq("username", userRecord.username);

        if (supersedesUnapplied) {
          // The money is already in, as this invoice's `applied: false` row;
          // a second money row would count it twice. This marker is in no
          // money reader's event list, and it makes the next redelivery
          // read "recorded". docs/agent/metrics.md, "applied: false".
          console.log(`✅ Applied an earlier unapplied payment (${invoice.id}) for ${userRecord.username} until ${newExpiry.toISOString()}`);
          await logProEvent("pro_unapplied_resolved", userRecord.username, "stripe_webhook", {
            invoice_id: invoice.id,
            supersedes_unapplied: true,
            superseded_event: afterTrial ? "pro_purchase_completed" : "pro_renewal_completed",
            after_trial: afterTrial,
            plan_type: extendPlan || "unknown",
            plan_source: applied?.source ?? null,
            pro_expiry: newExpiry.toISOString(),
            stripe_subscription_id: subscriptionId,
            stripe_customer_id: customerId,
            matched_by: subscriber.matchedBy,
          });
          // The unapplied branch writes no referral row; the conversion is
          // the person's now — unless `referrals` already holds one for
          // them (an earlier subscription converted): no second award. The
          // referral is not money truth, so a failed read skips it and logs.
          if (afterTrial) {
            const converted = await referralAlreadyConverted(referralConversionsFor, userRecord.username);
            if (converted === false) {
              await recordReferralConversion(userRecord, userData, invoice.customer_email || null,
                extendPlan || "unknown", amountPaid, { invoice_id: invoice.id, after_trial: true, supersedes_unapplied: true });
            } else if (converted === null) {
              console.warn(`[stripe-webhook] referrals read failed for ${userRecord.username} — referral conversion for ${invoice.id} skipped`);
            } else {
              console.log(`[stripe-webhook] ${userRecord.username} already has a pro_conversion — no second referral award for ${invoice.id}`);
            }
            // The trial's purchase, applied late (W2's path): the first
            // payment. Deduped, so the unapplied branch's send never repeats.
            const resolvedRowEmail = rowEmail(userRecord);
            await afterReply(() => sendFirstPaymentEmail({
              username: userRecord.username,
              toEmail: invoice.customer_email || resolvedRowEmail,
              name: invoice.customer_name || null,
              planType: extendPlan || null,
              optOut: userData.emailOptOut === true,
              source: "after_trial",
              subscriptionId,
              invoiceId: invoice.id,
            }));
          }
        } else if (afterTrial) {
          // The trial's money. This is the ONE purchase row for a trial
          // subscription: its checkout wrote pro_trial_started, not this.
          console.log(`✅ Trial converted for ${userRecord.username} until ${newExpiry.toISOString()}`);
          await logProEvent("pro_purchase_completed", userRecord.username, "stripe_webhook", {
            plan_type: userData.proType || "unknown",
            amount_cents: amountPaid,
            after_trial: true,
            invoice_id: invoice.id,
            stripe_subscription_id: subscriptionId,
            stripe_customer_id: customerId,
            matched_by: subscriber.matchedBy,
            auto_renew: userData.proAutoRenew,
          });
          await recordReferralConversion(userRecord, userData, invoice.customer_email || null,
            userData.proType || "unknown", amountPaid, { invoice_id: invoice.id, after_trial: true });
          // The trial's first real charge is the first payment.
          const convertedRowEmail = rowEmail(userRecord);
          await afterReply(() => sendFirstPaymentEmail({
            username: userRecord.username,
            toEmail: invoice.customer_email || convertedRowEmail,
            name: invoice.customer_name || null,
            planType: userData.proType || null,
            optOut: userData.emailOptOut === true,
            source: "after_trial",
            subscriptionId,
            invoiceId: invoice.id,
          }));
        } else {
          console.log(`✅ Extended subscription for ${userRecord.username} until ${newExpiry.toISOString()}`);
          await logProEvent("pro_renewal_completed", userRecord.username, "stripe_webhook", {
            plan_type: userData.proType || "unknown",
            // The charge, so a revenue read never has to price a renewal from
            // the plan list (2026-12-07; the unapplied row below carries it too).
            amount_cents: amountPaid,
            invoice_id: invoice.id,
            stripe_subscription_id: subscriptionId,
            stripe_customer_id: customerId,
            matched_by: subscriber.matchedBy,
          });
        }
        return new Response(afterTrial ? "Trial converted, access extended" : "Subscription extended", { status: 200 });
      } else {
        // Money on a subscription no row holds the customer id of (a second
        // subscription moved stripeCustomerId on). Until 2026-11-28 this
        // charge left no row anywhere: the 11-03 recovery payment in the
        // attribution note was invisible. Recorded under the person the
        // subscription names; nothing is extended (`applied: false`) — the
        // access this person holds belongs to the subscription on the row.
        //
        // Which money (2026-12-07): the same trial-end rule as the matched
        // branch. A first charge after a trial is the purchase
        // (`pro_purchase_completed {after_trial: true}`), not a renewal —
        // W2's 11-03 recovery was exactly that. There is no row to say
        // whether this person is trialing, so a failed subscription read is
        // never guessed: it throws, the handler answers non-2xx and Stripe
        // redelivers.
        //
        // Redelivery (2026-12-07): no account row to stamp, so the person's
        // own money rows are asked whether this invoice is already recorded.
        // A failed read throws (Stripe redelivers) rather than risk a second
        // row of the same money.
        const subscriptionId = (invoice.subscription as string) || null;
        const recordedAs = subscriber.username || "unknown";   // logProEvent's stand-in
        if (await invoiceAlreadyRecorded(moneyRowsFor, recordedAs, invoice.id)) {
          return new Response("Already recorded", { status: 200 });
        }
        const afterTrial = await isAfterTrialCharge(invoice, (id) => stripe.subscriptions.retrieve(id));
        // The plan from the price the invoice bills (the id map, then its
        // interval) — there is no row's proType to read it from.
        const planType = invoicePlanType(invoice, PRICE_TO_PLAN_TYPE);
        const unapplied = unappliedPaymentRow({
          afterTrial,
          planType,
          amountCents: amountPaid,
          invoiceId: invoice.id,
          billingReason: invoice.billing_reason ?? null,
          subscriptionId,
          customerId,
          matchedBy: subscriber.matchedBy,
        });
        await logProEvent(unapplied.event, subscriber.username, "stripe_webhook", unapplied.metadata);
        // A trial's purchase with no row to apply it to is still the
        // person's first payment.
        if (afterTrial) {
          await afterReply(async () => sendFirstPaymentEmail({
            username: subscriber.username || null,
            toEmail: invoice.customer_email || null,
            name: invoice.customer_name || null,
            planType,
            optOut: await optOutFor(subscriber.username || null, invoice.customer_email || null),
            source: "unapplied",
            subscriptionId,
            invoiceId: invoice.id,
          }));
        }
        console.warn(`[stripe-webhook] paid invoice ${invoice.id} on a customer no row holds (${subscriber.matchedBy || "unattributed"}) — recorded as ${unapplied.event}, nothing extended`);
        return new Response("Payment recorded; no account holds this customer, nothing extended", { status: 200 });
      }
    }

    // Handle failed renewal charges. Before this handler, a failed card on
    // renewal day produced total silence: no event row, no email, nothing —
    // the subscription would just quietly die through Stripe's retry window
    // and eventually surface as a subscription.deleted. First real renewal
    // is 2026-08-09; this exists so we hear about it the moment it happens.
    //
    // Deliberately does NOT touch proStatus/proExpiry: Stripe Smart Retries
    // will re-attempt over the following days, and most failures recover on
    // their own. Downgrading here would punish a transient card decline.
    // Final failure arrives as customer.subscription.deleted, which already
    // flips proAutoRenew and lets Pro lapse naturally.
    if (event.type === "invoice.payment_failed") {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;
      const willRetry = !!invoice.next_payment_attempt;
      // retrying | gave_up | waiting — only gave_up ends access (A3 2026-11-25).
      const chargeState = failedChargeState(invoice.next_payment_attempt, invoice.attempt_count);
      const failedSubId = (invoice.subscription as string) || null;
      // Stripe's reason for the refusal (decline code, 3D Secure) — measured
      // on both rows below, read by nothing (2026-11-28, ./decline.ts).
      const decline = await invoiceDeclineFields(invoice);

      // A failed FIRST invoice is a card declined on the checkout page, not
      // dunning. The buyer is still looking at Stripe's own "your card was
      // declined" and usually tries again within the minute. The first time
      // this branch ever fired (2026-10-01) it was exactly that: a buyer in
      // India whose card was refused three times before it went through, and
      // who got THREE "Your Pro renewal charge didn't go through … Stripe has
      // stopped retrying" emails while typing. So: record the decline — it is
      // the one measurement of card friction at checkout — and do nothing
      // else. No email, and above all no revoke: this invoice never paid for
      // any access the person may already hold.
      if (invoice.billing_reason === "subscription_create") {
        // The customer is minutes old, so no user row carries its id yet;
        // create-checkout-session wrote the username on the subscription
        // (metadata?.username), and a Payment Link's session carries it as
        // client_reference_id (resolveSubscriber). Nothing is written to a
        // user row here either way.
        const checkout = await resolveSubscriber(customerId, invoice, failedSubId);
        await logProEvent("pro_payment_failed", checkout.username, "stripe_webhook", {
          invoice_id: invoice.id,
          attempt_count: invoice.attempt_count ?? null,
          amount_due_cents: invoice.amount_due ?? null,
          will_retry: willRetry,
          next_attempt_unix: invoice.next_payment_attempt ?? null,
          billing_reason: invoice.billing_reason,
          at_checkout: true,
          stripe_subscription_id: failedSubId,
          matched_by: checkout.matchedBy,
          ...decline,
        });
        console.log(`\uD83D\uDCB3 card declined at checkout (invoice ${invoice.id}) — recorded, no email`);
        return new Response("Checkout decline recorded", { status: 200 });
      }

      // `userRecord` (the customer-id match) is the only row this branch may
      // revoke; `subscriber.username` is who the row is written under.
      const subscriber = await resolveSubscriber(customerId, invoice, failedSubId);
      const userRecord = subscriber.row;

      // One email per invoice, but a pro_events row per ATTEMPT. Stripe
      // fires this event on every retry (attempt 1, 2, 3…); the attempt
      // trail is signal, a nag email per retry is not. Dedupe key: has a
      // payment_failed email already been logged for this invoice id?
      // (Until 2026-10-01 this asked pro_events with `.like` on a jsonb
      // column, which PostgREST refuses — the answer was always "no", and
      // one invoice was mailed twice 32 seconds apart.)
      const { data: prior } = await supabase
        .from("email_events")
        .select("id")
        .eq("template", "payment_failed")
        .filter("meta->>invoice_id", "eq", invoice.id)
        .limit(1);
      const alreadyEmailed = !!(prior && prior.length > 0);

      // M-01 (2026-11-22): was this the first charge after a trial? The
      // email's wording and the pro_payment_failed row both carry it
      // (metric failed_charge_recovery). Read from Stripe the way
      // invoice.payment_succeeded reads it (startsAtTrialEnd), only for a
      // subscription_cycle invoice. A failed read changes only the wording,
      // so it never throws: it falls back to the record's proTrial flag,
      // which stays true until the first charge lands.
      let afterTrial = false;
      if (invoice.billing_reason === "subscription_cycle") {
        afterTrial = (userRecord?.data as Record<string, unknown> | undefined)?.proTrial === true;
        if (failedSubId) {
          try {
            const sub = await stripe.subscriptions.retrieve(failedSubId);
            const periodStart = invoice.lines?.data?.[0]?.period?.start ?? invoice.created;
            afterTrial = startsAtTrialEnd(periodStart, sub.trial_end);
          } catch (err) {
            console.warn("[stripe-webhook] payment_failed: subscription read failed; wording from proTrial:", err);
          }
        }
      }

      await logProEvent("pro_payment_failed", subscriber.username, "stripe_webhook", {
        invoice_id: invoice.id,
        attempt_count: invoice.attempt_count ?? null,
        amount_due_cents: invoice.amount_due ?? null,
        will_retry: willRetry,
        next_attempt_unix: invoice.next_payment_attempt ?? null,
        billing_reason: invoice.billing_reason ?? null,
        after_trial: afterTrial,
        charge_state: chargeState,
        stripe_subscription_id: failedSubId,
        matched_by: subscriber.matchedBy,
        ...decline,
      });

      // Stripe has stopped retrying: this person is not going to pay for the
      // period they are in, so access ends here rather than running to an
      // expiry they never bought. While retries are still scheduled we touch
      // nothing — proExpiry already stops at the end of the period they DID
      // pay for, and pro-access.js adds its three read-only days on top, so
      // the grace window exists without anyone granting it. Downgrading on a
      // first decline would punish a card that recovers on the second try.
      // A charge Stripe never attempted under its retry schedule
      // (attempt_count 0, chargeState "waiting") is not a final failure: it
      // waits for the customer on the invoice page, and is treated like a
      // scheduled retry: nothing is revoked.
      if (chargeState === "gave_up" && userRecord) {
        const had = await revokeProAccess(userRecord);
        await logProEvent("pro_access_revoked", userRecord.username, "stripe_webhook", {
          cause: "payment_failed_final",
          invoice_id: invoice.id,
          attempt_count: invoice.attempt_count ?? null,
          had_access: had,
          matched_by: subscriber.matchedBy,
        });
        console.log(`\u26D4 Access revoked for ${userRecord.username} — Stripe gave up on invoice ${invoice.id}`);
      }

      const toEmail = userRecord?.email || userRecord?.data?.email
        || invoice.customer_email || null;
      const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

      // Dunning is transactional, not marketing: it concerns money the user
      // is actively being charged, so it does not check emailOptOut and
      // carries no unsubscribe footer.
      if (!alreadyEmailed && toEmail && RESEND_API_KEY) {
        // M-01 (2026-11-22): the email carries the fix itself. The old copy
        // said "reply and I'll send you a link" and called a trial's first
        // charge a renewal. Now: the invoice's own Stripe page as the button
        // (stripeInvoiceUrl — https://invoice.stripe.com only, or no button),
        // the Customer Portal as the second line, the reply line last
        // (./payment-failed-email.ts; tests/stripe-webhook-payment-failed.test.js).
        const mail = paymentFailedEmail({
          username: userRecord?.username || null,
          amountCents: invoice.amount_due ?? 0,
          currency: invoice.currency || "usd",
          billingReason: invoice.billing_reason ?? null,
          afterTrial,
          willRetry,
          waiting: chargeState === "waiting",
          invoiceUrl: stripeInvoiceUrl(invoice.hosted_invoice_url),
          portalUrl: Deno.env.get("STRIPE_CUSTOMER_PORTAL_URL") || PORTAL_URL_DEFAULT,
        });
        try {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
            body: JSON.stringify({
              from: "Göktuğ at SQL Quest <noreply@sqlquest.app>",
              to: toEmail,
              reply_to: "goktug@datrick.com",
              subject: mail.subject,
              html: mail.html,
            }),
          });
          try {
            // resend_id was hard-coded null, which meant the delivered/bounced
            // webhook for a failed-payment notice could never be joined back
            // to its send and landed as template='unknown'.
            let rid: string | null = null;
            try { rid = (await res.clone().json())?.id ?? null; } catch (_) { /* non-JSON body */ }
            await supabase.from("email_events").insert({
              username: subscriber.username || "unknown",
              email: toEmail,
              template: "payment_failed",
              event: res.ok ? "sent" : "send_failed",
              resend_id: rid,
              meta: { invoice_id: invoice.id, will_retry: willRetry, kind: mail.kind, invoice_link: !!mail.invoiceUrl },
            });
          } catch (_) { /* measurement is best-effort */ }
          console.log(`💳 payment_failed email ${res.ok ? "sent" : "FAILED"} to ${toEmail} (invoice ${invoice.id})`);
        } catch (mailErr) {
          console.error("[stripe-webhook] payment_failed email error:", mailErr);
        }
      } else {
        console.log(`💳 payment_failed logged for invoice ${invoice.id} (email: ${alreadyEmailed ? "already sent" : toEmail ? "no key" : "no address"})`);
      }

      return new Response("Payment failure recorded", { status: 200 });
    }

    // A card that could not be set up — on a trial, the card is collected and
    // authenticated without a charge, so a 3D Secure failure there never
    // produces an invoice and never reached invoice.payment_failed. That is
    // the gap this closes (2026-10-02): the one buyer we watched at checkout
    // failed 3D Secure three times, and on a trial we would not have seen it.
    //
    // Recorded and nothing else: no email (the person is still on Stripe's
    // page, which says what went wrong), no access change. The Stripe
    // documentation does not say what a Checkout trial's SetupIntent carries,
    // so every field is read defensively and the person is matched three
    // ways — the SetupIntent's own metadata, the customer id on a user row,
    // the customer's email — and the row is written even when none matches;
    // the read joins it to the `pro_checkout_clicked {trial: true}` before it.
    // The Stripe endpoint must subscribe to setup_intent.setup_failed.
    if (event.type === "setup_intent.setup_failed") {
      const si = event.data.object as Stripe.SetupIntent;
      const err = (si.last_setup_error || {}) as { code?: string; decline_code?: string; type?: string };
      const customerId = typeof si.customer === "string" ? si.customer : (si.customer as { id?: string } | null)?.id || null;
      let username: string | null = ((si.metadata || {}) as Record<string, string>).username || null;
      let matchedBy: string | null = username ? "metadata" : null;
      if (!username && customerId) {
        const byCustomer = await findUserByCustomer(customerId);
        if (byCustomer) { username = byCustomer.username; matchedBy = "customer"; }
      }
      if (!username && customerId) {
        try {
          const customer = await stripe.customers.retrieve(customerId);
          const email = (customer as { email?: string | null }).email?.toLowerCase() || null;
          if (email) {
            const { data: byEmail } = await supabase.from("users").select("username").eq("email", email).limit(1);
            if (byEmail && byEmail.length > 0) { username = byEmail[0].username; matchedBy = "email"; }
          }
        } catch (_) { /* the row is still worth writing */ }
      }
      // Stripe's reason and the 3D Secure result, from the SetupIntent and its
      // latest SetupAttempt (./decline.ts) — measurement only (2026-11-28).
      // The event's own object is the fallback when the read fails.
      let setupFields = setupFailureFields(si);
      try {
        const full = await stripe.setupIntents.retrieve(si.id, { expand: ["latest_attempt"] });
        setupFields = setupFailureFields(full);
      } catch (_) { /* the event's own fields stand */ }
      await logProEvent("pro_card_setup_failed", username, "stripe_webhook", {
        setup_intent_id: si.id,
        ...setupFields,
        code: err.code || null,
        decline_code: err.decline_code || setupFields.decline_code,
        error_type: err.type || setupFields.error_type,
        three_d_secure: err.code === "setup_intent_authentication_failure" || setupFields.three_d_secure === true,
        stripe_customer_id: customerId,
        matched_by: matchedBy,
        created_at: si.created ? new Date(si.created * 1000).toISOString() : null,
      });
      console.log(`\uD83D\uDCB3 card setup failed (${err.code || "no code"}) for ${username || customerId || "unknown"} — recorded`);
      return new Response("Card setup failure recorded", { status: 200 });
    }

    // Handle an expired Checkout Session — the person opened checkout and
    // never paid; Stripe expires the session 24 hours after creation. Before
    // this handler the only trace was our own pro_checkout_returned, written
    // only when the person came back to the app. Founder's week-2 item 9
    // (2026-09-12): "measure the checkout abandonment point". No user data
    // changes; one pro_events row per expired session. The Stripe endpoint
    // must subscribe to checkout.session.expired for this to fire.
    if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const username = session.client_reference_id || null;
      let planType = "unknown";
      try {
        const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
        const priceId = lineItems.data[0]?.price?.id || "";
        const productId = (lineItems.data[0]?.price?.product as string) || "";
        planType = (PRICE_TO_PLAN[priceId] || PRODUCT_TO_PLAN[productId]
          || planFromInterval(lineItems.data[0]?.price))?.type || "unknown";
      } catch (_) { /* the row still says the session expired */ }
      // A server-created session (create-checkout-session) carries its own
      // metadata: whether it offered the 7-day trial, and the price region.
      // A Payment Link session carries none, and says so (`source: null`).
      // From 2026-10-02, so an abandoned TRIAL is told apart from an
      // abandoned purchase (docs/agent/metrics.md, trial_funnel).
      const meta = (session.metadata || {}) as Record<string, string>;
      await logProEvent("pro_checkout_expired", username, "stripe_webhook", {
        plan_type: planType,
        stripe_session_id: session.id,
        email_present: !!(session.customer_details?.email || session.customer_email),
        opened_at: session.created ? new Date(session.created * 1000).toISOString() : null,
        source: meta.source || null,
        trial: meta.source ? meta.trial === "true" : null,
        region: meta.region || null,
        // M-11 (2026-11-22): the recovery link, only if https on Stripe's own
        // host, and booleans about the address — never the address itself
        // (../_shared/checkout-recovery.ts). checkout-abandon reads the
        // session back from Stripe before it mails the link.
        ...expiredSessionMeta(session),
      });
      console.log(`⏳ Checkout session expired for ${username || "unknown"} (${planType})`);
      return new Response("Checkout expiry recorded", { status: 200 });
    }

    // Three days before a trial ends (Stripe's own timing). The reminder is
    // for someone about to be charged: read the subscription fresh (a retried
    // delivery carries the snapshot from when the event was made, possibly
    // before a cancel), and send nothing to a trial set to cancel, one with a
    // cancel date, one no longer trialing, or one whose trial already ended.
    // The endpoint must subscribe to this event in the Stripe dashboard
    // (founder) or it never arrives.
    if (event.type === "customer.subscription.trial_will_end") {
      const snapshot = event.data.object as Stripe.Subscription;
      const subscription = await stripe.subscriptions.retrieve(snapshot.id);
      if (subscription.status !== "trialing" || subscription.cancel_at_period_end || subscription.cancel_at
        || !subscription.trial_end || subscription.trial_end * 1000 < Date.now()) {
        console.log(`[trial-email] trial_will_end skipped for ${subscription.id} (${subscription.status}${subscription.cancel_at_period_end || subscription.cancel_at ? ", cancelling" : ""})`);
        return new Response("Trial reminder not needed", { status: 200 });
      }
      const customerId = subscription.customer as string;
      const subscriber = await resolveSubscriber(customerId, subscription, subscription.id);
      const reminderEndIso = new Date(subscription.trial_end * 1000).toISOString();
      await afterReply(async () => {
        const cust = await readCustomer(customerId);
        await sendTrialEmail({
          template: "trial_ending",
          subscription,
          subscriptionId: subscription.id,
          username: subscriber.username,
          toEmail: cust.email || rowEmail(subscriber.row),
          name: cust.name,
          planType: subscriber.row?.data?.proType || null,
          trialEndIso: reminderEndIso,
        });
      });
      return new Response("Trial reminder handled", { status: 200 });
    }

    // Handle a scheduled cancellation, or its undo. The Customer Portal sets
    // cancel_at_period_end=true the moment a person cancels; the subscription
    // stays active until the period ends, and the only event we used to hear
    // was subscription.deleted on THAT day. Measured 2026-09-12: sab3r's
    // cancellation was learned from the dashboard, and jeromezhao's in-app
    // press (before 09-03) never reached Stripe at all. From this handler on,
    // users.data.proAutoRenew is written by Stripe alone, so the flag is a
    // fact again (docs/agent/metrics.md, payer_churn). Access is never
    // shortened here — Pro runs to the period end. The Stripe endpoint must
    // subscribe to customer.subscription.updated for this to fire.
    if (event.type === "customer.subscription.updated") {
      const subscription = event.data.object as Stripe.Subscription;
      const previous = ((event.data as { previous_attributes?: Record<string, unknown> }).previous_attributes) || {};
      const flipped = Object.prototype.hasOwnProperty.call(previous, "cancel_at_period_end")
        && previous["cancel_at_period_end"] !== subscription.cancel_at_period_end;

      // Stripe carries the lifecycle in `status`, and until 2026-09-20 this
      // branch read only the cancel flag and returned — so a subscription
      // going past_due or unpaid changed nothing on our side and the person
      // kept whatever the stored expiry said. The statuses that matter:
      //   past_due  the renewal failed and retries are running. Access is
      //             already bounded by the period they paid for; we record
      //             it so the state is readable, and change nothing.
      //   unpaid    Stripe has given up. Access ends now.
      //   active    recovered from past_due — worth a row, nothing to write
      //             (invoice.payment_succeeded did the extending).
      const statusChanged = Object.prototype.hasOwnProperty.call(previous, "status")
        && previous["status"] !== subscription.status;
      if (!flipped && !statusChanged) return new Response("Subscription update noted", { status: 200 });

      const customerId = subscription.customer as string;
      // `userRecord` (customer-id match) is the only row written below;
      // `subscriber.username` names the person when no row holds the id —
      // a second subscription, or this event racing the checkout's write.
      const subscriber = await resolveSubscriber(customerId, subscription, subscription.id);
      const userRecord = subscriber.row;
      const userData = userRecord?.data;

      if (statusChanged) {
        const from = (previous["status"] as string) || null;
        if ((subscription.status === "unpaid" || subscription.status === "incomplete_expired") && userRecord) {
          const had = await revokeProAccess(userRecord);
          await logProEvent("pro_access_revoked", userRecord.username, "stripe_webhook", {
            cause: `subscription_${subscription.status}`,
            from_status: from,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscription.id,
            had_access: had,
            matched_by: subscriber.matchedBy,
          });
        } else {
          // Also an unpaid / incomplete_expired subscription no row holds:
          // nothing was revoked, so it is a status row, not a revoke row
          // (until 2026-11-28 it was a "pro_access_revoked" under "unknown",
          // e.g. a checkout attempt abandoned the day its buyer paid on a
          // second one).
          await logProEvent("pro_subscription_status", subscriber.username, "stripe_webhook", {
            status: subscription.status,
            from_status: from,
            plan_type: (userData as Record<string, unknown> | undefined)?.proType || "unknown",
            period_end: subscription.current_period_end
              ? new Date(subscription.current_period_end * 1000).toISOString() : null,
            stripe_subscription_id: subscription.id,
            matched_by: subscriber.matchedBy,
          });
        }
        console.log(`\u2139\uFE0F Subscription ${from} \u2192 ${subscription.status} for ${subscriber.username || customerId}`);

        // ── billingIssue (M-01, 2026-11-22) ──
        // past_due: the charge failed and Stripe is retrying. The person's
        // record gets { since, invoiceUrl, subscriptionId } and the app shows
        // one line, "Your card didn't go through — fix it in Stripe", opening
        // the open invoice's own page (src/utils/billing-issue.js). active:
        // paid again — cleared, but only for the subscription that set it (a
        // second subscription going active must not hide the first one's
        // unpaid invoice; 1c found one customer holding two). The URL is
        // stripeInvoiceUrl's or null: the app shows nothing without a valid
        // one. Server-owned: sq_save_user keeps the row's value
        // (migration 20261122130000), so a client save can neither set nor
        // clear it. subscription.deleted clears it too (below).
        if (userRecord && userData) {
          const ud = userData as Record<string, unknown>;
          const held = (ud.billingIssue && typeof ud.billingIssue === "object")
            ? ud.billingIssue as { since?: string; subscriptionId?: string | null } : null;
          const sameSub = !!held && (!held.subscriptionId || held.subscriptionId === subscription.id);
          let wrote = false;
          if (subscription.status === "past_due") {
            let invoiceUrl: string | null = null;
            const latest = subscription.latest_invoice;
            try {
              const inv = typeof latest === "string" ? await stripe.invoices.retrieve(latest) : latest;
              invoiceUrl = stripeInvoiceUrl((inv as { hosted_invoice_url?: string | null } | null)?.hosted_invoice_url);
            } catch (err) {
              console.warn("[stripe-webhook] past_due: latest invoice read failed; billingIssue without a link:", err);
            }
            ud.billingIssue = {
              since: (sameSub && held?.since) || new Date().toISOString(),
              invoiceUrl,
              subscriptionId: subscription.id,
            };
            wrote = true;
          } else if (subscription.status === "active" && held && sameSub) {
            delete ud.billingIssue;
            wrote = true;
          }
          if (wrote) {
            await supabase
              .from("users")
              .update({ data: userData, updated_at: new Date().toISOString() })
              .eq("username", userRecord.username);
          }
        }

        if (!flipped) return new Response("Subscription status recorded", { status: 200 });
      }
      const daysSincePurchase = subscription.created
        ? Math.round((Date.now() - subscription.created * 1000) / 86400000)
        : null;

      if (userRecord && userData) {
        userData.proAutoRenew = !subscription.cancel_at_period_end;
        await supabase
          .from("users")
          .update({ data: userData, updated_at: new Date().toISOString() })
          .eq("username", userRecord.username);
      }

      // A trial cancelled before its first charge is not a paying customer
      // leaving, so it stays out of payer_churn (pro_subscription_cancelled).
      // Access needs no write: a trial's proExpiry already IS the trial end,
      // and Stripe ends the subscription there without charging.
      if (subscription.status === "trialing") {
        await logProEvent(
          subscription.cancel_at_period_end ? "pro_trial_cancelled" : "pro_trial_reactivated",
          subscriber.username,
          "stripe_webhook",
          {
            plan_type: userData?.proType || "unknown",
            scheduled: true,
            matched_by: subscriber.matchedBy,
            trial_end: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
          },
        );
        console.log(`${subscription.cancel_at_period_end ? "⚠️ Trial cancellation scheduled" : "↩️ Trial cancellation undone"} for ${userRecord?.username || customerId}`);
        if (flipped && subscription.cancel_at_period_end) {
          await afterReply(async () => {
            const cust = await readCustomer(customerId);
            await sendTrialEmail({
              template: "trial_cancelled",
              subscription,
              subscriptionId: subscription.id,
              username: subscriber.username,
              toEmail: cust.email || rowEmail(userRecord),
              name: cust.name,
              planType: userData?.proType || null,
              trialEndIso: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
            });
          });
        }
        return new Response("Trial update recorded", { status: 200 });
      }

      await logProEvent(
        subscription.cancel_at_period_end ? "pro_subscription_cancelled" : "pro_subscription_reactivated",
        subscriber.username,
        "stripe_webhook",
        {
          plan_type: userData?.proType || "unknown",
          scheduled: true,
          matched_by: subscriber.matchedBy,
          cancel_at: subscription.cancel_at ? new Date(subscription.cancel_at * 1000).toISOString() : null,
          period_end: subscription.current_period_end ? new Date(subscription.current_period_end * 1000).toISOString() : null,
          days_since_purchase: daysSincePurchase,
        },
      );
      console.log(`${subscription.cancel_at_period_end ? "⚠️ Cancellation scheduled" : "↩️ Cancellation undone"} for ${userRecord?.username || customerId}`);
      return new Response("Subscription update recorded", { status: 200 });
    }

    // Handle subscription cancellation
    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      
      const subscriber = await resolveSubscriber(customerId, subscription, subscription.id);
      const userRecord = subscriber.row;

      // WHY a subscription ended decides whether the person keeps the period
      // (2026-09-14, founder: "ödeme fail olursa pro free'ye dönmeli").
      //
      // Two very different things arrive as the same event:
      //   - someone CANCELLED. They paid for the period they are in, so they
      //     keep it to its end. Taking it away would be taking back something
      //     already bought.
      //   - Stripe gave up COLLECTING. They did not pay for the period they
      //     are in, and "let it expire naturally" handed them up to a month
      //     free — a year on the annual plan.
      //
      // The old branch did the second thing to both. Stripe distinguishes
      // them: `cancellation_details.reason` and the terminal status.
      const cancelReason = (subscription as { cancellation_details?: { reason?: string } })
        .cancellation_details?.reason || null;
      const endedForNonPayment = cancelReason === "payment_failed"
        || subscription.status === "unpaid"
        || subscription.status === "incomplete_expired";

      // A trial that never became a payment (2026-09-26): it ended inside
      // the trial — cancelled during it, or at its end — or the record says
      // the first charge never landed. Such a person keeps Pro to the trial
      // end, not a day longer, and is logged as pro_trial_cancelled: they
      // were never a paying customer, so they are not payer churn.
      const trialEndIso = subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null;
      const endedAt = subscription.ended_at || subscription.canceled_at || null;
      const endedInsideTrial = !!subscription.trial_end && !!endedAt && endedAt <= subscription.trial_end + 3600;

      if (userRecord) {
        const userData = userRecord.data;
        const trialNeverPaid = endedInsideTrial || userData.proTrial === true;

        userData.proAutoRenew = false;
        // M-01: an ended subscription has no invoice left to fix — the app's
        // billing line must not outlive it. Only the subscription that set
        // the field clears it.
        const heldIssue = userData.billingIssue as { subscriptionId?: string | null } | undefined;
        if (heldIssue && (!heldIssue.subscriptionId || heldIssue.subscriptionId === subscription.id)) {
          delete userData.billingIssue;
        }
        if (endedForNonPayment) {
          // Access ends now, not at a date they never paid to reach.
          // proType is deliberately KEPT: pro-access.js needs it to tell a
          // lapsed subscriber from someone who never had Pro, and the
          // win-back copy depends on that difference.
          userData.proStatus = false;
          userData.proExpiry = new Date().toISOString();
        } else if (trialNeverPaid && trialEndIso) {
          // Cancelled mid-trial: the trial runs to its end, as promised.
          userData.proExpiry = trialEndIso;
        }

        await supabase
          .from("users")
          .update({ data: userData, updated_at: new Date().toISOString() })
          .eq("username", userRecord.username);

        if (trialNeverPaid) {
          await logProEvent("pro_trial_cancelled", userRecord.username, "stripe_webhook", {
            plan_type: userData.proType || "unknown",
            ended: true,
            reason: cancelReason,
            revoked: endedForNonPayment,
            trial_end: trialEndIso,
            stripe_subscription_id: subscription.id,
            matched_by: subscriber.matchedBy,
          });
          console.log(`⚠️ Trial ended unpaid for ${userRecord.username} (${cancelReason || subscription.status})`);
          // Cancelled outright during the trial (the dashboard's "cancel
          // immediately", the founder honouring "reply and I'll cancel it"):
          // the same "you won't be charged" note a scheduled cancel gets.
          // Not for a trial that simply reached its end, nor for non-payment;
          // the dedupe skips it after a scheduled cancel already sent one.
          if (!endedForNonPayment && endedAt && subscription.trial_end && endedAt < subscription.trial_end - 3600) {
            const endedRow = userRecord;
            const endedPlan = userData.proType || null;
            await afterReply(async () => {
              const cust = await readCustomer(customerId);
              await sendTrialEmail({
                template: "trial_cancelled",
                subscription,
                subscriptionId: subscription.id,
                username: endedRow.username,
                toEmail: cust.email || rowEmail(endedRow),
                name: cust.name,
                planType: endedPlan,
                trialEndIso: trialEndIso,
              });
            });
          }
          return new Response("Trial cancelled", { status: 200 });
        }

        // 2026-09-12: this branch logged to the console and nothing else, so
        // the date a paying customer left was recorded nowhere in our data.
        await logProEvent("pro_subscription_cancelled", userRecord.username, "stripe_webhook", {
          plan_type: userData.proType || "unknown",
          ended: true,
          reason: cancelReason,
          revoked: endedForNonPayment,
          stripe_subscription_id: subscription.id,
          matched_by: subscriber.matchedBy,
          days_since_purchase: subscription.created
            ? Math.round((Date.now() - subscription.created * 1000) / 86400000)
            : null,
        });
        console.log(`⚠️ Subscription ended for ${userRecord.username} (${cancelReason || subscription.status}) — ${endedForNonPayment ? "access revoked now" : "keeps the paid period"}`);
      } else {
        // No row holds this customer id: nothing to write, but the end of a
        // subscription is still somebody's (attribution note, 2026-11-28).
        await logProEvent("pro_subscription_cancelled", subscriber.username, "stripe_webhook", {
          plan_type: "unknown", ended: true, reason: cancelReason,
          revoked: false, stripe_customer_id: customerId,
          stripe_subscription_id: subscription.id,
          matched_by: subscriber.matchedBy,
        });
      }
      
      return new Response("Subscription cancelled", { status: 200 });
    }

    // A refund is the end of the relationship, not a discount on it. Until
    // 2026-09-20 nothing here listened, so the money went back and the
    // person kept Pro until their expiry — a year, on the annual plan.
    //
    // Two judgements are encoded:
    //   - PARTIAL refunds do not revoke. They are a correction to an amount,
    //     not an exit, and the period is still paid for.
    //   - a FULL refund also CANCELS the subscription. Our only refund policy
    //     is the 7-day money-back guarantee, which is a full exit; leaving the
    //     subscription live would charge the person again next period while
    //     they have no access, silently, which is the worst outcome available.
    //     If a goodwill "here is this month back, please stay" case ever
    //     exists, it needs its own path — do not quietly weaken this one.
    if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      const amount = charge.amount ?? 0;
      const refunded = charge.amount_refunded ?? 0;
      const full = amount > 0 && refunded >= amount;
      let customerId = (charge.customer as string) || null;
      let subscriptionId: string | null = null;

      if (charge.invoice) {
        try {
          const invoice = await stripe.invoices.retrieve(charge.invoice as string);
          customerId = customerId || (invoice.customer as string) || null;
          subscriptionId = (invoice.subscription as string) || null;
        } catch (err) {
          console.warn("[stripe-webhook] could not read the refunded charge's invoice:", err);
        }
      }

      // Revoked only on the customer-id match, as before; the row names the
      // person even when no account holds this customer id.
      const subscriber = await resolveSubscriber(customerId, null, subscriptionId);
      const userRecord = subscriber.row;
      let cancelledSubscription: string | null = null;

      if (full) {
        await revokeProAccess(userRecord);
        if (subscriptionId) {
          try {
            const sub = await stripe.subscriptions.retrieve(subscriptionId);
            if (sub.status !== "canceled") {
              await stripe.subscriptions.cancel(subscriptionId);
              cancelledSubscription = subscriptionId;
            }
          } catch (err) {
            console.error("[stripe-webhook] refund: subscription cancel failed:", err);
          }
        }
      }

      await logProEvent("pro_refunded", subscriber.username, "stripe_webhook", {
        full,
        charge_id: charge.id,
        amount_cents: amount,
        amount_refunded_cents: refunded,
        currency: charge.currency || null,
        stripe_customer_id: customerId,
        subscription_cancelled: cancelledSubscription,
        revoked: full && !!userRecord,
        matched_user: !!userRecord,
        matched_by: subscriber.matchedBy,
      });
      console.log(`\u21A9\uFE0F ${full ? "Full" : "Partial"} refund on ${charge.id} for ${userRecord?.username || customerId || "unknown customer"}${cancelledSubscription ? " (subscription cancelled)" : ""}`);
      return new Response("Refund recorded", { status: 200 });
    }

    return new Response("Event received", { status: 200 });
    
  } catch (err) {
    console.error("Webhook error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Webhook Error: ${message}`, { status: 400 });
  }
});
