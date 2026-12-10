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
      expect(m.text).toContain('$99.00');
      expect(m.text).toContain('Thursday, December 10');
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
    expect(m.text).toContain('then $99.00 every year until you cancel');
    expect(m.text).toContain('cancel any time before Thursday, December 10 and you pay nothing');
    const monthly = trialEmail({ ...base, template: 'trial_started', planType: 'monthly', amountCents: 2900 });
    expect(monthly.text).toContain('$29.00 for a month of Pro, and then $29.00 every month');
  });
  it('the ending and started emails carry the cancel link and the reply line; the cancelled one carries neither', () => {
    for (const template of ['trial_started', 'trial_ending']) {
      const m = trialEmail({ ...base, template });
      expect(hrefs(m.html)).toEqual([PORTAL]);
      expect(m.text).toContain("reply to this email and I'll cancel it for you myself");
    }
    const c = trialEmail({ ...base, template: 'trial_cancelled' });
    expect(hrefs(c.html)).toEqual([]);
    expect(c.text).toContain('you will not be charged $99.00 on Thursday, December 10');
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
  it('trial start sends trial_started on both the matched and the pending path', () => {
    const start = webhook.indexOf('if (event.type === "checkout.session.completed")');
    const end = webhook.indexOf('if (event.type === "invoice.payment_succeeded")');
    const branch = webhook.slice(start, end);
    expect(branch).toMatch(/template: "trial_started"/);
    expect((branch.match(/await trialStartedMail\(/g) || []).length).toBe(2);
    expect(branch.indexOf('await trialStartedMail(username || null, null)')).toBeLessThan(branch.indexOf('"User not found, trial stored for later"'));
    expect(branch.indexOf('await trialStartedMail(userRecord.username')).toBeLessThan(branch.indexOf('"Trial started"'));
  });
  it('trial_will_end sends trial_ending only to a trialing subscription that is not cancelling', () => {
    const start = webhook.indexOf('if (event.type === "customer.subscription.trial_will_end")');
    expect(start).toBeGreaterThan(-1);
    const branch = webhook.slice(start, webhook.indexOf('if (event.type === "customer.subscription.updated")'));
    const guard = branch.indexOf('subscription.status !== "trialing" || subscription.cancel_at_period_end');
    expect(guard).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(branch.indexOf('template: "trial_ending"'));
  });
  it('a trial set to cancel gets trial_cancelled, only when the cancel flag flipped on', () => {
    const start = webhook.indexOf('if (event.type === "customer.subscription.updated")');
    const branch = webhook.slice(start, webhook.indexOf('if (event.type === "customer.subscription.deleted")'));
    expect(branch).toMatch(/if \(flipped && subscription\.cancel_at_period_end\) \{\s*await sendTrialEmail\(\{\s*template: "trial_cancelled"/);
  });
  it('one send per subscription per template: the dedupe reads email_events by subscription_id before sending', () => {
    const fn = webhook.slice(webhook.indexOf('async function sendTrialEmail('), webhook.indexOf('// The Stripe customer\'s own email and name'));
    const dedupe = fn.indexOf('.filter("meta->>subscription_id", "eq", subId)');
    expect(dedupe).toBeGreaterThan(-1);
    expect(dedupe).toBeLessThan(fn.indexOf('https://api.resend.com/emails'));
    expect(fn).toMatch(/resend_id: rid/);
    expect(fn).toContain('reply_to: "goktug@datrick.com"');
  });
});
