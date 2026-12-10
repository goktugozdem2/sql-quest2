// The three trial emails (2026-12-10). A trial collects a card and charges it
// seven days later. Until this date nothing automatic told the person anything
// between the checkout page and the charge: no confirmation, no reminder, no
// word when they cancelled — only what the founder found time to write by
// hand. On 2026-12-10 an annual trial converted to $99 for someone who had
// opened "Manage subscription" a minute after starting it and never finished
// Stripe's login-code page; she had the date and the amount only from two
// hand-written founder emails. Founder's rule: prestige comes first — nobody
// is charged by surprise, whether or not the founder has time that week.
//
//   trial_started    on checkout.session.completed for a trialing subscription.
//                    Visa's rule for a trial of 7 days or less: the signup
//                    confirmation carries the price, the date of the first
//                    charge, and a simple way to cancel.
//   trial_ending     on customer.subscription.trial_will_end (Stripe sends it
//                    three days before the trial ends), unless the person has
//                    already cancelled.
//   trial_cancelled  on customer.subscription.updated when a trialing
//                    subscription is set to cancel: "you will not be charged".
//
// Transactional, about money the person is about to be charged: no
// emailOptOut check, no unsubscribe footer — the payment_failed email's rule.
// Pure, no imports, so tests/trial-emails.test.js runs it under vitest and the
// function runs it under Deno (the payment-failed-email.ts way).

export const TRIAL_EMAIL_TEMPLATES = ["trial_started", "trial_ending", "trial_cancelled"] as const;
export type TrialEmailTemplate = typeof TRIAL_EMAIL_TEMPLATES[number];

const DEFAULT_PORTAL = "https://billing.stripe.com/p/login/eVq6oI9WN11G31I9YodMI00";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as Record<string, string>
)[c]);

// The date a person is told. A charge at 23:00 UTC on the 10th is already the
// 11th in Sydney and still the 10th in Chicago. "Cancel before December 10"
// must never give anyone more time than they have, so the day is read in the
// EARLIEST time zone on the map (UTC-12): the stated day is never later than
// the charge's local day anywhere.
export function chargeDayLabel(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  // UTC-12 by arithmetic, not by an IANA zone name: no dependency on the
  // runtime's time-zone data, and a missing zone can never throw here.
  const d = new Date(t - 12 * 3600 * 1000);
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function priceLabel(amountCents: unknown, currency: unknown): string | null {
  const cents = Number(amountCents);
  if (!Number.isFinite(cents) || cents <= 0) return null;
  const cur = String(currency || "usd").toUpperCase();
  const n = (cents / 100).toFixed(2);
  return cur === "USD" ? `$${n}` : `${n} ${cur}`;
}

// A greeting never says "Hi guest_1796306285291". The cardholder's first name
// when Stripe has one, then a real username, then "there".
export function greetingName(cardholderName: unknown, username: unknown): string {
  const first = typeof cardholderName === "string" ? cardholderName.trim().split(/\s+/)[0] : "";
  if (first && first.length <= 40 && /^[\p{L}][\p{L}'’.-]*$/u.test(first)) {
    return first.charAt(0).toUpperCase() + first.slice(1);
  }
  if (typeof username === "string" && username && !/^guest/i.test(username) && username.length <= 40) return username;
  return "there";
}

export function safePortalUrl(url: unknown): string {
  return typeof url === "string" && /^https:\/\/billing\.stripe\.com\/[A-Za-z0-9/_-]+$/.test(url) ? url : DEFAULT_PORTAL;
}

export type TrialEmailInput = {
  template: TrialEmailTemplate;
  name?: string | null;            // cardholder name from Stripe
  username?: string | null;
  planType?: string | null;        // "annual" | "monthly"
  amountCents?: number | null;     // the plan's price, what recurs
  firstAmountCents?: number | null; // the first charge when a discount changes it
  discountDuration?: string | null; // the coupon's duration: once | repeating | forever
  daysLeft?: number | null;         // whole days to the trial end (trial_ending)
  currency?: string | null;
  trialEndIso?: string | null;
  portalUrl?: string | null;
};

// null when the facts the email states are missing — an email that cannot
// say the amount and the date is not sent at all (the caller logs it).
export function trialEmail(input: TrialEmailInput): { subject: string; html: string; text: string } | null {
  // The cancel deadline is the only day stated. A charge day read in UTC-12
  // is a day early for most of the world, so it is never said as "the day
  // Stripe charges"; it is said as the day to cancel before.
  const day = chargeDayLabel(input.trialEndIso);
  const price = priceLabel(input.amountCents, input.currency);
  const firstGiven = input.firstAmountCents !== undefined && input.firstAmountCents !== null;
  const first = firstGiven ? priceLabel(input.firstAmountCents, input.currency) : price;
  // A discount that makes the first charge $0 (or unreadable) is not a charge
  // this email can describe truthfully; the caller logs it, nothing is sent.
  if (!day || !price || !first) return null;
  const annual = input.planType === "annual";
  const period = annual ? "year" : "month";
  const portal = safePortalUrl(input.portalUrl);
  const name = greetingName(input.name, input.username);
  // What recurs depends on the coupon: once → the plan price from the second
  // charge; forever → the discounted price every time; repeating, or a
  // duration we could not read → the plan price only "once the discount
  // ends", never a date we do not know.
  let what: string;
  if (first === price) {
    what = `Stripe will charge ${price} for a ${period} of Pro, and then ${price} every ${period} until you cancel`;
  } else if (input.discountDuration === "forever") {
    what = `Stripe will charge ${first} for a ${period} of Pro, and then ${first} every ${period} until you cancel`;
  } else if (input.discountDuration === "once") {
    what = `Stripe will charge ${first} for your first ${period} of Pro, and then ${price} every ${period} until you cancel`;
  } else {
    what = `Stripe will charge ${first} for your first ${period} of Pro; once the discount ends, ${price} every ${period} until you cancel`;
  }
  const NUM = ["", "one", "two", "three", "four", "five", "six", "seven"];
  const dl = Number(input.daysLeft);
  const endsIn = Number.isInteger(dl) && dl === 1 ? "tomorrow"
    : Number.isInteger(dl) && dl >= 2 && dl <= 7 ? `in ${NUM[dl]} days` : "soon";

  let subject: string;
  let body: string[];
  let button: string | null = "Cancel or manage your plan";

  if (input.template === "trial_started") {
    subject = "From SQL Quest's founder — your free week of Pro has started";
    body = [
      `I'm Göktuğ, and I build SQL Quest. Your free week of Pro started today. I'm writing so the terms are in your inbox and not only on the checkout page.`,
      `Nothing is charged during the free week. When it ends, ${what}.`,
      `If Pro isn't for you, cancel before ${day} and you pay nothing. Pro stays open to the end of the week either way.`,
    ];
  } else if (input.template === "trial_ending") {
    subject = `From SQL Quest's founder — your free week ends ${endsIn}`;
    body = [
      `I'm Göktuğ, and I build SQL Quest. A short note so nothing comes as a surprise: your free week of Pro ends ${endsIn}. When it does, ${what}.`,
      `If you want to keep Pro, there's nothing to do. If you don't, cancel before ${day} and you won't be charged anything.`,
    ];
  } else {
    subject = "From SQL Quest's founder — you won't be charged";
    button = null;
    body = [
      `I'm Göktuğ, and I build SQL Quest. Your cancellation went through: your free week of Pro will not turn into a paid plan, and you will not be charged.`,
      `Pro stays open until the free week ends. Your progress, your Skillmap and the free part of SQL Quest stay yours after that.`,
      `If you have a minute, I'd like to know one thing: what was missing? Just reply, it comes straight to me.`,
    ];
  }

  const replyLine = input.template === "trial_cancelled"
    ? null
    : "Or just reply to this email and I'll cancel it for you myself, the same day. It comes straight to me.";

  const p = (html: string) => `<p style="font-size: 15px; line-height: 1.8;">${html}</p>`;
  const parts: string[] = [p(`Hi ${esc(name)},`), ...body.map((b) => p(esc(b)))];
  const textParts: string[] = [`Hi ${name},`, ...body];
  if (button) {
    parts.push(`<p style="margin: 20px 0;"><a href="${esc(portal)}" data-role="portal" style="display: inline-block; background: #7c3aed; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px; padding: 12px 20px; border-radius: 8px;">${esc(button)}</a></p>`);
    parts.push(p(`Stripe will ask for this email address and send you a one-time code.`));
    textParts.push(`${button}: ${portal}`, `Stripe will ask for this email address and send you a one-time code.`);
  }
  if (replyLine) { parts.push(p(esc(replyLine))); textParts.push(replyLine); }
  parts.push(p(`Göktuğ<br>Founder, SQL Quest`));
  textParts.push(`Göktuğ\nFounder, SQL Quest`);

  const html = `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2937;">
          ${parts.join("\n          ")}
        </div>`;
  return { subject, html, text: textParts.join("\n\n") };
}

// The amount a trial will charge, read from the subscription itself (the
// checkout's amount_total is 0 for a trial). unit_amount × quantity of the
// first item; null when Stripe's object does not carry it.
export function subscriptionCharge(sub: unknown): { amountCents: number | null; currency: string | null; interval: string | null } {
  const item = (sub as { items?: { data?: Array<{ price?: { unit_amount?: number | null; currency?: string; recurring?: { interval?: string } | null }; quantity?: number | null }> } } | null)?.items?.data?.[0];
  const unit = item?.price?.unit_amount;
  const qty = Number(item?.quantity ?? 1) || 1;
  return {
    amountCents: typeof unit === "number" && unit > 0 ? unit * qty : null,
    currency: item?.price?.currency || null,
    interval: item?.price?.recurring?.interval || null,
  };
}
