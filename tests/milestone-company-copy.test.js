// The 6-solve milestone ask names the person's company (2026-11-29,
// `companyMilestoneCopy`, founder's written go). Pure half:
// src/utils/milestone-company-copy.js. Bound to the LIVE bank and tags, so the
// numbers in the copy are the bank's, never hard-coded.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { milestoneCompanyCopy, milestoneCompanyEventMeta, companySlug, MILESTONE_COMPANY_TIER } from '../src/utils/milestone-company-copy.js';
import { findPlanTarget, TARGET_KIND } from '../src/utils/interview-prep.js';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { loadQuestionBank } from '../scripts/question-slugs.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(join(ROOT, p), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('src/data/mock-interviews.js'), ctx);
const mocks = ctx.window.mockInterviewsData || [];
const { bank, tags } = loadQuestionBank();
const base = { flagOn: true, tier: 6, bank, quotaOn: true, quota: 10, companyGateOn: true, lang: 'en' };

describe('milestoneCompanyCopy — the pure half', () => {
  it('a tagged company: solved of N from the live set, the rest Pro after the quota, never a score', () => {
    const t = findPlanTarget('Wise', bank, tags, mocks);
    expect(t.kind).toBe(TARGET_KIND.TAGGED);
    const solved = t.challengeIds.slice(0, 2);
    const c = milestoneCompanyCopy({ ...base, target: t, solvedIds: [...solved, 999999] });
    expect(c.total).toBe(t.challengeIds.length);
    expect(c.solved).toBe(2);
    expect(c.headline).toBe(`2 of ${t.challengeIds.length} Wise questions done.`);
    expect(c.line).toBe('After your 10 free solves, the rest of your Wise set is Pro.');
    expect(c.slug).toBe('wise');
    expect(c.kind).toBe('tagged');
    // interview-prep.js: no readiness over a tag filter. No %, no score, no mock.
    expect(`${c.headline} ${c.line}`).not.toMatch(/%|ready|readiness|score|mock/i);
    // companyGateOn is about authored sets only: a tagged company ignores it.
    expect(milestoneCompanyCopy({ ...base, companyGateOn: false, target: t, solvedIds: solved }).line).toBe(c.line);
  });

  it('a signed archetype names its mock; with the set gate on, the rest of the set is Pro', () => {
    for (const company of ['Capital One', 'Revolut']) {
      const t = findPlanTarget(company, bank, tags, mocks);
      expect(t.kind, company).toBe(TARGET_KIND.ARCHETYPE);
      const title = mocks.find(m => m.id === t.mockId).title;
      const c = milestoneCompanyCopy({ ...base, target: t, solvedIds: [t.challengeIds[0]], mockTitle: title });
      expect(c.headline).toBe(`1 of ${t.challengeIds.length} ${company} questions done.`);
      expect(c.line).toBe(`The rest of your ${company} set and the ${title} are Pro.`);
      expect(c.line).not.toMatch(/%|readiness|score/i);
    }
  });

  it('quota off (the holdout arm): only the locked Hard ones are Pro; none locked → null', () => {
    const t = findPlanTarget('Wise', bank, tags, mocks);
    const locked = t.challengeIds.map(id => bank.find(c => c.id === id))
      .filter(c => c.difficulty === 'Hard' && !isFreePreview(c)).length;
    const c = milestoneCompanyCopy({ ...base, quotaOn: false, companyGateOn: false, target: t, solvedIds: [] });
    if (locked > 0) expect(c.line).toBe(`The ${locked} Hard questions in your Wise set are Pro.`);
    else expect(c).toBeNull();
    const easyOnly = { company: 'Toy', kind: 'tagged', challengeIds: bank.filter(x => x.difficulty === 'Easy').slice(0, 5).map(x => x.id) };
    expect(milestoneCompanyCopy({ ...base, quotaOn: false, companyGateOn: false, target: easyOnly, solvedIds: [] })).toBeNull();
  });

  it('no company / no target / flag off / not the 6 tier / set all solved → null (today\'s modal)', () => {
    const t = findPlanTarget('Wise', bank, tags, mocks);
    expect(milestoneCompanyCopy({ ...base, target: null, solvedIds: [] })).toBeNull();
    expect(findPlanTarget('Nowhere Inc', bank, tags, mocks)).toBeNull();
    expect(milestoneCompanyCopy({ ...base, flagOn: false, target: t, solvedIds: [] })).toBeNull();
    expect(MILESTONE_COMPANY_TIER).toBe(6);
    for (const tier of [0, 10, 25, 50]) expect(milestoneCompanyCopy({ ...base, tier, target: t, solvedIds: [] })).toBeNull();
    expect(milestoneCompanyCopy({ ...base, target: t, solvedIds: t.challengeIds })).toBeNull();
    expect(milestoneCompanyCopy()).toBeNull();
  });

  it('Turkish: the same numbers in Turkish words', () => {
    const t = findPlanTarget('Wise', bank, tags, mocks);
    const c = milestoneCompanyCopy({ ...base, lang: 'tr', target: t, solvedIds: [t.challengeIds[0]] });
    expect(c.headline).toBe(`Wise setindeki ${t.challengeIds.length} sorunun 1 tanesi tamam.`);
    expect(c.line).toBe("10 ücretsiz çözümden sonra Wise setinin geri kalanı Pro'da.");
    const co = findPlanTarget('Capital One', bank, tags, mocks);
    const title = mocks.find(m => m.id === co.mockId).title;
    expect(milestoneCompanyCopy({ ...base, lang: 'tr', target: co, solvedIds: [], mockTitle: title }).line)
      .toBe(`Capital One setinin geri kalanı ve ${title} Pro'da.`);
    // An unknown language falls back to English, never to nothing.
    expect(milestoneCompanyCopy({ ...base, lang: 'xx', target: t, solvedIds: [] }).headline).toMatch(/Wise questions done\.$/);
  });

  it('event meta: companyCopy + slug only, never a date', () => {
    expect(milestoneCompanyEventMeta({ type: 'milestone_solves' })).toEqual({ companyCopy: false, companySlug: null });
    expect(milestoneCompanyEventMeta(null)).toEqual({ companyCopy: false, companySlug: null });
    expect(milestoneCompanyEventMeta({ type: 'milestone_solves', companyCopy: { slug: 'capital-one', solved: 2 } }))
      .toEqual({ companyCopy: true, companySlug: 'capital-one' });
    expect(companySlug('  Goldman Sachs ')).toBe('goldman-sachs');
  });
});

describe('companyMilestoneCopy — wiring, and what it must not touch', () => {
  const app = read('src/app.jsx');
  const flags = read('src/data/feature-flags.js');
  const mod = read('src/utils/milestone-company-copy.js');

  it('the flag is on (ON 2026-11-30, flag-queue row 22; off is the revert)', () => {
    expect(flags).toMatch(/\n\s*companyMilestoneCopy: true,/);
  });

  it('app.jsx: one call site, behind ftbFlag, fed by findPlanTarget on prepTarget.company, stamped on the milestone reason and logged', () => {
    expect((app.match(/milestoneCompanyCopy\(\{/g) || []).length).toBe(1);
    expect(app).toContain("ftbFlag('companyMilestoneCopy') && prepTarget?.company ? findPlanTarget(prepTarget.company");
    expect(app).toContain('...(companyCopy ? { companyCopy } : {}),');
    expect(app).toContain('...milestoneCompanyEventMeta(proModalReason),');
    // The reason label stays `milestone_solves`.
    expect(app).toMatch(/type: 'milestone_solves',\n\s*solvedCount: n,/);
    // The deadline headline still leads: its branch comes before the company one.
    const dl = app.indexOf("proModalReason.type === 'milestone_solves' && proModalReason.deadline\n");
    const cc = app.indexOf("proModalReason.type === 'milestone_solves' && proModalReason.companyCopy\n");
    expect(dl).toBeGreaterThan(0);
    expect(cc).toBeGreaterThan(dl);
  });

  it('prices, plans, trial terms and checkout are not this change\'s business', () => {
    // The pure module imports nothing but the free-preview rule, and names no price.
    expect(mod.match(/^import .*$/gm)).toEqual(["import { isFreePreview } from './challenge-order.js';"]);
    expect(mod).not.toMatch(/\$\{?\d|\$\d|PRICE_TABLE|regional|checkout|beginCheckout|TRIAL_|planPrices|stripe/i);
    // The app.jsx lines this change added touch none of them either.
    const block = app.slice(app.indexOf('const milestoneCompanyCopyNow = (tier) => {'), app.indexOf('const milestoneLineNow = () =>'));
    expect(block.length).toBeGreaterThan(0);
    expect(block).not.toMatch(/PRICE_TABLE|priceRegion|beginCheckout|launchCheckout|CHECKOUT_LINKS|trialOffer|TRIAL_/);
    const rendered = app.split('\n').filter(l => l.includes('companyCopy') && !l.includes('companyCopy = '));
    for (const l of rendered) expect(l, l).not.toMatch(/PRICE_TABLE|priceRegion|beginCheckout|CHECKOUT_LINKS|TRIAL_|#FFE34D/);
  });
});
