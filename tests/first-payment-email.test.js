// The thank-you on a first payment, with the Trustpilot invitation in BCC
// (2026-12-11; supabase/functions/stripe-webhook/first-payment-email.ts).
// Run, not read: the module is pure, so vitest runs what Deno runs.
// Pins: founder subject and sign-off; the email says a Trustpilot
// invitation may follow exactly when one will; the BCC is only ever
// Trustpilot's invitation domain, never for someone who opted out, never for
// an internal account; once per person ever; sent only where money first
// arrives (paid checkout, after-trial charge), never on a trial start or a
// renewal, and always after the reply; the BCC address is never logged.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  firstPaymentEmail, firstPaymentGate, safeAfsBcc, isInternalPayer, toHeader, FIRST_PAYMENT_TEMPLATE, FIRST_PAYMENT_DEDUPE_EVENTS,
} from '../supabase/functions/stripe-webhook/first-payment-email.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const webhook = fs.readFileSync(path.join(ROOT, 'supabase/functions/stripe-webhook/index.ts'), 'utf8');
const AFS = 'sqlquest.app+abc123@invite.trustpilot.com';
const base = { name: 'Sam Rivera', username: 'learner', planType: 'annual', portalUrl: null };
// A fake email_events / pro_events: rows by column, and the money rows by username.
function world({ prior = [], money = {}, priorError = false, moneyError = false } = {}) {
  const reads = [];
  return {
    reads,
    readPrior: async (col, value) => {
      reads.push(`${col}:${value}`);
      if (priorError) return { data: null, error: { message: 'boom' } };
      return { data: prior.filter(r => r[col] === value), error: null };
    },
    readMoneyRows: async (username) => {
      if (moneyError) return { data: null, error: { message: 'boom' } };
      return { data: money[username] || [], error: null };
    },
  };
}
const gateFor = (w, over = {}) => firstPaymentGate({
  username: 'learner', toEmail: 'sam@gmail.com', optOut: false, bccSecret: AFS, hasKey: true,
  currentIds: ['cs_now'], readPrior: w.readPrior, readMoneyRows: w.readMoneyRows, ...over,
});
// The row the checkout itself just wrote (metadata is stored as a JSON string).
const thisPurchase = { metadata: JSON.stringify({ stripe_session_id: 'cs_now' }) };

describe('the email', () => {
  it('names the founder in the subject and signs off as the founder', () => {
    const m = firstPaymentEmail({ ...base, reviewInvite: true });
    expect(m.subject).toMatch(/^From SQL Quest's founder — /);
    expect(m.text.trim().endsWith('Göktuğ\nFounder, SQL Quest')).toBe(true);
    expect(m.html).toContain('Göktuğ<br>Founder, SQL Quest');
    expect(m.text.startsWith('Hi Sam,')).toBe(true);
  });
  it('says Trustpilot may write exactly when the invitation rides on it', () => {
    expect(firstPaymentEmail({ ...base, reviewInvite: true }).text).toMatch(/Trustpilot may email you/);
    const without = firstPaymentEmail({ ...base, reviewInvite: false });
    expect(without.text).not.toMatch(/Trustpilot/);
    expect(without.html).not.toMatch(/Trustpilot/);
  });
  it('states the plan, a cancel route on billing.stripe.com, and never "unlimited"', () => {
    expect(firstPaymentEmail({ ...base, reviewInvite: false }).text).toContain('Your annual plan is paid');
    expect(firstPaymentEmail({ ...base, planType: 'monthly', reviewInvite: false }).text).toContain('Your monthly plan is paid');
    const m = firstPaymentEmail({ ...base, portalUrl: 'https://evil.example/x', reviewInvite: true });
    const hrefs = [...m.html.matchAll(/href="([^"]+)"/g)].map(x => x[1]);
    expect(hrefs.length).toBe(1);
    expect(hrefs[0]).toMatch(/^https:\/\/billing\.stripe\.com\//);
    expect(m.text).toContain('Manage subscription');
    expect(m.text.toLowerCase()).not.toContain('unlimited');
  });
  it('a one-time plan is not told about a subscription to cancel', () => {
    const m = firstPaymentEmail({ ...base, planType: 'lifetime', recurring: false, reviewInvite: false });
    expect(m.text).not.toContain('Manage subscription');
    expect(m.html).not.toContain('href=');
  });
  it('assumes no interview', () => {
    expect(firstPaymentEmail({ ...base, reviewInvite: true }).text.toLowerCase()).not.toContain('interview lightly');
  });
  it('never greets a guest id', () => {
    expect(firstPaymentEmail({ ...base, name: null, username: 'guest_1796306285291', reviewInvite: false }).text.startsWith('Hi there,')).toBe(true);
  });
});

describe('the BCC', () => {
  it('only Trustpilot\'s invitation domain', () => {
    expect(safeAfsBcc(AFS)).toBe(AFS);
    expect(safeAfsBcc(` ${AFS} `)).toBe(AFS);
    for (const bad of ['goktug@datrick.com', 'x@trustpilot.com', 'x@invite.trustpilot.com.evil.io', 'a@b@invite.trustpilot.com', '', null, undefined, 42]) {
      expect(safeAfsBcc(bad), String(bad)).toBeNull();
    }
  });
  it('a first payer gets the thank-you with the invitation', async () => {
    const w = world({ money: { learner: [thisPurchase] } });
    expect(await gateFor(w)).toEqual({ send: true, why: null, bcc: AFS, log: true });
  });
  it('opted out: the thank-you, never the review request', async () => {
    expect(await gateFor(world(), { optOut: true })).toEqual({ send: true, why: null, bcc: null, log: true });
  });
  it('no secret, or a bad one: the thank-you without BCC', async () => {
    expect((await gateFor(world(), { bccSecret: undefined })).bcc).toBeNull();
    expect((await gateFor(world(), { bccSecret: 'me@gmail.com' })).bcc).toBeNull();
  });
});

describe('who counts as a first payer (run against fake reads)', () => {
  it('a redelivery (an earlier row for the username) sends nothing', async () => {
    for (const event of FIRST_PAYMENT_DEDUPE_EVENTS) {
      const w = world({ prior: [{ username: 'learner', email: 'x@y.z', event }] });
      expect(await gateFor(w), event).toMatchObject({ send: false, why: 'already_handled', log: false });
    }
  });
  it('the same address under another username (a guest who registered) sends nothing', async () => {
    const w = world({ prior: [{ username: 'guest_1', email: 'sam@gmail.com' }] });
    expect(await gateFor(w)).toMatchObject({ send: false, why: 'already_handled' });
    expect(w.reads).toEqual(['username:learner', 'email:sam@gmail.com']);
  });
  it('a returning payer (money for another session or invoice) is not thanked for joining', async () => {
    const earlier = { metadata: JSON.stringify({ invoice_id: 'in_old' }) };
    const w = world({ money: { learner: [thisPurchase, earlier] } });
    expect(await gateFor(w)).toEqual({ send: false, why: 'prior_payer', bcc: null, log: true });
    const old = { metadata: {} };   // an early row with no ids is earlier money too
    expect((await gateFor(world({ money: { learner: [old] } }))).why).toBe('prior_payer');
  });
  it('the current payment\'s own row (session or invoice) does not count as earlier', async () => {
    const own = { metadata: { invoice_id: 'in_now' } };
    expect((await gateFor(world({ money: { learner: [own] } }), { currentIds: [null, 'in_now'] })).send).toBe(true);
  });
  it('an earlier $0 (100% coupon) checkout is not earlier money', async () => {
    const free = { metadata: JSON.stringify({ stripe_session_id: 'cs_free', amount_cents: 0 }) };
    expect((await gateFor(world({ money: { learner: [free, thisPurchase] } }))).send).toBe(true);
  });
  it('opt-out on any matching row counts (two rows can share an address)', () => {
    const fn = webhook.slice(webhook.indexOf('async function optOutFor'), webhook.indexOf("// The Stripe customer's own email"));
    expect(fn).toContain('["data->>email", addr]');
    expect(fn).toContain('.some(');
    expect(fn).toContain('toLowerCase()');
  });
  it('a failed read sends nothing and writes nothing', async () => {
    expect(await gateFor(world({ priorError: true }))).toMatchObject({ send: false, why: 'read_failed', log: false });
    expect(await gateFor(world({ moneyError: true }))).toMatchObject({ send: false, why: 'read_failed', log: false });
  });
  it('internal accounts: nothing and no row; no address: a row; no key: nothing, no row', async () => {
    expect(await gateFor(world(), { username: 'test2' })).toMatchObject({ send: false, why: 'internal', log: false });
    expect(await gateFor(world(), { toEmail: 'goktug@datrick.com' })).toMatchObject({ send: false, why: 'internal' });
    expect(await gateFor(world(), { toEmail: null })).toMatchObject({ send: false, why: 'no_address', log: true });
    expect(await gateFor(world(), { hasKey: false })).toMatchObject({ send: false, why: 'no_key', log: false });
    expect(isInternalPayer('fabletest9', 'x@gmail.com')).toBe(true);
    expect(isInternalPayer('learner', 'learner@gmail.com')).toBe(false);
  });
  it('the To header carries a plain cardholder name, nothing else', () => {
    expect(toHeader('Sam Rivera', 'sam@gmail.com')).toBe('"Sam Rivera" <sam@gmail.com>');
    expect(toHeader('Evil" <x@y.z>', 'sam@gmail.com')).toBe('sam@gmail.com');
    expect(toHeader(null, 'sam@gmail.com')).toBe('sam@gmail.com');
  });
});

describe('the webhook sends it where money first arrives, and only there', () => {
  const sources = [...webhook.matchAll(/sendFirstPaymentEmail\(\{[\s\S]*?source: "(\w+)",/g)].map(m => m[1]);
  it('every path where money first arrives calls it', () => {
    expect(sources.sort()).toEqual(['after_trial', 'after_trial', 'checkout', 'pending_checkout', 'unapplied']);
  });
  it('every call runs after the reply', () => {
    const before = [...webhook.matchAll(/(.{0,40})sendFirstPaymentEmail\(\{/g)].map(m => m[1]);
    expect(before.length).toBe(5);
    for (const b of before) expect(b).toMatch(/afterReply\((async )?\(\) => $/);
  });
  it('never on a trial start: the checkout call comes after the trial branch returned', () => {
    const trialReturn = webhook.indexOf('return new Response("Trial started"');
    const checkoutCall = webhook.indexOf('source: "checkout",');
    expect(trialReturn).toBeGreaterThan(0);
    expect(checkoutCall).toBeGreaterThan(trialReturn);
    expect(checkoutCall).toBeLessThan(webhook.indexOf('return new Response("Pro activated"'));
  });
  it('money only: both checkout calls sit under amount_total > 0', () => {
    for (const src of ['checkout', 'pending_checkout']) {
      const at = webhook.indexOf(`source: "${src}",`);
      const guard = webhook.lastIndexOf('if ((session.amount_total ?? 0) > 0) {', at);
      expect(guard, src).toBeGreaterThan(0);
      expect(at - guard, src).toBeLessThan(900);
    }
  });
  it('never on a renewal: no call between the renewal row and the branch reply', () => {
    const renewal = webhook.indexOf('logProEvent("pro_renewal_completed"');
    const reply = webhook.indexOf('return new Response(afterTrial ?', renewal);
    expect(renewal).toBeGreaterThan(0);
    expect(webhook.slice(renewal, reply)).not.toContain('sendFirstPaymentEmail');
  });
  it('the unapplied branch sends only for a trial\'s purchase', () => {
    const at = webhook.indexOf('source: "unapplied",');
    expect(webhook.lastIndexOf('if (afterTrial) {', at)).toBeGreaterThan(webhook.lastIndexOf('unappliedPaymentRow({', at));
  });
  it('a claim row is written before the mail call', () => {
    const fn = webhook.slice(webhook.indexOf('async function sendFirstPaymentEmail'), webhook.indexOf('async function optOutFor'));
    expect(fn.indexOf('event: "sending"')).toBeGreaterThan(0);
    expect(fn.indexOf('event: "sending"')).toBeLessThan(fn.indexOf('fetch("https://api.resend.com/emails"'));
    expect(FIRST_PAYMENT_DEDUPE_EVENTS).toEqual(expect.arrayContaining(['sent', 'not_sent', 'sending', 'send_failed']));
    expect(FIRST_PAYMENT_TEMPLATE).toBe('first_payment_thanks');
  });
  it('the Trustpilot address is never written to email_events', () => {
    const fn = webhook.slice(webhook.indexOf('async function sendFirstPaymentEmail'), webhook.indexOf('async function optOutFor'));
    const meta = fn.slice(fn.indexOf('const meta = {'), fn.indexOf('};', fn.indexOf('const meta = {')));
    expect(meta.replace('!!decision.bcc', '')).not.toContain('decision.bcc');
    expect(meta).toContain('trustpilot_invite: !!decision.bcc');
    expect(webhook).not.toMatch(/invite\.trustpilot\.com/);
  });
});
