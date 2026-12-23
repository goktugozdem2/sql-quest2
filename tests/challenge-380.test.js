// Challenge 380 (2026-12-15) — one row per order from a long event log, the
// "long to wide" pivot. The shape comes from one candidate's report of an
// Amazon BIE screen (docs/reads/amazon-bie-candidate-report-2026-12-15.md;
// name withheld). The card is our wording on our own synthetic table
// (ecommerce.order_events), not the interview's question.
//
// The bank already had the counting pivot (14, SUM(CASE ... THEN 1 ...)).
// This one carries VALUES across: each event's time into its own column.
//
// The grader compares a learner's rows to the reference solution's, so the
// solution is run here on the app's own table rules (a column's type comes
// from the first row's value) and its result pinned. Then the wrong answers
// the report was about are run, and each must give a DIFFERENT result, or
// the data does not teach what the card promises:
//   1. the CASE returns the event name instead of its time (the reported slip);
//   2. a case-sensitive comparison misses the carrier's 'Shipped'/'Delivered';
//   3. MAX keeps the repeated scan, not the first one;
//   4. three inner self-joins drop the orders that have not shipped or arrived;
//   5. grouping by order and event gives one row per event, not per order.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { challengeMatchesSkill } from '../src/utils/skill-drill.js';
import { slugify } from '../scripts/question-slugs.mjs';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const sb = { window: { challengesData: [] }, console: { log() {} } };
vm.createContext(sb);
for (const f of ['../src/data/datasets.js', '../src/data/challenges.js', '../src/data/challenge-companies.js']) {
  vm.runInContext(readFileSync(here(f), 'utf8'), sb);
}
const { publicDatasetsData: datasets, challengesData: bank, challengeCompanies: tags } = sb.window;
const card = bank.find(c => c.id === 380);

function loadDb() {
  const db = new Database(':memory:');
  for (const [name, t] of Object.entries(datasets[card.dataset].tables)) {
    const types = t.columns.map((_, i) => {
      const s = t.data[0]?.[i];
      return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT';
    });
    db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
    db.transaction(rows => rows.forEach(r => ins.run(r.map(v => (v === undefined ? null : v)))))(t.data);
  }
  return db;
}
const db = loadDb();
const run = sql => db.prepare(sql).raw().all();

const EXPECTED = [
  [29, '2024-02-13 20:31:00', null, null],
  [30, '2024-02-14 10:02:00', '2024-02-15 16:40:00', '2024-02-17 11:05:00'],
  [31, '2024-02-15 09:15:00', '2024-02-16 14:20:00', '2024-02-19 13:02:00'],
  [32, '2024-02-16 08:47:00', '2024-02-17 18:10:00', '2024-02-20 10:44:00'],
  [33, '2024-02-17 12:00:00', '2024-02-18 09:30:00', '2024-02-21 09:58:00'],
  [34, '2024-02-18 19:25:00', '2024-02-19 17:03:00', null],
  [35, '2024-02-19 07:41:00', '2024-02-20 11:16:00', '2024-02-23 16:27:00'],
  [36, '2024-02-20 13:33:00', '2024-02-21 10:12:00', '2024-02-24 12:36:00'],
  [37, '2024-02-21 15:09:00', null, null],
  [38, '2024-02-22 21:50:00', '2024-02-23 08:05:00', '2024-02-26 14:18:00'],
];

// Wrong answers, written the way a learner would.
const eventNotTime = card.solution.replace(/THEN event_at END/g, 'THEN event END');
const caseSensitive = card.solution.replace(/LOWER\(event\)/g, 'event');
const lastScan = card.solution.replace(/MIN\(/g, 'MAX(');
const innerSelfJoins = `
  SELECT p.order_id, MIN(p.event_at) AS paid_at, MIN(s.event_at) AS shipped_at, MIN(d.event_at) AS delivered_at
    FROM order_events p
    JOIN order_events s ON s.order_id = p.order_id AND LOWER(s.event) = 'shipped'
    JOIN order_events d ON d.order_id = p.order_id AND LOWER(d.event) = 'delivered'
   WHERE LOWER(p.event) = 'payment'
   GROUP BY p.order_id ORDER BY p.order_id`;
const perEvent = card.solution.replace('GROUP BY order_id', 'GROUP BY order_id, LOWER(event)');

describe('card 380 — the record', () => {
  it('exists once, Medium, on the ecommerce event log, with every field the app reads', () => {
    expect(bank.filter(c => c.id === 380)).toHaveLength(1);
    for (const k of ['title', 'description', 'hint', 'solution', 'title_tr', 'description_tr', 'hint_tr', 'slug', 'category']) {
      expect(typeof card[k], k).toBe('string');
    }
    expect(card.difficulty).toBe('Medium');
    expect(card.dataset).toBe('ecommerce');
    expect(card.tables).toEqual(['order_events']);
    expect(Object.keys(datasets.ecommerce.tables)).toContain('order_events');
    expect(card.example?.output && card.example_tr?.output).toBeTruthy();
    expect(card.xpReward).toBeGreaterThan(0);
    expect(card.slug).toBe(slugify(card.title));
    expect(challengeMatchesSkill(card, 'Conditional Logic')).toBe(true);
    expect(challengeMatchesSkill(card, 'Aggregation & Grouping')).toBe(true);
  });

  it('is tagged Amazon, and no other company', () => {
    expect(tags['380']).toEqual(['Amazon']);
  });

  it('order_events exists in one dataset only', () => {
    const owners = Object.entries(datasets).filter(([, d]) => d.tables.order_events).map(([k]) => k);
    expect(owners).toEqual(['ecommerce']);
  });

  it('never names the company, and the hint holds no query', () => {
    for (const s of [card.title, card.description, card.title_tr, card.description_tr, card.hint, card.hint_tr]) {
      expect(s).not.toMatch(/amazon/i);
    }
    for (const h of [card.hint, card.hint_tr]) {
      expect(h).not.toMatch(/\bSELECT\b/);
      expect(h).not.toMatch(/\bFROM order_events\b/);
    }
  });

  it('orders its result at the top level, so rows compare in sequence', () => {
    expect(/ORDER BY [^)]*$/i.test(card.solution)).toBe(true);
  });
});

describe('card 380 — the data teaches what the card says', () => {
  it('the reference solution gives the pinned 10 rows', () => {
    expect(run(card.solution)).toEqual(EXPECTED);
  });

  it('the example matches the data: 27 events, 10 orders, three rows with an empty time', () => {
    expect(datasets.ecommerce.tables.order_events.data).toHaveLength(27);
    expect(EXPECTED).toHaveLength(10);
    expect(EXPECTED.filter(r => r.includes(null))).toHaveLength(3);
  });

  it('every order in the log is a real order in orders', () => {
    const ids = new Set(datasets.ecommerce.tables.orders.data.map(r => r[0]));
    for (const r of datasets.ecommerce.tables.order_events.data) expect(ids.has(r[1]), `order ${r[1]}`).toBe(true);
  });

  const wrong = {
    'the event name instead of its time': eventNotTime,
    'a case-sensitive comparison': caseSensitive,
    'MAX keeps the repeated scan': lastScan,
    'inner self-joins drop unshipped orders': innerSelfJoins,
    'one row per event, not per order': perEvent,
  };
  for (const [name, sql] of Object.entries(wrong)) {
    it(`rejects: ${name}`, () => {
      expect(sql).not.toBe(card.solution);
      expect(run(sql)).not.toEqual(EXPECTED);
    });
  }

  it('the self-join answer loses exactly the three orders that have not shipped or arrived', () => {
    expect(run(innerSelfJoins).map(r => r[0])).toEqual([30, 31, 32, 33, 35, 36, 38]);
  });
});
