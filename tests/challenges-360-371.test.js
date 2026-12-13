// Challenges 360-371 (2026-12-04) — the Stripe archetype's set on the
// payments ledger (finans_payments). Shapes from the dated Stripe reports
// (docs/reads/companies/stripe.md): a day's approval and decline share,
// merchants by dispute rate over the last 30 days, a metric chosen and
// defended, records reconciled between two sources.
//
// Every reference solution is executed on the app's own table rule (a
// column's type is the first row's value) and its rows are PINNED — the
// grader compares a learner's rows to these, so a drifting result would
// accept wrong answers. Where a card names a trap, the trap query runs too
// and must give a DIFFERENT answer, or the card promises a lesson the data
// does not teach. The free three of the set, in the set's own order, are a
// sensible start: the Easy on-ramp, then the two shapes the analyst report
// names.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { challengeMatchesSkill } from '../src/utils/skill-drill.js';
import { CANONICAL_SKILLS } from '../src/utils/skill-calc.js';
import { companySetFreeIds } from '../src/utils/free-tier-boundary.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const sb = { window: { challengesData: [] }, console: { log() {} } };
vm.createContext(sb);
for (const f of ['payments-data.js', 'sector-challenges.js', 'challenge-companies.js']) vm.runInContext(readFileSync(here(`../src/data/${f}`), 'utf8'), sb);
const ds = sb.window.publicDatasetsData.finans_payments;
const IDS = Array.from({ length: 12 }, (_, i) => 360 + i);
const set = sb.window.sectorChallengesData.filter(c => c.id >= 360 && c.id <= 371);
const byId = id => set.find(c => c.id === id);

const db = new Database(':memory:');
for (const [name, t] of Object.entries(ds.tables)) {
  const types = t.columns.map((_, i) => { const s = t.data[0]?.[i]; return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT'; });
  db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
  const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
  db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
}
const rows = sql => db.prepare(sql).all().map(r => Object.values(r));
const run = id => rows(byId(id).solution);

describe('the set — twelve cards, one ledger, Stripe only', () => {
  it('exists in full on finans_payments, with every field the app reads, in both languages', () => {
    expect(set.map(c => c.id)).toEqual(IDS);
    for (const c of set) {
      expect(c.dataset, `#${c.id}`).toBe('finans_payments');
      expect(c.sectorTags, `#${c.id}`).toEqual(['finans', 'payments']);
      for (const t of c.tables) expect(Object.keys(ds.tables), `#${c.id} names ${t}`).toContain(t);
      for (const k of ['title', 'description', 'hint', 'solution', 'title_tr', 'description_tr', 'hint_tr']) expect(typeof c[k], `#${c.id}.${k}`).toBe('string');
      expect(c.example?.output && c.example_tr?.output, `#${c.id} examples`).toBeTruthy();
      expect(c.xpReward).toBeGreaterThan(0);
    }
  });

  it('is tagged Stripe and only Stripe', () => {
    for (const id of IDS) expect(sb.window.challengeCompanies[String(id)], `#${id}`).toEqual(['Stripe']);
  });

  it('is mostly Medium, some Hard, one Easy on-ramp — and every card lands on a canonical skill', () => {
    const mix = set.reduce((m, c) => ((m[c.difficulty] = (m[c.difficulty] || 0) + 1), m), {});
    expect(mix).toEqual({ Easy: 1, Medium: 7, Hard: 4 });
    for (const c of set) {
      const skills = CANONICAL_SKILLS.filter(s => challengeMatchesSkill(c, s));
      expect(skills.length, `#${c.id} canonical skills`).toBeGreaterThan(0);
    }
  });

  it('the free three, in the set\'s own order, are the on-ramp and the two reported shapes', () => {
    expect([...companySetFreeIds(set)]).toEqual([360, 361, 362]);
    expect(byId(360).difficulty).toBe('Easy');
  });

  it('names no company and claims no frequency in its own text', () => {
    for (const c of set) {
      const text = [c.title, c.description, c.hint, c.title_tr, c.description_tr, c.hint_tr].join(' ');
      expect(text, `#${c.id}`).not.toMatch(/Stripe|Revolut|Capital One|HackerRank|most[- ]asked|frequently/i);
    }
  });

  it('every solution orders its rows at the top level, so the grader compares them in sequence', () => {
    for (const c of set) expect(/ORDER BY [^)]*$/i.test(c.solution) || /LIMIT 1$/.test(c.solution), `#${c.id}`).toBe(true);
  });
});

describe('the solutions, run and pinned', () => {
  it('360 — failed charges by decline code', () => {
    expect(run(360)).toEqual([['generic_decline', 20], ['insufficient_funds', 15], ['expired_card', 7], ['incorrect_cvc', 5], ['do_not_honor', 3]]);
  });

  it('361 — the week of 16-22 November, the spike on the 18th', () => {
    expect(run(361)).toEqual([
      ['2026-11-16', 1, 100, 0], ['2026-11-17', 4, 100, 0], ['2026-11-18', 19, 10.5, 89.5], ['2026-11-19', 4, 100, 0],
      ['2026-11-20', 1, 100, 0], ['2026-11-21', 2, 100, 0], ['2026-11-22', 4, 75, 25],
    ]);
  });

  it('362 — dispute rate per merchant, November; the 5-charge minimum drops a 2-of-4 merchant', () => {
    expect(run(362)).toEqual([
      ['Mossgrove Games', 6, 3, 50], ['Copperleaf Books', 8, 2, 25], ['Harbor Stays', 7, 1, 14.29], ['Pixelvault', 8, 1, 12.5],
      ['Fernway Market', 11, 1, 9.09], ['Brightline Fitness', 13, 0, 0], ['Lumen Notes', 9, 0, 0], ['Orbit Learning', 7, 0, 0], ['Saltbox Kitchen', 10, 0, 0],
    ]);
    const noMin = rows(byId(362).solution.replace(' HAVING COUNT(*) >= 5', ''));
    expect(noMin[0]).toEqual(['Mossgrove Games', 6, 3, 50]);
    expect(noMin.some(r => r[0] === 'Tidewater Tours' && r[3] === 50)).toBe(true);
  });

  it('363 — net volume; joining refunds row by row inflates gross', () => {
    const got = run(363);
    expect(got).toHaveLength(12);
    expect(got[0]).toEqual(['Harbor Stays', 8690.22, 975.48, 7714.74]);
    expect(got.find(r => r[0] === 'Juniper Supply')).toEqual(['Juniper Supply', 583.76, 0, 583.76]);
    const fanOut = rows("SELECT m.name, ROUND(SUM(c.amount), 2) FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id LEFT JOIN refunds r ON r.charge_id = c.charge_id WHERE c.status = 'succeeded' GROUP BY m.merchant_id ORDER BY m.merchant_id");
    expect(fanOut.find(r => r[0] === 'Fernway Market')[1]).toBe(2889.92);
    expect(got.find(r => r[0] === 'Fernway Market')[1]).toBe(2630.42);
  });

  it('364 — take rate by plan; the dispute fee in the join doubles disputed charges', () => {
    expect(run(364)).toEqual([['standard', 6304.38, 217.61, 3.45], ['volume', 5601.78, 164.27, 2.93], ['custom', 10450.28, 238.52, 2.28]]);
    const loose = rows(byId(364).solution.replace(" AND f.type = 'processing'", ''));
    expect(loose[0]).toEqual(['standard', 7627.2, 517.61, 6.79]);
  });

  it('365 — no November success: the all-declined merchant stays in; an anti-join that forgets the status loses it', () => {
    expect(run(365)).toEqual([[7, 'Quill & Ink', 0], [12, 'Juniper Supply', 3]]);
    const noStatus = rows("SELECT m.merchant_id FROM merchants m LEFT JOIN charges c ON c.merchant_id = m.merchant_id AND c.created_at >= '2026-11-01' AND c.created_at < '2026-12-01' WHERE c.charge_id IS NULL ORDER BY 1");
    expect(noStatus).toEqual([[7]]);
  });

  it('366 — twelve full Monday weeks, the first with no previous week', () => {
    const got = run(366);
    expect(got.map(r => r[0])).toEqual(['2026-09-07', '2026-09-14', '2026-09-21', '2026-09-28', '2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26', '2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23']);
    expect(got[0]).toEqual(['2026-09-07', 532.17, null, null]);
    expect(got[1]).toEqual(['2026-09-14', 1831.54, 532.17, 244.2]);
    expect(got[11]).toEqual(['2026-11-23', 2024.6, 1399.82, 44.6]);
  });

  it('367 — recovery within 24 hours by decline code', () => {
    expect(run(367)).toEqual([['expired_card', 7, 3, 42.9], ['do_not_honor', 3, 1, 33.3], ['insufficient_funds', 15, 5, 33.3], ['generic_decline', 20, 1, 5], ['incorrect_cvc', 5, 0, 0]]);
  });

  it('368 — the spike day and the merchant behind it', () => {
    expect(run(368)).toEqual([['2026-11-18', 89.5, 'Pixelvault', 16, 17, 94.1]]);
  });

  it('369 — three payouts off the ledger; forget the disputes and it is thirteen', () => {
    expect(run(369)).toEqual([
      [8, 'Saltbox Kitchen', '2026-09-01', 258.22, 255.02, -3.2],
      [15, 'Brightline Fitness', '2026-10-01', 466.98, 441.98, -25],
      [30, 'Fernway Market', '2026-11-01', 744.99, 759.49, 14.5],
    ]);
    const sol = byId(369).solution;
    const noDisputes = sol.replace(/ UNION ALL SELECT c\.merchant_id, d\.created_at, -\(d\.amount \+ 15\) FROM disputes d JOIN charges c ON c\.charge_id = d\.charge_id/, '');
    expect(noDisputes).not.toBe(sol);
    expect(rows(noDisputes)).toHaveLength(13);
    expect(byId(369).example.output).toBe('3 rows; forget the disputes and it is 13');
  });

  it('370 — win rate over closed disputes; dividing by all of them counts the open ones as lost', () => {
    expect(run(370)).toEqual([['product_not_received', 4, 2, 50], ['fraudulent', 10, 4, 40], ['duplicate', 6, 2, 33.3], ['subscription_canceled', 3, 0, 0]]);
    const allDisputes = rows("SELECT reason, ROUND(100.0 * SUM(status = 'won') / COUNT(*), 1) FROM disputes GROUP BY reason ORDER BY reason");
    expect(allDisputes.find(r => r[0] === 'duplicate')[1]).not.toBe(33.3);
  });

  it('371 — the November leader of each category', () => {
    expect(run(371)).toEqual([
      ['travel', 'Harbor Stays', 2960.79], ['marketplace', 'Fernway Market', 931.98], ['saas', 'Brightline Fitness', 756.65],
      ['ecommerce', 'Copperleaf Books', 305.36], ['food_delivery', 'Saltbox Kitchen', 257.62], ['digital_goods', 'Pixelvault', 153.05],
    ]);
  });

  it('every example quotes the data, in both languages', () => {
    const quoted = {
      360: 'failed_charges=20', 361: 'attempts=19, approval_pct=10.5, decline_pct=89.5', 362: 'charges=6, disputes=3',
      363: 'gross_usd=8690.22, refunded_usd=975.48, net_usd=7714.74', 364: 'take_rate_pct=3.45', 365: 'november_attempts=0',
      366: 'gross_usd=1831.54, prev_week_usd=532.17, wow_change_pct=244.2', 367: 'failed=7, recovered=3, recovery_pct=42.9',
      370: 'closed=4, won=2', 371: 'gross_usd=2960.79',
    };
    for (const [id, s] of Object.entries(quoted)) {
      expect(byId(Number(id)).example.output, `#${id}`).toContain(s);
      expect(byId(Number(id)).example_tr.output, `#${id} tr`).toContain(s);
    }
  });
});
