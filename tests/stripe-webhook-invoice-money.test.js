// The second A0 REVISE on #454 (2026-12-07): the read side broke the PR's own
// rule, "applied: false is money, not access". These run the pure halves —
// supabase/functions/stripe-webhook/invoice-money.ts, customer-row.ts'
// customerRowsOrThrow, src/utils/purchase-funnel.js distinctPayerKeys — and
// read the Deno wiring where only the wiring can be read.
//   1. a failed users lookup throws (Stripe redelivers), never "no row";
//   4. one person is one payer: an applied:false row adds a payer only when
//      no applied row carries its username or Stripe customer;
//   5. a redelivered paid invoice with no account row is recorded once;
//   6. every row of a resolver branch says how it was matched;
//   7. the after-trial decision and the plan mapping are run, not grepped;
//   8. a redelivered renewal on a matched account extends and records once;
//      an applied:false row of the invoice still lets a matched delivery
//      extend, once, without counting the money twice (#595 review), by the
//      invoice's own plan, with no second referral award.
import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { intervalPlanType, invoicePlanType, isAfterTrialCharge, alreadyRecordedInvoice, invoiceAlreadyRecorded, invoiceRecordState, readInvoiceRecordState, UNAPPLIED_RESOLVED, MONEY_ROW_EVENTS, appliedInvoicePlan, referralAlreadyConverted, parseMetadata } from '../supabase/functions/stripe-webhook/invoice-money.ts';
import { customerRowsOrThrow } from '../supabase/functions/stripe-webhook/customer-row.ts';
import { unappliedPaymentRow } from '../supabase/functions/stripe-webhook/attribution.ts';
import { distinctPayerKeys, computePurchaseFunnel, isPaymentRow } from '../src/utils/purchase-funnel.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(join(ROOT, 'supabase/functions/stripe-webhook/index.ts'), 'utf8');
const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
const branch = type => {
  const at = code.indexOf(`event.type === "${type}"`);
  const next = code.indexOf('if (event.type ===', at + 10);
  return code.slice(at, next === -1 ? code.length : next);
};
const metrics = fs.readFileSync(join(ROOT, 'docs/agent/metrics.md'), 'utf8');

describe('item 7: the plan an invoice bills for', () => {
  it('intervalPlanType reads the price\'s own interval', () => {
    expect(intervalPlanType({ interval: 'year', interval_count: 1 })).toBe('annual');
    expect(intervalPlanType({ interval: 'month', interval_count: 3 })).toBe('quarterly');
    expect(intervalPlanType({ interval: 'month' })).toBe('monthly');
    expect(intervalPlanType({ interval: 'week' })).toBe(null);
    expect(intervalPlanType(null)).toBe(null);
  });

  it('invoicePlanType: the price id\'s mapping first, then the interval, else null (never the amount)', () => {
    const inv = (price) => ({ lines: { data: [{ price }] } });
    const map = { price_in_annual: 'annual' };
    // a regional annual billed monthly-looking amount: the id decides
    expect(invoicePlanType(inv({ id: 'price_in_annual', recurring: { interval: 'month' } }), map)).toBe('annual');
    expect(invoicePlanType(inv({ id: 'price_unmapped', recurring: { interval: 'year' } }), map)).toBe('annual');
    expect(invoicePlanType(inv({ id: 'price_unmapped', recurring: null }), map)).toBe(null);
    expect(invoicePlanType({ lines: { data: [] } }, map)).toBe(null);
    expect(invoicePlanType(null)).toBe(null);
  });
});

describe('item 7: the first charge after a trial', () => {
  const TRIAL_END = 1_760_000_000;
  const cycle = (start, extra = {}) => ({ id: 'in_1', billing_reason: 'subscription_cycle', subscription: 'sub_A', created: start, lines: { data: [{ period: { start } }] }, ...extra });

  it('a cycle invoice whose period starts at the trial end is the purchase', async () => {
    const read = vi.fn(async () => ({ trial_end: TRIAL_END }));
    expect(await isAfterTrialCharge(cycle(TRIAL_END + 60), read)).toBe(true);
    expect(read).toHaveBeenCalledWith('sub_A');
  });

  it('a renewal a month later is not; nor a subscription that never had a trial', async () => {
    expect(await isAfterTrialCharge(cycle(TRIAL_END + 30 * 86400), async () => ({ trial_end: TRIAL_END }))).toBe(false);
    expect(await isAfterTrialCharge(cycle(TRIAL_END), async () => ({ trial_end: null }))).toBe(false);
  });

  it('only a subscription_cycle invoice with a subscription asks Stripe', async () => {
    const read = vi.fn(async () => ({ trial_end: TRIAL_END }));
    expect(await isAfterTrialCharge(cycle(TRIAL_END, { billing_reason: 'manual' }), read)).toBe(false);
    expect(await isAfterTrialCharge(cycle(TRIAL_END, { subscription: null }), read)).toBe(false);
    expect(read).not.toHaveBeenCalled();
    // an expanded subscription object is read by its id
    expect(await isAfterTrialCharge(cycle(TRIAL_END, { subscription: { id: 'sub_X' } }), read)).toBe(true);
    expect(read).toHaveBeenCalledWith('sub_X');
  });

  it('no line period: the invoice\'s own created time', async () => {
    expect(await isAfterTrialCharge({ billing_reason: 'subscription_cycle', subscription: 'sub_A', created: TRIAL_END }, async () => ({ trial_end: TRIAL_END }))).toBe(true);
  });

  it('a failed read throws — never a guessed renewal', async () => {
    await expect(isAfterTrialCharge(cycle(TRIAL_END), async () => { throw new Error('stripe down'); })).rejects.toThrow('stripe down');
  });
});

describe('item 1: a failed users lookup is an error, never "no row"', () => {
  it('customerRowsOrThrow', () => {
    expect(() => customerRowsOrThrow({ data: null, error: { message: 'timeout' } })).toThrow('users lookup failed: timeout');
    expect(customerRowsOrThrow({ data: [{ username: 'a' }], error: null })).toEqual([{ username: 'a' }]);
    expect(customerRowsOrThrow({ data: null, error: null })).toEqual([]);
  });

  it('findUserByCustomer goes through it, and nothing in the handler catches it into a 200', () => {
    const fn = code.slice(code.indexOf('async function findUserByCustomer'), code.indexOf('async function sessionUsernameFor'));
    expect(fn).toContain('const users = customerRowsOrThrow(await supabase');
    expect(fn).not.toMatch(/const \{ data: users \}/);
    // resolveSubscriber does not swallow it
    const resolver = code.slice(code.indexOf('async function resolveSubscriber'), code.indexOf('async function invoiceDeclineFields'));
    expect(resolver).not.toMatch(/\btry\b/);
    // the paid-invoice branch reaches the resolver outside any try
    const paid = branch('invoice.payment_succeeded');
    expect(paid.slice(0, paid.indexOf('await resolveSubscriber('))).not.toMatch(/\btry\s*\{/);
  });
});

describe('item 5: a redelivered paid invoice with no account row is recorded once', () => {
  const row = (m) => ({ metadata: JSON.stringify(JSON.stringify(m)) });

  it('alreadyRecordedInvoice finds the invoice in double-encoded metadata', () => {
    expect(alreadyRecordedInvoice([row({ invoice_id: 'in_9' }), row({ invoice_id: 'in_1', applied: false })], 'in_1')).toBe(true);
    expect(alreadyRecordedInvoice([row({ invoice_id: 'in_9' })], 'in_1')).toBe(false);
    expect(alreadyRecordedInvoice([{ metadata: { invoice_id: 'in_1' } }], 'in_1')).toBe(true);
    expect(alreadyRecordedInvoice([row({ invoice_id: 'in_1' })], null)).toBe(false);
    expect(alreadyRecordedInvoice(null, 'in_1')).toBe(false);
    expect(parseMetadata('not json')).toEqual({});
  });
});

describe('item 8: a redelivered renewal on a matched account extends and records once', () => {
  // An in-memory pro_events that answers like moneyRowsFor does: the
  // person's rows of MONEY_ROW_EVENTS, metadata as the JSON string
  // logProEvent writes.
  const store = () => {
    const rows = [];
    const reads = [];
    return {
      rows,
      reads,
      write: (event, username, metadata) => rows.push({ event, reason: 'stripe_webhook', username, metadata: JSON.stringify(metadata) }),
      read: async (username) => {
        reads.push(username);
        return { data: rows.filter(r => r.username === username && MONEY_ROW_EVENTS.includes(r.event)).map(r => ({ metadata: r.metadata })), error: null };
      },
    };
  };
  // The matched branch's order of effects, driven by the real helper: ask,
  // then extend, then write ONE row — the money row, or the marker when an
  // applied:false row already holds the money. Mirrors index.ts; the wiring
  // tests below pin that index.ts asks before either effect and writes the
  // marker in place of the money row.
  const deliver = async (db, account, invoiceId, { afterTrial = false } = {}) => {
    const state = await readInvoiceRecordState(db.read, account.username, invoiceId);
    if (state === 'recorded') return 'Already recorded';
    account.extensions += 1;
    if (state === 'unapplied') {
      db.write(UNAPPLIED_RESOLVED, account.username, { invoice_id: invoiceId, supersedes_unapplied: true, matched_by: 'customer' });
    } else {
      db.write(afterTrial ? 'pro_purchase_completed' : 'pro_renewal_completed', account.username,
        { plan_type: 'monthly', amount_cents: 2900, invoice_id: invoiceId, matched_by: 'customer', ...(afterTrial ? { after_trial: true } : {}) });
    }
    return 'Subscription extended';
  };
  const moneyRowsOf = (db, invoiceId) => db.rows.filter(r => isPaymentRow(r) && parseMetadata(r.metadata).invoice_id === invoiceId);

  it('the second delivery of one invoice neither extends nor writes a row', async () => {
    const db = store();
    const account = { username: 'payer', extensions: 0 };
    expect(await deliver(db, account, 'in_renew_1')).toBe('Subscription extended');
    expect(await deliver(db, account, 'in_renew_1')).toBe('Already recorded');
    expect(account.extensions).toBe(1);
    expect(db.rows).toHaveLength(1);
    expect(db.reads).toEqual(['payer', 'payer']);
  });

  it('next month\'s renewal (a new invoice) still extends and records', async () => {
    const db = store();
    const account = { username: 'payer', extensions: 0 };
    await deliver(db, account, 'in_renew_1');
    expect(await deliver(db, account, 'in_renew_2')).toBe('Subscription extended');
    expect(account.extensions).toBe(2);
    expect(db.rows).toHaveLength(2);
  });

  it('only the person\'s own rows count: the same invoice id under another username is not theirs', async () => {
    const db = store();
    db.write('pro_renewal_completed', 'someone_else', { invoice_id: 'in_renew_1' });
    expect(await invoiceAlreadyRecorded(db.read, 'payer', 'in_renew_1')).toBe(false);
  });

  it('the after-trial purchase row of this invoice also counts as recorded', async () => {
    const db = store();
    db.write('pro_purchase_completed', 'payer', { invoice_id: 'in_day7', after_trial: true, amount_cents: 2900 });
    expect(await invoiceAlreadyRecorded(db.read, 'payer', 'in_day7')).toBe(true);
  });

  it('a failed read throws (Stripe redelivers) — never "not recorded", never "recorded"', async () => {
    const failing = async () => ({ data: null, error: { message: 'timeout' } });
    await expect(invoiceAlreadyRecorded(failing, 'payer', 'in_renew_1')).rejects.toThrow('pro_events read failed: timeout');
    const account = { username: 'payer', extensions: 0 };
    await expect(deliver({ read: failing, write: () => { throw new Error('must not write'); } }, account, 'in_renew_1')).rejects.toThrow('pro_events read failed');
    expect(account.extensions).toBe(0);
  });

  it('invoiceRecordState: applied:false alone is "unapplied"; applied true or missing is "recorded"', () => {
    const row = (m) => ({ metadata: JSON.stringify(m) });
    expect(invoiceRecordState([], 'in_1')).toBe('new');
    expect(invoiceRecordState([row({ invoice_id: 'in_1', applied: false })], 'in_1')).toBe('unapplied');
    expect(invoiceRecordState([row({ invoice_id: 'in_1', applied: false }), row({ invoice_id: 'in_1' })], 'in_1')).toBe('recorded');
    expect(invoiceRecordState([row({ invoice_id: 'in_1', applied: true })], 'in_1')).toBe('recorded');
    expect(invoiceRecordState([row({ invoice_id: 'in_9', applied: true }), row({ invoice_id: 'in_1', applied: false })], 'in_1')).toBe('unapplied');
    expect(invoiceRecordState([row({ invoice_id: 'in_1', supersedes_unapplied: true })], 'in_1')).toBe('recorded');
  });

  // #595 review: W2. The no-row branch recorded her paid invoice applied:false
  // and extended nothing; the founder points stripeCustomerId back at her
  // account and resends the event from the Stripe dashboard.
  for (const [label, afterTrial] of [['a renewal', false], ['an after-trial charge', true]]) {
    it(`an applied:false row of the same invoice, then a matched delivery (${label}): extended once, the invoice counted once`, async () => {
      const db = store();
      const unapplied = unappliedPaymentRow({ afterTrial, planType: 'monthly', amountCents: 2900, invoiceId: 'in_w2', billingReason: 'subscription_cycle', subscriptionId: 'sub_2', customerId: 'cus_2', matchedBy: 'subscription_metadata' });
      db.write(unapplied.event, 'w2', unapplied.metadata);
      // the no-row branch on a redelivery still answers "already recorded"
      expect(await invoiceAlreadyRecorded(db.read, 'w2', 'in_w2')).toBe(true);
      const w2 = { username: 'w2', extensions: 0 };
      expect(await deliver(db, w2, 'in_w2', { afterTrial })).toBe('Subscription extended');
      expect(w2.extensions).toBe(1);
      // the resend is resent again: nothing more
      expect(await deliver(db, w2, 'in_w2', { afterTrial })).toBe('Already recorded');
      expect(w2.extensions).toBe(1);
      // every money reader sees the invoice once, at its amount, one payer
      const money = moneyRowsOf(db, 'in_w2');
      expect(money).toHaveLength(1);
      expect(money.reduce((sum, r) => sum + (parseMetadata(r.metadata).amount_cents || 0), 0)).toBe(2900);
      expect([...distinctPayerKeys(db.rows, ['pro_purchase_completed', 'pro_renewal_completed'])]).toEqual(['w2']);
      expect(db.rows.map(r => r.event)).toEqual([unapplied.event, UNAPPLIED_RESOLVED]);
    });
  }

  it('the marker is no money row: not a payment to any reader, but in the dedupe read', () => {
    expect(isPaymentRow({ event: UNAPPLIED_RESOLVED })).toBe(false);
    expect(MONEY_ROW_EVENTS).toEqual(['pro_purchase_completed', 'pro_renewal_completed', UNAPPLIED_RESOLVED]);
    expect(UNAPPLIED_RESOLVED).toBe('pro_unapplied_resolved');
  });

  it('index.ts: the matched branch asks before it extends, updates the row or writes', () => {
    const paid = branch('invoice.payment_succeeded');
    const matched = paid.slice(paid.indexOf('if (userRecord) {'), paid.lastIndexOf('} else {'));
    const ask = matched.indexOf('const recordState = await readInvoiceRecordState(moneyRowsFor, userRecord.username, invoice.id);');
    expect(ask, 'the matched branch reads the invoice\'s record state').toBeGreaterThan(-1);
    expect(matched.slice(ask, ask + 260)).toContain('if (recordState === "recorded") {\n          return new Response("Already recorded", { status: 200 });');
    for (const effect of ['proExpiry =', 'from("users")', 'logProEvent(']) {
      expect(matched.indexOf(effect), effect).toBeGreaterThan(ask);
    }
    // after the after-trial stamp (unchanged), and for after-trial charges too (W2's was one)
    expect(ask).toBeGreaterThan(matched.indexOf('userData.proTrialConvertedInvoice === invoice.id'));
    expect(matched.slice(ask - 40, ask)).not.toContain('afterTrial');
  });

  it('index.ts: an unapplied invoice extends and writes the marker, never a second money row', () => {
    const paid = branch('invoice.payment_succeeded');
    const matched = paid.slice(paid.indexOf('if (userRecord) {'), paid.lastIndexOf('} else {'));
    expect(matched).toContain('const supersedesUnapplied = recordState === "unapplied";');
    const gate = matched.indexOf('if (supersedesUnapplied) {');
    const marker = matched.indexOf('await logProEvent("pro_unapplied_resolved", userRecord.username');
    const purchase = matched.indexOf('logProEvent("pro_purchase_completed"');
    const renewal = matched.indexOf('logProEvent("pro_renewal_completed"');
    expect(gate).toBeGreaterThan(matched.indexOf('proExpiry ='));
    expect(marker).toBeGreaterThan(gate);
    // the money rows sit in the else-branches after the marker's
    expect(matched.slice(marker, purchase)).toContain('} else if (afterTrial) {');
    expect(renewal).toBeGreaterThan(purchase);
    expect(matched.slice(marker, marker + 400)).toContain('supersedes_unapplied: true,');
  });

  it('index.ts: moneyRowsFor reads this webhook\'s money rows and the marker for that username', () => {
    const fn = code.slice(code.indexOf('function moneyRowsFor'), code.indexOf('async function findUserByCustomer'));
    expect(fn).toContain('.from("pro_events")');
    expect(fn).toContain('.eq("reason", "stripe_webhook")');
    expect(fn).toContain('.eq("username", username)');
    expect(fn).toContain('.in("event", MONEY_ROW_EVENTS)');
  });
});

describe('item 8b: applying an unapplied invoice — the invoice\'s plan, no second referral award', () => {
  const PLAN_DAYS = { monthly: 30, quarterly: 90, annual: 365, lifetime: 36500 };
  const MAP = { price_us_monthly: 'monthly', price_us_annual: 'annual' };
  const inv = (price) => ({ id: 'in_w2', lines: { data: [{ price }] } });
  const DAY = 86_400_000;
  // The extension the matched branch makes on this path: max(expiry, now) +
  // the days appliedInvoicePlan gives (index.ts; wiring pinned below).
  const extend = (account, invoice, now) => {
    const plan = appliedInvoicePlan(invoice, MAP, account.proType, PLAN_DAYS);
    const base = Math.max(Date.parse(account.proExpiry), now);
    return { plan, proExpiry: new Date(base + plan.days * DAY).toISOString() };
  };
  const NOW = Date.parse('2026-12-07T00:00:00Z');

  it('a monthly invoice on an annual account extends 30 days, not 365', () => {
    const r = extend({ proType: 'annual', proExpiry: '2026-11-01T00:00:00Z' }, inv({ id: 'price_us_monthly', recurring: { interval: 'month' } }), NOW);
    expect(r.plan).toMatchObject({ planType: 'monthly', days: 30, source: 'invoice', floor: false });
    expect(r.proExpiry).toBe(new Date(NOW + 30 * DAY).toISOString());
  });

  it('an annual invoice on a monthly account extends 365 days', () => {
    const r = extend({ proType: 'monthly', proExpiry: '2026-11-01T00:00:00Z' }, inv({ id: 'price_unmapped', recurring: { interval: 'year' } }), NOW);
    expect(r.plan).toMatchObject({ planType: 'annual', days: 365, source: 'invoice' });
    expect(r.proExpiry).toBe(new Date(NOW + 365 * DAY).toISOString());
  });

  it('the account\'s plan only when the price says nothing; the 30-day floor when neither does', () => {
    expect(appliedInvoicePlan(inv({ id: 'price_x', recurring: null }), MAP, 'annual', PLAN_DAYS)).toEqual({ planType: 'annual', days: 365, source: 'account', floor: false });
    expect(appliedInvoicePlan({ lines: { data: [] } }, MAP, null, PLAN_DAYS)).toEqual({ planType: null, days: 30, source: 'none', floor: true });
    expect(appliedInvoicePlan({ lines: { data: [] } }, MAP, 'weird', PLAN_DAYS)).toEqual({ planType: 'weird', days: 30, source: 'account', floor: true });
  });

  // An in-memory `referrals`, read the way referralConversionsFor reads it,
  // and the path's decision as index.ts makes it: award only on `false`.
  const referrals = (rows = []) => ({
    rows,
    read: async (username) => ({ data: rows.filter(r => r.event_type === 'pro_conversion' && r.username === username).slice(0, 1), error: null }),
  });
  const applyReferral = async (table, read, username) => {
    const converted = await referralAlreadyConverted(read, username);
    if (converted === false) table.rows.push({ event_type: 'pro_conversion', username });
    return converted;
  };

  it('an existing pro_conversion plus an applied-from-unapplied charge writes no second conversion', async () => {
    const table = referrals([{ event_type: 'click', username: 'w2' }, { event_type: 'pro_conversion', username: 'w2' }]);
    expect(await applyReferral(table, table.read, 'w2')).toBe(true);
    expect(table.rows.filter(r => r.event_type === 'pro_conversion' && r.username === 'w2')).toHaveLength(1);
  });

  it('no conversion yet: the charge awards one (and only that one)', async () => {
    const table = referrals([{ event_type: 'click', username: 'w2' }, { event_type: 'pro_conversion', username: 'other' }]);
    expect(await applyReferral(table, table.read, 'w2')).toBe(false);
    expect(await applyReferral(table, table.read, 'w2')).toBe(true);
    expect(table.rows.filter(r => r.event_type === 'pro_conversion' && r.username === 'w2')).toHaveLength(1);
  });

  it('a failed read is "don\'t know": no award, and no throw', async () => {
    const table = referrals();
    expect(await applyReferral(table, async () => ({ data: null, error: { message: 'timeout' } }), 'w2')).toBe(null);
    expect(await applyReferral(table, async () => { throw new Error('network'); }, 'w2')).toBe(null);
    expect(table.rows).toHaveLength(0);
  });

  const matched = () => {
    const paid = branch('invoice.payment_succeeded');
    return paid.slice(paid.indexOf('if (userRecord) {'), paid.lastIndexOf('} else {'));
  };

  it('index.ts: this path extends by appliedInvoicePlan and the marker carries that plan', () => {
    const m = matched();
    expect(m).toContain('? appliedInvoicePlan(invoice, PRICE_TO_PLAN_TYPE, userData.proType, PLAN_DAYS)');
    expect(m).toContain('const renewDays = applied ? (applied.floor ? 0 : applied.days) : PLAN_DAYS[userData.proType];');
    const marker = m.indexOf('await logProEvent("pro_unapplied_resolved"');
    expect(m.slice(marker, marker + 500)).toContain('plan_type: extendPlan || "unknown",');
    expect(m.indexOf('const applied = supersedesUnapplied')).toBeLessThan(m.indexOf('newExpiry.setDate('));
  });

  it('index.ts: the referral award on this path sits behind referralAlreadyConverted === false', () => {
    const m = matched();
    const block = m.slice(m.indexOf('if (supersedesUnapplied) {'), m.indexOf('} else if (afterTrial) {'));
    const ask = block.indexOf('const converted = await referralAlreadyConverted(referralConversionsFor, userRecord.username);');
    const award = block.indexOf('await recordReferralConversion(');
    expect(ask).toBeGreaterThan(-1);
    expect(award).toBeGreaterThan(ask);
    expect(block.slice(ask, award)).toContain('if (converted === false) {');
    const fn = code.slice(code.indexOf('function referralConversionsFor'), code.indexOf('async function findUserByCustomer'));
    expect(fn).toContain('.from("referrals")');
    expect(fn).toContain('.eq("event_type", "pro_conversion")');
    expect(fn).toContain('.eq("username", username)');
  });
});

describe('item 6: every row a resolver branch writes says how it was matched', () => {
  for (const type of ['invoice.payment_succeeded', 'invoice.payment_failed', 'customer.subscription.updated', 'customer.subscription.deleted', 'charge.refunded']) {
    it(type, () => {
      const b = branch(type);
      const calls = [];
      let i = 0;
      while ((i = b.indexOf('await logProEvent(', i)) >= 0) {
        const end = b.indexOf(');', i);
        calls.push(b.slice(i, end));
        i = end;
      }
      expect(calls.length).toBeGreaterThan(0);
      for (const call of calls) {
        expect(/matched_by: (subscriber|checkout)\.matchedBy/.test(call) || call.includes('unapplied.metadata'), call.slice(0, 90)).toBe(true);
      }
    });
  }

  it('the unapplied row carries matched_by and the Stripe customer', () => {
    const r = unappliedPaymentRow({ afterTrial: true, planType: null, amountCents: 900, invoiceId: 'in_1', billingReason: 'subscription_cycle', subscriptionId: 'sub_A', customerId: 'cus_A', matchedBy: 'checkout_session' });
    expect(r.metadata).toMatchObject({ matched_by: 'checkout_session', stripe_customer_id: 'cus_A', applied: false });
  });

  it('the money rows on an account carry the Stripe customer, so the payer rule can match it', () => {
    const paid = branch('invoice.payment_succeeded');
    expect(paid.match(/stripe_customer_id: customerId,/g)).toHaveLength(3); // after-trial purchase, renewal, the unapplied-resolved marker
    expect(branch('checkout.session.completed')).toContain('stripe_customer_id: (session.customer as string) || null,');
  });
});

describe('item 4: one person is one payer', () => {
  const r = (event, username, m = {}) => ({ event, reason: 'stripe_webhook', username, metadata: JSON.stringify(JSON.stringify(m)) });
  const P = 'pro_purchase_completed';

  it('an applied:false purchase by a username that already paid adds nobody (W2)', () => {
    const keys = distinctPayerKeys([r(P, 'w2', { amount_cents: 2900 }), r(P, 'w2', { applied: false, after_trial: true })]);
    expect([...keys]).toEqual(['w2']);
  });

  it('a stale guest id or "unknown" carrying an applied customer adds nobody', () => {
    const keys = distinctPayerKeys([
      r(P, 'acct', { stripe_customer_id: 'cus_1' }),
      r(P, 'guest_17', { applied: false, stripe_customer_id: 'cus_1' }),
      r(P, 'unknown', { applied: false, stripe_customer_id: 'cus_1' }),
    ]);
    expect([...keys]).toEqual(['acct']);
  });

  it('an applied row on a renewal also names the person', () => {
    const keys = distinctPayerKeys([r('pro_renewal_completed', 'w2', {}), r(P, 'w2', { applied: false })]);
    expect(keys.size).toBe(0); // the renewal is not a purchase; the unapplied purchase is not a new person
  });

  it('with no applied row anywhere it counts once: by username, else by customer, never as "unknown"', () => {
    expect([...distinctPayerKeys([r(P, 'solo', { applied: false, stripe_customer_id: 'cus_2' })])]).toEqual(['solo']);
    expect([...distinctPayerKeys([r(P, 'unknown', { applied: false, stripe_customer_id: 'cus_3' }), r(P, 'unknown', { applied: false, stripe_customer_id: 'cus_3' })])]).toEqual(['cus:cus_3']);
    expect([...distinctPayerKeys([r(P, null, { applied: false, stripe_subscription_id: 'sub_9' })])]).toEqual(['sub:sub_9']);
  });

  it('the purchase funnel counts payers by the same rule', () => {
    const f = computePurchaseFunnel(
      [r(P, 'w2', {}), r(P, 'w2', { applied: false }), r(P, 'guest_17', { applied: false })],
      { solvesByUser: { w2: 9, guest_17: 9 } },
    );
    expect(f.steps.find(s => s.step === 'purchased').users).toBe(2); // w2, and guest_17 (no applied row names it)
    const g = computePurchaseFunnel(
      [r(P, 'acct', { stripe_customer_id: 'cus_1' }), r(P, 'guest_17', { applied: false, stripe_customer_id: 'cus_1' })],
      { solvesByUser: { acct: 9, guest_17: 9 } },
    );
    expect(g.steps.find(s => s.step === 'purchased').users).toBe(1);
  });
});

describe('metrics.md says the same (items 3, 4, 6)', () => {
  it('payer_churn counts only cancellations of a subscription an account holds', () => {
    const at = metrics.indexOf('## `payer_churn`');
    const sec = metrics.slice(at, metrics.indexOf('\n## ', at + 5));
    expect(sec).toContain("coalesce(m->>'matched_by', 'customer') = 'customer'");
  });

  it('one distinct-payer rule, named where payers are counted', () => {
    expect(metrics).toContain('### Distinct payers');
    const objectives = fs.readFileSync(join(ROOT, 'docs/agent/objectives.md'), 'utf8');
    expect(objectives).toMatch(/distinct payers by the rule in\s+metrics\.md/);
  });
});
