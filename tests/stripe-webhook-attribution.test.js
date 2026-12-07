// Whose Stripe event is it, and why did the card fail (2026-11-28;
// supabase/functions/stripe-webhook/attribution.ts and decline.ts).
//
// Found by docs/reads/india-checkout-2026-11-28.md §7: 19 webhook rows sat
// under the username "unknown" — logProEvent's stand-in for "no row holds this
// customer id". Every Checkout Session makes a new Stripe customer and
// checkout.session.completed writes it over the row's stripeCustomerId, so a
// person who bought a second subscription lost the first one's mapping: its
// retries, its recovery payment and its renewals fell off the account (the
// paid invoice left no row at all). The same stand-in caught checkout
// declines on a minutes-old customer and status changes that raced the
// checkout's own write.
//
// Pins: the customer id alone picks the row the webhook may WRITE to; the
// subscription's metadata, then its Checkout Session, only NAME the person;
// every branch that used to write "unknown" now writes the name; and the
// failure rows carry Stripe's decline code and 3D Secure facts, read by
// nothing. The pure modules are run, the Deno wiring is read.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attributeEvent, subscriptionUsername, cleanUsername, unappliedPaymentRow } from '../supabase/functions/stripe-webhook/attribution.ts';
import { computePurchaseFunnel, isUnappliedPayment } from '../src/utils/purchase-funnel.js';
import { pickCustomerRow } from '../supabase/functions/stripe-webhook/customer-row.ts';
import { paymentFailureFields, setupFailureFields, EMPTY_FAILURE_FIELDS } from '../supabase/functions/stripe-webhook/decline.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(join(ROOT, 'supabase/functions/stripe-webhook/index.ts'), 'utf8');
const code = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
const branch = type => {
  const at = code.indexOf(`event.type === "${type}"`);
  expect(at, `no handler for ${type}`).toBeGreaterThan(-1);
  const next = code.indexOf('if (event.type ===', at + 10);
  return code.slice(at, next === -1 ? code.length : next);
};

describe('attributeEvent: the customer id writes, the subscription only names', () => {
  const row = { username: 'payer', data: { stripeCustomerId: 'cus_B' } };

  it('a customer-id match is the row, writable', () => {
    expect(attributeEvent(row, 'someone_else')).toEqual({ row, username: 'payer', matchedBy: 'customer' });
  });

  it('an attributed-only match is never writable', () => {
    const meta = attributeEvent(null, 'payer');
    expect(meta).toEqual({ row: null, username: 'payer', matchedBy: 'subscription_metadata' });
    const ref = attributeEvent(null, null, 'payer');
    expect(ref).toEqual({ row: null, username: 'payer', matchedBy: 'checkout_session' });
    expect(attributeEvent(null, null, null)).toEqual({ row: null, username: null, matchedBy: null });
  });

  it('metadata beats the Checkout Session; a malformed name is nobody', () => {
    expect(attributeEvent(null, 'from_meta', 'from_session').username).toBe('from_meta');
    expect(attributeEvent(null, 'bad name; drop', 'from_session').matchedBy).toBe('checkout_session');
    expect(cleanUsername('x'.repeat(65))).toBe(null);
    expect(cleanUsername(42)).toBe(null);
    expect(cleanUsername('guest_1700000000000')).toBe('guest_1700000000000');
  });

  // The 10-11 → 11-18 case, replayed: the row now holds the SECOND
  // subscription's customer; an event on the first one names the person and
  // writes nothing.
  it('a second subscription moved stripeCustomerId on: the first one\'s events are named, not written', () => {
    const rows = [row].filter(r => r.data.stripeCustomerId === 'cus_A'); // the lookup by the first customer
    const hit = pickCustomerRow(rows, 'payer');
    const first = attributeEvent(hit, subscriptionUsername({ subscription_details: { metadata: { username: 'payer' } } }));
    expect(first).toEqual({ row: null, username: 'payer', matchedBy: 'subscription_metadata' });
  });
});

describe('subscriptionUsername reads every object the webhook sees', () => {
  it('an invoice (subscription_details, then its first line), a subscription (metadata)', () => {
    expect(subscriptionUsername({ subscription_details: { metadata: { username: 'a' } }, metadata: { username: 'b' } })).toBe('a');
    expect(subscriptionUsername({ lines: { data: [{ metadata: { username: 'c' } }] } })).toBe('c');
    expect(subscriptionUsername({ metadata: { username: 'd', plan: 'monthly' } })).toBe('d');
    expect(subscriptionUsername({ metadata: {} })).toBe(null);
    expect(subscriptionUsername(null)).toBe(null);
  });
});

describe('stripe-webhook: no event is written as "unknown" when Stripe names the person', () => {
  it('one resolver: the customer id first, then the subscription, then its Checkout Session', () => {
    const fn = code.slice(code.indexOf('async function resolveSubscriber'), code.indexOf('async function invoiceDeclineFields'));
    const byCustomer = fn.indexOf('findUserByCustomer(customerId, hint)');
    const byHint = fn.indexOf('if (row || hint) return attributeEvent(row, hint);');
    const bySession = fn.indexOf('await sessionUsernameFor(subscriptionId)');
    expect(byCustomer).toBeGreaterThan(-1);
    expect(byHint).toBeGreaterThan(byCustomer);
    expect(bySession).toBeGreaterThan(byHint);
    const session = code.slice(code.indexOf('async function sessionUsernameFor'), code.indexOf('async function resolveSubscriber'));
    expect(session).toContain('stripe.checkout.sessions.list({ subscription: subscriptionId, limit: 1 })');
    expect(session).toMatch(/catch \(_\) \{\s*return null;/);
  });

  for (const type of ['invoice.payment_succeeded', 'invoice.payment_failed', 'customer.subscription.updated', 'customer.subscription.deleted', 'charge.refunded']) {
    it(`${type}: writes only to the customer-id row, names the person on every row`, () => {
      const b = branch(type);
      expect(b).toContain('await resolveSubscriber(customerId,');
      expect(b).toContain('const userRecord = subscriber.row;');
      // nothing written to a row found any other way
      expect(b).not.toMatch(/revokeProAccess\(subscriber|\.eq\("username", subscriber/);
      expect(b).not.toMatch(/findUserByCustomer\(/);
      // no pro_events row under the customer-id match alone
      expect(b).not.toMatch(/logProEvent\([^;]*userRecord\?\.username \|\| null/);
    });
  }

  const orphanOf = () => {
    // the branch's LAST else: the one under `if (userRecord)` (the matched
    // branch has its own afterTrial if/else first)
    const b = branch('invoice.payment_succeeded');
    const at = b.lastIndexOf('} else {');
    expect(b.slice(at - 200, at)).toContain('"Subscription extended"');
    return b.slice(at);
  };

  it('a paid invoice no row holds is recorded as money, with nothing extended', () => {
    const orphan = orphanOf();
    expect(orphan).toContain('const unapplied = unappliedPaymentRow({');
    expect(orphan).toContain('await logProEvent(unapplied.event, subscriber.username, "stripe_webhook", unapplied.metadata);');
    expect(orphan).toContain('amountCents: amountPaid,');
    expect(orphan).toContain('matchedBy: subscriber.matchedBy,');
    expect(orphan).not.toMatch(/\.update\(|proExpiry|proStatus|recordReferralConversion/);
  });

  // A0 REVISE item 1 (12-07): the no-row branch filed a trial's first charge
  // as a renewal. It now asks the same pure decision as the matched branch
  // (isAfterTrialCharge, run in tests/stripe-webhook-invoice-money.test.js),
  // with NO fallback: a failed read throws and Stripe redelivers.
  it('no row: the first charge after a trial is decided by isAfterTrialCharge, never guessed', () => {
    const orphan = orphanOf();
    expect(orphan).toContain('const afterTrial = await isAfterTrialCharge(invoice, (id) => stripe.subscriptions.retrieve(id));');
    expect(orphan.slice(0, orphan.indexOf('const unapplied'))).not.toMatch(/\btry\s*\{/);
    expect(orphan).toContain('afterTrial,');
  });

  it('no row: the plan comes from invoicePlanType (id map, then interval), not "unknown"', () => {
    const orphan = orphanOf();
    expect(orphan).toContain('const planType = invoicePlanType(invoice, PRICE_TO_PLAN_TYPE);');
    expect(code).toContain('Object.entries(PRICE_TO_PLAN).map(([id, p]) => [id, p.type])');
    expect(orphan).toContain('planType,');
  });

  // second REVISE item 5: a redelivered event wrote a second row of the same money
  it('no row: a redelivered invoice is answered before anything is written', () => {
    const orphan = orphanOf();
    const read = orphan.indexOf('.from("pro_events")');
    const dedupe = orphan.indexOf('if (alreadyRecordedInvoice(priorRows, invoice.id)) {');
    const write = orphan.indexOf('await logProEvent(');
    expect(read).toBeGreaterThan(-1);
    expect(dedupe).toBeGreaterThan(read);
    expect(write).toBeGreaterThan(dedupe);
    expect(orphan.slice(read, dedupe)).toContain('.eq("username", recordedAs)');
    expect(orphan.slice(read, dedupe)).toContain('if (priorError) throw new Error(');
    expect(orphan.slice(dedupe, dedupe + 160)).toContain('return new Response("Already recorded", { status: 200 });');
  });

  // A0 REVISE item 8: the answer said "Subscription extended" when nothing was.
  it('the response says what happened: extended on a row, recorded-only without one', () => {
    const b = branch('invoice.payment_succeeded');
    const matched = b.slice(b.indexOf('if (userRecord) {'), b.lastIndexOf('} else {'));
    expect(matched).toContain('return new Response(afterTrial ? "Trial converted, access extended" : "Subscription extended", { status: 200 });');
    const orphan = orphanOf();
    expect(orphan).toContain('return new Response("Payment recorded; no account holds this customer, nothing extended", { status: 200 });');
    expect(orphan).not.toContain('Subscription extended');
  });

  it('a matched renewal carries its amount too (revenue reads never price it from the plan list)', () => {
    const b = branch('invoice.payment_succeeded');
    const renewal = b.slice(b.indexOf('logProEvent("pro_renewal_completed", userRecord.username'));
    expect(renewal.slice(0, renewal.indexOf('});'))).toContain('amount_cents: amountPaid,');
  });

  it('a subscription no row holds that goes unpaid / incomplete_expired is a status row, never a revoke row', () => {
    const b = branch('customer.subscription.updated');
    expect(b).toContain('if ((subscription.status === "unpaid" || subscription.status === "incomplete_expired") && userRecord) {');
    expect(b.match(/"pro_access_revoked"/g).length).toBe(1);
  });

  it('a subscription that ends with no row is still somebody\'s, and revokes nothing', () => {
    const b = branch('customer.subscription.deleted');
    const tail = b.slice(b.lastIndexOf('} else {'));
    expect(tail).toContain('logProEvent("pro_subscription_cancelled", subscriber.username');
    expect(tail).toContain('revoked: false,');
  });
});

describe('decline fields: why the card failed (measurement only)', () => {
  it('a 3D Secure failure at checkout', () => {
    const f = paymentFailureFields({
      status: 'requires_payment_method',
      last_payment_error: { code: 'payment_intent_authentication_failure', type: 'card_error' },
      latest_charge: { failure_code: null, outcome: null, payment_method_details: { card: { three_d_secure: { result: 'failed' } } } },
    });
    expect(f.three_d_secure).toBe(true);
    expect(f.three_d_secure_result).toBe('failed');
    expect(f.error_code).toBe('payment_intent_authentication_failure');
    expect(f.decline_code).toBe(null);
  });

  it('an issuer decline with no 3D Secure', () => {
    const f = paymentFailureFields({
      status: 'requires_payment_method',
      last_payment_error: { code: 'card_declined', decline_code: 'do_not_honor', type: 'card_error' },
      latest_charge: { failure_code: 'card_declined', outcome: { network_status: 'declined_by_network', reason: 'generic_decline' }, payment_method_details: { card: { three_d_secure: null } } },
    });
    expect(f).toMatchObject({ decline_code: 'do_not_honor', error_code: 'card_declined', failure_code: 'card_declined', network_status: 'declined_by_network', outcome_reason: 'generic_decline', three_d_secure: false });
  });

  it('an off-session charge waiting for the customer (the India e-mandate shape)', () => {
    const f = paymentFailureFields({
      status: 'requires_action',
      next_action: { type: 'use_stripe_sdk' },
      last_payment_error: { code: 'authentication_required', decline_code: 'authentication_required', type: 'card_error' },
    });
    expect(f).toMatchObject({ three_d_secure: true, intent_status: 'requires_action', next_action: 'use_stripe_sdk', decline_code: 'authentication_required' });
  });

  it('nothing to read is all null — never a guess', () => {
    expect(paymentFailureFields(null)).toEqual(EMPTY_FAILURE_FIELDS);
    expect(Object.values(EMPTY_FAILURE_FIELDS).every(v => v === null)).toBe(true);
  });

  it('a card that failed setup on a trial: the SetupIntent and its latest attempt', () => {
    const f = setupFailureFields({
      status: 'requires_payment_method',
      last_setup_error: { code: 'setup_intent_authentication_failure', type: 'invalid_request_error' },
      latest_attempt: { payment_method_details: { card: { three_d_secure: { result: 'failed' } } } },
    });
    expect(f).toMatchObject({ three_d_secure: true, three_d_secure_result: 'failed', error_code: 'setup_intent_authentication_failure' });
    const plain = setupFailureFields({ status: 'requires_payment_method', last_setup_error: { code: 'card_declined', decline_code: 'insufficient_funds' } });
    expect(plain).toMatchObject({ three_d_secure: false, decline_code: 'insufficient_funds' });
  });

  it('both pro_payment_failed rows and the setup row carry them; nothing branches on them', () => {
    const b = branch('invoice.payment_failed');
    expect(b).toContain('const decline = await invoiceDeclineFields(invoice);');
    expect(b.match(/\.\.\.decline,/g).length).toBe(2);
    // read by nothing: no `decline.` property access outside the spread
    expect(code).not.toMatch(/\bdecline\.(?!ts")[a-z_]+/);
    const fn = code.slice(code.indexOf('async function invoiceDeclineFields'), code.indexOf('async function revokeProAccess'));
    expect(fn).toContain('stripe.paymentIntents.retrieve(piId, { expand: ["latest_charge"] })');
    expect(fn).toMatch(/catch \(err\) \{[\s\S]*return \{ \.\.\.EMPTY_FAILURE_FIELDS \};/);
    const s = branch('setup_intent.setup_failed');
    expect(s).toContain('stripe.setupIntents.retrieve(si.id, { expand: ["latest_attempt"] })');
    expect(s).toContain('...setupFields,');
    expect(s).not.toMatch(/api\.resend\.com|revokeProAccess|proStatus|proExpiry|\.update\(/);
  });
});

describe('unappliedPaymentRow: which money a no-row paid invoice is (A0 REVISE 12-07)', () => {
  const base = { planType: 'monthly', amountCents: 2900, invoiceId: 'in_1', billingReason: 'subscription_cycle', subscriptionId: 'sub_A', matchedBy: 'subscription_metadata' };

  it('the first charge after a trial is the purchase, in the matched branch\'s shape, with applied: false', () => {
    const r = unappliedPaymentRow({ ...base, afterTrial: true });
    expect(r.event).toBe('pro_purchase_completed');
    expect(r.metadata).toEqual({
      plan_type: 'monthly', amount_cents: 2900, after_trial: true, invoice_id: 'in_1',
      billing_reason: 'subscription_cycle', stripe_subscription_id: 'sub_A',
      matched_by: 'subscription_metadata', applied: false,
    });
  });

  it('any other paid cycle is a renewal, with its amount and applied: false', () => {
    const r = unappliedPaymentRow({ ...base, afterTrial: false });
    expect(r.event).toBe('pro_renewal_completed');
    expect(r.metadata).toMatchObject({ amount_cents: 2900, after_trial: false, applied: false });
  });

  it('a plan the price does not say is "unknown", never a guess', () => {
    expect(unappliedPaymentRow({ ...base, planType: null, afterTrial: false }).metadata.plan_type).toBe('unknown');
  });
});

describe('readers of applied: false — counted as money on purpose (A0 REVISE items 2, 3, 5)', () => {
  const read = rel => fs.readFileSync(join(ROOT, rel), 'utf8');
  const unapplied = (event, user) => ({ event, reason: 'stripe_webhook', username: user, metadata: JSON.stringify(JSON.stringify({ applied: false, amount_cents: 2900 })) });

  it('isUnappliedPayment: only a purchase or renewal row whose (double-encoded) metadata says applied: false', () => {
    expect(isUnappliedPayment(unapplied('pro_renewal_completed', 'w2'))).toBe(true);
    expect(isUnappliedPayment(unapplied('pro_purchase_completed', 'w2'))).toBe(true);
    expect(isUnappliedPayment({ event: 'pro_renewal_completed', metadata: { invoice_id: 'in_1' } })).toBe(false);
    expect(isUnappliedPayment({ event: 'pro_renewal_completed', metadata: { applied: 'false' } })).toBe(false);
    expect(isUnappliedPayment({ event: 'pro_payment_failed', metadata: { applied: false } })).toBe(false);
    expect(isUnappliedPayment(null)).toBe(false);
  });

  it('purchase funnel: an applied:false payer is purchased, and named beside the funnel', () => {
    const f = computePurchaseFunnel([unapplied('pro_renewal_completed', 'w2')], { solvesByUser: { w2: 9 } });
    expect(f.steps.find(s => s.step === 'purchased').users).toBe(1);
    expect(f.unappliedPayers).toBe(1);
    const plain = computePurchaseFunnel([{ event: 'pro_renewal_completed', username: 'p', metadata: {} }], { solvesByUser: { p: 9 } });
    expect(plain.unappliedPayers).toBe(0);
  });

  it('metrics report: renewals count every row; applied:false is its own line, never subtracted', () => {
    const r = read('scripts/sqlquest-metrics-report.mjs');
    expect(r).toContain("import { computePurchaseFunnel, isUnappliedPayment, distinctPayerKeys } from '../src/utils/purchase-funnel.js';");
    expect(r).toContain("pro_renewal_completed_events: proEvents.filter(row => row.event === 'pro_renewal_completed').length,");
    expect(r).toContain('pro_payments_unapplied_events: proEvents.filter(isUnappliedPayment).length,');
    expect(r).toContain('purchases_unapplied_people: funnel.unappliedPayers,');
    expect(r).toContain("pro_distinct_payers: distinctPayerKeys(proEvents.filter(row => row.reason === 'stripe_webhook')).size,");
  });

  it('lapsed-pro: everPaid takes both money events from the webhook and never filters on applied', () => {
    const lp = read('supabase/functions/lapsed-pro/index.ts');
    const at = lp.indexOf('const { data: paidRows }');
    const q = lp.slice(at, lp.indexOf('const everPaid', at));
    expect(q).toContain(".eq('reason', 'stripe_webhook')");
    expect(q).toContain(".in('event', ['pro_purchase_completed', 'pro_renewal_completed'])");
    expect(q).not.toMatch(/applied/);
    expect(lp.slice(at - 600, at)).toMatch(/applied:false rows COUNT/);
  });
});
