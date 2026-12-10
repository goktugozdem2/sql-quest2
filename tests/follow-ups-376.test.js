// The interviewer's follow-ups on 376, "How Many Rows Will This Join
// Return?" (FB-2026-12-10-1, 2026-12-10). A live mock solved 376 by
// de-duplicating the payroll feed with `SELECT DISTINCT staff_id`: right
// count, payroll columns gone. 376's own checker reads counts only, so the
// follow-ups carry the lesson: step 1 the short way to find the cause
// (GROUP BY … HAVING), step 2 a cost that needs monthly_pay.
//
// Pinned here, on the app's own table rule (a column's type is its first
// row's value): each reference's rows, the two money traps that must FAIL
// the grader, the DISTINCT-staff_id-only feed that must error, and every
// number of two or more digits in a `done` line must be in that step's rows.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { FOLLOW_UPS } from '../src/data/challenge-follow-ups.js';
import { FOLLOW_UP_ANCHORS, gradeFollowUp } from '../src/utils/challenge-follow-ups.js';
import { resultsMatch } from '../src/utils/grade.js';
import { diagnoseResult, primaryHint } from '../src/utils/diagnose.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const sb = { window: { challengesData: [] }, console: { log() {}, warn() {} } };
vm.createContext(sb);
for (const f of ['datasets.js', 'challenges.js']) vm.runInContext(readFileSync(here(`../src/data/${f}`), 'utf8'), sb);
const anchor = sb.window.challengesData.find(c => c.id === 376);
const cfg = FOLLOW_UPS[376];
const [S1, S2] = cfg.steps;

const db = new Database(':memory:');
for (const [name, t] of Object.entries(sb.window.publicDatasetsData[cfg.dataset].tables)) {
  const types = t.columns.map((_, i) => { const s = t.data[0]?.[i]; return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT'; });
  db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
  const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
  db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
}
const exec = (sql) => {
  try {
    const st = db.prepare(sql);
    return { columns: st.columns().map(c => c.name), rows: st.raw().all(), error: null };
  } catch (e) { return { columns: [], rows: [], error: e.message }; }
};
const grade = (step, sql) => gradeFollowUp({ step, user: exec(sql), expected: exec(step.reference), query: sql, compare: resultsMatch, diagnose: diagnoseResult, hint: primaryHint });
const COST = (feed, asg = 'assignments') => `SELECT pr.project_name, SUM(p.monthly_pay) AS monthly_cost FROM ${asg} a JOIN ${feed} p ON p.staff_id = a.staff_id JOIN projects pr ON pr.project_id = a.project_id GROUP BY pr.project_id, pr.project_name ORDER BY monthly_cost DESC, pr.project_name`;

describe('376 follow-ups: the anchor', () => {
  it('is the bank\'s 376 on hr_projects, listed in the anchors the app loads the bundle for', () => {
    expect(anchor.title).toBe('How Many Rows Will This Join Return?');
    expect(anchor.dataset).toBe('hr_projects');
    expect(FOLLOW_UP_ANCHORS).toContain(376);
    expect(cfg.steps).toHaveLength(2);
  });
  it('the anchor\'s own answer cannot see the lesson: its DISTINCT staff_id feed has no pay column', () => {
    expect(anchor.solution).toContain('SELECT DISTINCT staff_id FROM payroll_feed');
    expect(exec(COST('(SELECT DISTINCT staff_id FROM payroll_feed)')).error).toMatch(/monthly_pay/);
  });
});

describe('376 step 1: find the resent rows', () => {
  it('the pinned reference returns the pinned rows', () => {
    const r = exec(S1.reference);
    expect(r.columns).toEqual(['staff_id', 'copies']);
    expect(r.rows).toEqual([[3, 2], [7, 2], [12, 2]]);
  });
  it('the extras match 376\'s own fan-out: 24 joined rows, 19 expected', () => {
    const [[joined, expected, extra]] = exec(anchor.solution).rows;
    expect([joined, expected, extra]).toEqual([24, 19, 5]);
  });
  it('a COUNT without HAVING (every staff_id) is not accepted', () => {
    expect(grade(S1, 'SELECT staff_id, COUNT(*) AS copies FROM payroll_feed GROUP BY staff_id ORDER BY staff_id').correct).toBe(false);
  });
});

describe('376 step 2: the bill, one full row per person', () => {
  it('the pinned reference returns the pinned rows', () => {
    const r = exec(S2.reference);
    expect(r.columns).toEqual(['project_name', 'monthly_cost']);
    expect(r.rows).toEqual([
      ['Warehouse Migration', 32750],
      ['Billing Revamp', 20250],
      ['Partner Portal', 19666],
      ['Pricing Dashboard', 19500],
      ['Churn Model', 14167],
      ['Quarterly Forecast', 13833],
      ['Audit Readiness', 8750],
    ]);
  });
  it('trap 1, the raw join (resent rows paid twice), fails the grader', () => {
    const sql = COST('payroll_feed');
    expect(exec(sql).rows[0]).toEqual(['Warehouse Migration', 40417]);
    expect(grade(S2, sql).correct).toBe(false);
  });
  it('trap 2, the feed de-duplicated but two roles on one project left in, fails the grader', () => {
    const sql = COST('(SELECT DISTINCT staff_id, monthly_pay FROM payroll_feed)');
    expect(exec(sql).rows.find(r => r[0] === 'Pricing Dashboard')).toEqual(['Pricing Dashboard', 24833]);
    expect(grade(S2, sql).correct).toBe(false);
  });
  it('a DISTINCT over the full feed row plus de-duplicated assignments is accepted (the resent rows are identical)', () => {
    const sql = COST('(SELECT DISTINCT staff_id, monthly_pay FROM payroll_feed)', '(SELECT DISTINCT staff_id, project_id FROM assignments)');
    expect(grade(S2, sql).correct).toBe(true);
  });
  it('the reference keeps a full row with ROW_NUMBER, the pattern 378 teaches', () => {
    expect(S2.reference).toMatch(/ROW_NUMBER\(\) OVER \(PARTITION BY staff_id/);
    expect(S2.done).toContain('ROW_NUMBER() OVER (PARTITION BY staff_id) = 1');
  });
});

describe('376 copy', () => {
  it('every number of two or more digits in a done line is in that step\'s rows', () => {
    for (const step of cfg.steps) {
      const cells = new Set(exec(step.reference).rows.flat().map(String));
      for (const field of ['done', 'done_tr']) {
        for (const n of step[field].match(/\d{2,}/g) || []) expect(cells, `${field}: ${n}`).toContain(n);
      }
    }
  });
  it('both languages carry every field', () => {
    for (const step of cfg.steps) for (const f of ['ask', 'done']) expect(step[`${f}_tr`]).toBeTruthy();
  });
});
