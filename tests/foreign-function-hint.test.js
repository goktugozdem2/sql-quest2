// foreignFunctionHint (A3, 2026-11-30): a run error for a function SQLite does
// not have names the SQLite form, behind `dialectFunctionHints` (dark).
// The messages come from REAL SQLite (better-sqlite3), not hand-typed ones.
// better-sqlite3 is newer than the browser's sql.js, so names SQLite added
// later (CONCAT, STRING_AGG) are checked on the message shape only.
// SQLite resolves names before functions, so SQL Server's bare-word form
// DATEADD(day, 7, x) fails as "no such column: day" and gets no hint here;
// the quoted form ('day') reaches the function.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import Database from 'better-sqlite3';
import { foreignFunctionHint, diagnoseResult, primaryHint } from '../src/utils/diagnose.js';

const db = new Database(':memory:');
db.exec("create table orders (id, amount, order_date); insert into orders values (1, 10, '2024-03-05')");
const errorOf = q => { try { db.prepare(q).all(); return null; } catch (e) { return e.message; } };

const CASES = [
  ['select year(order_date) from orders', /no YEAR\(\)\. Here use strftime\('%Y', col\)/],
  ['select Month(order_date) from orders', /no MONTH\(\)\. Here use strftime\('%m', col\)/],
  ['select day(order_date) from orders', /no DAY\(\)/],
  ["select datediff(order_date, '2024-01-01') from orders", /julianday\(later\) - julianday\(earlier\)/],
  ["select date_trunc('month', order_date) from orders", /strftime\('%Y-%m-01', col\)/],
  ["select datetrunc('month', order_date) from orders", /no DATETRUNC\(\)/],
  ["select dateadd('day', 7, order_date) from orders", /date\(col, '\+7 days'\)/],
  ['select getdate()', /date\('now'\)/],
  ['select average(amount) from orders', /AVG\(col\)/],
  ['select len(order_date) from orders', /LENGTH\(col\)/],
  ['select nvl(amount, 0) from orders', /COALESCE\(col, 0\)/],
];

describe('foreignFunctionHint — on the error SQLite really raises', () => {
  for (const [query, want] of CASES) {
    it(query, () => {
      const err = errorOf(query);
      expect(err, 'the query must fail in SQLite').toMatch(/no such function/);
      expect(foreignFunctionHint(err)).toMatch(want);
    });
  }

  it('the browser engine messages for names newer SQLite has', () => {
    expect(foreignFunctionHint('no such function: CONCAT')).toMatch(/a \|\| ' ' \|\| b/);
    expect(foreignFunctionHint('no such function: STRING_AGG')).toMatch(/group_concat/);
  });

  it('says nothing for a typo or any other error', () => {
    expect(foreignFunctionHint(errorOf('select coount(*) from orders'))).toBeNull();
    expect(foreignFunctionHint(errorOf('select nope from orders'))).toBeNull();
    expect(foreignFunctionHint(null)).toBeNull();
  });
});

describe('the diagnosis, flag off and on', () => {
  const err = errorOf('select year(order_date) from orders');

  it('off: the hints are exactly today\'s', () => {
    const today = diagnoseResult(null, null, err);
    const off = diagnoseResult(null, null, err, undefined);
    expect(off).toEqual(today);
    expect(today.hints.join(' ')).not.toMatch(/strftime/);
    expect(primaryHint(today, {})).toMatch(/Read the error carefully/);
  });

  it('on: the SQLite form is the one hint shown', () => {
    const on = diagnoseResult(null, null, err, { functionHints: true });
    expect(on.hints[0]).toMatch(/SQLite has no YEAR\(\)/);
    expect(primaryHint(on, {})).toMatch(/strftime\('%Y', col\)/);
  });
});

describe('wiring', () => {
  const app = fs.readFileSync(new URL('../src/app.jsx', import.meta.url), 'utf8');
  const flags = fs.readFileSync(new URL('../src/data/feature-flags.js', import.meta.url), 'utf8');

  it('the flag ships dark', () => {
    expect(flags).toMatch(/\n\s+dialectFunctionHints: false,/);
  });

  it('the challenge run-error path passes the flag, and nothing when off', () => {
    expect(app).toMatch(/diagnoseResult\(null, null, err\.message, ftbFlag\('dialectFunctionHints'\) \? \{ functionHints: true \} : undefined\)/);
  });
});
