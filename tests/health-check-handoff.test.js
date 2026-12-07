// The two blockers live QA found before `healthCheck` can flip (flag-queue
// row 19; docs/reads/live-qa-2026-11-29-r2.md section 2b):
//
//   A. the app half was inert unless `goalMeasure` was on too — the check's
//      plan link never landed its date and role in the Coach;
//   B. the check refused a Stripe readiness number (58%) and the app's
//      overlay said "you are at 69/100" for the Stripe set one screen later.
//
// Both rules live in src/utils/health-check.js; the page generator and the
// app read them from there. Off stays today's behaviour.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { companyReadinessAllowed, shownReadinessSummary, linkGoalHandoff } from '../src/utils/health-check.js';
import { archetypeMemberCompanies } from '../src/data/interview-archetypes.js';
import { COMMITTED_ARCHETYPES } from '../scripts/committed-archetypes.mjs';
import {
  READINESS_SKILLS, READINESS_ROLES, companySkillWeights, summarizeScores, applyRoleWeights, equalWeights, readReadinessRecord,
} from '../src/data/readiness-questions.js';
import { buildData } from '../scripts/build-readiness-test.mjs';
import { loadBank } from '../scripts/build-company-pages.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'src/app.jsx'), 'utf8');
const DATA = buildData();
const bank = loadBank();
const all = [...bank.byId.values()];
// The registry as the committed flags decide it: the page is built from it,
// and the app in a browser reads the same flags (Node has no window.FF, so
// the default registry would leave a flagged member — Stripe — dark).
const SIGNED = archetypeMemberCompanies(COMMITTED_ARCHETYPES);
const allowedAsApp = (name, opts = {}) => companyReadinessAllowed(name, { ...opts, archetypes: COMMITTED_ARCHETYPES });

// The app's own goalMeasureWeightsFor, run with the page's bank and a flag.
const weightsFnSrc = (() => {
  const start = app.indexOf('const goalMeasureWeightsFor = (company) => {');
  const end = app.indexOf('\n  };', start);
  return app.slice(start, end + 4);
})();
const appWeightsFor = (company, healthCheck) => new Function(
  'window', 'challenges', 'companySkillWeights', 'companyReadinessAllowed', 'ftbFlag',
  `${weightsFnSrc}\nreturn goalMeasureWeightsFor;`,
)({ challengesData: all, challengeCompanies: bank.tags }, all, companySkillWeights, allowedAsApp, n => n === 'healthCheck' && healthCheck)(company);

describe('A. the check\'s app door does not depend on goalMeasure', () => {
  const checkLink = { goal: 'interview', company: 'Stripe', level: null, src: 'readiness', date: '2026-12-20', role: 'analyst' };

  it('healthCheck on, goalMeasure off: the check\'s plan link is handed off on its own', () => {
    expect(linkGoalHandoff({ link: checkLink, goalMeasure: false, healthCheck: true })).toBe('check');
    expect(linkGoalHandoff({ link: { ...checkLink, date: null }, goalMeasure: false, healthCheck: true })).toBe('check');
    expect(linkGoalHandoff({ link: { ...checkLink, role: null }, goalMeasure: false, healthCheck: true })).toBe('check');
  });

  it('off is today: goalMeasure alone decides, and nothing happens with both off', () => {
    expect(linkGoalHandoff({ link: checkLink, goalMeasure: false, healthCheck: false })).toBeNull();
    expect(linkGoalHandoff({ link: checkLink, goalMeasure: true, healthCheck: false })).toBe('measure');
    expect(linkGoalHandoff({ link: checkLink, goalMeasure: true, healthCheck: true })).toBe('measure');
    expect(linkGoalHandoff({ link: null, goalMeasure: true, healthCheck: true })).toBeNull();
  });

  it('only the check\'s own link, and only with something to land', () => {
    expect(linkGoalHandoff({ link: { ...checkLink, src: 'company-stripe' }, goalMeasure: false, healthCheck: true })).toBeNull();
    expect(linkGoalHandoff({ link: { ...checkLink, date: null, role: null }, goalMeasure: false, healthCheck: true })).toBeNull();
  });

  it('the app effect gates on linkGoalHandoff, completes the intake on either handoff, opens the measure only on \'measure\'', () => {
    const start = app.indexOf('const handoff = linkGoalHandoff(');
    expect(start).toBeGreaterThan(0);
    const effect = app.slice(start, app.indexOf('}, [currentUser, dbReady, isSessionLoading, currentChallenge, showFirstRunStart, showIntake, intakeRecord]);', start));
    expect(effect).toContain("linkGoalHandoff({ link, goalMeasure: goalMeasureOn(), healthCheck: ftbFlag('healthCheck') })");
    expect(effect).toContain('if (!handoff || !currentUser || !dbReady || isSessionLoading) return;');
    // goalMeasure is not a gate of its own any more (the bug: `!goalMeasureOn()` returned first)
    expect(effect).not.toMatch(/goalMeasureOn\(\)\s*\|\||!goalMeasureOn\(\)/);
    // the start-screen wait belongs to the measure; the check lands from the start screen too
    expect(effect).toContain("if (handoff === 'measure' && showFirstRunStart) return;");
    const intakeAt = effect.indexOf("completeIntake({ goal: link.goal, goalSource: 'link', company: link.company, level: link.level, date: link.date || null, role: link.role || null });");
    const measureOnlyAt = effect.indexOf("if (handoff !== 'measure' || goalMeasureStatus) return;");
    const askAt = effect.indexOf("setGoalAsk({ stage: 'measure', source: 'link' });");
    expect(intakeAt).toBeGreaterThan(0);
    expect(measureOnlyAt).toBeGreaterThan(intakeAt);
    expect(askAt).toBeGreaterThan(measureOnlyAt);
  });
});

describe('B. one rule for the company number on the page and in the app', () => {
  it('off: today — any named company may be weighted; on: signed archetypes only', () => {
    expect(SIGNED.length).toBeGreaterThan(0);
    for (const name of ['Monzo', 'Wise', 'Coinbase', ...SIGNED]) expect(allowedAsApp(name), name).toBe(true);
    for (const name of SIGNED) expect(allowedAsApp(name.toUpperCase(), { healthCheck: true }), name).toBe(true);
    for (const name of ['Monzo', 'Wise', 'Coinbase', 'Amazon']) expect(allowedAsApp(name, { healthCheck: true }), name).toBe(false);
    expect(companyReadinessAllowed('', { healthCheck: true })).toBe(false);
    expect(companyReadinessAllowed(null)).toBe(false);
  });

  it('every company the check knows: the page\'s number and the app\'s weighting agree under the flag', () => {
    for (const [slug, c] of Object.entries(DATA.companies)) {
      expect(c.archetype, slug).toBe(SIGNED.includes(c.name));
      // the app's own goalMeasureWeightsFor: weights (a company number) exactly where the page gives one
      expect(!!appWeightsFor(c.name, true), slug).toBe(c.archetype);
      // off: today's mirror of the readiness test — every tagged company is weighted
      expect(!!appWeightsFor(c.name, false), slug).toBe(true);
    }
  });

  it('the overlay and the status strip show a Health Check record back with the check\'s own number', () => {
    const scores = { Joins: 100, 'Window Functions': 0, 'Aggregation & Grouping': 0, 'Subqueries & CTEs': 50, 'NULL Handling': 100, 'Date Functions': 50, 'Conditional Logic': 100 };
    expect(Object.keys(scores).sort()).toEqual([...READINESS_SKILLS].sort());
    // the page: equal base for a non-archetype company, leaned for the role
    const checkOverall = summarizeScores(scores, applyRoleWeights(equalWeights(READINESS_SKILLS), 'data-analyst', READINESS_ROLES)).overall;
    const stripeW = appWeightsFor('Stripe', false).weights;
    // the scenario must tell the three numbers apart
    expect(new Set([checkOverall, summarizeScores(scores, null).overall, summarizeScores(scores, stripeW).overall]).size).toBe(3);

    const raw = { at: Date.now(), company: 'Stripe', overall: checkOverall, weakest: 'Window Functions', scores, goal: 'interview', healthGoal: 'interview', date: '2026-12-20', intakeRole: 'analyst' };
    const rec = readReadinessRecord({ getItem: () => JSON.stringify(raw) });
    expect(rec.healthGoal).toBe('interview');
    const on = shownReadinessSummary(rec, { company: 'Stripe', weights: appWeightsFor('Stripe', true)?.weights || null, healthCheck: true });
    expect(on.overall).toBe(checkOverall);
    // off: today's re-weighting, untouched
    expect(shownReadinessSummary(rec, { company: 'Stripe', weights: stripeW, healthCheck: false })).toEqual(summarizeScores(scores, stripeW));
    // a record for another company, or the legacy page's record, is re-weighted as today
    expect(shownReadinessSummary(rec, { company: 'Wise', weights: null, healthCheck: true })).toEqual(summarizeScores(scores, null));
    const legacy = readReadinessRecord({ getItem: () => JSON.stringify({ ...raw, healthGoal: undefined }) });
    expect(shownReadinessSummary(legacy, { company: 'Stripe', weights: null, healthCheck: true })).toEqual(summarizeScores(scores, null));
  });

  it('the app reads both rules from the shared module, under ftbFlag(\'healthCheck\')', () => {
    expect(app).toContain("import { companyReadinessAllowed, shownReadinessSummary, linkGoalHandoff } from './utils/health-check.js';");
    expect(weightsFnSrc).toContain("if (!companyReadinessAllowed(company, { healthCheck: ftbFlag('healthCheck') })) return null;");
    expect(weightsFnSrc.indexOf('companyReadinessAllowed(')).toBeLessThan(weightsFnSrc.indexOf('companySkillWeights('));
    // the show-back and the status strip: no bare re-weighting of a stored record
    expect(app).not.toMatch(/summarizeScores\(rec\.scores/);
    expect(app.match(/shownReadinessSummary\(rec, \{ company: [^,]+, weights: w \? w\.weights : null, healthCheck: ftbFlag\('healthCheck'\) \}\)/g) || []).toHaveLength(2);
    const page = fs.readFileSync(path.join(ROOT, 'scripts/build-readiness-test.mjs'), 'utf8');
    expect(page).toContain('const archetype = companyReadinessAllowed(name, { healthCheck: true, archetypes: COMMITTED_ARCHETYPES });');
  });
});
