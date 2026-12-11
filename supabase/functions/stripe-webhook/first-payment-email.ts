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

// What the sender does, decided in one place: send or not (and why not), and
// whether the Trustpilot address goes in BCC.
export function firstPaymentDecision(input: {
  username: string | null;
  toEmail: string | null;
  optOut: boolean;
  alreadyHandled: boolean;
  bccSecret: string | null | undefined;
  hasKey: boolean;
}): { send: boolean; why: string | null; bcc: string | null; log: boolean } {
  if (input.alreadyHandled) return { send: false, why: "already_handled", bcc: null, log: false };
  if (isInternalPayer(input.username, input.toEmail)) return { send: false, why: "internal", bcc: null, log: false };
  if (!input.toEmail) return { send: false, why: "no_address", bcc: null, log: true };
  if (!input.hasKey) return { send: false, why: "no_key", bcc: null, log: true };
  return { send: true, why: null, bcc: input.optOut ? null : safeAfsBcc(input.bccSecret), log: true };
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
}): { subject: string; html: string; text: string } {
  const name = greetingName(input.name, input.username);
  const portal = safePortalUrl(input.portalUrl);
  const plan = input.planType === "annual" ? "Your annual plan" : input.planType === "monthly" ? "Your monthly plan" : "Your plan";
  const subject = "From SQL Quest's founder — thank you for joining Pro";
  const body: string[] = [
    `I'm Göktuğ, and I build SQL Quest. ${plan} is paid and Pro is open: every challenge in the bank, the timed mock interviews, and more help from the AI tutor. Thank you. I don't take a paid plan from someone preparing for an interview lightly.`,
    `If something is broken, missing or not worth the money, reply and tell me. It comes straight to me, and it's the email I most want to get.`,
  ];
  if (input.reviewInvite) {
    body.push(`In a couple of weeks Trustpilot may email you to ask what you think of SQL Quest. It's entirely optional, and an honest "here's what's missing" helps as much as praise.`);
  }
  const cancelLine = `You can cancel any time: "Manage subscription" on your profile page in the app, or here on Stripe.`;

  const p = (html: string) => `<p style="font-size: 15px; line-height: 1.8;">${html}</p>`;
  const parts: string[] = [p(`Hi ${esc(name)},`), ...body.map((b) => p(esc(b))), p(esc(cancelLine))];
  parts.push(`<p style="margin: 20px 0;"><a href="${esc(portal)}" data-role="portal" style="display: inline-block; background: #7c3aed; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px; padding: 12px 20px; border-radius: 8px;">Manage your plan</a></p>`);
  parts.push(p(`Göktuğ<br>Founder, SQL Quest`));
  const text = [`Hi ${name},`, ...body, cancelLine, `Manage your plan: ${portal}`, `Göktuğ\nFounder, SQL Quest`].join("\n\n");
  const html = `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
          ${parts.join("\n          ")}
        </div>`;
  return { subject, html, text };
}
