// Back from Stripe without paying: the card, who sees it, what it writes
// (2026-12-24, flag `checkoutReturnCard`).
import { describe, it, expect, afterAll } from 'vitest';
import fs from 'node:fs';
import {
  CHECKOUT_RETURN_FLAG, CHECKOUT_RETURN_REASONS, CHECKOUT_RETURN_I18N_KEYS, CHECKOUT_RETURN_PLANS,
  checkoutReturnCard, checkoutReturnVisible, buildCheckoutReturnFeedback,
} from '../src/utils/checkout-return.js';
import { CHECKOUT_PLANS } from '../src/utils/checkout-session.js';
import { FEEDBACK_THEMES } from '../src/utils/feedback-prompts.js';
import { t, setLang } from '../src/utils/i18n.js';

const base = { flagOn: true, plan: 'annual', outcome: 'left_checkout', stale: false, isPro: false, paymentSuccess: false, reasonDone: false };

describe('who sees the card', () => {
  it('a person back within the hour, unpaid, with the plan they clicked', () => {
    expect(checkoutReturnCard(base)).toEqual({ plan: 'annual', outcome: 'left_checkout', titleKey: 'title', askReason: true });
    expect([...CHECKOUT_RETURN_PLANS].sort()).toEqual([...CHECKOUT_PLANS].sort());
  });
  it('nobody else: flag off, Pro, a payment on its way, a late return, an unknown plan', () => {
    for (const x of [{ flagOn: false }, { flagOn: 'true' }, { isPro: true }, { paymentSuccess: true }, { stale: true }, { plan: 'lifetime' }, { plan: null }]) {
      expect(checkoutReturnCard({ ...base, ...x }), JSON.stringify(x)).toBeNull();
    }
    expect(checkoutReturnCard()).toBeNull();
  });
  it('a browser that never reached Stripe is not told it left', () => {
    const c = checkoutReturnCard({ ...base, outcome: 'never_navigated' });
    expect(c.titleKey).toBe('titleNotOpened');
    expect(c.askReason).toBe(false); // nor asked what stopped them
    expect(checkoutReturnCard({ ...base, outcome: 'instant_bounce' }).titleKey).toBe('title');
  });
  it('the reason is asked once per browser; the way back stays', () => {
    const c = checkoutReturnCard({ ...base, reasonDone: true });
    expect(c.askReason).toBe(false);
    expect(c.plan).toBe('annual');
  });
  it('hidden over the plans, in a timed mock, and the moment the account is Pro', () => {
    const card = checkoutReturnCard(base);
    expect(checkoutReturnVisible({ card })).toBe(true);
    for (const x of [{ card: null }, { isPro: true }, { proModalOpen: true }, { inTimedMock: true }]) {
      expect(checkoutReturnVisible({ card, ...x }), JSON.stringify(x)).toBe(false);
    }
  });
});

describe('what is written', () => {
  const card = checkoutReturnCard(base);
  it('one tap writes its id; only "other" carries text, capped', () => {
    expect(buildCheckoutReturnFeedback({ card, answerId: 'card_problem', text: 'ignored' })).toEqual({
      message: 'card_problem', topic: 'checkout_return', kind: 'checkout_return', trigger: 'left_checkout',
      promptContext: { answer: 'card_problem', plan: 'annual', themeHint: 'bug' },
    });
    expect(buildCheckoutReturnFeedback({ card, answerId: 'other', text: '  a \n b ' }).message).toBe('other: a b');
    expect(buildCheckoutReturnFeedback({ card, answerId: 'other', text: 'x'.repeat(999) }).message).toHaveLength(307);
    expect(buildCheckoutReturnFeedback({ card, answerId: 'nope' })).toBeNull();
  });
  it('every reason has a theme the daily read knows', () => {
    for (const r of CHECKOUT_RETURN_REASONS) expect(FEEDBACK_THEMES).toContain(r.theme);
  });
});

describe('copy', () => {
  afterAll(() => setLang('en'));
  const read = (lang) => { setLang(lang); return Object.fromEntries(CHECKOUT_RETURN_I18N_KEYS.map(k => [k, t('checkoutReturn', k)])); };
  it('both languages carry every line; no price, no promise about the charge', () => {
    const en = read('en'); const tr = read('tr');
    for (const k of CHECKOUT_RETURN_I18N_KEYS) {
      expect(en[k], k).not.toBe(k);
      expect(tr[k], k).not.toBe(k);
      expect(tr[k], k).not.toBe(en[k]);
      for (const v of [en[k], tr[k]]) expect(v, k).not.toMatch(/[$€£₺\d]|\bcharged?\b|refund|cancel|iade|iptal/i);
    }
  });
});

describe('the app wiring (source guards)', () => {
  const app = fs.readFileSync(new URL('../src/app.jsx', import.meta.url), 'utf8');
  const flags = fs.readFileSync(new URL('../src/data/feature-flags.js', import.meta.url), 'utf8');
  const effect = app.slice(app.indexOf("trackActivationEvent('pro_checkout_returned', {"), app.indexOf('const checkoutReturnReason = async'));

  it('on since 2026-12-24 on the go of the founder, read strictly', () => {
    expect(CHECKOUT_RETURN_FLAG).toBe('checkoutReturnCard');
    expect(flags).toMatch(/\n\s*checkoutReturnCard: true,/);
    expect(effect).toContain('flagOn: ftbFlag(CHECKOUT_RETURN_FLAG)');
  });
  it('a payment whose webhook is late never reads as an abandon', () => {
    expect(effect).toContain('paymentSuccess: !!pendingPaymentSuccessRef.current');
    expect(effect).toContain('isPro: userProStatus');
  });
  it('the button reopens the plan they clicked, and the click is marked as a resume', () => {
    expect(effect).toContain('const plan = checkoutReturn?.plan;');
    expect(effect).toContain('launchCheckout(plan, resolveCheckoutEmail(), { resumed: true });');
    expect(app).toContain('...(opts.resumed ? { resumed: true } : {})');
  });
  it('the hooks sit above the showAuth / dbReady early returns', () => {
    const at = app.indexOf('const checkoutReturnSeenRef = useRef(null);');
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(app.indexOf('  if (showAuth) {'));
    expect(at).toBeLessThan(app.indexOf('  if (!dbReady) return ('));
  });
  it('shown is counted on screen, once, and spends the session\'s one prompt', () => {
    const shown = effect.slice(effect.indexOf('checkoutReturnSeenRef = useRef'));
    expect(shown).toMatch(/!checkoutReturnOn \|\| showAuth \|\| !dbReady \|\| checkoutReturnSeenRef\.current === checkoutReturn\) return;/);
    expect(shown).toMatch(/markPromptShown\([\s\S]*?checkout_return_card_shown/);
  });
});
