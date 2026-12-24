// The BIE screen: Python cleaning and the dashboard case (2026-12-20,
// mission part 1; plan docs/plans/mission-widening-python-dashboard-2026-12-16.md).
//
// One test per item. Every Python output an option or an explanation states
// is produced here by running the snippet under python3: the shown code for
// the right answer, and a named edit of the shown code for every wrong one,
// so a wrong option can never quietly become right. Every number on the
// dashboard items is recomputed from ecommerce.order_events by its own query.
// The two written items run their reference, a correct alternative that must
// pass the app's grader, and the common wrong answers that must fail it.
// Then the free preview (src/utils/case-round.js, reason 'bie_screen'), its
// wiring in app.jsx, the app-only rule for the page generators, and the claim.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import { isMcqQuestion, validateMcqQuestion } from '../src/utils/mock-interview.js';
import { resultsMatch } from '../src/utils/grade.js';
import { BIE_SCREEN_MOCK_ID, BIE_SCREEN_REASON, CASE_ROUND_MOCK_ID, freePreviewCount, mockRunFor, previewEndReason, canStartMock } from '../src/utils/case-round.js';
import { loadMocks } from '../scripts/build-mock-interview-page.mjs';
import { freeMocks } from '../scripts/build-terms.mjs';
import { registeredMetrics, splitEntries, readDate } from '../scripts/ledger/due.mjs';

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const read = (rel) => readFileSync(here(rel), 'utf8');

function loadWindow(files) {
  const sb = { window: { challengesData: [] }, console: { log() {} } };
  vm.createContext(sb);
  for (const f of files) vm.runInContext(read(f), sb);
  return sb.window;
}

function buildDb(ds) {
  const db = new Database(':memory:');
  for (const [name, t] of Object.entries(ds.tables)) {
    const types = t.columns.map((_, i) => {
      const s = t.data.find(r => r[i] != null)?.[i];
      return typeof s === 'number' ? (Number.isInteger(s) ? 'INTEGER' : 'REAL') : 'TEXT';
    });
    db.exec(`CREATE TABLE ${name} (${t.columns.map((c, i) => `${c} ${types[i]}`).join(', ')})`);
    const ins = db.prepare(`INSERT INTO ${name} VALUES (${t.columns.map(() => '?').join(',')})`);
    db.transaction(rows => rows.forEach(r => ins.run(r)))(t.data);
  }
  return db;
}

const flat = (row) => Object.values(row).map(v => String(v)).join('|');
const one = (db, sql) => flat(db.prepare(sql).get());
const rowsOf = (db, sql) => {
  const st = db.prepare(sql);
  return { columns: st.columns().map(c => c.name), rows: st.raw().all() };
};
const graded = (db, user, solution) => {
  const u = rowsOf(db, user);
  const e = rowsOf(db, solution);
  return resultsMatch(u.rows, e.rows, solution, e.columns);
};

// Python: run a program, return its stdout lines. Fails loudly without python3
// (the GitHub runners ship it): a skipped pin is not a pin.
function py(program) {
  const r = spawnSync('python3', ['-I', '-c', program], { encoding: 'utf8' });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`python3 failed: ${r.stderr}`);
  return r.stdout.replace(/\n$/, '').split('\n');
}
/** Exec the snippets in order, then print repr(<expr>). */
const pyRepr = (codes, expr) => py(`${codes.join('\n\n')}\n\nprint(repr(${expr}))`)[0];
/** Replace `from` in `code` exactly once (the edit a wrong option stands for). */
function edit(code, from, to) {
  expect(code.split(from).length - 1, `edit "${from}" applies once`).toBe(1);
  return code.replace(from, to);
}

// The SLA query, parameterised by the slip each wrong option makes.
const tile = ({ shipped = 'MIN', match = (e) => `lower(event) = '${e}'`, denom = 'COUNT(*)' } = {}) =>
  `WITH s AS (SELECT order_id, ${shipped}(event_at) AS shipped_at FROM order_events WHERE ${match('shipped')} GROUP BY order_id), d AS (SELECT order_id, MIN(event_at) AS delivered_at FROM order_events WHERE ${match('delivered')} GROUP BY order_id), t AS (SELECT (julianday(d.delivered_at) - julianday(s.shipped_at)) * 24 AS h FROM d JOIN s ON s.order_id = d.order_id) SELECT SUM(h > 72) AS late, ${denom} AS n, printf('%.1f', ROUND(100.0 * SUM(h > 72) / ${denom}, 1)) AS pct FROM t`;
const EXACT = (e) => `event = '${e}'`;
const ALL_ORDERS = '(SELECT COUNT(DISTINCT order_id) FROM order_events)';
const HOURS = (agg) => `WITH s AS (SELECT order_id, ${agg}(event_at) AS s FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id), d AS (SELECT order_id, MIN(event_at) AS d FROM order_events WHERE lower(event) = 'delivered' GROUP BY order_id) SELECT d.order_id AS id, ROUND((julianday(d.d) - julianday(s.s)) * 24, 1) AS h FROM d JOIN s ON s.order_id = d.order_id ORDER BY d.order_id`;

const DB_HEAVY = { timeout: 30_000 };

let win, mock, db, q;
beforeAll(() => {
  win = loadWindow(['../src/data/datasets.js', '../src/data/mock-interviews.js']);
  mock = win.mockInterviewsData.find(i => i.id === BIE_SCREEN_MOCK_ID);
  db = buildDb(win.publicDatasetsData.ecommerce);
  q = (id) => mock.questions.find(x => x.id === id);
}, DB_HEAVY.timeout);

describe('the set: one mock, the existing engine', () => {
  it('10 items, 8 MCQ and 2 written SQL, on the ecommerce log; 4 Python, 4 dashboard, 2 SQL', () => {
    expect(mock).toBeTruthy();
    expect(mock.questions.length).toBe(10);
    expect(mock.questionsCount).toBe(10);
    expect(mock.questions.filter(isMcqQuestion).length).toBe(8);
    expect(mock.questions.filter(x => !isMcqQuestion(x)).every(x => x.solution && x.gradingNotes && x.gradingNotes_tr)).toBe(true);
    for (const x of mock.questions) expect(x.dataset, x.id).toBe('ecommerce');
    expect(mock.questions.map(x => x.order)).toEqual(mock.questions.map((_, i) => i + 1));
    const kind = (x) => x.id.split('-')[1][0];
    expect(mock.questions.filter(x => kind(x) === 'p').length).toBe(4);
    expect(mock.questions.filter(x => kind(x) === 'd').length).toBe(4);
    expect(mock.questions.filter(x => kind(x) === 'q').length).toBe(2);
  });
  it('the free three are one Python, one dashboard, one SQL, in that order', () => {
    expect(mock.questions.slice(0, 3).map(x => x.id)).toEqual(['bie-p1', 'bie-d1', 'bie-q1']);
  });
  it('is Pro with the first 3 free, its own modal reason, app only, and its clock adds up to 40 minutes', () => {
    expect(mock.isFree).toBe(false);
    expect(mock.freeQuestionCount).toBe(3);
    expect(mock.previewReason).toBe(BIE_SCREEN_REASON);
    expect(mock.appOnly).toBe(true);
    expect(mock.company).toBe('General');
    expect(mock.sourced).toBeUndefined();
    expect(mock.totalTime).toBe(40 * 60);
    expect(mock.questions.reduce((s, x) => s + x.timeLimit, 0)).toBe(mock.totalTime);
  });
  it('a practice screen: no company named, no format claimed, no frequency claim', () => {
    const text = JSON.stringify(mock);
    expect(text).not.toMatch(/Amazon|most[- ]asked|by frequency|% of interviews|always asked|commonly asked|often asked|typical(ly)? (asked|screen)/i);
    expect(mock.description).toMatch(/not any company's format/);
    expect(mock.description_tr).toMatch(/hiçbir şirketin formatı değil/);
    // Every "'s format" in the set is "not any company's format".
    expect(text.match(/\w+ \w+'s format/g)).toEqual(['any company\'s format']);
  });
  it('every MCQ validates, EN and TR, and options are all bare (no " — reason" on any)', () => {
    for (const x of mock.questions.filter(isMcqQuestion)) {
      expect(validateMcqQuestion(x), x.id).toEqual([]);
      expect(new Set(x.options.map(o => o.value)).size, x.id).toBe(x.options.length);
    }
  });
  it('Python snippets say so (lang: python) and carry a Turkish label', () => {
    const snippets = mock.questions.flatMap(x => x.codeSnippets || []);
    expect(snippets.length).toBeGreaterThan(0);
    for (const s of snippets) {
      expect(s.lang).toBe('python');
      expect(s.code).toBeTruthy();
      expect(s.label_tr).toBeTruthy();
    }
  });
});

describe('the Python items, run under python3', () => {
  it('every Python item names what the run prints (verify.python), and only Python items do', () => {
    const want = { 'bie-p1': 'clean(raw)', 'bie-p2': 'clean(raw)', 'bie-p3': 'result', 'bie-p4': 'stdout' };
    expect(Object.fromEntries(mock.questions.filter(x => x.verify?.python).map(x => [x.id, x.verify.python]))).toEqual(want);
    // The correct option's own code, run with that expression, gives the answer.
    expect(pyRepr([q('bie-p1').codeSnippets[0].code, q('bie-p1').codeSnippets[3].code], q('bie-p1').verify.python)).toBe('[4, 7, 9, 2]');
    expect(pyRepr([q('bie-p2').codeSnippets[0].code], q('bie-p2').verify.python)).toBe(q('bie-p2').options.find(o => o.id === q('bie-p2').correctOptionId).value);
    expect(pyRepr([q('bie-p3').codeSnippets[0].code], q('bie-p3').verify.python)).toBe(q('bie-p3').options.find(o => o.id === q('bie-p3').correctOptionId).value);
  });
  it('bie-p1: C returns the cleaned list; A, B and D return what the explanation says', () => {
    const x = q('bie-p1');
    const [list, ...fns] = x.codeSnippets.map(s => s.code);
    expect(fns.length).toBe(4);
    const outs = fns.map(f => pyRepr([list, f], 'clean(raw)'));
    expect(outs[2]).toBe('[4, 7, 9, 2]');
    expect(x.correctOptionId).toBe('bp1c');
    // Only C keeps the order and drops all four kinds of junk.
    expect(outs.filter(o => o === '[4, 7, 9, 2]')).toHaveLength(1);
    for (const [label, out] of ['A', 'B', 'C', 'D'].map((l, i) => [l, outs[i]])) {
      expect(x.explanation, `${label} returns ${out}`).toContain(`${label} returns ${out}`);
    }
  });

  it('bie-p2: the shown code returns the right list; each wrong option is one named edit of it', () => {
    const x = q('bie-p2');
    const code = x.codeSnippets[0].code;
    const want = {
      bp2a: code,
      bp2b: edit(code, 'if n == 0 or n in out:', 'if n in out:'), // no zero check
      bp2c: edit(code, 'if n == 0 or n in out:', 'if n == 0:'), // no membership check
      bp2d: edit(edit(code, 'n = int(x)', 'n = x'), 'if n == 0 or', "if n == '0' or"), // no int()
    };
    for (const [oid, c] of Object.entries(want)) {
      const o = x.options.find(y => y.id === oid);
      const out = pyRepr([c], 'clean(raw)');
      expect(out, oid).toBe(o.value);
      expect(o.text, oid).toBe(out);
      expect(x.explanation, `${oid} named`).toContain(out);
    }
    expect(x.correctOptionId).toBe('bp2a');
  });

  it('bie-p3: the shown code keeps the LAST position; the explanation\'s fix and the other options run as stated', () => {
    const x = q('bie-p3');
    const code = x.codeSnippets[0].code;
    const fix = 'list(dict.fromkeys(s.lower() for s in scans))';
    const want = {
      bp3a: 'result',
      bp3b: fix,
      bp3c: 'list(dict.fromkeys(scans))',
      bp3d: 'sorted(set(s.lower() for s in scans))',
    };
    for (const [oid, expr] of Object.entries(want)) {
      expect(pyRepr([code], expr), oid).toBe(x.options.find(o => o.id === oid).value);
    }
    expect(x.correctOptionId).toBe('bp3a');
    expect(x.explanation).toContain(fix);
    expect(x.explanation).toContain('sorted(set(');
    // The scans are the log's own spellings: lower and capitalised.
    const spellings = new Set(win.publicDatasetsData.ecommerce.tables.order_events.data.map(r => r[2]));
    expect(pyRepr([code], 'sorted(set(scans))')).toBe(`[${[...spellings].filter(s => s !== 'payment').concat('payment').sort().map(s => `'${s}'`).join(', ')}]`);
  });

  it('bie-p4: each line prints what the explanation says; only C prints 57.1', () => {
    const x = q('bie-p4');
    const lines = py(x.codeSnippets[0].code);
    expect(lines).toEqual(['0', '60.0', '57.1', '57']);
    for (const [label, out] of ['A', 'B', 'C', 'D'].map((l, i) => [l, lines[i]])) {
      expect(x.explanation, `${label} prints ${out}`).toContain(`${label} prints ${out}`);
    }
    expect(x.correctOptionId).toBe('bp4c');
    expect(x.description).toContain(`**${lines[2]}**`);
  });
});

describe('the Python ties to the data', DB_HEAVY, () => {
  it('bie-p4\'s hours are question 3\'s reference hours, and its 57.1 is the tile', () => {
    const hours = rowsOf(db, q('bie-q1').solution).rows.map(r => r[3]);
    const shown = q('bie-p4').codeSnippets[0].code.match(/hours = \[([^\]]+)\]/)[1].split(',').map(Number);
    expect(shown).toEqual(hours);
    expect(rowsOf(db, q('bie-q2').solution).rows[0][2]).toBe(57.1);
  });
});

describe('the dashboard items, recomputed from ecommerce.order_events', DB_HEAVY, () => {
  it('the log has what the case says: capitalised events, repeated shipped scans, 10 orders, no time zone', () => {
    const ev = win.publicDatasetsData.ecommerce.tables.order_events.data;
    expect(ev.some(r => r[2] === 'Shipped') && ev.some(r => r[2] === 'Delivered')).toBe(true);
    expect(db.prepare("SELECT order_id FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id HAVING COUNT(*) > 1 ORDER BY 1").raw().all().flat()).toEqual([33, 35]);
    expect(one(db, 'SELECT COUNT(DISTINCT order_id), MIN(order_id), MAX(order_id) FROM order_events')).toBe('10|29|38');
    for (const r of ev) expect(r[3]).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  });

  it('bie-d1: correct = verify.sql; each wrong option is its own slip', () => {
    const x = q('bie-d1');
    const v = (o) => o.value.split('|');
    const correct = x.options.find(o => o.id === x.correctOptionId);
    const [late, n, pct] = one(db, x.verify.sql).split('|');
    expect(v(correct)).toEqual([late, n, pct]);
    expect(one(db, tile())).toBe(correct.value);
    const want = { bd1a: tile(), bd1b: tile({ shipped: 'MAX' }), bd1c: tile({ match: EXACT }), bd1d: tile({ denom: ALL_ORDERS }) };
    for (const [oid, sql] of Object.entries(want)) {
      const o = x.options.find(y => y.id === oid);
      expect(one(db, sql), oid).toBe(o.value);
      const [a, b, p] = v(o);
      expect(o.text, `${oid} states its numbers`).toContain(`${a} of ${b} = ${p}%`);
      expect(o.text_tr, `${oid} TR`).toContain(`%${p.replace('.', ',')}`);
    }
    expect(x.explanation).toMatch(/orders 33 and 35/);
  });

  it('bie-d3: the tile in the prompt is the last-scan query; the explanation\'s hours and alternatives are the data\'s', () => {
    const x = q('bie-d3');
    const [late, n, pct] = one(db, x.verify.sql).split('|');
    expect(x.description).toContain(`**${pct}% late (${late} of ${n} delivered)**`);
    expect(x.verify.sql).toBe(q('bie-d1').verify.sql.replace('MIN(event_at) AS shipped_at', 'MAX(event_at) AS shipped_at'));
    // The hand count is the first-scan count.
    expect(x.description).toContain(`**${one(db, tile()).split('|')[0]} late**`);
    // The orders whose verdict flips between the first and the last scan.
    const first = new Map(db.prepare(HOURS('MIN')).raw().all());
    const last = new Map(db.prepare(HOURS('MAX')).raw().all());
    const flipped = [...first.keys()].filter(id => (first.get(id) > 72) !== (last.get(id) > 72));
    expect(flipped).toEqual([33, 35]);
    expect(x.options.find(o => o.id === x.correctOptionId).text).toContain('orders 33 and 35');
    for (const id of flipped) {
      expect(x.explanation).toContain(String(first.get(id)));
      expect(x.explanation).toContain(String(last.get(id)));
    }
    const [cl, cn, cp] = one(db, tile({ match: EXACT })).split('|');
    const [al, an, ap] = one(db, tile({ denom: ALL_ORDERS })).split('|');
    expect(x.explanation).toContain(`${cl} of ${cn} (${cp}%)`);
    expect(x.explanation).toContain(`${al} of ${an} (${ap}%)`);
  });

  it('bie-d2 and bie-d4 (verify.statesNoNumber) state no number but the SLA given (72)', () => {
    const ids = mock.questions.filter(x => x.verify?.statesNoNumber === true).map(x => x.id);
    expect(ids).toEqual(['bie-d2', 'bie-d4']);
    for (const id of ids) {
      const x = q(id);
      const text = [x.description, x.explanation, ...x.options.map(o => o.text)].join(' ');
      expect(text.replace(/\b72\b/g, ''), id).not.toMatch(/\d/);
    }
  });
});

describe('each written item: reference, an alternative that passes, the common mistakes that fail', DB_HEAVY, () => {
  const W = {
    'bie-q1': {
      rows: [
        [30, '2024-02-15 16:40:00', '2024-02-17 11:05:00', 42.4],
        [31, '2024-02-16 14:20:00', '2024-02-19 13:02:00', 70.7],
        [32, '2024-02-17 18:10:00', '2024-02-20 10:44:00', 64.6],
        [33, '2024-02-18 09:30:00', '2024-02-21 09:58:00', 72.5],
        [35, '2024-02-20 11:16:00', '2024-02-23 16:27:00', 77.2],
        [36, '2024-02-21 10:12:00', '2024-02-24 12:36:00', 74.4],
        [38, '2024-02-23 08:05:00', '2024-02-26 14:18:00', 78.2],
      ],
      alt: "SELECT order_id, shipped_at, delivered_at, ROUND((julianday(delivered_at) - julianday(shipped_at)) * 24, 1) AS h FROM (SELECT order_id, MIN(CASE WHEN event IN ('shipped', 'Shipped') THEN event_at END) AS shipped_at, MIN(CASE WHEN event IN ('delivered', 'Delivered') THEN event_at END) AS delivered_at FROM order_events GROUP BY order_id) WHERE delivered_at IS NOT NULL AND shipped_at IS NOT NULL ORDER BY order_id",
      wrong: [
        // an exact match: the carrier's capitalised rows drop out
        "WITH s AS (SELECT order_id, MIN(event_at) AS a FROM order_events WHERE event = 'shipped' GROUP BY order_id), d AS (SELECT order_id, MIN(event_at) AS b FROM order_events WHERE event = 'delivered' GROUP BY order_id) SELECT d.order_id, s.a, d.b, ROUND((julianday(d.b) - julianday(s.a)) * 24, 1) FROM d JOIN s ON s.order_id = d.order_id ORDER BY d.order_id",
        // the latest shipped scan
        "WITH s AS (SELECT order_id, MAX(event_at) AS a FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id), d AS (SELECT order_id, MIN(event_at) AS b FROM order_events WHERE lower(event) = 'delivered' GROUP BY order_id) SELECT d.order_id, s.a, d.b, ROUND((julianday(d.b) - julianday(s.a)) * 24, 1) FROM d JOIN s ON s.order_id = d.order_id ORDER BY d.order_id",
        // days, not hours
        "WITH s AS (SELECT order_id, MIN(event_at) AS a FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id), d AS (SELECT order_id, MIN(event_at) AS b FROM order_events WHERE lower(event) = 'delivered' GROUP BY order_id) SELECT d.order_id, s.a, d.b, ROUND(julianday(d.b) - julianday(s.a), 1) FROM d JOIN s ON s.order_id = d.order_id ORDER BY d.order_id",
      ],
    },
    'bie-q2': {
      rows: [[7, 4, 57.1]],
      alt: "WITH h AS (SELECT order_id, (julianday(MIN(CASE WHEN lower(event) = 'delivered' THEN event_at END)) - julianday(MIN(CASE WHEN lower(event) = 'shipped' THEN event_at END))) * 24 AS hrs FROM order_events GROUP BY order_id) SELECT COUNT(hrs), SUM(hrs > 72), ROUND(100.0 * SUM(hrs > 72) / COUNT(hrs), 1) FROM h",
      wrong: [
        tile({ shipped: 'MAX' }).replace("printf('%.1f', ROUND(100.0 * SUM(h > 72) / COUNT(*), 1))", 'ROUND(100.0 * SUM(h > 72) / COUNT(*), 1)'),
        tile({ match: EXACT }).replace("printf('%.1f', ROUND(100.0 * SUM(h > 72) / COUNT(*), 1))", 'ROUND(100.0 * SUM(h > 72) / COUNT(*), 1)'),
        // integer division: 57.0
        tile().replace("printf('%.1f', ROUND(100.0 * SUM(h > 72) / COUNT(*), 1))", 'ROUND(100 * SUM(h > 72) / COUNT(*), 1)'),
        // every order in the log as the denominator
        tile({ denom: ALL_ORDERS }).replace(`printf('%.1f', ROUND(100.0 * SUM(h > 72) / ${ALL_ORDERS}, 1))`, `ROUND(100.0 * SUM(h > 72) / ${ALL_ORDERS}, 1)`),
      ],
    },
  };
  for (const [id, w] of Object.entries(W)) {
    it(`${id}: reference returns the pinned rows; grading notes quote them; alt passes; mistakes fail`, () => {
      const x = q(id);
      expect(rowsOf(db, x.solution).rows).toEqual(w.rows);
      for (const v of w.rows.flat().filter(v => typeof v === 'number' && !Number.isInteger(v))) {
        expect(x.gradingNotes, `${id} notes quote ${v}`).toContain(String(v));
      }
      expect(graded(db, w.alt, x.solution), `${id} alternative`).toBe(true);
      for (const bad of w.wrong) expect(graded(db, bad, x.solution), `${id} wrong: ${bad.slice(0, 80)}`).toBe(false);
    });
  }
  it('bie-q1\'s notes quote the latest-scan hours of 33 and 35, and bie-q2\'s the numbers each mistake reads', () => {
    const last = new Map(db.prepare(HOURS('MAX')).raw().all());
    for (const id of [33, 35]) expect(q('bie-q1').gradingNotes).toContain(String(last.get(id)));
    const notes = q('bie-q2').gradingNotes;
    const [ll, , lp] = one(db, tile({ shipped: 'MAX' })).split('|');
    const [el, en, ep] = one(db, tile({ match: EXACT })).split('|');
    expect(notes).toContain(`${ll} late, ${lp}%`);
    expect(notes).toContain(`${en} delivered, ${el} late, ${ep}%`);
    expect(notes).toContain(`${one(db, ALL_ORDERS.slice(1, -1))} in the log`);
    expect(notes).toContain(String(Number(one(db, 'SELECT ROUND(100 * 4 / 7, 1)')).toFixed(1)));
  });
});

describe('the free preview: the case round\'s shape, its own reason', () => {
  it('a free person gets the first 3 as their own run; Pro gets all 10', () => {
    expect(freePreviewCount(mock)).toBe(3);
    expect(canStartMock(mock, false)).toBe(true);
    const free = mockRunFor(mock, false);
    expect(free.preview).toBe(true);
    expect(free.interview.id).toBe(mock.id);
    expect(free.interview.questions.map(x => x.id)).toEqual(['bie-p1', 'bie-d1', 'bie-q1']);
    expect(free.interview.previewOf).toEqual({ total: 10, free: 3 });
    expect(free.interview.totalTime).toBe(13 * 60);
    expect(mockRunFor(mock, true).interview).toBe(mock);
  });
  it('the end of its preview opens bie_screen; the case round still opens case_round; a full run opens nothing', () => {
    expect(previewEndReason(mockRunFor(mock, false).interview, { solvedCount: 1 }))
      .toMatchObject({ type: 'bie_screen', interviewId: BIE_SCREEN_MOCK_ID, freeCount: 3, total: 10, solvedCount: 1 });
    const cr = win.mockInterviewsData.find(m => m.id === CASE_ROUND_MOCK_ID);
    expect(previewEndReason(mockRunFor(cr, false).interview).type).toBe('case_round');
    expect(previewEndReason(mock)).toBeNull();
    // An unknown previewReason never becomes a new modal reason.
    expect(previewEndReason({ ...mockRunFor(mock, false).interview, previewReason: 'made_up' }).type).toBe('case_round');
  });
});

describe('app.jsx wiring', () => {
  const app = read('../src/app.jsx');
  it('the lock event carries the preview\'s own reason as its wall', () => {
    const adv = app.slice(app.indexOf('const advanceInterviewQuestion = () =>'), app.indexOf('const completeInterview = ('));
    expect(adv).toMatch(/wall: endReason\.type,/);
    expect(adv).not.toMatch(/wall: 'case_round'/);
  });
  it('the modal has a headline and a body for bie_screen, in the practice-screen voice', () => {
    expect(app).toMatch(/proModalReason\.type === 'case_round' \|\| proModalReason\.type === 'bie_screen'\s*\?\s*`/);
    const body = app.slice(app.indexOf('data-testid="pro-modal-bie-screen"'));
    expect(body.length).toBeGreaterThan(0);
    const block = body.slice(0, body.indexOf('</div>'));
    expect(block).toMatch(/not any company's format/);
    expect(block).not.toMatch(/Amazon/);
  });
  it('Python snippets render as plain text, never through the SQL highlighter', () => {
    expect(app).toMatch(/\{snippet\.lang === 'python'\s*\?\s*<code className="language-python" data-testid="interview-code-python"[^>]*>\{snippet\.code \|\| ''\}<\/code>\s*:\s*<code className="language-sql"/);
  });
});

describe('app only: no page lists it (no page promises more than SQL)', () => {
  it('the page generators\' loaders leave it out; the case round stays in', () => {
    expect(loadMocks().map(m => m.id)).not.toContain(BIE_SCREEN_MOCK_ID);
    expect(loadMocks().map(m => m.id)).toContain(CASE_ROUND_MOCK_ID);
    expect(freeMocks().previews.map(p => p.title)).not.toContain(mock.title);
  });
  it('no built page under src/ or public/ names it', () => {
    const hits = [];
    const walk = (dir) => {
      for (const f of readdirSync(dir)) {
        const p = path.join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(html|txt|xml)$/.test(f)) {
          const s = readFileSync(p, 'utf8');
          if (s.includes(BIE_SCREEN_MOCK_ID) || s.includes(mock.title) || s.includes('Python Cleaning')) hits.push(p);
        }
      }
    };
    walk(here('../src'));
    walk(here('../public'));
    expect(hits).toEqual([]);
  });
});

describe('the claim: bie_screen_funnel', () => {
  const ledger = read('../docs/agent/ledger.md');
  const metricsText = read('../docs/agent/metrics.md');
  const entry = splitEntries(ledger).find(e => /^BIE screen: Python cleaning and the dashboard case/.test(e.title));
  it('metrics.md defines it once; the ledger claim names it, with the plan\'s target and verdicts and the 2027-01-25 read', () => {
    expect(registeredMetrics(metricsText).has('bie_screen_funnel')).toBe(true);
    expect(metricsText.match(/^## `bie_screen_funnel`$/gm)).toHaveLength(1);
    expect(entry).toBeTruthy();
    const body = entry.body;
    expect(readDate(body).date).toBe('2027-01-25');
    expect(body).toMatch(/\*\*Metric\*\* `bie_screen_funnel`/);
    expect(body).toContain('Laptop read needed, before merge.');
    expect(body).toMatch(/at least 20 people enter, and at least one\s+person pays/);
    expect(body).toMatch(/HIT: 2 or more distinct payers/);
    expect(body).toMatch(/MOVED: 1 payer, or 2 or more trials started/);
    // No invented baseline: the baseline line states no number of people or rates.
    const baseline = body.slice(body.indexOf('**Baseline**'), body.indexOf('**Target**'));
    expect(baseline).not.toMatch(/\d+(\.\d+)?%|\b\d+ (people|payers|trials)\b/);
  });
});
