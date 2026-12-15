// The quarterly plan — $49 every 3 months (2026-09-14).
//
// $29/month is the wrong unit for interview prep: a job hunt is measured in
// months. The founder's call is three packages — 1 month, 3 months, 1 year.
//
// It existed for about an hour as a ONE-TIME pass before becoming recurring,
// which is why these tests are pointed at the difference: a plan that renews
// and a plan that does not need OPPOSITE answers on grace, on auto-renew and
// on the "Renews / Ends" label. Getting one of those backwards is silent.
//
// Two failures this file exists to prevent, both of which take money:
//   - activation grants 30 days instead of 90 (the amount fallback used to
//     send anything under $99 to `monthly`)
//   - RENEWAL extends by nothing, because that branch knew only monthly and
//     annual by name. A quarterly subscriber would pay every three months and
//     lose access anyway.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const app = read('src/app.jsx');
const webhook = read('supabase/functions/stripe-webhook/index.ts');
const flags = read('src/data/feature-flags.js');
const proAccess = read('src/utils/pro-access.js');

describe('the release order is enforced by the code, not by memory', () => {
  // Until 2026-09-14 15:31 this asserted the flag shipped DARK, which was the
  // whole protection: the app must not sell a plan the server mishandles. The
  // flag is on now, so the assertion becomes the dependency itself — stronger,
  // because it also catches the webhook being reverted while the flag stays up.
  //
  // Worth recording why it matters: the first "webhook deployed" was version
  // 11 from 09-12, the old code. Flipping on that claim would have granted 30
  // days to a $49 buyer and extended their renewal by zero days, silently.
  // The flip waited for the DEPLOYED SOURCE to be read back.
  it('is only on because the webhook it depends on knows the plan', () => {
    const on = /quarterlyPlan:\s*true/.test(flags);
    if (!on) {
      expect(flags).toMatch(/quarterlyPlan:\s*false/);
      return; // dark again is fine; nothing downstream can be sold
    }
    for (const required of [
      'STRIPE_PRICE_QUARTERLY',
      'quarterly: 90',
      'amount >= 4900',
      'PLAN_DAYS[userData.proType]',
    ]) {
      expect(webhook, `quarterlyPlan is ON but stripe-webhook lost: ${required}`).toContain(required);
    }
  });

  it('the webhook maps the price and the product, and 90 days is stated once', () => {
    expect(webhook).toContain('STRIPE_PRICE_QUARTERLY');
    expect(webhook).toContain('STRIPE_PRODUCT_QUARTERLY');
    expect(webhook, 'durations must live in one map, not per call site').toMatch(/PLAN_DAYS[\s\S]*?quarterly:\s*90/);
  });

  it('RENEWAL reads the same map as activation', () => {
    // The old branch was `if monthly +30 else if annual +365` — anything it
    // did not name was extended by ZERO days, so a quarterly subscriber would
    // have paid every three months and lost access anyway.
    const ren = webhook.slice(webhook.indexOf('invoice.payment_succeeded'));
    expect(ren).toContain('PLAN_DAYS[userData.proType]');
    expect(ren, 'a second copy of the durations is back').not.toMatch(/proType === "monthly"/);
  });

  it('an unknown plan is loud, not silent', () => {
    const ren = webhook.slice(webhook.indexOf('invoice.payment_succeeded'));
    expect(ren).toContain('console.error');
    expect(ren).toContain('renewDays || 30');
  });

  it('the amount fallback catches $49 BEFORE it reaches monthly', () => {
    // The old chain was `>=19900 | >=9900 | else monthly`, so 4900 became 30
    // days. This is the line that makes a missing secret survivable.
    const fb = webhook.slice(webhook.indexOf('Fallback: determine by amount'), webhook.indexOf('Fallback: determine by amount') + 900);
    expect(fb).toContain('amount >= 4900');
    expect(fb.indexOf('4900'), '$49 must be tested before the monthly default').toBeLessThan(fb.indexOf('plan("monthly")'));
  });

  it('quarterly is NOT treated as one-time — it bills every three months', () => {
    // It was one-time for an hour. Leaving it in this set would set
    // proAutoRenew false on a live subscription and deny it the grace window.
    expect(webhook).toMatch(/ONE_TIME_PLANS\s*=\s*new Set\(\["lifetime"\]\)/);
    expect(webhook).toContain('userData.proAutoRenew = !ONE_TIME_PLANS.has(planInfo.type)');
    // 'pilot' (2026-12-01) is a free seat with a fixed term, not a plan that bills;
    // nor is 'educator' (2026-12-15), six months given to an invited teacher.
    expect(proAccess).toMatch(/NON_RENEWING\s*=\s*\['trial', 'pilot', 'educator'\]/);
    expect(proAccess).not.toMatch(/NON_RENEWING\s*=\s*\[[^\]]*'quarterly'/);
  });

  it('no trace of the one-time shape survives anywhere', () => {
    for (const [name, body] of [['app.jsx', app], ['stripe-webhook', webhook], ['pro-access', proAccess], ['feature-flags', flags]]) {
      expect(body, `${name} still mentions pass3m`).not.toContain('pass3m');
    }
  });
});

describe('the modal offers two cards, never three', () => {
  it('offers all three packages, each exactly once', () => {
    const grid = app.slice(app.indexOf('data-pro-plans'), app.indexOf('Secure payment via Stripe'));
    for (const plan of ['monthly', 'quarterly', 'annual']) {
      expect((grid.match(new RegExp(`beginCheckout\\('${plan}'\\)`, 'g')) || []).length, plan).toBe(1);
    }
    expect(grid, 'the grid must widen to three when the flag is on').toContain("ftbFlag('quarterlyPlan') ? 'sm:grid-cols-3' : 'sm:grid-cols-2'");
  });

  it('annual keeps the highlight — adding a tier does not reverse the 09-12 decision', () => {
    const grid = app.slice(app.indexOf('data-pro-plans'), app.indexOf('Secure payment via Stripe'));
    const annualAt = grid.indexOf("beginCheckout('annual')");
    expect(grid.slice(annualAt, annualAt + 700)).toContain("2px solid #FFE34D");
    const quarterlyAt = grid.indexOf("beginCheckout('quarterly')");
    expect(grid.slice(quarterlyAt, quarterlyAt + 700), 'two highlighted cards is no highlight').not.toContain('2px solid #FFE34D');
  });

  it('the checkout link exists and is the one Stripe created', () => {
    expect(app).toMatch(/quarterly:\s*'https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+'/);
  });

  it('every plan the modal sells has a checkout link', () => {
    const links = app.slice(app.indexOf('const CHECKOUT_LINKS'), app.indexOf('const CHECKOUT_LINKS') + 1400);
    for (const plan of ['monthly', 'quarterly', 'annual']) expect(links).toContain(`${plan}:`);
  });
});

// Who is allowed to look Pro (founder, 2026-09-14: "sadece ödeme yapanlar pro
// gözükmeli ve ödeme fail olursa pro free'ye dönmeli").
//
// Measured the same day: 57 accounts carried proStatus=true, 4 had a Stripe
// purchase, 51 were expired (so resolveProAccess already hid Pro from them),
// and 6 people actually SAW Pro — three payers and three who had never paid.
//
// The mechanism half of that ask lives in customer.subscription.deleted, and
// it was wrong in a way that costs money quietly.
describe('a subscription that ends because nobody paid', () => {
  // The HANDLER, not the first mention of the string: the file's header
  // comment lists every event the endpoint subscribes to, so slicing from
  // `indexOf('customer.subscription.deleted')` used to hand these tests the
  // whole file. That passed only while the first `proExpiry = new Date` in
  // the file happened to be this branch's; the moment a shared revoke helper
  // appeared above it (2026-09-20) the slice collapsed to ''.
  const block = (() => {
    const at = webhook.indexOf('if (event.type === "customer.subscription.deleted")');
    expect(at, 'the subscription.deleted handler').toBeGreaterThan(-1);
    const next = webhook.indexOf('if (event.type ===', at + 10);
    return webhook.slice(at, next === -1 ? webhook.length : next);
  })();

  it('is told apart from someone who simply cancelled', () => {
    // Both arrive as the same event. Cancelling means they paid for the
    // period they are in; failing to pay means they did not.
    expect(block).toContain('cancellation_details');
    expect(block).toContain('payment_failed');
    expect(block).toContain('"unpaid"');
    expect(block).toContain('incomplete_expired');
  });

  it('revokes access immediately when payment failed', () => {
    // The old comment was "Don't remove Pro immediately - let it expire
    // naturally", applied to both cases — up to a free month, or a free year
    // on annual.
    expect(block).toContain('userData.proStatus = false');
    expect(block).toContain('userData.proExpiry = new Date().toISOString()');
    expect(block, 'the revoke must be conditional, not unconditional').toMatch(/if \(endedForNonPayment\) \{/);
  });

  it('leaves a voluntary cancellation with the period it paid for', () => {
    const at = block.indexOf('if (endedForNonPayment) {');
    const guarded = block.slice(at, block.indexOf('}', block.indexOf('proExpiry = new Date')));
    expect(guarded).toContain('proStatus = false');
    // proAutoRenew is turned off for BOTH — that part was always right.
    expect(block.slice(0, at)).toContain('userData.proAutoRenew = false');
  });

  it('keeps proType so a lapsed subscriber is not mistaken for a stranger', () => {
    expect(block, 'clearing proType would break the win-back copy and pro-access').not.toMatch(/proType\s*=\s*null/);
  });

  it('records which of the two happened', () => {
    expect(block).toContain('revoked: endedForNonPayment');
    expect(block).toContain('reason: cancelReason');
  });
});
