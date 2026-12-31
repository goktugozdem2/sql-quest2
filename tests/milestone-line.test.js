// The sixth-solve ask as a line under the result (`milestoneLine`,
// 2026-12-29). Ledger: "the sixth-solve ask waits to be opened".
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { milestoneLine, milestoneLineReason, milestoneLineReplacesModal, MILESTONE_LINE_TIER } from '../src/utils/milestone-line.js';
import { FREE_SOLVE_QUOTA } from '../src/utils/free-tier-boundary.js';
import { t, setLang } from '../src/utils/i18n.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const APP = read('src/app.jsx');
const ON = { flagOn: true, quotaOn: true, quota: FREE_SOLVE_QUOTA };
const COMPANY = { headline: '2 of 25 Stripe questions done.', line: 'The rest is Pro.', slug: 'stripe', solved: 2 };

describe('milestoneLine — who sees it', () => {
  it('six to nine solves, never a Pro account, never with the flag off', () => {
    const seen = [0, 5, 6, 7, 9, 10, 25].filter(n => milestoneLine({ ...ON, solvedCount: n }));
    expect(seen).toEqual([6, 7, 9]);
    // With no quota the tenth-solve ask still speaks at ten, so the line stops there too.
    expect([6, 9, 10, 25].filter(n => milestoneLine({ ...ON, quotaOn: false, solvedCount: n }))).toEqual([6, 9]);
    expect(milestoneLine({ ...ON, flagOn: false, solvedCount: 6 })).toBeNull();
    expect(milestoneLine({ ...ON, flagOn: 'true', solvedCount: 6 })).toBeNull();
    expect(milestoneLine({ ...ON, isPro: true, solvedCount: 6 })).toBeNull();
  });
  it('a deadline keeps the modal, and then there is no line as well', () => {
    const deadline = { daysOut: 9 };
    expect(milestoneLineReplacesModal({ flagOn: true, tier: 6, deadline })).toBe(false);
    expect(milestoneLine({ ...ON, solvedCount: 6, deadline })).toBeNull();
  });
  it('only the sixth-solve modal is replaced; flag off changes nothing', () => {
    expect([0, 6, 10, 25, 50].filter(tier => milestoneLineReplacesModal({ flagOn: true, tier }))).toEqual([MILESTONE_LINE_TIER]);
    expect(milestoneLineReplacesModal({ tier: 6 })).toBe(false);
  });
});

describe('milestoneLine — what it says', () => {
  it('counts the quota only for a person who has one', () => {
    expect(milestoneLine({ ...ON, solvedCount: 7 })).toMatchObject({ key: 'proLineQuota', vars: { used: 7, quota: FREE_SOLVE_QUOTA } });
    const open = milestoneLine({ flagOn: true, quotaOn: false, quota: FREE_SOLVE_QUOTA, solvedCount: 7 });
    expect(open).toMatchObject({ key: 'proLineOpen', vars: { used: 7 } });
  });
  it('both languages, no price, no urgency, no "unlimited"', () => {
    for (const lang of ['en', 'tr']) {
      setLang(lang);
      const all = [
        t('practice', 'proLineQuota', { used: 6, quota: 10 }), t('practice', 'proLineOpen', { used: 6 }), t('practice', 'proLineCta'),
      ];
      expect(all[0]).toContain('6'); expect(all[0]).toContain('10');
      for (const s of all) {
        expect(s).not.toMatch(/\{|proLine|\$|unlimited|sınırsız|only \d|hurry|last chance|—/i);
        expect(s.length).toBeGreaterThan(8);
      }
    }
    expect(t('practice', 'proLineCta')).not.toBe('See what Pro opens');
    setLang('en');
  });
  it('a company set keeps its own words, in the line and in the modal it opens', () => {
    const line = milestoneLine({ ...ON, solvedCount: 6, companyCopy: COMPANY });
    expect(line.text).toBe('2 of 25 Stripe questions done. The rest is Pro.');
    expect(milestoneLineReason(line)).toEqual({ type: 'milestone_solves', solvedCount: 6, via: 'line', companyCopy: COMPANY });
    expect(milestoneLineReason(milestoneLine({ ...ON, solvedCount: 6 }))).toEqual({ type: 'milestone_solves', solvedCount: 6, via: 'line' });
    expect(milestoneLineReason(null)).toBeNull();
  });
});

describe('app.jsx wiring', () => {
  it('the modal is held back before its once-keys and before the ask is counted', () => {
    const hold = APP.indexOf('if (milestoneLineReplacesModal({ flagOn: ftbFlag(MILESTONE_LINE_FLAG), tier, deadline: milestoneDeadlineNow() })) return;');
    const ask = APP.indexOf("pathProAskOk('milestone_solves', n)");
    expect(hold).toBeGreaterThan(0);
    expect(hold).toBeLessThan(ask);
    expect(hold).toBeGreaterThan(APP.indexOf('const tier = milestoneTier(n, { quotaOn: freeQuotaOn() });'));
  });
  it('the line sits under the next question, on a solved screen only, without the accent', () => {
    const at = APP.indexOf('data-testid="milestone-line"');
    expect(at).toBeGreaterThan(APP.indexOf("{i18n_t('practice', 'stepNext')}"));
    const block = APP.slice(at - 400, at + 700);
    expect(block).not.toMatch(/FFE34D|yellow|PRICE_TABLE|beginCheckout|launchCheckout/);
    expect(block).toContain('setProModalReason(milestoneLineReason(line)); setShowProModal(true);');
    expect(APP).toContain("ftbFlag(MILESTONE_LINE_FLAG) && challengeStatus === 'success' && !proLiveForOffer");
  });
  it('a person who opened the plans is not told "You\'re cooking."', () => {
    expect(APP).toContain("proModalReason.type === 'milestone_solves' && proModalReason.via !== MILESTONE_LINE_VIA\n");
  });
  it('ships dark', () => {
    expect(read('src/data/feature-flags.js')).toMatch(/\n\s*milestoneLine: false,/);
  });
});
