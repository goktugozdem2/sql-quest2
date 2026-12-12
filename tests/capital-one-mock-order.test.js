// The Capital One screen mock follows the reported order (2026-12-12, the
// founder's go): 6 quiz items on ONE table → 1 SQL task → 8 quiz items over
// several tables, 70 minutes, 15 items. Sources: CodeSignal's own documents
// for its Data Analytics Assessment (dossier V4, V5 — they do not name
// Capital One) and one first-hand Capital One report (P3, interview Oct 2025),
// docs/reads/companies/capital-one.md. Before 12-12 the mock was 12 multiple
// choice, then 2 written SQL.
//
// What this file pins:
//   1. the order, by question id — part 1, the SQL task, part 3;
//   2. part 1 reads one table (`transactions`), part 3 reaches all four;
//   3. EVERY multiple-choice answer is what the data says: each verify.sql is
//      run on finans_fraud (loaded the way the app types it) and exactly one
//      option carries that value — the stated correct one. Until 12-12 only
//      scripts/validate-capital-one-mock.mjs checked this; now the suite does;
//   4. the two new items (c1-m13 median, c1-m14 confidence interval): their
//      answers, and that every distractor is the mistake its explanation names,
//      computed from the data — and the CI runs in sql.js, the browser's engine;
//   5. a sitting saved in the old order does not resume into the new one.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import initSqlJs from 'sql.js';
import { canResumeProgress, resumableProgress, mockRunFor } from '../src/utils/case-round.js';
import { buildInterviewProgress } from '../src/utils/mock-interview.js';
import { SQL_PATTERNS } from '../src/data/sql-patterns.js';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const read = (rel) => readFileSync(here(rel), 'utf8');
const loadWin = (rel) => { const sb = { window: {} }; vm.createContext(sb); vm.runInContext(read(rel), sb); return sb.window; };

const mock = loadWin('../src/data/mock-interviews.js').mockInterviewsData.find(m => m.id === 'capital-one-codesignal');
const ds = loadWin('../src/data/finans-fraud-data.js').publicDatasetsData.finans_fraud;
const TABLES = Object.keys(ds.tables);

// The app's loadDataset typing: a column's type is the first row's typeof.
const colTypes = (t) => t.columns.map((_, i) => { const v = t.data[0]?.[i]; return typeof v === 'number' ? (Number.isInteger(v) ? 'INTEGER' : 'REAL') : 'TEXT'; });
const db = new Database(':memory:');
for (const [name, t] of Object.entries(ds.tables)) {
  const types = colTypes(t);
  db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
  const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
  db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
}
const one = (sql) => db.prepare(sql).get();
// The validator's flatten: one row → one comparable string.
const flatten = (row) => Object.values(row).map(v => (typeof v === 'number' ? String(Number(v)) : String(v))).join('|');
const byId = (id) => mock.questions.find(q => q.id === id);
const opt = (q, value) => q.options.find(o => o.value === value);
const tablesIn = (sql) => TABLES.filter(t => new RegExp(`\\b${t}\\b`, 'i').test(sql || ''));
const sqlOf = (q) => [q.verify?.sql, q.solution, ...(q.codeSnippets || []).map(s => s.sql)].filter(Boolean).join(' ');

const PART1 = ['c1-m4', 'c1-m13', 'c1-m5', 'c1-m11', 'c1-m8', 'c1-m12'];
const PART2 = ['c1-q2'];
const PART3 = ['c1-m1', 'c1-m3', 'c1-m2', 'c1-m6', 'c1-m7', 'c1-m9', 'c1-m10', 'c1-m14'];

describe('the reported order: 6 quiz → 1 SQL → 8 quiz', () => {
  it('the questions, in order, by id', () => {
    expect(mock.questions.map(q => q.id)).toEqual([...PART1, ...PART2, ...PART3]);
    expect(mock.questions.map(q => q.order)).toEqual(mock.questions.map((_, i) => i + 1));
    expect(mock.questionsCount).toBe(15);
  });

  it('part 1 and part 3 are multiple choice, part 2 is the one written SQL task', () => {
    for (const id of [...PART1, ...PART3]) expect(byId(id).type, id).toBe('mcq');
    expect(byId('c1-q2').type).toBeUndefined();
    expect(typeof byId('c1-q2').solution).toBe('string');
    expect(mock.questions.filter(q => q.type !== 'mcq').map(q => q.id)).toEqual(PART2);
  });

  it('the SQL task keeps its old share of the points (~17%) and no page states a weight', () => {
    const total = mock.questions.reduce((s, q) => s + q.points, 0);
    expect(byId('c1-q2').points).toBe(30);
    expect(total).toBe(176);
    expect(byId('c1-q2').points / total).toBeGreaterThan(0.16);
    expect(byId('c1-q2').points / total).toBeLessThan(0.19);
    // P3's 300 / 100 / 1,700 are one report's points (dossier: low) — never on a page
    for (const rel of ['../src/capital-one-sql-interview.html', '../src/blog/capital-one-codesignal-data-analyst-assessment.html', '../src/index.html']) {
      expect(read(rel), rel).not.toMatch(/\b300 points\b|\b1,700\b|\b30 points\b/);
    }
  });

  it('the clock: 18 + 20 + 32 = 70 minutes, inside the vendor\'s 10–15 / 15–25 / 25–30 shape', () => {
    const mins = (ids) => ids.reduce((s, id) => s + byId(id).timeLimit, 0) / 60;
    expect([mins(PART1), mins(PART2), mins(PART3)]).toEqual([18, 20, 32]);
    expect(mock.totalTime).toBe(70 * 60);
  });

  it('part 1 reads one table; the SQL task joins; part 3 reaches all four tables', () => {
    for (const id of PART1) expect(tablesIn(sqlOf(byId(id))), id).toEqual(['transactions']);
    expect(tablesIn(byId('c1-q2').solution).sort()).toEqual(['merchants', 'transactions']);
    expect(new Set(PART3.flatMap(id => tablesIn(sqlOf(byId(id)))))).toEqual(new Set(TABLES));
  });

  it('c1-q1 left the screen; its skill stays in the Capital One set (challenge 289)', () => {
    expect(mock.questions.some(q => q.id === 'c1-q1')).toBe(false);
    const sector = loadWin('../src/data/sector-challenges.js').sectorChallengesData;
    const c289 = sector.find(c => c.id === 289);
    expect(c289.dataset).toBe('finans_fraud');
    expect(c289.solution).toMatch(/GROUP BY date\(txn_at\)/);
    expect(loadWin('../src/data/challenge-companies.js').challengeCompanies['289']).toContain('Capital One');
  });

  it('the trap pages name each mock question by its new number', () => {
    for (const p of SQL_PATTERNS) for (const m of [p.mock, p.alsoIn].filter(x => x && x.id === mock.id)) {
      expect(mock.questions.findIndex(q => q.id === m.question) + 1, `${p.slug} → ${m.question}`).toBe(m.number);
    }
  });
});

describe('every multiple-choice answer is the one the data returns', () => {
  for (const q of mock.questions.filter(x => x.type === 'mcq')) {
    it(`${q.id}: exactly one option matches verify.sql, and it is the stated one`, () => {
      const rows = db.prepare(q.verify.sql).all();
      expect(rows.length).toBe(1);
      const computed = flatten(rows[0]);
      const matches = q.options.filter(o => String(o.value) === computed);
      expect(matches.map(o => o.id)).toEqual([q.correctOptionId]);
    });
  }
});

describe('c1-m13, the median: answer and distractors from the data', () => {
  const q = byId('c1-m13');
  it('the median is the middle of the 2,165 sorted amounts', () => {
    const { n } = one('SELECT COUNT(*) AS n FROM transactions');
    expect(n).toBe(2165);
    const mid = one(`SELECT amount FROM transactions ORDER BY amount LIMIT 1 OFFSET ${(n - 1) / 2}`).amount;
    expect(opt(q, String(mid)).id).toBe(q.correctOptionId);
    expect(q.description).toContain('2,165');
  });
  it('each wrong option is the mistake the explanation names', () => {
    const avg = one('SELECT ROUND(AVG(amount), 2) AS v FROM transactions').v;                                       // the mean
    const short = one('SELECT amount AS v FROM (SELECT amount, ROW_NUMBER() OVER (ORDER BY amount) AS rn, COUNT(*) OVER () AS n FROM transactions) WHERE rn = n / 2').v; // rn = n / 2
    const distinct = one('SELECT amount AS v FROM (SELECT DISTINCT amount FROM transactions) ORDER BY amount LIMIT 1 OFFSET (SELECT COUNT(DISTINCT amount) / 2 FROM transactions)').v;
    const wrong = q.options.filter(o => o.id !== q.correctOptionId).map(o => o.value).sort();
    expect(wrong).toEqual([avg, short, distinct].map(String).sort());
    expect(q.explanation).toContain(`${avg} is the mean`);
    expect(q.explanation).toContain(`${short} is row 1,082`);
    expect(q.explanation).toContain(`${distinct} is the median of the 2,081 distinct amounts`);
    expect(one('SELECT COUNT(DISTINCT amount) AS d FROM transactions').d).toBe(2081);
  });
});

describe('c1-m14, the confidence interval: answer and distractors from the data', () => {
  const q = byId('c1-m14');
  const ci = (where, z, withSqrtN = true) => {
    const { n, mean, ss } = one(`WITH h AS (SELECT t.amount FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id ${where}), s AS (SELECT COUNT(*) AS n, AVG(amount) AS mean FROM h) SELECT s.n AS n, s.mean AS mean, SUM((h.amount - s.mean) * (h.amount - s.mean)) AS ss FROM h CROSS JOIN s`);
    const sd = Math.sqrt(ss / (n - 1));
    const half = z * sd / (withSqrtN ? Math.sqrt(n) : 1);
    const r = (x) => Math.round(x * 100) / 100;
    return `${r(mean - half)}|${r(mean + half)}`;
  };
  const HIGH = "WHERE m.risk_tier = 'high'";
  it('the right interval is mean ± 1.96 × s / √n over the high-risk tier', () => {
    expect(opt(q, ci(HIGH, 1.96)).id).toBe(q.correctOptionId);
    expect(one("SELECT COUNT(*) AS n FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id WHERE m.risk_tier = 'high'").n).toBe(262);
  });
  it('each wrong option is the mistake the explanation names', () => {
    const wrong = q.options.filter(o => o.id !== q.correctOptionId).map(o => o.value).sort();
    expect(wrong).toEqual([ci('', 1.96), ci(HIGH, 1.645), ci(HIGH, 1.96, false)].sort());
    expect(q.explanation).toMatch(/over all 2,165 transactions: the filter to the high-risk tier was lost/);
    expect(q.explanation).toMatch(/uses z = 1\.645, a 90% interval/);
    expect(q.explanation).toMatch(/leaves out the √n/);
  });
  it('the worked arithmetic in the explanation reproduces both ends', () => {
    const m = q.explanation.match(/the interval is ([\d.]+) ± 1\.96 × ([\d.]+) = \1 ± ([\d.]+), which rounds to ([\d.]+) and ([\d.]+)\./);
    expect(m).toBeTruthy();
    const [mean, se, half, lo, hi] = m.slice(1).map(Number);
    expect(Math.abs(1.96 * se - half)).toBeLessThan(0.002);
    expect((Math.round((mean - half) * 100) / 100).toFixed(2)).toBe(lo.toFixed(2));
    expect((Math.round((mean + half) * 100) / 100).toFixed(2)).toBe(hi.toFixed(2));
    expect(`${lo}|${hi}`).toBe(q.options.find(o => o.id === q.correctOptionId).value);
  });
  it('the verify query runs in sql.js too — the engine the scratchpad uses (SQRT is there)', async () => {
    const SQL = await initSqlJs();
    const sdb = new SQL.Database();
    for (const name of ['transactions', 'merchants']) {
      const t = ds.tables[name];
      const types = colTypes(t);
      sdb.run(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
      const st = sdb.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
      for (const row of t.data) st.run(row);
      st.free();
    }
    const [res] = sdb.exec(q.verify.sql);
    expect(res.values[0].map(v => String(Number(v))).join('|')).toBe(q.options.find(o => o.id === q.correctOptionId).value);
  });
});

describe('the new items are ours: not a trap page, not the blog\'s worked example', () => {
  const squash = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  it('no trap-page query and no blog code block contains their queries or their subjects', () => {
    const patterns = read('../src/data/sql-patterns.js').toLowerCase();
    const blog = read('../src/blog/capital-one-codesignal-data-analyst-assessment.html');
    const blogCode = [...blog.matchAll(/<pre>([\s\S]*?)<\/pre>/g)].map(m => squash(m[1].replace(/<[^>]+>/g, '')));
    for (const id of ['c1-m13', 'c1-m14']) {
      const v = squash(byId(id).verify.sql);
      expect(patterns, id).not.toContain(v);
      for (const c of blogCode) expect(c, id).not.toContain(v);
    }
    expect(patterns).not.toMatch(/median|confidence interval|1\.96/);
    for (const c of blogCode) expect(c).not.toMatch(/median|1\.96|sqrt/);
  });
});

describe('a sitting saved in the old order starts fresh', () => {
  it('an answer whose question has moved blocks the resume; the same order resumes', () => {
    // The pre-12-12 order put c1-m5 at index 4; it now sits at index 2.
    const old = { interviewId: mock.id, questionIndex: 5, answers: [
      { questionIndex: 0, questionId: 'c1-m1' }, { questionIndex: 1, questionId: 'c1-m2' },
      { questionIndex: 2, questionId: 'c1-m3' }, { questionIndex: 3, questionId: 'c1-m4' },
      { questionIndex: 4, questionId: 'c1-m5' },
    ] };
    expect(canResumeProgress(old, mock)).toBe(false);
    const answers = mock.questions.slice(0, 5).map((q, i) => ({ questionIndex: i, questionId: q.id }));
    const now = buildInterviewProgress(mock, { questionIndex: 5, answers });
    expect(canResumeProgress(now, mock)).toBe(true);
    // the saved question id must still sit at the saved index
    expect(now.questionId).toBe(mock.questions[5].id);
    expect(canResumeProgress({ ...now, questionId: 'c1-m6' }, mock)).toBe(false);
  });

  it('a sitting saved before the revision (no question id) starts fresh, even an empty one on question 1', () => {
    expect(mock.questionsRevisedAt).toBe('2026-12-12');
    const legacyEmpty = { interviewId: mock.id, questionIndex: 0, answers: [], hintsUsed: [0], questionTimer: 120 };
    expect(canResumeProgress(legacyEmpty, mock)).toBe(false);
    // a mock that was never revised keeps the old behaviour for id-less progress
    const other = { id: 'x', questions: [{ id: 'a' }, { id: 'b' }] };
    expect(canResumeProgress({ interviewId: 'x', questionIndex: 1, answers: [{}] }, other)).toBe(true);
  });

  it('the Resume banner offers only what startInterview would resume', () => {
    const mocks = [mock];
    const legacy = { interviewId: mock.id, interviewTitle: mock.title, questionIndex: 3, answers: [] };
    expect(resumableProgress(legacy, mocks, true)).toBeNull();
    const fresh = buildInterviewProgress(mockRunFor(mock, true).interview, { questionIndex: 3, answers: [] });
    expect(resumableProgress(fresh, mocks, true)).toBe(fresh);
    expect(resumableProgress(null, mocks, true)).toBeNull();
    expect(resumableProgress({ ...fresh, interviewId: 'gone' }, mocks, true)).toBeNull();
    const app = read('../src/app.jsx');
    expect(app).toContain('{resumableProgress(savedInterviewProgress, mockInterviews, userProStatus) && (');
    expect(app).not.toMatch(/\{savedInterviewProgress && \(\s*<div className="bg-blue-500\/10/);
  });
});
