// The joins and records pack (2026-12-09): the hr_projects dataset,
// challenges 372-379, the six engine-concept warm-ups w131-w136 and the
// QUALIFY row of the dialect table.
//
// Why it exists: an audit of the bank that day found no RIGHT JOIN and no
// FULL OUTER JOIN in any solution (the app's sql.js 1.8.0 is SQLite 3.39,
// which runs both), thin many-to-many practice, no "how many rows will this
// join return" question outside the /sql-join-fan-out/ page, no slowly-
// changing table, no concept questions on indexes, plans, filtering early or
// micro-partition pruning, and no QUALIFY in the dialect notes. The pack is
// written as generic analyst-screen practice.
//
// Every reference solution runs here on the app's own table rules (a
// column's type comes from its first row, app.jsx loadDataset) and its rows
// are pinned. Each card names a trap; the trap query runs too and must give a
// different answer, or the card promises a lesson the data does not teach.
// The two numbers the pack is built around, the fan-out count and the as-of
// answer, are also computed in plain JS from the rows, without SQL.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import initSqlJs from 'sql.js';
import { challengeMatchesSkill } from '../src/utils/skill-drill.js';
import { isFreePreview } from '../src/utils/challenge-order.js';
import { DIALECTS, DIALECT_ROWS } from '../src/utils/dialect-notes.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const sb = { window: { challengesData: [] }, console: { log() {}, warn() {} } };
vm.createContext(sb);
for (const f of [
  'datasets.js', 'challenges.js', 'warm-up-questions.js', 'finans-data.js', 'finans-fraud-data.js',
  'neobank-data.js', 'payments-data.js', 'gayrimenkul-data.js', 'uretim-data.js',
]) vm.runInContext(readFileSync(here(`../src/data/${f}`), 'utf8'), sb);
const { publicDatasetsData: datasets, challengesData: bank, warmUpQuizBank: warmUps } = sb.window;
const hr = datasets.hr_projects;
const T = name => hr.tables[name].data.map(r => Object.fromEntries(hr.tables[name].columns.map((c, i) => [c, r[i]])));

const IDS = [372, 373, 374, 375, 376, 377, 378, 379];
const byId = id => bank.find(c => c.id === id);

const db = new Database(':memory:');
for (const [name, t] of Object.entries(hr.tables)) {
  const types = t.columns.map((_, i) => {
    const s = t.data[0]?.[i];
    return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT';
  });
  db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
  const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
  db.transaction(rows => rows.forEach(r => ins.run(r.map(v => (v === undefined ? null : v)))))(t.data);
}
const run = (id, sql) => db.prepare(sql ?? byId(id).solution).all();
const rowsOf = rows => rows.map(r => Object.values(r));

describe('the hr_projects dataset', () => {
  it('has the six tables at their sizes', () => {
    const sizes = Object.fromEntries(Object.entries(hr.tables).map(([n, t]) => [n, t.data.length]));
    expect(sizes).toEqual({ departments: 5, staff: 16, projects: 7, assignments: 20, payroll_feed: 18, salary_history: 30 });
  });

  it('names no table another dataset has (challenge 27 borrows `employees`; a second provider would make it ambiguous)', () => {
    for (const [key, d] of Object.entries(datasets)) {
      if (key === 'hr_projects') continue;
      for (const t of Object.keys(hr.tables)) expect(Object.keys(d.tables), `${key} also has ${t}`).not.toContain(t);
    }
  });

  it('types every numeric column from a non-NULL first row', () => {
    for (const [name, t] of Object.entries(hr.tables)) {
      t.columns.forEach((c, i) => {
        const numeric = t.data.some(r => typeof r[i] === 'number');
        if (numeric) expect(typeof t.data[0][i], `${name}.${c}`).toBe('number');
      });
    }
  });

  it('keeps one department empty, one open role with no staff_id, and three payroll rows sent twice', () => {
    const staffDepts = new Set(T('staff').map(s => s.dept_id));
    expect(T('departments').filter(d => !staffDepts.has(d.dept_id)).map(d => d.dept_name)).toEqual(['Legal']);
    expect(T('assignments').filter(a => a.staff_id === null)).toHaveLength(1);
    const feedCount = {};
    for (const p of T('payroll_feed')) feedCount[p.staff_id] = (feedCount[p.staff_id] || 0) + 1;
    expect(Object.entries(feedCount).filter(([, n]) => n > 1).map(([k]) => Number(k))).toEqual([3, 7, 12]);
  });

  it('salary_history chains: per person, each row ends where the next begins, and the current salary is the staff salary', () => {
    const by = {};
    for (const h of T('salary_history')) (by[h.staff_id] ||= []).push(h);
    for (const [sid, rows] of Object.entries(by)) {
      rows.sort((a, b) => a.valid_from.localeCompare(b.valid_from));
      for (let i = 0; i < rows.length; i++) {
        if (rows[i].valid_to !== null) expect(rows[i].valid_from < rows[i].valid_to, `#${sid} row ${i}`).toBe(true);
        if (i < rows.length - 1) expect(rows[i].valid_to, `#${sid} row ${i} ends where row ${i + 1} starts`).toBe(rows[i + 1].valid_from);
      }
    }
    for (const s of T('staff')) {
      const last = by[s.staff_id].at(-1);
      expect(last.valid_to, `#${s.staff_id} is current`).toBeNull();
      expect(last.salary, `#${s.staff_id}`).toBe(s.salary);
    }
    // Two people have left: their last row is closed, and they are not in staff.
    const leavers = Object.keys(by).map(Number).filter(id => by[id].at(-1).valid_to !== null);
    expect(leavers).toEqual([17, 18]);
  });

  it('the fan-out, counted without SQL: every matching pair of rows is one joined row', () => {
    const count = (rows, k) => rows.reduce((m, r) => (r[k] === null ? m : m.set(r[k], (m.get(r[k]) || 0) + 1)), new Map());
    const a = count(T('assignments'), 'staff_id');
    const p = count(T('payroll_feed'), 'staff_id');
    let joined = 0, expected = 0;
    for (const [k, n] of a) if (p.has(k)) { joined += n * p.get(k); expected += n; }
    expect({ joined, expected }).toEqual({ joined: 24, expected: 19 });
    expect(run(376)).toEqual([{ joined_rows: joined, expected_rows: expected, extra_rows: joined - expected }]);
  });

  it('the as-of answer, computed without SQL: the row in force on 2024-07-01 (valid_to exclusive) and the current one', () => {
    const D = '2024-07-01';
    const hist = T('salary_history');
    const then = hist.filter(h => h.valid_from <= D && (h.valid_to === null || h.valid_to > D));
    const now = new Map(hist.filter(h => h.valid_to === null).map(h => [h.staff_id, h.salary]));
    const want = then.sort((x, y) => x.staff_id - y.staff_id)
      .map(h => ({ staff_id: h.staff_id, title_then: h.title, salary_then: h.salary, salary_now: now.get(h.staff_id) ?? null }));
    expect(want).toHaveLength(16);
    expect(new Set(want.map(w => w.staff_id)).size).toBe(16);
    expect(run(379)).toEqual(want);
  });
});

describe('the eight cards', () => {
  it('exist once each, on hr_projects, with every field the app reads', () => {
    for (const id of IDS) {
      expect(bank.filter(c => c.id === id), `#${id}`).toHaveLength(1);
      const c = byId(id);
      for (const k of ['title', 'description', 'hint', 'solution', 'title_tr', 'description_tr', 'hint_tr', 'slug', 'category']) {
        expect(typeof c[k], `#${id}.${k}`).toBe('string');
      }
      expect(c.example?.output && c.example_tr?.output, `#${id} examples`).toBeTruthy();
      expect(c.dataset).toBe('hr_projects');
      for (const t of c.tables) expect(Object.keys(hr.tables), `#${id} ${t}`).toContain(t);
      expect(c.xpReward).toBeGreaterThan(0);
      expect(isFreePreview(c), `#${id}`).toBe(false);
    }
  });

  it('run Easy → Medium → Hard in id order: 2 Easy, 5 Medium, 1 Hard (Pro)', () => {
    expect(IDS.map(id => byId(id).difficulty)).toEqual(['Easy', 'Easy', 'Medium', 'Medium', 'Medium', 'Medium', 'Medium', 'Hard']);
  });

  it('sit on the canonical skills they teach', () => {
    for (const id of [372, 373, 374, 376, 377]) expect(challengeMatchesSkill(byId(id), 'Joins'), `#${id} Joins`).toBe(true);
    for (const id of [375, 378]) expect(challengeMatchesSkill(byId(id), 'Window Functions'), `#${id} Window Functions`).toBe(true);
    expect(challengeMatchesSkill(byId(373), 'Aggregation & Grouping')).toBe(true);
    expect(challengeMatchesSkill(byId(379), 'Subqueries & CTEs')).toBe(true);
  });

  it('use the join each one is about: RIGHT JOIN in 372, FULL OUTER JOIN in 377, NOT EXISTS in 374, ROW_NUMBER in 378', () => {
    expect(byId(372).solution).toMatch(/\bRIGHT JOIN\b/);
    expect(byId(377).solution).toMatch(/\bFULL OUTER JOIN\b/);
    expect(byId(374).solution).toMatch(/\bNOT EXISTS\b/);
    expect(byId(378).solution).toMatch(/\bROW_NUMBER\(\)/);
  });

  it('never put the query in the hint (the question pages show a free card\'s hint)', () => {
    for (const id of IDS) {
      const c = byId(id);
      for (const h of [c.hint, c.hint_tr]) {
        expect(h, `#${id}`).not.toMatch(/\bSELECT\b/);
        expect(h, `#${id}`).not.toContain(c.solution.slice(0, 40));
      }
    }
  });

  it('every multi-row solution orders its result at the top level, so rows compare in sequence', () => {
    for (const id of IDS.filter(i => i !== 376)) expect(/ORDER BY [^)]*$/i.test(byId(id).solution), `#${id}`).toBe(true);
  });
});

describe('the solutions, run — and each named trap gives a different answer', () => {
  it('372 — five departments, Legal at 0; COUNT(*) gives the empty department a 1', () => {
    expect(rowsOf(run(372))).toEqual([['Data', 4], ['Engineering', 5], ['Finance', 3], ['Legal', 0], ['Sales', 4]]);
    const star = run(372, byId(372).solution.replace('COUNT(s.staff_id)', 'COUNT(*)'));
    expect(star.find(r => r.dept_name === 'Legal').headcount).toBe(1);
  });

  it('373 — four people on more than one project; counting rows adds the person with two roles on one project', () => {
    expect(rowsOf(run(373))).toEqual([[2, 'Omar Haddad', 3], [1, 'Maya Chen', 2], [7, 'Sara Rossi', 2], [10, 'David Kim', 2]]);
    const rows = run(373, byId(373).solution.replace(/COUNT\(DISTINCT a\.project_id\)/g, 'COUNT(*)'));
    expect(rows.map(r => r.staff_id)).toContain(3);
  });

  it('374 — eight people on no active project; NOT IN over the open role\'s NULL returns nobody', () => {
    const want = [4, 8, 9, 12, 13, 14, 15, 16];
    expect(run(374).map(r => r.staff_id)).toEqual(want);
    const leftJoin = "SELECT s.staff_id, s.full_name FROM staff s LEFT JOIN (SELECT a.staff_id FROM assignments a JOIN projects p ON p.project_id = a.project_id WHERE p.is_active = 1) x ON x.staff_id = s.staff_id WHERE x.staff_id IS NULL ORDER BY s.staff_id";
    expect(run(374, leftJoin)).toEqual(run(374));
    const notIn = "SELECT s.staff_id, s.full_name FROM staff s WHERE s.staff_id NOT IN (SELECT a.staff_id FROM assignments a JOIN projects p ON p.project_id = a.project_id WHERE p.is_active = 1) ORDER BY s.staff_id";
    expect(run(374, notIn)).toEqual([]);
  });

  it('375 — seven people above their own department\'s average; the company average picks a different set', () => {
    expect(rowsOf(run(375))).toEqual([
      ['Omar Haddad', 'Data', 98000, 78750], ['Tom Baker', 'Data', 81000, 78750],
      ['Jonas Weber', 'Engineering', 115000, 88800], ['Sara Rossi', 'Engineering', 92000, 88800],
      ['Claire Dubois', 'Finance', 140000, 102000], ['David Kim', 'Finance', 105000, 102000],
      ['Luis Ortega', 'Sales', 99000, 69250],
    ]);
    const company = run(375, 'SELECT s.full_name FROM staff s WHERE s.salary > (SELECT AVG(salary) FROM staff) ORDER BY s.full_name').map(r => r.full_name);
    expect(company).not.toEqual(run(375).map(r => r.full_name).sort());
  });

  it('376 — 24 joined rows where 19 were expected: 5 extra from the resent payroll rows', () => {
    expect(run(376)).toEqual([{ joined_rows: 24, expected_rows: 19, extra_rows: 5 }]);
  });

  it('377 — two missing from payroll, one missing from HR; the UNION ALL of two LEFT JOINs agrees', () => {
    expect(rowsOf(run(377))).toEqual([
      [15, 'Claire Dubois', 'missing from payroll'],
      [16, 'Noah Brown', 'missing from payroll'],
      [17, 'Ivan Petrov', 'missing from HR'],
    ]);
    const union = "SELECT s.staff_id, s.full_name, 'missing from payroll' AS issue FROM staff s LEFT JOIN payroll_feed p ON p.staff_id = s.staff_id WHERE p.staff_id IS NULL UNION ALL SELECT DISTINCT p.staff_id, p.full_name, 'missing from HR' FROM payroll_feed p LEFT JOIN staff s ON s.staff_id = p.staff_id WHERE s.staff_id IS NULL ORDER BY 1";
    expect(rowsOf(run(377, union))).toEqual(rowsOf(run(377)));
  });

  it('378 — 18 latest rows, two of them leavers; valid_to IS NULL keeps only the 16 current', () => {
    const rows = run(378);
    expect(rows).toHaveLength(18);
    expect(rows.filter(r => r.valid_to !== null).map(r => [r.staff_id, r.title, r.salary, r.valid_to])).toEqual([
      [17, 'Engineer', 76000, '2024-10-01'], [18, 'Analyst', 65000, '2024-04-01'],
    ]);
    expect(rows.find(r => r.staff_id === 3)).toEqual({ staff_id: 3, title: 'Analyst', salary: 64000, valid_from: '2024-10-01', valid_to: null });
    expect(run(378, 'SELECT staff_id FROM salary_history WHERE valid_to IS NULL')).toHaveLength(16);
  });

  it('379 — 16 people on 2024-07-01; the day-of change counts once, the later hire is out, the later leaver is in', () => {
    const rows = run(379);
    expect(rows).toHaveLength(16);
    expect(rows.find(r => r.staff_id === 1)).toEqual({ staff_id: 1, title_then: 'Analyst', salary_then: 72000, salary_now: 72000 });
    expect(rows.find(r => r.staff_id === 3)).toEqual({ staff_id: 3, title_then: 'Analyst', salary_then: 60000, salary_now: 64000 });
    expect(rows.find(r => r.staff_id === 17)).toEqual({ staff_id: 17, title_then: 'Engineer', salary_then: 76000, salary_now: null });
    expect(rows.map(r => r.staff_id)).not.toContain(16);
    expect(rows.map(r => r.staff_id)).not.toContain(18);
    // An inclusive BETWEEN counts the two people whose change took effect that day twice.
    const between = run(379, byId(379).solution.replace(
      "valid_from <= '2024-07-01' AND (valid_to IS NULL OR valid_to > '2024-07-01')",
      "'2024-07-01' BETWEEN valid_from AND COALESCE(valid_to, '9999-12-31')"));
    expect(between).toHaveLength(18);
    // An inner join to the current rows drops the leaver.
    expect(run(379, byId(379).solution.replace('LEFT JOIN now_row', 'JOIN now_row'))).toHaveLength(15);
  });
});

// The tests above run on better-sqlite3; the app runs sql.js 1.8.0 (SQLite
// 3.39.3, src/app.html). RIGHT and FULL OUTER JOIN arrived in SQLite 3.39.0,
// so the cards are run once more on the app's own engine.
describe('on the app\'s engine (sql.js 1.8.0)', () => {
  let SQL;
  beforeAll(async () => { SQL = await initSqlJs(); });
  it('is SQLite 3.39 or later, and every solution gives the same rows there', () => {
    const sdb = new SQL.Database();
    try {
      const [major, minor] = sdb.exec('SELECT sqlite_version()')[0].values[0][0].split('.').map(Number);
      expect(major > 3 || (major === 3 && minor >= 39)).toBe(true);
      for (const [name, t] of Object.entries(hr.tables)) {
        const types = t.columns.map((_, i) => {
          const s = t.data[0]?.[i];
          return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT';
        });
        sdb.run(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
        for (const r of t.data) sdb.run(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`, r);
      }
      for (const id of IDS) {
        const got = sdb.exec(byId(id).solution)[0]?.values || [];
        expect(got, `#${id}`).toEqual(rowsOf(run(id)));
      }
    } finally {
      sdb.close();
    }
  });
});

describe('the concept warm-ups, w131-w136', () => {
  const W = ['w131', 'w132', 'w133', 'w134', 'w135', 'w136'].map(id => warmUps.find(q => q.id === id));
  it('exist with four options, an in-range answer and an explanation', () => {
    for (const q of W) {
      expect(q, 'missing').toBeTruthy();
      expect(q.options).toHaveLength(4);
      expect(q.correct >= 0 && q.correct < 4, q.id).toBe(true);
      expect(q.explain.length, q.id).toBeGreaterThan(80);
    }
  });
  it('mark the right option right', () => {
    const right = id => { const q = warmUps.find(x => x.id === id); return q.options[q.correct]; };
    expect(right('w131')).toMatch(/faster.*INSERT, UPDATE or DELETE/);
    expect(right('w132')).toMatch(/every row/);
    expect(right('w133')).toMatch(/Fewer rows reach the join/);
    expect(right('w134')).toMatch(/NULL/);
    expect(right('w135')).toMatch(/event_date >=/);
    expect(right('w136')).toMatch(/subquery or CTE/);
  });
  it('the plan words in w132 are the ones SQLite prints', () => {
    const plain = db.prepare('EXPLAIN QUERY PLAN SELECT * FROM assignments WHERE staff_id = 2').all().map(r => r.detail).join(' ');
    expect(plain).toMatch(/^SCAN assignments/);
    db.exec('CREATE INDEX tmp_w132 ON assignments (staff_id)');
    try {
      const indexed = db.prepare('EXPLAIN QUERY PLAN SELECT * FROM assignments WHERE staff_id = 2').all().map(r => r.detail).join(' ');
      expect(indexed).toMatch(/^SEARCH assignments USING INDEX tmp_w132 \(staff_id=\?\)/);
    } finally {
      db.exec('DROP INDEX tmp_w132');
    }
  });
});

describe('the dialect table: QUALIFY', () => {
  const row = DIALECT_ROWS.find(r => r.what === 'Keep the top row per group');
  it('is a row, with QUALIFY only in the Snowflake cell', () => {
    expect(row).toBeTruthy();
    expect(row.cells).toHaveLength(DIALECTS.length);
    row.cells.forEach((cell, i) => {
      if (DIALECTS[i] === 'Snowflake') expect(cell).toMatch(/\bQUALIFY ROW_NUMBER\(\) OVER/);
      else expect(cell, DIALECTS[i]).not.toMatch(/QUALIFY/);
    });
    expect(row.note).toMatch(/QUALIFY/);
  });
  it('the SQLite cell runs here and gives 378\'s answer', () => {
    const sql = row.cells[0]
      .replace('OVER (…)', 'OVER (PARTITION BY staff_id ORDER BY valid_from DESC)')
      .replace('FROM t)', 'FROM salary_history)');
    const rows = db.prepare(`${sql} ORDER BY staff_id`).all().map(r => { const o = { ...r }; delete o.rn; return o; });
    expect(rows).toEqual(run(378));
  });
});
