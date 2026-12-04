// SQL Quest — a signed company's free three come from its AUTHORED set
//
// THE BUG (found 2026-12-04, founder's go the same day)
//
// Under `companySetGate` a signed company's view (an archetype member:
// Capital One, Revolut; Stripe once #549's `stripeInterviewSet` is on) frees
// the first three of the set and walls the rest. "The set" was every
// challenge TAGGED with the company, sorted by difficulty then id — and the
// tags cast wider than what was written for the company. Revolut's 38 tagged
// hold 12 authored (300-311, `finans_neobank`), so its free three were 275
// and 277 from Capital One's card ledger, then 300. Stripe's 36 tagged would
// have freed the generic JOIN warm-ups 174, 175, 176, not the 360-362 written
// for its screen. The Revolut page's hero named 275 for the same reason.
//
// The rule now: for a signed member, the free three are the first three of
// the part of its tags on its archetype's own dataset (`companyAuthoredSet`
// — eligibleTargets' rule), in the set's order (difficulty, then id — the
// order the personal roadmap and the Pro welcome already read the authored
// set in). Every other company, and the general list, is untouched. The page
// names its question 1 from the same function, and any "first N of the M"
// it states is the free count of the authored set.
//
// Proven by deliberate breaks (2026-12-04): with `companySetFreeIds`
// ignoring `company` (the old behaviour), six tests here failed by name —
// "Revolut frees 300, 301, 303 …" and "the gate walls Revolut's card-ledger
// Easy ones …" among them — and company-hero-cta's "the named question …"
// failed on the Revolut page (it named 275); with the Revolut FAQ put back to
// "the first 3 of the 38", "every 'first N of the M' …" failed on
// revolut-sql-interview; with app.jsx's companyGateFreeIds call dropping
// `companyFilter`, "both free-id call sites in app.jsx pass the company"
// failed.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COMPANY_SET_FREE_COUNT, companyAuthoredSet, companySetFreeIds, companySetGate, companySetOrder,
} from '../src/utils/free-tier-boundary.js';
import { INTERVIEW_ARCHETYPES, archetypeForCompany } from '../src/data/interview-archetypes.js';
import { loadBank } from '../scripts/build-company-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const bank = loadBank();
const ALL = [...bank.byId.values()];
const tagged = name => ALL.filter(c => (bank.tags[c.id] || bank.tags[String(c.id)] || []).includes(name));
const ids = set => [...set].sort((a, b) => a - b);

// A registry with Stripe signed the way #549 signs it, for the "Stripe picks
// this up from its archetype" checks — #549's branch is not touched here.
const WITH_STRIPE = [
  ...INTERVIEW_ARCHETYPES,
  { id: 'payments-platform-analyst', dataset: 'finans_payments', members: [{ company: 'Stripe' }] },
];
const C = (id, difficulty, dataset) => ({ id, difficulty, dataset });

describe('companyAuthoredSet / companySetFreeIds — the pure half', () => {
  const FIXTURE = [
    C(174, 'Easy', 'ecommerce'), C(175, 'Easy', 'ecommerce'), C(176, 'Easy', 'ecommerce'),
    C(360, 'Easy', 'finans_payments'), C(361, 'Medium', 'finans_payments'), C(362, 'Medium', 'finans_payments'),
    C(363, 'Medium', 'finans_payments'), C(370, 'Hard', 'finans_payments'), C(20, 'Hard', 'ecommerce'),
  ];

  it('a signed member: the first three of the part on its archetype\'s dataset, in the set\'s order', () => {
    expect(companyAuthoredSet(FIXTURE, 'Stripe', WITH_STRIPE).map(c => c.id)).toEqual([360, 361, 362, 363, 370]);
    expect(ids(companySetFreeIds(FIXTURE, 'Stripe', WITH_STRIPE))).toEqual([360, 361, 362]);
    // the order is the set's, not the array's
    expect(ids(companySetFreeIds(FIXTURE.slice().reverse(), 'stripe ', WITH_STRIPE))).toEqual([360, 361, 362]);
  });

  it('a company that is not signed, or no company: the whole set, as before', () => {
    expect(companyAuthoredSet(FIXTURE, 'Stripe')).toEqual([]); // dark on main
    expect(ids(companySetFreeIds(FIXTURE, 'Stripe'))).toEqual([174, 175, 176]);
    expect(ids(companySetFreeIds(FIXTURE, 'Snowflake', WITH_STRIPE))).toEqual([174, 175, 176]);
    expect(ids(companySetFreeIds(FIXTURE))).toEqual([174, 175, 176]);
  });

  it('a signed member with nothing on its dataset in scope falls back to the whole set', () => {
    const offData = FIXTURE.filter(c => c.dataset !== 'finans_payments');
    expect(companyAuthoredSet(offData, 'Stripe', WITH_STRIPE)).toEqual([]);
    expect(ids(companySetFreeIds(offData, 'Stripe', WITH_STRIPE))).toEqual([174, 175, 176]);
  });

  it('the gate frees the authored three, walls the generic warm-ups, never takes a solve back', () => {
    const ON = { flagOn: true, isPro: false, companyFilter: 'Stripe', authored: true, scoped: FIXTURE, solved: new Set(), archetypes: WITH_STRIPE };
    for (const id of [360, 361, 362]) expect(companySetGate({ ...ON, challenge: { id } }).gated, `#${id}`).toBe(false);
    for (const id of [174, 175, 176, 363, 370, 20]) expect(companySetGate({ ...ON, challenge: { id } }).gated, `#${id}`).toBe(true);
    expect(companySetGate({ ...ON, challenge: { id: 174 } })).toMatchObject({ position: 1, freeCount: 3, setSize: 9 });
    expect(ids(companySetGate({ ...ON, challenge: { id: 363 } }).freeIds)).toEqual([360, 361, 362]);
    expect(companySetGate({ ...ON, challenge: { id: 174 }, solved: [174] }).gated).toBe(false);
    expect(companySetGate({ ...ON, isPro: true, challenge: { id: 174 } }).gated).toBe(false);
    expect(companySetGate({ ...ON, flagOn: false, challenge: { id: 174 } }).gated).toBe(false);
    expect(companySetGate({ ...ON, authored: false, challenge: { id: 174 } }).gated).toBe(false);
  });
});

describe('the live bank', () => {
  it('Capital One frees 275, 276, 277 — the first three of its 25 authored, unchanged', () => {
    const scoped = tagged('Capital One');
    expect(companyAuthoredSet(scoped, 'Capital One').length).toBe(25);
    expect(ids(companySetFreeIds(scoped, 'Capital One'))).toEqual([275, 276, 277]);
  });

  it('Revolut frees 300, 301, 303 — the first three of 300-311 in the set\'s order — not 275, 277, 300', () => {
    const scoped = tagged('Revolut');
    expect(ids(companySetFreeIds(scoped))).toEqual([275, 277, 300]); // the whole tagged set, the old pick
    expect(companyAuthoredSet(scoped, 'Revolut').map(c => c.id).sort((a, b) => a - b))
      .toEqual([300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311]);
    expect(ids(companySetFreeIds(scoped, 'Revolut'))).toEqual([300, 301, 303]);
  });

  it('the gate walls Revolut\'s card-ledger Easy ones and opens its authored three', () => {
    const ON = { flagOn: true, isPro: false, companyFilter: 'Revolut', authored: true, scoped: tagged('Revolut'), solved: new Set() };
    expect(companySetGate({ ...ON, challenge: { id: 275 } }).gated).toBe(true);
    expect(companySetGate({ ...ON, challenge: { id: 277 } }).gated).toBe(true);
    for (const id of [300, 301, 303]) expect(companySetGate({ ...ON, challenge: { id } }).gated, `#${id}`).toBe(false);
    expect(companySetGate({ ...ON, challenge: { id: 275 }, solved: [275] }).gated).toBe(false);
  });

  it('every signed member\'s free three sit on its archetype\'s dataset', () => {
    for (const a of INTERVIEW_ARCHETYPES) {
      for (const m of a.members) {
        const scoped = tagged(m.company);
        const free = companySetFreeIds(scoped, m.company);
        expect(free.size, m.company).toBe(COMPANY_SET_FREE_COUNT);
        for (const id of free) expect(bank.byId.get(id).dataset, `${m.company} #${id}`).toBe(a.dataset);
        expect(ids(free), m.company).toEqual(ids(companySetOrder(companyAuthoredSet(scoped, m.company)).slice(0, 3).map(c => c.id)));
      }
    }
  });

  it('Stripe, signed on finans_payments, would free its own first three; on main it is unchanged', () => {
    const scoped = tagged('Stripe');
    expect(ids(companySetFreeIds(scoped))).toEqual([174, 175, 176]);
    expect(ids(companySetFreeIds(scoped, 'Stripe'))).toEqual([174, 175, 176]); // not signed on main
    const withSet = [...scoped, C(360, 'Easy', 'finans_payments'), C(361, 'Medium', 'finans_payments'), C(362, 'Medium', 'finans_payments'), C(368, 'Hard', 'finans_payments')];
    expect(ids(companySetFreeIds(withSet, 'Stripe', WITH_STRIPE))).toEqual([360, 361, 362]);
  });

  it('a company that is not signed keeps the whole set\'s first three', () => {
    const names = new Set(Object.values(bank.tags).flat());
    let checked = 0;
    for (const name of names) {
      if (archetypeForCompany(name)) continue;
      const scoped = tagged(name);
      expect(ids(companySetFreeIds(scoped, name)), name).toEqual(ids(companySetFreeIds(scoped)));
      checked++;
    }
    expect(checked).toBeGreaterThan(20);
  });
});

describe('the app and the pages say the same free three', () => {
  it('both free-id call sites in app.jsx pass the company', () => {
    const app = read('src/app.jsx');
    // the import line names it without calling it, so every match is a call
    const calls = app.split('\n').filter(l => /\bcompanySetFreeIds\(/.test(l));
    expect(calls.length).toBe(2);
    for (const line of calls) expect(line.trim(), line.trim()).toMatch(/companySetFreeIds\((scoped|companyScopedChallenges\(\)), companyFilter\)/);
  });

  it('every "first N of the M" on a signed company page is the free count of its authored set', () => {
    for (const a of INTERVIEW_ARCHETYPES) {
      for (const m of a.members) {
        const rel = `src/${m.pageSlug}-sql-interview.html`;
        const html = read(rel);
        const authored = companyAuthoredSet(tagged(m.company), m.company).length;
        const claims = [...html.matchAll(/first (\d+) of the (\d+)/g)];
        for (const [, n, of] of claims) {
          expect(Number(n), rel).toBe(COMPANY_SET_FREE_COUNT);
          expect(Number(of), `${rel}: "first ${n} of the ${of}" — ${m.company}'s authored set holds ${authored}`).toBe(authored);
        }
      }
    }
  });
});
