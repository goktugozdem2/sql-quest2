// The thank-you on a person's first payment (2026-12-11). Founder's choice
// for reviews: every paying customer is invited the same way, at the same
// moment, and nobody else — Trustpilot's rule against picking who is asked,
// and ours against asking someone who has not used what they paid for.
//
//   first_payment_thanks  once per person ever, when money first arrives:
//                         checkout.session.completed for a paid (non-trial)
//                         checkout, or invoice.payment_succeeded for the first
//                         charge after a trial (after_trial). Never on a trial
//                         start, never on a renewal.
//
// The Trustpilot invitation rides on this email: when the function secret
// TRUSTPILOT_AFS_BCC holds the business's Automatic Feedback Service address
// (…@invite.trustpilot.com), it goes in BCC and Trustpilot sends its own
// invitation after the delay set in Trustpilot Business (two weeks). The
// email says so, in one sentence, so the invitation is never a surprise.
// No BCC when the person has opted out of email (emailOptOut): they still get
// the thank-you, never the review request. The address itself is never
// logged or committed — anyone holding it can make Trustpilot send
// invitations in SQL Quest's name.
//
// Pure, so tests/first-payment-email.test.js runs it under vitest and the
// function runs it under Deno (trial-email.ts's way).

import { greetingName, safePortalUrl } from "./trial-email.ts";

export const FIRST_PAYMENT_TEMPLATE = "first_payment_thanks";

// Only Trustpilot's invitation domain. A typo or a pasted personal address in
// the secret must never put a stranger in BCC on a customer's email.
export function safeAfsBcc(addr: unknown): string | null {
  if (typeof addr !== "string") return null;
  const a = addr.trim();
  return /^[A-Za-z0-9._%+-]+@invite\.trustpilot\.com$/.test(a) ? a : null;
}

// The internal accounts every sender skips (canonical copy: lapsed-pro;
// kept in sync with src/utils/leagues.js). A test purchase is not a customer.
export function isInternalPayer(username: unknown, email: unknown): boolean {
  const u = String(username || "").toLowerCase();
  const e = String(email || "").toLowerCase();
  return /^(test|demo|admin|qa)\d*$/i.test(u) ||
    u === "sqlquest" ||
    u.includes("fabletest") ||
    /^linktest/.test(u) ||
    /^internalroutine/.test(u) ||
    e.endsWith("@datrick.com") ||
    e.endsWith("@example.com") ||
    e.endsWith("@mailtest.com");
}

// email_events rows that mean "this person's thank-you is taken care of".
// `sending` is written BEFORE the mail call, so a send that times out after
// Resend accepted it still blocks a second one (review of #675).
export const FIRST_PAYMENT_DEDUPE_EVENTS = ["sent", "not_sent", "sending", "send_failed"];

type Rows = { data?: unknown[] | null; error?: { message?: string } | null };

function metaOf(row: unknown): Record<string, unknown> {
  const m = (row as { metadata?: unknown } | null)?.metadata;
  if (typeof m === "string") { try { return JSON.parse(m) || {}; } catch (_) { return {}; } }
  return (m && typeof m === "object") ? m as Record<string, unknown> : {};
}

// What the sender does, decided in one place, with the two reads injected
// so the test runs it: send or not (and why), whether the Trustpilot
// address goes in BCC, and whether a not_sent row is written.
//   - internal accounts: nothing, no row.
//   - an earlier thank-you for this username OR this address (any dedupe
//     event): nothing — redeliveries, second subscriptions, a guest who
//     later registers with the same address.
//   - earlier money in pro_events (a purchase or renewal row for any other
//     session or invoice): a returning payer, not a first one — a not_sent
//     row (`prior_payer`), never "thank you for joining".
//   - a failed read: nothing and no row (a missed thank-you is better than
//     a second invitation).
//   - no address: a not_sent row. No Resend key: nothing and no row, so a
//     key restored later is not blocked by it.
export async function firstPaymentGate(input: {
  username: string | null;
  toEmail: string | null;
  optOut: boolean;
  bccSecret: string | null | undefined;
  hasKey: boolean;
  currentIds: Array<string | null | undefined>;
  readPrior: (col: "username" | "email", value: string) => PromiseLike<Rows>;
  readMoneyRows: (username: string) => PromiseLike<Rows>;
}): Promise<{ send: boolean; why: string | null; bcc: string | null; log: boolean }> {
  const no = (why: string, log: boolean) => ({ send: false, why, bcc: null, log });
  if (isInternalPayer(input.username, input.toEmail)) return no("internal", false);
  const lookups: Array<["username" | "email", string]> = [];
  if (input.username) lookups.push(["username", input.username]);
  if (input.toEmail) lookups.push(["email", input.toEmail]);
  for (const [col, val] of lookups) {
    const r = await input.readPrior(col, val);
    if (r.error) return no("read_failed", false);
    if (r.data && r.data.length > 0) return no("already_handled", false);
  }
  if (input.username) {
    const current = new Set(input.currentIds.filter(Boolean) as string[]);
    const r = await input.readMoneyRows(input.username);
    if (r.error) return no("read_failed", false);
    const earlier = (r.data || []).some((row) => {
      const m = metaOf(row);
      // A 100%-coupon checkout logs a purchase row with amount_cents 0: no
      // money, so it does not make a later real payment a "return".
      if (m.amount_cents === 0 || m.amount_cents === "0") return false;
      const ids = [m.stripe_session_id, m.invoice_id].filter(Boolean) as string[];
      return !ids.some((id) => current.has(id));
    });
    if (earlier) return no("prior_payer", true);
  }
  if (!input.toEmail) return no("no_address", true);
  if (!input.hasKey) return no("no_key", false);
  return { send: true, why: null, bcc: input.optOut ? null : safeAfsBcc(input.bccSecret), log: true };
}

// "Name <address>" when the cardholder name is plain, so Trustpilot's
// invitation can greet the person; the bare address otherwise.
export function toHeader(name: unknown, address: string): string {
  const n = typeof name === "string" ? name.trim() : "";
  return n && n.length <= 60 && /^[\p{L}][\p{L} .'’-]*$/u.test(n) ? `"${n}" <${address}>` : address;
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as Record<string, string>
)[c]);

export function firstPaymentEmail(input: {
  name?: string | null;          // cardholder name from Stripe
  username?: string | null;
  planType?: string | null;      // "annual" | "monthly"
  portalUrl?: string | null;
  reviewInvite: boolean;         // the Trustpilot address is in BCC
  recurring?: boolean;           // false for a one-time plan: no subscription to cancel
}): { subject: string; html: string; text: string } {
  const name = greetingName(input.name, input.username);
  const portal = safePortalUrl(input.portalUrl);
  const plan = input.planType === "annual" ? "Your annual plan" : input.planType === "monthly" ? "Your monthly plan" : "Your plan";
  const subject = "From SQL Quest's founder — thank you for joining Pro";
  const body: string[] = [
    `I'm Göktuğ, and I build SQL Quest. ${plan} is paid and Pro is open: every challenge in the bank, the timed mock interviews, and more help from the AI tutor. Thank you. I don't take a paid plan lightly.`,
    `If something is broken, missing or not worth the money, reply and tell me. It comes straight to me, and it's the email I most want to get.`,
  ];
  if (input.reviewInvite) {
    body.push(`In a couple of weeks Trustpilot may email you to ask what you think of SQL Quest. It's entirely optional, and an honest "here's what's missing" helps as much as praise.`);
  }
  const recurring = input.recurring !== false;
  const cancelLine = recurring
    ? `You can cancel any time: "Manage subscription" on your profile page in the app, or here on Stripe.`
    : null;

  const p = (html: string) => `<p style="font-size: 15px; line-height: 1.8;">${html}</p>`;
  const parts: string[] = [p(`Hi ${esc(name)},`), ...body.map((b) => p(esc(b)))];
  const textParts: string[] = [`Hi ${name},`, ...body];
  if (cancelLine) {
    parts.push(p(esc(cancelLine)));
    parts.push(`<p style="margin: 20px 0;"><a href="${esc(portal)}" data-role="portal" style="display: inline-block; background: #7c3aed; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px; padding: 12px 20px; border-radius: 8px;">Manage your plan</a></p>`);
    textParts.push(cancelLine, `Manage your plan: ${portal}`);
  }
  parts.push(p(`Göktuğ<br>Founder, SQL Quest`));
  textParts.push(`Göktuğ\nFounder, SQL Quest`);
  const text = textParts.join("\n\n");
  const html = `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
          ${parts.join("\n          ")}
        </div>`;
  return { subject, html, text };
}
