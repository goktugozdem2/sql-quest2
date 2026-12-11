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
  firstPaymentEmail, firstPaymentDecision, safeAfsBcc, isInternalPayer, FIRST_PAYMENT_TEMPLATE,
} from '../supabase/functions/stripe-webhook/first-payment-email.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const webhook = fs.readFileSync(path.join(ROOT, 'supabase/functions/stripe-webhook/index.ts'), 'utf8');
const AFS = 'sqlquest.app+abc123@invite.trustpilot.com';
const base = { name: 'Sam Rivera', username: 'learner', planType: 'annual', portalUrl: null };
const okDecision = { username: 'learner', toEmail: 'sam@gmail.com', optOut: false, alreadyHandled: false, bccSecret: AFS, hasKey: true };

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
  it('a customer gets the thank-you with the invitation', () => {
    expect(firstPaymentDecision(okDecision)).toEqual({ send: true, why: null, bcc: AFS, log: true });
  });
  it('opted out: the thank-you, never the review request', () => {
    expect(firstPaymentDecision({ ...okDecision, optOut: true })).toEqual({ send: true, why: null, bcc: null, log: true });
  });
  it('no secret, or a bad one: the thank-you without BCC', () => {
    expect(firstPaymentDecision({ ...okDecision, bccSecret: undefined }).bcc).toBeNull();
    expect(firstPaymentDecision({ ...okDecision, bccSecret: 'me@gmail.com' }).bcc).toBeNull();
  });
  it('once per person ever; internal accounts never; no address or key is logged', () => {
    expect(firstPaymentDecision({ ...okDecision, alreadyHandled: true })).toMatchObject({ send: false, why: 'already_handled', log: false });
    expect(firstPaymentDecision({ ...okDecision, username: 'test2' })).toMatchObject({ send: false, why: 'internal', log: false });
    expect(firstPaymentDecision({ ...okDecision, toEmail: 'goktug@datrick.com' })).toMatchObject({ send: false, why: 'internal' });
    expect(firstPaymentDecision({ ...okDecision, toEmail: null })).toMatchObject({ send: false, why: 'no_address', log: true });
    expect(firstPaymentDecision({ ...okDecision, hasKey: false })).toMatchObject({ send: false, why: 'no_key', log: true });
    expect(isInternalPayer('fabletest9', 'x@gmail.com')).toBe(true);
    expect(isInternalPayer('learner', 'learner@gmail.com')).toBe(false);
  });
});

describe('the webhook sends it where money first arrives, and only there', () => {
  const calls = [...webhook.matchAll(/sendFirstPaymentEmail\(\{[\s\S]*?source: "(\w+)"/g)].map(m => m[1]);
  it('two call sites: the paid checkout and the after-trial charge', () => {
    expect(calls.sort()).toEqual(['after_trial', 'checkout']);
  });
  it('every call runs after the reply', () => {
    const raw = [...webhook.matchAll(/(.{0,40})sendFirstPaymentEmail\(\{/g)].map(m => m[1]);
    expect(raw.length).toBe(2);
    for (const before of raw) expect(before).toMatch(/afterReply\(\(\) => $/);
  });
  it('the checkout call sits after the trial branch has returned (never on a trial start)', () => {
    const trialReturn = webhook.indexOf('return new Response("Trial started"');
    const checkoutCall = webhook.indexOf('source: "checkout",');
    const proActivated = webhook.indexOf('return new Response("Pro activated"');
    expect(trialReturn).toBeGreaterThan(0);
    expect(checkoutCall).toBeGreaterThan(trialReturn);
    expect(checkoutCall).toBeLessThan(proActivated);
  });
  it('the after-trial call sits in the conversion branch, not the renewal one', () => {
    const conv = webhook.indexOf('// The trial\'s money. This is the ONE purchase row');
    const call = webhook.indexOf('source: "after_trial",');
    const renewal = webhook.indexOf('logProEvent("pro_renewal_completed"');
    expect(conv).toBeGreaterThan(0);
    expect(call).toBeGreaterThan(conv);
    expect(call).toBeLessThan(renewal);
  });
  it('dedupes on sent and not_sent by username and by address', () => {
    const fn = webhook.slice(webhook.indexOf('async function sendFirstPaymentEmail'), webhook.indexOf('async function readCustomer'));
    expect(fn).toContain('.eq("template", FIRST_PAYMENT_TEMPLATE)');
    expect(fn).toContain('["username", opts.username], ["email", to]');
    expect(fn).toContain('.in("event", ["sent", "not_sent"])');
    expect(FIRST_PAYMENT_TEMPLATE).toBe('first_payment_thanks');
  });
  it('the Trustpilot address is never written to email_events', () => {
    const fn = webhook.slice(webhook.indexOf('async function sendFirstPaymentEmail'), webhook.indexOf('async function readCustomer'));
    const meta = fn.slice(fn.indexOf('const meta = {'), fn.indexOf('};', fn.indexOf('const meta = {')));
    // The one mention is the boolean; the address itself never.
    expect(meta.replace('!!decision.bcc', '')).not.toContain('decision.bcc');
    expect(meta).toContain('trustpilot_invite: !!decision.bcc');
    expect(webhook).not.toMatch(/invite\.trustpilot\.com/);
  });
});
