// A checkout session that carries a discount code (2026-12-13, the return
// code for people who reached Stripe and left). Two rules: a discounted
// session has no trial, and a code that Stripe refuses never costs the
// person their checkout. The pure half is run; the function and the app are
// pinned by source guards.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { promoDropsTrial, withoutDiscount } from '../supabase/functions/_shared/promo-session.ts';
import { recoveryParams } from '../supabase/functions/_shared/checkout-recovery.ts';
import { trialOffered, wantsTrial } from '../src/utils/checkout-session.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const fn = fs.readFileSync(path.join(ROOT, 'supabase/functions/create-checkout-session/index.ts'), 'utf8');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');

describe('promoDropsTrial', () => {
  it('drops the trial only when a code resolved and a trial was on', () => {
    expect(promoDropsTrial({ trial: true, promotionCode: 'promo_1AbC' })).toBe(true);
    expect(promoDropsTrial({ trial: true, promotionCode: null })).toBe(false);
    expect(promoDropsTrial({ trial: true, promotionCode: '' })).toBe(false);
    expect(promoDropsTrial({ trial: false, promotionCode: 'promo_1AbC' })).toBe(false);
  });
});

describe('withoutDiscount', () => {
  const params = {
    mode: 'subscription',
    line_items: [{ price: 'price_monthly', quantity: 1 }],
    discounts: [{ promotion_code: 'promo_1AbC' }],
    after_expiration: recoveryParams(true),
  };

  it('opens the same session with the promo field instead of the discount', () => {
    const next = withoutDiscount(params);
    expect(next.discounts).toBeUndefined();
    expect(next.allow_promotion_codes).toBe(true);
    expect(next.line_items).toEqual(params.line_items);
    expect(next.mode).toBe('subscription');
    // the recovery copy of an undiscounted session may take a code again
    expect(next.after_expiration).toEqual(recoveryParams(false));
  });

  it('does not change the session it was given', () => {
    withoutDiscount(params);
    expect(params.discounts).toEqual([{ promotion_code: 'promo_1AbC' }]);
    expect(params.after_expiration).toEqual(recoveryParams(true));
    expect('allow_promotion_codes' in params).toBe(false);
  });
});

describe('the cards never promise a trial next to a code', () => {
  const on = { sessionsOn: true, trialOn: true, userData: {}, region: 'default', indiaPayNow: false };
  it('offers the trial with no code, and not with one', () => {
    expect(trialOffered(on)).toBe(true);
    expect(trialOffered({ ...on, promo: '' })).toBe(true);
    expect(trialOffered({ ...on, promo: 'RETURN50' })).toBe(false);
    expect(trialOffered({ ...on, promo: ' RETURN50 ' })).toBe(false);
  });
  it('the click asks for no trial either, so the event and the session agree', () => {
    const click = { sessionsOn: true, trialOn: true, plan: 'annual', region: 'default', indiaPayNow: false };
    expect(wantsTrial(click)).toBe(true);
    expect(wantsTrial({ ...click, promo: 'RETURN50' })).toBe(false);
    expect(app).toContain('promo: activePromoCode });');
  });
  it('ignores a value that could never be a code', () => {
    expect(trialOffered({ ...on, promo: 'not a code!' })).toBe(true);
  });
  it('the app passes the active code to trialOffered and recomputes when it changes', () => {
    const at = app.indexOf('const trialOfferOn = useMemo(');
    const block = app.slice(at, app.indexOf('}, [', at) + 80);
    expect(block).toContain('promo: activePromoCode');
    expect(block).toMatch(/\[currentUser, showProModal, priceRegion, activePromoCode\]/);
  });
});

describe('create-checkout-session', () => {
  it('resolves the code before the session is shaped, and drops the trial on a hit', () => {
    const resolve = fn.indexOf('promotionCode = await resolvePromotionCode(promo);');
    const drop = fn.indexOf('if (promoDropsTrial({ trial, promotionCode })) {');
    const meta = fn.indexOf('trial: trial ? "true" : "false",');
    expect(resolve).toBeGreaterThan(-1);
    expect(drop).toBeGreaterThan(resolve);
    expect(meta, 'the session metadata reads the trial after the code decided it').toBeGreaterThan(drop);
    expect(fn).toContain('notes.push("trial_skipped_promo");');
  });

  it('retries once without the discount when Stripe refuses it, and only then', () => {
    const retry = fn.indexOf('session = await stripe.checkout.sessions.create(withoutDiscount(params) as any);');
    expect(retry).toBeGreaterThan(-1);
    const guard = fn.lastIndexOf('if (!params.discounts) throw err;', retry);
    expect(guard, 'a session without a discount is never retried').toBeGreaterThan(-1);
    expect(fn.slice(guard, retry)).toContain('notes.push("promo_not_applied");');
    expect(fn.match(/withoutDiscount\(params\)/g)).toHaveLength(1);
  });
});
