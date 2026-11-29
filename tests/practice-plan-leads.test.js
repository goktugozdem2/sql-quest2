// The Learning Path's "Your <Company> plan" card leads with the company's lead
// questions (src/data/company-plan-leads.js), against the LIVE bank.
//
// #465 made the Coach plan (`planToDate`) and the roadmap lead with Stripe's
// six card-ledger questions, but the plan a Stripe target actually SEES is
// this card, built by `buildPracticePlan` (src/utils/practice-plan.js). Its
// Today opened 174, 175, 176 and held none of the six (live QA 2026-11-29).
// These tests pin:
//   1. a Stripe plan's Today opens on the leads, Easy before Medium, in
//      curriculum order — on a reversed bank too, and for 'stripe' typed in
//      lower case;
//   2. the leads are in the set the card counts ("N of M done"), and the
//      free-only rule still holds: the locked Hard lead (298) is never planned
//      and never counted;
//   3. a solved lead drops out, and once the playable leads are done Today is
//      the plan it always was;
//   4. every company without a lead entry gets the same plan, byte for byte,
//      against values recorded from origin/main (5d0e8f39) before this change.

import { describe, it, expect, beforeAll } from 'vitest';
import { buildPracticePlan, planScope, PLAN_TODAY_MAX } from '../src/utils/practice-plan.js';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { COMPANY_PLAN_LEADS } from '../src/data/company-plan-leads.js';

const STRIPE_SIX = [280, 286, 292, 293, 294, 298];
const LEVELS = { 'Window Functions': 20, Joins: 80, 'Querying Basics': 60 };
const RANK = { Easy: 0, Medium: 1, Hard: 2 };

let bank;
let companyMap;
let byId;

beforeAll(async () => {
  globalThis.window = globalThis.window || {};
  globalThis.window.location = globalThis.window.location || { search: '' };
  await import('../src/data/feature-flags.js');
  await import('../src/data/challenges.js');
  await import('../src/data/sector-challenges.js');
  await import('../src/data/challenge-companies.js');
  bank = globalThis.window.challengesData;
  companyMap = globalThis.window.challengeCompanies;
  byId = new Map(bank.map(c => [c.id, c]));
});

const plan = (company, solvedIds = [], b = bank) =>
  buildPracticePlan({ company, bank: b, companyMap, skillLevels: LEVELS, solvedIds, daysLeft: 10 });
const todayIds = p => p.today.map(t => t.id);

describe('a Stripe plan opens on Stripe\'s lead questions', () => {
  it('the registry still holds the six, all tagged Stripe', () => {
    expect([...COMPANY_PLAN_LEADS.Stripe].sort((a, b) => a - b)).toEqual(STRIPE_SIX);
    for (const id of STRIPE_SIX) expect(companyMap[String(id)] || [], `#${id}`).toContain('Stripe');
  });

  it('cold: Today is 286, 280, 292 (was 174, 175, 176), Easy before Medium', () => {
    const p = plan('Stripe');
    expect(p.company).toBe('Stripe');
    expect(todayIds(p)).toEqual([286, 280, 292]);
    for (const id of todayIds(p)) expect(STRIPE_SIX).toContain(id);
    const ranks = p.today.map(t => RANK[t.difficulty]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('the leads come before the weakest-skill picks once there are enough solves to name them', () => {
    const p = plan('Stripe', [91, 92, 93]);
    expect(p.weakest.length).toBeGreaterThan(0);
    expect(todayIds(p)).toEqual([286, 280, 292]);
  });

  it('a solved lead drops out and the next lead takes its slot', () => {
    expect(todayIds(plan('Stripe', [286]))).toEqual([280, 292, 293]);
    expect(todayIds(plan('Stripe', [286, 280, 292, 293]))[0]).toBe(294);
  });

  it('the same Today on a reversed bank and for "stripe" in lower case', () => {
    expect(todayIds(plan('Stripe', [], bank.slice().reverse()))).toEqual([286, 280, 292]);
    expect(todayIds(plan('stripe'))).toEqual([286, 280, 292]);
  });
});

describe('the count stays the card\'s own, and the plan stays free-only', () => {
  it('every playable lead is in the set "N of M done" counts; the locked Hard 298 is in neither', () => {
    const { scope } = planScope('Stripe', bank, companyMap);
    const scopeIds = new Set(scope.map(c => c.id));
    for (const id of STRIPE_SIX) expect(scopeIds.has(id), `#${id} in Stripe's set`).toBe(true);
    expect(byId.get(298).difficulty).toBe('Hard');
    expect(isFreePreview(byId.get(298))).toBe(false);

    const cold = plan('Stripe');
    const playable = STRIPE_SIX.filter(id => id !== 298);
    // Solving the five playable leads moves the count by exactly five.
    const done = plan('Stripe', playable);
    expect(done.solvedInScope - cold.solvedInScope).toBe(playable.length);
    expect(cold.remaining - done.remaining).toBe(playable.length);
    expect(done.totalInScope).toBe(cold.totalInScope);
    // 298 never appears, however far the person gets.
    for (const solved of [[], playable, [...playable, 174, 175, 176]]) {
      expect(todayIds(plan('Stripe', solved))).not.toContain(298);
    }
  });

  it('once the playable leads are solved, Today is the plain plan again (no lead left to put first)', () => {
    const p = plan('Stripe', STRIPE_SIX.filter(id => id !== 298));
    expect(p.today).toHaveLength(PLAN_TODAY_MAX);
    for (const id of todayIds(p)) expect(STRIPE_SIX).not.toContain(id);
  });
});

// Recorded from origin/main (5d0e8f39) before this change with the same
// inputs: Today as "id:skill", weakest as "skill=level", remaining,
// solvedInScope, totalInScope, quota.perDay. A company with no lead entry
// must come out byte for byte the same.
const BEFORE = {
  Wise: {
    cold: ['136:Querying Basics 275:Querying Basics 285:Querying Basics', '', 13, 0, 13, 2],
    warm: ['285:Aggregation & Grouping 282:Subqueries & CTEs 14:Conditional Logic', 'Aggregation & Grouping=0 Subqueries & CTEs=0 Conditional Logic=0', 12, 1, 13, 2],
  },
  'Capital One': {
    cold: ['275:Querying Basics 276:Querying Basics 277:Querying Basics', '', 19, 0, 19, 2],
    warm: ['276:Aggregation & Grouping 278:Subqueries & CTEs 288:Conditional Logic', 'Aggregation & Grouping=0 Subqueries & CTEs=0 Conditional Logic=0', 16, 3, 19, 2],
  },
  Snowflake: {
    cold: ['117:Querying Basics 119:Querying Basics 1:Querying Basics', '', 53, 0, 53, 6],
    warm: ['1:Aggregation & Grouping 10:Subqueries & CTEs 5:Conditional Logic', 'Aggregation & Grouping=0 Subqueries & CTEs=0 Conditional Logic=0', 53, 0, 53, 6],
  },
};
const SOLVED = { cold: [], warm: [91, 92, 93, 275, 280, 286] };
const summary = p => [
  p.today.map(t => `${t.id}:${t.skill}`).join(' '),
  p.weakest.map(w => `${w.skill}=${w.level}`).join(' '),
  p.remaining, p.solvedInScope, p.totalInScope, p.quota && p.quota.perDay,
];

describe('every company without a lead entry is unchanged, byte for byte', () => {
  for (const company of Object.keys(BEFORE)) {
    for (const state of Object.keys(SOLVED)) {
      it(`${company} (${state})`, () => {
        expect(COMPANY_PLAN_LEADS[company]).toBeUndefined();
        expect(summary(plan(company, SOLVED[state]))).toEqual(BEFORE[company][state]);
      });
    }
  }

  it('no company named: the whole-bank plan still opens on the beginner ladder', () => {
    expect(todayIds(plan(null))).toEqual([91, 92, 93]);
  });
});
