// billing-portal — the pure half (2026-12-10).
//
// A person on a 7-day annual trial pressed "Cancel" a minute after starting
// it and never got through: the app opened Stripe's no-code portal LOGIN
// link, which asks for an email and an emailed code. Stripe recorded no
// cancellation and charged $99 a week later. The founder's rule: cancelling
// is one click and it works. So the app now asks this function for a portal
// SESSION for the signed-in account — for a cancel, Stripe's own
// `subscription_cancel` flow on the right subscription — and falls back to
// the login link on any failure.
//
// Pure, no imports, so tests/billing-portal.test.js runs it under vitest and
// the function runs it under Deno (the payment-failed-email.ts way).

export const INTENTS = ["manage", "cancel"] as const;
export type Intent = typeof INTENTS[number];

// The profile-review check, copied: lowercase username, guests refused (a
// guest row holds no account_sessions row — its secret lives in guest_secrets
// and is only ever checked inside sq_save_user / sq_load_account).
export const USERNAME_RE = /^[a-z0-9_-]{2,64}$/;

export const RETURN_URL = "https://sqlquest.app/app/?billing=returned";
export const CANCELLED_URL = "https://sqlquest.app/app/?billing=cancelled";

export const PORTAL_STATUSES = ["ok", "invalid_request", "account_required", "session_required", "no_customer", "unavailable"] as const;

export function httpStatusFor(status: string): number {
  switch (status) {
    case "ok": return 200;
    case "invalid_request": return 400;
    case "account_required": case "session_required": return 401;
    case "no_customer": return 404;
    default: return 503;
  }
}

// The request, checked in profile-review's order: who first (username, then
// the token's presence), then what.
export function parsePortalRequest(body: any):
  | { ok: true; username: string; token: string; intent: Intent }
  | { ok: false; status: "invalid_request" | "account_required" | "session_required" } {
  if (!body || typeof body !== "object") return { ok: false, status: "invalid_request" };
  const username = String(body.username || "").trim().toLowerCase();
  const token = typeof body.token === "string" ? body.token : "";
  if (!USERNAME_RE.test(username) || username.startsWith("guest_")) return { ok: false, status: "account_required" };
  if (!token || token.length > 256) return { ok: false, status: "session_required" };
  const intent = body.intent === undefined ? "manage" : body.intent;
  if (!(INTENTS as readonly string[]).includes(intent)) return { ok: false, status: "invalid_request" };
  return { ok: true, username, token, intent: intent as Intent };
}

export function isCustomerId(v: unknown): v is string {
  return typeof v === "string" && /^cus_[A-Za-z0-9]{6,64}$/.test(v);
}

// The subscription a cancel is about: trialing or active, not already set to
// end (cancel_at_period_end, or a cancel_at date). Exactly one → its id.
// None → `none`, more than one → `multiple` (review of #665: guessing the
// newest could cancel the wrong one); either way the caller opens the plain
// portal, which lists them all.
export type SubLike = { id?: unknown; status?: unknown; created?: unknown; cancel_at_period_end?: unknown; cancel_at?: unknown };
export function pickCancellable(subs: SubLike[] | null | undefined): { id: string } | { id: null; reason: "none" | "multiple" } {
  const list = cancellableSubs(subs);
  if (list.length === 0) return { id: null, reason: "none" };
  if (list.length > 1) return { id: null, reason: "multiple" };
  return { id: list[0].id as string };
}
function cancellableSubs(subs: SubLike[] | null | undefined): SubLike[] {
  return (Array.isArray(subs) ? subs : []).filter((s) =>
    s && typeof s.id === "string" && s.id.startsWith("sub_")
    && (s.status === "trialing" || s.status === "active")
    && s.cancel_at_period_end !== true
    && (s.cancel_at === null || s.cancel_at === undefined)
  );
}
// The id alone (null for none or several), for callers that need no reason.
export function pickCancellableSubscription(subs: SubLike[] | null | undefined): string | null {
  return pickCancellable(subs).id;
}

// The parameters for stripe.billingPortal.sessions.create. With a
// subscription id, Stripe's own cancel flow on it, landing back on
// ?billing=cancelled; without one, the plain portal.
export function portalSessionParams(customer: string, subscriptionId: string | null): Record<string, unknown> {
  const params: Record<string, unknown> = { customer, return_url: RETURN_URL };
  if (subscriptionId) {
    params.flow_data = {
      type: "subscription_cancel",
      subscription_cancel: { subscription: subscriptionId },
      after_completion: { type: "redirect", redirect: { return_url: CANCELLED_URL } },
    };
  }
  return params;
}

// A portal session URL is only ever Stripe's: https, host exactly
// billing.stripe.com, no credentials, no port. The app runs the same check
// (src/utils/billing-portal.js) before it navigates; a test runs both on one
// table.
export function isBillingPortalUrl(url: unknown): url is string {
  if (typeof url !== "string" || url.length === 0 || url.length > 2048) return false;
  let u: URL;
  try { u = new URL(url); } catch (_) { return false; }
  return u.protocol === "https:" && u.hostname === "billing.stripe.com" && !u.username && !u.password && !u.port;
}

// The only way index.ts answers with a URL: a URL that is not Stripe's
// becomes `unavailable`, and the app falls back to the login link.
export function portalAnswer(url: unknown): { status: number; body: { ok: true; url: string } | { ok: false; error: "unavailable" } } {
  if (isBillingPortalUrl(url)) return { status: 200, body: { ok: true, url } };
  return { status: httpStatusFor("unavailable"), body: { ok: false, error: "unavailable" } };
}
