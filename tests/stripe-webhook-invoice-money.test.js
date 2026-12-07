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
//   8. a redelivered renewal on a matched account extends and records once.
import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { intervalPlanType, invoicePlanType, isAfterTrialCharge, alreadyRecordedInvoice, invoiceAlreadyRecorded, parseMetadata } from '../supabase/functions/stripe-webhook/invoice-money.ts';
import { customerRowsOrThrow } from '../supabase/functions/stripe-webhook/customer-row.ts';
import { unappliedPaymentRow } from '../supabase/functions/stripe-webhook/attribution.ts';
import { distinctPayerKeys, computePurchaseFunnel } from '../src/utils/purchase-funnel.js';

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
  // person's money rows, metadata as the JSON string logProEvent writes.
  const store = () => {
    const rows = [];
    const reads = [];
    return {
      rows,
      reads,
      write: (username, metadata) => rows.push({ username, metadata: JSON.stringify(metadata) }),
      read: async (username) => {
        reads.push(username);
        return { data: rows.filter(r => r.username === username).map(r => ({ metadata: r.metadata })), error: null };
      },
    };
  };
  // The matched renewal's order of effects, driven by the real helper: ask,
  // then (only if new) extend and write the row. Mirrors index.ts; the
  // wiring test below pins that index.ts asks before either effect.
  const deliver = async (db, account, invoiceId) => {
    if (await invoiceAlreadyRecorded(db.read, account.username, invoiceId)) return 'Already recorded';
    account.extensions += 1;
    db.write(account.username, { plan_type: 'monthly', amount_cents: 2900, invoice_id: invoiceId, matched_by: 'customer' });
    return 'Subscription extended';
  };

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
    db.write('someone_else', { invoice_id: 'in_renew_1' });
    expect(await invoiceAlreadyRecorded(db.read, 'payer', 'in_renew_1')).toBe(false);
  });

  it('the after-trial purchase row of this invoice also counts as recorded', async () => {
    const db = store();
    db.write('payer', { invoice_id: 'in_day7', after_trial: true, amount_cents: 2900 });
    expect(await invoiceAlreadyRecorded(db.read, 'payer', 'in_day7')).toBe(true);
  });

  it('a failed read throws (Stripe redelivers) — never "not recorded", never "recorded"', async () => {
    const failing = async () => ({ data: null, error: { message: 'timeout' } });
    await expect(invoiceAlreadyRecorded(failing, 'payer', 'in_renew_1')).rejects.toThrow('pro_events read failed: timeout');
    const account = { username: 'payer', extensions: 0 };
    await expect(deliver({ read: failing, write: () => { throw new Error('must not write'); } }, account, 'in_renew_1')).rejects.toThrow('pro_events read failed');
    expect(account.extensions).toBe(0);
  });

  it('index.ts: the matched renewal asks before it extends, updates the row or writes', () => {
    const paid = branch('invoice.payment_succeeded');
    const matched = paid.slice(paid.indexOf('if (userRecord) {'), paid.lastIndexOf('} else {'));
    const ask = matched.indexOf('if (!afterTrial && await invoiceAlreadyRecorded(moneyRowsFor, userRecord.username, invoice.id)) {');
    expect(ask, 'the matched branch asks invoiceAlreadyRecorded').toBeGreaterThan(-1);
    expect(matched.slice(ask, ask + 200)).toContain('return new Response("Already recorded", { status: 200 });');
    for (const effect of ['proExpiry =', 'from("users")', 'logProEvent(']) {
      expect(matched.indexOf(effect), effect).toBeGreaterThan(ask);
    }
    // the ask sits after the after-trial decision (its own stamp is unchanged)
    expect(ask).toBeGreaterThan(matched.indexOf('userData.proTrialConvertedInvoice === invoice.id'));
    // and is not wrapped into a fallback
    expect(matched.slice(0, ask)).not.toMatch(/try\s*\{[^}]*invoiceAlreadyRecorded/);
  });

  it('index.ts: moneyRowsFor reads this webhook\'s money rows for that username', () => {
    const fn = code.slice(code.indexOf('function moneyRowsFor'), code.indexOf('async function findUserByCustomer'));
    expect(fn).toContain('.from("pro_events")');
    expect(fn).toContain('.eq("reason", "stripe_webhook")');
    expect(fn).toContain('.eq("username", username)');
    expect(fn).toContain('.in("event", ["pro_purchase_completed", "pro_renewal_completed"])');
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
    expect(paid.match(/stripe_customer_id: customerId,/g)).toHaveLength(2); // after-trial purchase, renewal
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
