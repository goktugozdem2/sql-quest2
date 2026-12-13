// A company's plan leads with its own questions (src/data/company-plan-leads.js,
// BACKLOG FB-2026-11-29-1 part a), against the LIVE bank.
//
// A trial user preparing for a Stripe interview asked for payments /
// merchants / disputes questions. Six were already tagged Stripe on the card
// ledger (280, 286, 292, 293, 294, 298), but the curriculum comparator put
// the 30 generic ecommerce questions of Stripe's set ahead of them: 280 sat on
// day 6 of a ten-day Coach plan, and 293/294/298 never reached the free ten
// of the roadmap. These tests pin:
//   1. the registry is backed by the tags (a lead must be tagged for its company);
//   2. the Coach plan (`planToDate`) for Stripe starts with the six, Easy/Medium
//      before the Hard, in curriculum order — the same on a reversed bank;
//   3. the roadmap (`buildRoadmap`) puts the six first inside each difficulty,
//      the ramp kept, the free quota still the first wall;
//   4. every other company's plan is unchanged, byte for byte, against arrays
//      recorded from origin/main before this change.

import { describe, it, expect, beforeAll } from 'vitest';
import { findPlanTarget, findTarget, planToDate, planLeadIds, TARGET_KIND } from '../src/utils/interview-prep.js';
import { buildRoadmap } from '../src/utils/personal-roadmap.js';
import { makeChallengeComparator } from '../src/utils/challenge-order.js';
import { SQL_ROADMAP_CHALLENGE_ORDER } from '../src/data/roadmap-stages.js';
import { FREE_SOLVE_QUOTA } from '../src/utils/free-tier-boundary.js';
import { COMPANY_PLAN_LEADS } from '../src/data/company-plan-leads.js';

const STRIPE_SIX = [280, 286, 292, 293, 294, 298];
const NOW = Date.UTC(2026, 10, 29, 12);
const LEVELS = { 'Window Functions': 20, Joins: 80 };
const RANK = { Easy: 0, Medium: 1, Hard: 2 };

let bank;
let companyMap;
let mocks;
let opts;
let byId;

beforeAll(async () => {
  globalThis.window = globalThis.window || {};
  globalThis.window.location = globalThis.window.location || { search: '' };
  await import('../src/data/feature-flags.js');
  await import('../src/data/challenges.js');
  await import('../src/data/sector-challenges.js');
  await import('../src/data/challenge-companies.js');
  await import('../src/data/mock-interviews.js');
  await import('../src/data/goals.js');
  await import('../src/data/debug-challenges.js');
  bank = globalThis.window.challengesData;
  companyMap = globalThis.window.challengeCompanies;
  mocks = globalThis.window.mockInterviewsData;
  opts = { companyMap, mocks, goals: globalThis.window.coachGoals };
  byId = new Map(bank.map(c => [c.id, c]));
});

const coachPlan = (company, b = bank) => planToDate({
  target: findPlanTarget(company, b, companyMap, mocks),
  readiness: null,
  skillLevels: LEVELS,
  solvedIds: [],
  bank: b,
  daysRemaining: 10,
  now: NOW,
  curriculumOrder: SQL_ROADMAP_CHALLENGE_ORDER,
});
const planIds = plan => plan.days.map(d => d.items.map(i => i.challengeId ?? i.interviewId));
const roadmapIds = r => r.steps.map(s => s.challengeId ?? s.mockId);

describe('the registry is backed by the tags', () => {
  it('every lead id is in the bank and tagged for its company', () => {
    for (const [company, list] of Object.entries(COMPANY_PLAN_LEADS)) {
      expect(list.length, company).toBeGreaterThan(0);
      for (const id of list) {
        expect(byId.has(id), `${company} lead #${id} is not in the bank`).toBe(true);
        expect(companyMap[String(id)] || [], `${company} lead #${id} is not tagged ${company}`).toContain(company);
      }
      // A lead list only reorders a set the plan already has.
      expect(findPlanTarget(company, bank, companyMap, mocks), company).not.toBeNull();
    }
  });

  it('Stripe\'s six are the card-ledger questions, and Stripe stays a TAGGED target (no authored set, no set gate)', () => {
    expect([...COMPANY_PLAN_LEADS.Stripe].sort((a, b) => a - b)).toEqual(STRIPE_SIX);
    for (const id of STRIPE_SIX) expect(byId.get(id).dataset, `#${id}`).toBe('finans_fraud');
    expect(findTarget('Stripe', bank, companyMap, mocks)).toBeNull();
    expect(findPlanTarget('Stripe', bank, companyMap, mocks).kind).toBe(TARGET_KIND.TAGGED);
  });

  it('planLeadIds: the target\'s own tagged ids only, case-insensitive, empty for a company with no entry', () => {
    const stripe = findPlanTarget('Stripe', bank, companyMap, mocks);
    expect(planLeadIds(stripe).sort((a, b) => a - b)).toEqual(STRIPE_SIX);
    expect(planLeadIds({ ...stripe, company: 'stripe' }).sort((a, b) => a - b)).toEqual(STRIPE_SIX);
    expect(planLeadIds(findPlanTarget('Snowflake', bank, companyMap, mocks))).toEqual([]);
    // An id not in the target's set is never pulled in.
    expect(planLeadIds({ company: 'Acme', challengeIds: [1, 2] }, { Acme: [2, 999] })).toEqual([2]);
    expect(planLeadIds(null)).toEqual([]);
    expect(planLeadIds({ company: 'Stripe' })).toEqual([]);
  });
});

describe('the Coach plan for Stripe starts with the six', () => {
  it('the first six target items are the six, in curriculum order (Easy, Mediums, then the Hard)', () => {
    const plan = coachPlan('Stripe');
    const targets = plan.days.flatMap(d => d.items).filter(i => i.kind === 'target');
    const first = targets.slice(0, 6).map(i => i.challengeId);
    const cmp = makeChallengeComparator(SQL_ROADMAP_CHALLENGE_ORDER);
    expect(first).toEqual(STRIPE_SIX.map(id => byId.get(id)).sort(cmp).map(c => c.id));
    expect(first).toEqual([286, 280, 292, 293, 294, 298]);
    for (let i = 1; i < first.length; i++) {
      expect(RANK[byId.get(first[i - 1]).difficulty]).toBeLessThanOrEqual(RANK[byId.get(first[i]).difficulty]);
    }
    // Pinned: days 1–2 are the six; the rest of the set follows in curriculum order.
    // 2026-12-04: the twelve payments challenges (360-371) are tagged Stripe,
    // so they join the set after the six in curriculum order.
    expect(planIds(plan)).toEqual([
      [286, 280, 292], [293, 294, 298], [37, 79, 24], [50, 174, 175], [176, 360, 56],
      [66, 75, 121], [124, 126, 162], [172, 173, 361], [362, 363, 364], [365, 370, 98, 'top-10-most-asked'],
    ]);
  });

  it('a solved lead drops out and the next lead moves up', () => {
    const plan = planToDate({
      target: findPlanTarget('Stripe', bank, companyMap, mocks),
      readiness: null, skillLevels: LEVELS, solvedIds: [286, 280], bank, daysRemaining: 10, now: NOW,
      curriculumOrder: SQL_ROADMAP_CHALLENGE_ORDER,
    });
    expect(plan.today.map(i => i.challengeId)).toEqual([292, 293, 294]);
  });

  it('the raw bank order changes nothing (fragile area 4)', () => {
    expect(planIds(coachPlan('Stripe', bank.slice().reverse()))).toEqual(planIds(coachPlan('Stripe')));
  });
});

describe('the roadmap for Stripe puts the six first inside each difficulty', () => {
  for (const level of ['brand-new', 'basics', 'working', 'advanced']) {
    it(`${level}: leads before the rest of their difficulty in each part, the ramp kept, the wall at the 10th free solve`, () => {
      const r = buildRoadmap({ company: 'Stripe', level }, bank, opts);
      const leads = new Set(STRIPE_SIX);
      for (const part of ['free', 'after_wall']) {
        const seq = r.steps.filter(s => s.kind === 'challenge' && s.part === part).map(s => byId.get(s.challengeId));
        for (let i = 1; i < seq.length; i++) {
          const a = seq[i - 1]; const b = seq[i];
          expect(RANK[a.difficulty] <= RANK[b.difficulty], `${part} ramp ${a.id}→${b.id}`).toBe(true);
          if (a.difficulty === b.difficulty) {
            expect(!leads.has(a.id) && leads.has(b.id), `${part}: lead #${b.id} after non-lead #${a.id}`).toBe(false);
          }
        }
      }
      expect(r.wallAt).toBeGreaterThan(0);
      const before = r.steps.slice(0, r.wallAt);
      expect(before.filter(s => s.proOnly)).toEqual([]);
      expect(before.filter(s => s.kind !== 'mock' && !s.proOnly).length).toBe(FREE_SOLVE_QUOTA);
    });
  }

  // 2026-12-04: with the payments set (360-371) tagged Stripe, the set's skill
  // mix moved, and a basics plan's two Hard slots go to the skills it now
  // weighs most (79, 74); 298, the one Hard lead, no longer gets a slot. The
  // five non-Hard leads keep their places, and every lead still comes first
  // inside its difficulty.
  it('basics (the interview default): 286 is step 1, 280 and 292 inside the free ten, the five non-Hard leads in the plan', () => {
    const r = buildRoadmap({ company: 'Stripe', level: 'basics' }, bank, opts);
    expect(roadmapIds(r)).toEqual([
      286, 104, 138, 168, 174, 176, 177, 360, 280, 292, 'sql-fundamentals-free',
      293, 294, 37, 56, 66, 75, 124, 126, 79, 74, 'top-10-most-asked',
    ]);
    for (const id of STRIPE_SIX.filter(id => byId.get(id).difficulty !== 'Hard')) expect(roadmapIds(r)).toContain(id);
  });
});

// Recorded from origin/main (af773c24) before this change, with the same
// inputs. A company with no lead entry must come out byte for byte the same.
const BEFORE = {
  plan: {
    Snowflake: [[107, 106, 19], [34, 109, 37], [57, 108, 115], [31, 33, 35], [111, 43, 44], [112, 23, 24], [47, 50, 67], [73, 117, 119], [1, 5, 6], [7, 8, 98, 'top-10-most-asked']],
    'Capital One': [[275, 276, 277], [285, 286, 287], [288, 289, 278], [279, 280, 281], [282, 290, 291], [292, 293, 294], [295, 283, 284], [296, 297, 298], [299, 98, 99], [34, 104, 110, 'capital-one-codesignal']],
    Wise: [[136, 275, 285], [289, 14, 56], [121, 126], [152, 154], [156, 282], [295, 20], [84, 296], [98, 99], [34, 104], [110, 79, 'top-10-most-asked']],
  },
  roadmap: {
    Snowflake: [98, 99, 105, 104, 168, 177, 178, 107, 106, 19, 'sql-fundamentals-free', 34, 109, 37, 57, 108, 115, 33, 112, 31, 44, 'top-10-most-asked'],
    'Capital One': [98, 99, 105, 138, 168, 174, 177, 275, 276, 277, 'sql-fundamentals-free', 278, 279, 280, 281, 282, 290, 291, 293, 296, 297, 'capital-one-codesignal'],
    Wise: [98, 105, 104, 136, 138, 168, 177, 275, 285, 289, 'sql-fundamentals-free', 14, 56, 121, 126, 152, 154, 156, 282, 20, 84, 'top-10-most-asked'],
  },
};

describe('every other company is unchanged, byte for byte', () => {
  for (const company of Object.keys(BEFORE.plan)) {
    it(`${company}: no lead entry, the same Coach plan and roadmap as before`, () => {
      expect(planLeadIds(findPlanTarget(company, bank, companyMap, mocks))).toEqual([]);
      expect(planIds(coachPlan(company))).toEqual(BEFORE.plan[company]);
      expect(roadmapIds(buildRoadmap({ company, level: 'basics' }, bank, opts))).toEqual(BEFORE.roadmap[company]);
    });
  }
});
