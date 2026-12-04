// The payments ledger (src/data/payments-data.js, key finans_payments),
// authored 2026-12-04 for the Stripe archetype by
// scripts/generate-payments-ledger.js with a fixed seed. These tests pin the
// money facts every question on it relies on — a failed charge carries a
// decline code and a succeeded one never does, refunds and disputes come
// after their charge, fees are the plan's rate, payouts are the month's net
// except the three planted differences — and the two facts that drift
// silently: that the file is in the data bundle, and that a regeneration
// writes it byte for byte.
import { describe, it, expect } from 'vitest';
import { readFileSync, statSync, mkdtempSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { dataFiles } from '../scripts/data-files.js';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const DATA = here('../src/data/payments-data.js');

function loadDataset(file = DATA) {
  const sb = { window: {}, console: { log() {} } };
  vm.createContext(sb);
  vm.runInContext(readFileSync(file, 'utf8'), sb);
  return sb.window.publicDatasetsData.finans_payments;
}

// The app's own rule (app.jsx loadDataset): a column's type is the first row's value.
function openDb(ds) {
  const db = new Database(':memory:');
  for (const [name, t] of Object.entries(ds.tables)) {
    const types = t.columns.map((_, i) => { const s = t.data[0]?.[i]; return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT'; });
    db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
    db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
  }
  return db;
}

describe('payments ledger — shape and shipping', () => {
  const ds = loadDataset();

  it('has the six tables the archetype names, with the columns the questions use', () => {
    expect(Object.keys(ds.tables)).toEqual(['merchants', 'charges', 'refunds', 'disputes', 'fees', 'payouts']);
    expect(ds.tables.charges.columns).toEqual(['charge_id', 'merchant_id', 'customer_id', 'created_at', 'amount', 'status', 'decline_code']);
    expect(ds.tables.merchants.columns).toEqual(['merchant_id', 'name', 'category', 'country', 'pricing_plan', 'created_on']);
    expect(ds.tables.fees.columns).toEqual(['charge_id', 'type', 'amount']);
    expect(ds.tables.payouts.columns).toEqual(['payout_id', 'merchant_id', 'period_start', 'period_end', 'arrival_date', 'amount', 'status']);
  });

  it('is lean: a few hundred rows per table, the file under 40 KB', () => {
    const n = Object.fromEntries(Object.entries(ds.tables).map(([k, t]) => [k, t.data.length]));
    expect(n.merchants).toBe(12);
    expect(n.charges).toBeGreaterThan(250);
    expect(n.charges).toBeLessThan(400);
    expect(Object.values(n).reduce((a, b) => a + b, 0)).toBeLessThan(800);
    expect(statSync(DATA).size).toBeLessThan(40 * 1024);
  });

  it('is in the data bundle after the neobank ledger and before the sector challenges', () => {
    const i = dataFiles.indexOf('payments-data.js');
    expect(i).toBeGreaterThan(dataFiles.indexOf('neobank-data.js'));
    expect(i).toBeLessThan(dataFiles.indexOf('sector-challenges.js'));
  });

  it('is generated with a fixed seed, and a regeneration writes the same bytes', () => {
    const head = readFileSync(DATA, 'utf8').slice(0, 600);
    expect(head).toMatch(/DO NOT EDIT BY HAND/);
    expect(head).toMatch(/seed 20261204/);
    // Run the generator into a scratch copy of the repo layout and compare.
    const dir = mkdtempSync(path.join(tmpdir(), 'payments-ledger-'));
    try {
      mkdirSync(path.join(dir, 'scripts'), { recursive: true });
      mkdirSync(path.join(dir, 'src/data'), { recursive: true });
      copyFileSync(here('../scripts/generate-payments-ledger.js'), path.join(dir, 'scripts/generate-payments-ledger.js'));
      execFileSync(process.execPath, [path.join(dir, 'scripts/generate-payments-ledger.js')], { stdio: 'pipe' });
      expect(readFileSync(path.join(dir, 'src/data/payments-data.js'), 'utf8')).toBe(readFileSync(DATA, 'utf8'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('payments ledger — the money facts the questions rely on', () => {
  const db = openDb(loadDataset());
  const one = (sql) => db.prepare(sql).get();

  it('a failed charge carries a decline_code; a succeeded one never does', () => {
    expect(one("SELECT COUNT(*) AS n FROM charges WHERE status NOT IN ('succeeded', 'failed')").n).toBe(0);
    expect(one("SELECT COUNT(*) AS n FROM charges WHERE (status = 'failed') <> (decline_code IS NOT NULL)").n).toBe(0);
    expect(one("SELECT COUNT(*) AS n FROM charges WHERE status = 'failed'").n).toBe(50);
  });

  it('everything is dated inside September to November 2026', () => {
    expect(one("SELECT MIN(created_at) AS a, MAX(created_at) AS b FROM charges")).toEqual({ a: expect.stringMatching(/^2026-09-0/), b: expect.stringMatching(/^2026-11-30/) });
    for (const t of ['refunds', 'disputes']) expect(one(`SELECT COUNT(*) AS n FROM ${t} WHERE created_at >= '2026-12-01'`).n, t).toBe(0);
  });

  it('refunds and disputes sit on succeeded charges, after them, and never exceed them', () => {
    expect(one("SELECT COUNT(*) AS n FROM refunds r JOIN charges c USING (charge_id) WHERE c.status <> 'succeeded' OR r.created_at <= c.created_at").n).toBe(0);
    expect(one('SELECT COUNT(*) AS n FROM (SELECT r.charge_id, SUM(r.amount) AS s, MAX(c.amount) AS a FROM refunds r JOIN charges c USING (charge_id) GROUP BY r.charge_id) WHERE s > a + 0.001').n).toBe(0);
    expect(one("SELECT COUNT(*) AS n FROM disputes d JOIN charges c USING (charge_id) WHERE c.status <> 'succeeded' OR d.created_at <= c.created_at OR d.amount <> c.amount").n).toBe(0);
    // The fan-out the net-volume questions teach: some charges have two refunds.
    expect(one('SELECT COUNT(*) AS n FROM (SELECT charge_id FROM refunds GROUP BY charge_id HAVING COUNT(*) = 2)').n).toBe(8);
  });

  it('one processing fee per succeeded charge at its merchant\'s plan rate, one dispute fee per dispute', () => {
    expect(one("SELECT COUNT(*) AS n FROM charges c LEFT JOIN fees f ON f.charge_id = c.charge_id AND f.type = 'processing' WHERE c.status = 'succeeded' AND f.charge_id IS NULL").n).toBe(0);
    expect(one("SELECT COUNT(*) AS n FROM fees f JOIN charges c USING (charge_id) WHERE f.type = 'processing' AND c.status <> 'succeeded'").n).toBe(0);
    expect(one(`SELECT COUNT(*) AS n FROM fees f JOIN charges c USING (charge_id) JOIN merchants m USING (merchant_id)
                WHERE f.type = 'processing' AND ABS(f.amount - ROUND(c.amount * CASE m.pricing_plan WHEN 'standard' THEN 0.029 WHEN 'volume' THEN 0.025 ELSE 0.022 END
                + CASE m.pricing_plan WHEN 'standard' THEN 0.30 WHEN 'volume' THEN 0.25 ELSE 0.20 END, 2)) > 0.011`).n).toBe(0);
    expect(one("SELECT (SELECT COUNT(*) FROM fees WHERE type = 'dispute') - (SELECT COUNT(*) FROM disputes) AS d").d).toBe(0);
    expect(one("SELECT COUNT(*) AS n FROM fees WHERE type = 'dispute' AND amount <> 15").n).toBe(0);
  });

  it('payouts equal the month\'s net except exactly three, and one payout failed', () => {
    const off = db.prepare(`WITH moves AS (
        SELECT merchant_id, created_at AS at, amount FROM charges WHERE status = 'succeeded'
        UNION ALL SELECT c.merchant_id, c.created_at, -f.amount FROM fees f JOIN charges c USING (charge_id) WHERE f.type = 'processing'
        UNION ALL SELECT c.merchant_id, r.created_at, -r.amount FROM refunds r JOIN charges c USING (charge_id)
        UNION ALL SELECT c.merchant_id, d.created_at, -(d.amount + 15) FROM disputes d JOIN charges c USING (charge_id))
      SELECT p.payout_id, ROUND(p.amount - SUM(mv.amount), 2) AS diff FROM payouts p JOIN moves mv
        ON mv.merchant_id = p.merchant_id AND date(mv.at) BETWEEN p.period_start AND p.period_end
      GROUP BY p.payout_id HAVING ABS(diff) > 0.005 ORDER BY p.payout_id`).all();
    expect(off).toEqual([{ payout_id: 8, diff: -3.2 }, { payout_id: 15, diff: -25 }, { payout_id: 30, diff: 14.5 }]);
    expect(db.prepare("SELECT payout_id FROM payouts WHERE status <> 'paid'").all()).toEqual([{ payout_id: 22 }]);
  });

  it('the planted patterns are there: the card-testing burst, the no-November merchants', () => {
    expect(one("SELECT COUNT(*) AS n FROM charges WHERE merchant_id = 5 AND status = 'failed' AND created_at >= '2026-11-18 02:00' AND created_at < '2026-11-18 03:00'").n).toBe(16);
    expect(db.prepare("SELECT m.merchant_id FROM merchants m WHERE NOT EXISTS (SELECT 1 FROM charges c WHERE c.merchant_id = m.merchant_id AND c.status = 'succeeded' AND c.created_at >= '2026-11-01') ORDER BY 1").all().map(r => r.merchant_id)).toEqual([7, 12]);
  });
});
