// The three trial emails (2026-12-10; supabase/functions/stripe-webhook/trial-email.ts).
// Run, not read: the module is pure and import-free, so vitest runs what Deno runs.
// Pins: every email states the amount and the charge day, or is not sent; the
// stated day is never later than the charge's local day anywhere on earth; the
// subject names the founder; the sign-off is Göktuğ / Founder, SQL Quest; the
// cancel link is billing.stripe.com only; a guest id is never a greeting; and
// the webhook sends each template once per subscription, never a reminder to
// someone who already cancelled.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  trialEmail, chargeDayLabel, priceLabel, greetingName, safePortalUrl, subscriptionCharge, TRIAL_EMAIL_TEMPLATES,
} from '../supabase/functions/stripe-webhook/trial-email.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const webhook = fs.readFileSync(path.join(ROOT, 'supabase/functions/stripe-webhook/index.ts'), 'utf8');
const PORTAL = 'https://billing.stripe.com/p/login/eVq6oI9WN11G31I9YodMI00';
const base = {
  name: 'Sam Rivera', username: 'learner', planType: 'annual', amountCents: 9900, currency: 'usd',
  trialEndIso: '2026-12-10T14:32:05.000Z', portalUrl: PORTAL,
};
const hrefs = html => [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);

describe('every email states the amount and the day, or is not sent', () => {
  for (const template of TRIAL_EMAIL_TEMPLATES) {
    it(`${template}: amount, day, founder subject, sign-off`, () => {
      const m = trialEmail({ ...base, template });
      expect(m).not.toBeNull();
      expect(m.subject).toMatch(/^From SQL Quest's founder — /);
      if (template !== 'trial_cancelled') expect(m.text).toContain('$99.00');
      if (template !== 'trial_cancelled') expect(m.text).toContain('cancel before Thursday, December 10');
      expect(m.text.trim().endsWith('Göktuğ\nFounder, SQL Quest')).toBe(true);
      expect(m.html).toContain('Göktuğ<br>Founder, SQL Quest');
      expect(m.text.startsWith('Hi Sam,')).toBe(true);
    });
    it(`${template}: missing amount or date → null (nothing sent)`, () => {
      expect(trialEmail({ ...base, template, amountCents: null })).toBeNull();
      expect(trialEmail({ ...base, template, amountCents: 0 })).toBeNull();
      expect(trialEmail({ ...base, template, trialEndIso: null })).toBeNull();
      expect(trialEmail({ ...base, template, trialEndIso: 'not a date' })).toBeNull();
    });
  }
  it('the started email says what recurs and that cancelling first costs nothing', () => {
    const m = trialEmail({ ...base, template: 'trial_started' });
    expect(m.text).toContain('Stripe will charge $99.00 for a year of Pro, and then $99.00 every year until you cancel');
    expect(m.text).toContain('cancel before Thursday, December 10 and you pay nothing');
    const monthly = trialEmail({ ...base, template: 'trial_started', planType: 'monthly', amountCents: 2900 });
    expect(monthly.text).toContain('$29.00 for a month of Pro, and then $29.00 every month');
  });
  it('the stated day is only ever the day to cancel before, never "the day Stripe charges"', () => {
    for (const template of TRIAL_EMAIL_TEMPLATES) {
      const m = trialEmail({ ...base, template });
      expect(m.text, template).not.toMatch(/on (Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day, \w+ \d+,? (Stripe|that day)/);
      expect(m.text, template).not.toContain('that day Stripe');
      expect(m.subject, template).not.toMatch(/December/);
    }
  });
  it('a discount: what recurs follows the coupon; a $0 or unknown first charge sends nothing', () => {
    const once = trialEmail({ ...base, template: 'trial_started', firstAmountCents: 4950, discountDuration: 'once' });
    expect(once.text).toContain('Stripe will charge $49.50 for your first year of Pro, and then $99.00 every year until you cancel');
    const forever = trialEmail({ ...base, template: 'trial_started', firstAmountCents: 4950, discountDuration: 'forever' });
    expect(forever.text).toContain('Stripe will charge $49.50 for a year of Pro, and then $49.50 every year until you cancel');
    for (const dur of ['repeating', null, undefined]) {
      const m = trialEmail({ ...base, template: 'trial_ending', planType: 'monthly', amountCents: 2900, firstAmountCents: 1450, discountDuration: dur });
      expect(m.text, String(dur)).toContain('Stripe will charge $14.50 for your first month of Pro; once the discount ends, $29.00 every month until you cancel');
    }
    expect(trialEmail({ ...base, template: 'trial_started', firstAmountCents: 0 })).toBeNull();
    expect(trialEmail({ ...base, template: 'trial_ending', firstAmountCents: 0 })).toBeNull();
  });
  it('the reminder says how many days are left, never a hard-coded three', () => {
    expect(trialEmail({ ...base, template: 'trial_ending', daysLeft: 3 }).subject).toBe("From SQL Quest's founder — your free week ends in three days");
    expect(trialEmail({ ...base, template: 'trial_ending', daysLeft: 1 }).text).toContain('ends tomorrow');
    expect(trialEmail({ ...base, template: 'trial_ending', daysLeft: 0 }).text).toContain('ends soon');
    expect(trialEmail({ ...base, template: 'trial_ending' }).subject).toBe("From SQL Quest's founder — your free week ends soon");
  });
  it('the ending and started emails carry the cancel link and the reply line; the cancelled one carries neither', () => {
    for (const template of ['trial_started', 'trial_ending']) {
      const m = trialEmail({ ...base, template });
      expect(hrefs(m.html)).toEqual([PORTAL]);
      expect(m.text).toContain("reply to this email and I'll cancel it for you myself");
    }
    const c = trialEmail({ ...base, template: 'trial_cancelled' });
    expect(hrefs(c.html)).toEqual([]);
    expect(c.text).toContain('you will not be charged.');
    expect(c.text).not.toContain('ever after');
  });
  it('escapes a hostile cardholder name instead of rendering it', () => {
    const m = trialEmail({ ...base, template: 'trial_started', name: '<img src=x>', username: 'guest_123' });
    expect(m.html).not.toContain('<img');
    expect(m.text.startsWith('Hi there,')).toBe(true);
  });
});

describe('the stated day never gives anyone more time than they have', () => {
  it('a 23:30 UTC charge is stated as that UTC day, not the next (already the next day in Sydney)', () => {
    expect(chargeDayLabel('2026-12-10T23:30:00Z')).toBe('Thursday, December 10');
  });
  it('a 05:00 UTC charge is stated as the PREVIOUS day (still the 9th in Honolulu and Chicago)', () => {
    expect(chargeDayLabel('2026-12-10T05:00:00Z')).toBe('Wednesday, December 9');
  });
  it('for every hour of the day, the stated day is ≤ the local day of the charge in every UTC offset −12…+14', () => {
    for (let h = 0; h < 24; h++) {
      const iso = `2026-12-10T${String(h).padStart(2, '0')}:15:00Z`;
      const stated = chargeDayLabel(iso).match(/December (\d+)/)[1];
      for (let off = -12; off <= 14; off++) {
        const local = new Date(Date.parse(iso) + off * 3600e3).getUTCDate();
        expect(Number(stated), `${iso} at UTC${off >= 0 ? '+' : ''}${off}`).toBeLessThanOrEqual(local);
      }
    }
  });
});

describe('small pieces', () => {
  it('price label', () => {
    expect(priceLabel(9900, 'usd')).toBe('$99.00');
    expect(priceLabel(3900, 'USD')).toBe('$39.00');
    expect(priceLabel(9900, 'eur')).toBe('99.00 EUR');
    expect(priceLabel(0, 'usd')).toBeNull();
    expect(priceLabel('x', 'usd')).toBeNull();
  });
  it('greeting: cardholder first name, then a real username, never a guest id', () => {
    expect(greetingName('sara mierow', 'zowie')).toBe('Sara');
    expect(greetingName('', 'zowie')).toBe('zowie');
    expect(greetingName(null, 'guest_1796306285291')).toBe('there');
    expect(greetingName('12345', null)).toBe('there');
  });
  it('the cancel link is billing.stripe.com only', () => {
    expect(safePortalUrl(PORTAL)).toBe(PORTAL);
    for (const bad of [null, '', 'https://evil.example/p', 'https://billing.stripe.com.evil.example/p', 'http://billing.stripe.com/p/login/x', 'javascript:alert(1)', 'https://billing.stripe.com/p/"><script>']) {
      expect(safePortalUrl(bad), String(bad)).toBe(PORTAL);
    }
  });
  it('the charge is read from the subscription (a trial checkout carries $0)', () => {
    const sub = { items: { data: [{ price: { unit_amount: 9900, currency: 'usd', recurring: { interval: 'year' } }, quantity: 1 }] } };
    expect(subscriptionCharge(sub)).toEqual({ amountCents: 9900, currency: 'usd', interval: 'year' });
    expect(subscriptionCharge(null).amountCents).toBeNull();
    expect(subscriptionCharge({ items: { data: [{ price: { unit_amount: 0 } }] } }).amountCents).toBeNull();
  });
});

describe('the webhook sends them, once each, only when right', () => {
  it('trial start sends trial_started on both the matched and the pending path, each inside `if (isTrial)`', () => {
    const start = webhook.indexOf('if (event.type === "checkout.session.completed")');
    const end = webhook.indexOf('if (event.type === "invoice.payment_succeeded")');
    const branch = webhook.slice(start, end);
    expect(branch).toMatch(/template: "trial_started"/);
    expect((branch.match(/await afterReply\(\(\) => trialStartedMail\(/g) || []).length).toBe(2);
    // Each call sits in an `if (isTrial) {` block that returns before the paid path.
    const blocks = [...branch.matchAll(/if \(isTrial\) \{([\s\S]*?)return new Response\("([^"]+)"/g)];
    const calls = blocks.filter(b => b[1].includes('trialStartedMail(')).map(b => b[2]);
    expect(calls.sort()).toEqual(['Trial started', 'User not found, trial stored for later']);
    // The paid path (after the trial block) never mails a trial note.
    const paid = branch.slice(branch.indexOf('Successfully activated Pro'));
    expect(paid).not.toContain('trialStartedMail');
  });
  it('trial_will_end sends trial_ending only to a trialing subscription that is not cancelling', () => {
    const start = webhook.indexOf('if (event.type === "customer.subscription.trial_will_end")');
    expect(start).toBeGreaterThan(-1);
    const branch = webhook.slice(start, webhook.indexOf('if (event.type === "customer.subscription.updated")'));
    const fresh = branch.indexOf('await stripe.subscriptions.retrieve(snapshot.id)');
    const guard = branch.indexOf('subscription.status !== "trialing" || subscription.cancel_at_period_end || subscription.cancel_at');
    expect(fresh).toBeGreaterThan(-1);
    expect(guard).toBeGreaterThan(fresh);
    expect(branch.slice(guard, guard + 200)).toContain('subscription.trial_end * 1000 < Date.now()');
    expect(guard).toBeLessThan(branch.indexOf('template: "trial_ending"'));
  });
  it('a trial set to cancel gets trial_cancelled, only when the cancel flag flipped on', () => {
    const start = webhook.indexOf('if (event.type === "customer.subscription.updated")');
    const branch = webhook.slice(start, webhook.indexOf('if (event.type === "customer.subscription.deleted")'));
    expect(branch).toMatch(/if \(flipped && subscription\.cancel_at_period_end\) \{\s*await afterReply\(async \(\) => \{\s*const cust = await readCustomer\(customerId\);\s*await sendTrialEmail\(\{\s*template: "trial_cancelled"/);
  });
  it('a trial cancelled outright (subscription.deleted inside the trial, not for non-payment) gets trial_cancelled', () => {
    const start = webhook.indexOf('if (event.type === "customer.subscription.deleted")');
    const branch = webhook.slice(start, webhook.indexOf('if (event.type === "charge.refunded")'));
    const gate = branch.indexOf('if (!endedForNonPayment && endedAt && subscription.trial_end && endedAt < subscription.trial_end - 3600)');
    expect(gate).toBeGreaterThan(-1);
    expect(branch.slice(gate, gate + 400)).toContain('template: "trial_cancelled"');
  });
  it('a discounted first charge is priced from Stripe\'s upcoming invoice, or not stated at all', () => {
    const fn = webhook.slice(webhook.indexOf('async function firstChargeCents('), webhook.indexOf('// A person\'s money rows from this webhook'));
    expect(fn).toContain('stripe.invoices.retrieveUpcoming({ subscription: sub.id })');
    expect(fn).toMatch(/catch \(_\) \{\s*return 0;/);
    expect(webhook).toContain('firstAmountCents,');
    // The cancel note never prices an upcoming invoice (a cancelled
    // subscription has none; a failed read would block the note for good).
    expect(webhook).toContain('const firstAmountCents = opts.template === "trial_cancelled" ? null : await firstChargeCents(opts.subscription);');
    expect(fn).toMatch(/Promise\.race\(\[\s*stripe\.invoices\.retrieveUpcoming/);
    expect(webhook).toContain('signal: AbortSignal.timeout(5000)');
  });
  it('one send per subscription per template: the dedupe reads email_events by subscription_id before sending', () => {
    const fn = webhook.slice(webhook.indexOf('async function sendTrialEmail('), webhook.indexOf('// A person\'s money rows from this webhook'));
    const dedupe = fn.indexOf('.filter("meta->>subscription_id", "eq", subId)');
    expect(dedupe).toBeGreaterThan(-1);
    expect(dedupe).toBeLessThan(fn.indexOf('https://api.resend.com/emails'));
    expect(fn).toMatch(/resend_id: rid/);
    expect(fn).toContain('reply_to: "goktug@datrick.com"');
  });
  it('every trial email runs after the reply: no sendTrialEmail or trialStartedMail is awaited outside afterReply', () => {
    const helper = webhook.slice(webhook.indexOf('function afterReply('), webhook.indexOf('// The trial emails (./trial-email.ts'));
    expect(helper).toContain('rt.waitUntil(run())');
    expect(helper).toMatch(/task\(\)\.catch\(/);
    // Strip the afterReply(...) bodies; nothing that sends a trial email may remain awaited.
    const outside = webhook
      .replace(/await afterReply\(\(\) => trialStartedMail\([^)]*\)\);/g, '')
      .replace(/await afterReply\(async \(\) => \{[\s\S]*?\n\s*\}\);/g, '');
    expect(outside).not.toMatch(/await sendTrialEmail\(/);
    expect(outside).not.toMatch(/await trialStartedMail\(/);
    expect(outside).not.toMatch(/await readCustomer\(/);
  });
});
