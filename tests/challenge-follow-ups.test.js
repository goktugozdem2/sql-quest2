// Progressive follow-ups after a correct answer (FB-2026-11-29-2, 2026-12-07).
// Pure half: src/utils/challenge-follow-ups.js. Steps and copy:
// src/data/challenge-follow-ups.js. The lazy bundle (card + submit):
// src/follow-ups/entry.jsx → public/follow-ups.js. Wiring: src/app.jsx.
//
// What this file holds the feature to:
//   - every step's pinned reference runs on the anchor's dataset (the app's
//     own table rule) and returns exactly the pinned columns and rows;
//   - a plausible wrong answer per step is graded wrong by the app's grader
//     (resultsMatch) and gets a diagnosis; a right answer written another
//     way is graded right;
//   - a follow-up is not a solve: its code path touches no solve, attempt,
//     XP, streak or quota state;
//   - flag off, nothing runs: the start and the "is it open" answers need
//     flagOn === true, and every app call site reads the flag first.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import {
  FOLLOW_UP_FLAG, FOLLOW_UP_ANCHORS, MAX_FOLLOW_UP_STEPS, followUpCopy, followUpsFor, startFollowUp,
  followUpOpen, followUpStep, gradeFollowUp, advanceFollowUp, stepText, sameQuery, submitFollowUpStep, followUpEcho,
  followUpVerdictScrollY, scrollToFollowUpVerdict, FOLLOW_UP_SCROLL_MARGIN,
  followUpsLoader, firstReportOf, openFollowUpWhenLoaded, FOLLOW_UPS_SRC, FOLLOW_UPS_RETRY_MS, FOLLOW_UPS_TIMEOUT_MS,
} from '../src/utils/challenge-follow-ups.js';
import { FOLLOW_UPS, FOLLOW_UP_COPY } from '../src/data/challenge-follow-ups.js';
import { followUpsApi, FOLLOW_UP_SCROLL_DELAY_MS } from '../src/follow-ups/entry.jsx';
import { resultsMatch } from '../src/utils/grade.js';
import { diagnoseResult, primaryHint } from '../src/utils/diagnose.js';
import { companySetFreeIds } from '../src/utils/free-tier-boundary.js';
import { SUBMIT_DEDUPE_MS } from '../src/utils/submit-gate.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const APP = readFileSync(here('../src/app.jsx'), 'utf8');
const FLAGS = readFileSync(here('../src/data/feature-flags.js'), 'utf8');

const sb = { window: { challengesData: [] }, console: { log() {} } };
vm.createContext(sb);
for (const f of ['payments-data.js', 'sector-challenges.js', 'challenge-companies.js']) vm.runInContext(readFileSync(here(`../src/data/${f}`), 'utf8'), sb);
const bank = sb.window.sectorChallengesData;
const anchor = bank.find(c => c.id === 362);
const cfg = FOLLOW_UPS[362];
const REG = FOLLOW_UPS;

// The app's table rule: a column's type is the first row's value.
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
const run = (sql) => exec(sql);
const grade = (step, sql) => gradeFollowUp({ step, user: exec(sql), expected: exec(step.reference), query: sql, compare: resultsMatch, diagnose: diagnoseResult, hint: primaryHint });

const [S1, S2] = cfg.steps;
const BASE = "FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id LEFT JOIN disputes d ON d.charge_id = c.charge_id";
const RATE = "m.name AS merchant, COUNT(*) AS charges, COUNT(d.dispute_id) AS disputes, ROUND(100.0 * COUNT(d.dispute_id) / COUNT(*), 2) AS dispute_rate_pct";
const NOV = "c.created_at >= '2026-11-01' AND c.created_at < '2026-12-01'";
const MONTHLY = "strftime('%Y-%m', c.created_at) AS month, COUNT(*) AS charges, COUNT(d.dispute_id) AS disputes, ROUND(100.0 * COUNT(d.dispute_id) / COUNT(*), 2) AS dispute_rate_pct";

describe('the anchor: 362, the Stripe set\'s dispute rate per merchant', () => {
  it('is the bank\'s 362 on the payments ledger, tagged Stripe, one of the Stripe view\'s free three', () => {
    expect(anchor.title).toBe('Dispute Rate per Merchant, Last 30 Days');
    expect(anchor.dataset).toBe(cfg.dataset);
    expect(sb.window.challengeCompanies['362']).toEqual(['Stripe']);
    expect([...companySetFreeIds(bank.filter(c => c.id >= 360 && c.id <= 371))]).toContain(362);
  });
  it('step 1 is the anchor\'s own answer plus one rule: without it, the reference returns 362\'s rows', () => {
    const without = S1.reference.replace(' AND SUM(c.amount) >= 250', '');
    expect(without).not.toBe(S1.reference);
    expect(exec(without).rows).toEqual(exec(anchor.solution).rows);
  });
  it('rides in public/follow-ups.js only — not in app.js, not in data.js', () => {
    expect(readFileSync(here('../scripts/data-files.js'), 'utf8')).not.toContain('challenge-follow-ups');
    expect(APP).not.toMatch(/from ['"][^'"]*(data\/challenge-follow-ups|follow-ups\/entry)/);
    expect(APP).not.toContain('Copperleaf Books');
    expect(readFileSync(here('../package.json'), 'utf8')).toContain('vite build --config vite.follow-ups.config.js');
    expect(readFileSync(here('../vite.follow-ups.config.js'), 'utf8')).toContain("fileName: () => 'follow-ups.js'");
    // The app knows only the anchors, and they are the steps' own keys.
    expect(FOLLOW_UP_ANCHORS).toEqual(Object.keys(FOLLOW_UPS).map(Number));
    expect(FOLLOW_UPS_SRC).toBe('/follow-ups.js');
    expect(readFileSync(here('../src/utils/challenge-follow-ups.js'), 'utf8')).toContain('el.src = src;');
  });
  it('362 and 376 have follow-ups (376: tests/follow-ups-376.test.js), and no anchor has more than two steps', () => {
    expect(Object.keys(FOLLOW_UPS)).toEqual(['362', '376']);
    for (const c of Object.values(FOLLOW_UPS)) {
      expect(c.steps.length).toBeGreaterThan(0);
      expect(c.steps.length).toBeLessThanOrEqual(MAX_FOLLOW_UP_STEPS);
    }
    expect(MAX_FOLLOW_UP_STEPS).toBe(2);
  });
});

describe('step 1 — a minimum-volume rule', () => {
  it('the pinned reference returns the pinned rows', () => {
    const r = exec(S1.reference);
    expect(r.error).toBeNull();
    expect(r.columns).toEqual(['merchant', 'charges', 'disputes', 'dispute_rate_pct']);
    expect(r.rows).toEqual([
      ['Copperleaf Books', 8, 2, 25],
      ['Harbor Stays', 7, 1, 14.29],
      ['Fernway Market', 11, 1, 9.09],
      ['Brightline Fitness', 13, 0, 0],
      ['Lumen Notes', 9, 0, 0],
      ['Orbit Learning', 7, 0, 0],
      ['Saltbox Kitchen', 10, 0, 0],
    ]);
  });
  it('the reference grades itself correct', () => {
    expect(grade(S1, S1.reference).correct).toBe(true);
  });
  it('the same rule written another way passes (rule order in HAVING, a different alias table)', () => {
    const alt = `SELECT ${RATE} ${BASE} WHERE c.status = 'succeeded' AND ${NOV} GROUP BY m.merchant_id HAVING SUM(c.amount) >= 250 AND COUNT(*) >= 5 ORDER BY dispute_rate_pct DESC, merchant`;
    expect(grade(S1, alt).correct).toBe(true);
  });
  const wrongs = {
    'the anchor\'s answer, unchanged (Mossgrove Games and Pixelvault stay)': anchor.solution,
    'the rule on each charge in WHERE, not on the total': `SELECT ${RATE} ${BASE} WHERE c.status = 'succeeded' AND c.amount >= 250 AND ${NOV} GROUP BY m.merchant_id, m.name HAVING COUNT(*) >= 5 ORDER BY dispute_rate_pct DESC, merchant`,
    'the volume rule replacing the 5-charge rule (Tidewater Tours, 4 charges, comes in)': `SELECT ${RATE} ${BASE} WHERE c.status = 'succeeded' AND ${NOV} GROUP BY m.merchant_id, m.name HAVING SUM(c.amount) >= 250 ORDER BY dispute_rate_pct DESC, merchant`,
  };
  for (const [name, sql] of Object.entries(wrongs)) {
    it(`fails: ${name} — with a diagnosis`, () => {
      expect(exec(sql).error).toBeNull();
      const g = grade(S1, sql);
      expect(g.correct).toBe(false);
      expect(g.kind).toBeTruthy();
      expect(g.line).toBeTruthy();
    });
  }
});

describe('step 2 — the anomaly: in which month did the rate jump?', () => {
  it('the pinned reference returns the pinned rows: the jump is November', () => {
    const r = exec(S2.reference);
    expect(r.error).toBeNull();
    expect(r.columns).toEqual(['month', 'charges', 'disputes', 'dispute_rate_pct']);
    expect(r.rows).toEqual([
      ['2026-09', 8, 0, 0],
      ['2026-10', 7, 0, 0],
      ['2026-11', 8, 2, 25],
    ]);
  });
  it('names the merchant step 1 puts first', () => {
    expect(exec(S1.reference).rows[0][0]).toBe('Copperleaf Books');
    expect(S2.ask).toContain('Copperleaf Books');
    expect(S2.reference).toContain("'Copperleaf Books'");
  });
  it('the same answer written another way passes (substr for the month, the merchant by id)', () => {
    const alt = `SELECT substr(c.created_at, 1, 7) AS month, COUNT(*) AS charges, COUNT(d.dispute_id) AS disputes, ROUND(100.0 * COUNT(d.dispute_id) / COUNT(*), 2) AS dispute_rate_pct ${BASE} WHERE c.status = 'succeeded' AND c.merchant_id = 2 GROUP BY 1 ORDER BY 1`;
    expect(grade(S2, alt).correct).toBe(true);
  });
  const wrongs = {
    'the November window kept (one row)': `SELECT ${MONTHLY} ${BASE} WHERE c.status = 'succeeded' AND ${NOV} AND m.name = 'Copperleaf Books' GROUP BY month ORDER BY month`,
    'an INNER JOIN to disputes (only disputed charges, 100%)': `SELECT ${MONTHLY} FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id JOIN disputes d ON d.charge_id = c.charge_id WHERE c.status = 'succeeded' AND m.name = 'Copperleaf Books' GROUP BY month ORDER BY month`,
    'failed attempts left in the denominator': `SELECT ${MONTHLY} ${BASE} WHERE m.name = 'Copperleaf Books' GROUP BY month ORDER BY month`,
  };
  for (const [name, sql] of Object.entries(wrongs)) {
    it(`fails: ${name} — with a diagnosis`, () => {
      expect(exec(sql).error).toBeNull();
      const g = grade(S2, sql);
      expect(g.correct).toBe(false);
      expect(g.kind).toBeTruthy();
      expect(g.line).toBeTruthy();
    });
  }
  it('the prompt says every month, no minimums — in both languages', () => {
    expect(S2.ask).toMatch(/every month/);
    expect(S2.ask).toMatch(/no minimums/);
    expect(S2.ask_tr).toMatch(/minimum yok/);
  });
  it('fails: step 1\'s $250 minimum carried over to months (September and October drop) — with a diagnosis', () => {
    const sql = `SELECT ${MONTHLY} ${BASE} WHERE c.status = 'succeeded' AND m.name = 'Copperleaf Books' GROUP BY month HAVING SUM(c.amount) >= 250 ORDER BY month`;
    expect(exec(sql).error).toBeNull();
    expect(exec(sql).rows).toHaveLength(1);
    const g = grade(S2, sql);
    expect(g.correct).toBe(false);
    expect(g.kind).toBeTruthy();
    expect(g.line).toBeTruthy();
  });
  it('a query that does not run is a runtime_error, not a crash', () => {
    const g = grade(S2, 'SELECT month FROM nowhere');
    expect(g.correct).toBe(false);
    expect(g.kind).toBe('runtime_error');
  });
});

describe('the words', () => {
  it('every number in a step\'s closing line is in the rows (step 2: 15 = 8 + 7 charges before November)', () => {
    const r1 = exec(S1.reference).rows;
    // The new leader and its rate are step 2's opening line (stated once).
    expect(S2.ask.startsWith(`${r1[0][0]} now leads at ${r1[0][3]}%.`)).toBe(true);
    for (const gone of ['Mossgrove Games', 'Pixelvault']) {
      expect(exec(anchor.solution).rows.map(r => r[0])).toContain(gone);
      expect(r1.map(r => r[0])).not.toContain(gone);
      expect(S1.done).toContain(gone);
    }
    const r2 = exec(S2.reference).rows;
    expect(r2[0][2] + r2[1][2]).toBe(0);
    expect(S2.done).toContain(`no disputes on ${r2[0][1] + r2[1][1]} charges`);
    expect(S2.done).toContain(`${r2[2][2]} on ${r2[2][1]}`);
    expect(S2.done.startsWith('November')).toBe(true);
  });
  it('reads naturally after the card\'s "Correct.": no second "Right"/"Correct"/"Doğru" (A2 2026-12-08)', () => {
    for (const st of cfg.steps) {
      expect(st.done, 'en').not.toMatch(/^(Right|Correct)\b/i);
      expect(st.done_tr, 'tr').not.toMatch(/^Doğru\b/i);
    }
  });
  it('says "Copperleaf Books now leads at 25%" once across step 1\'s closing line and step 2\'s question, in each language', () => {
    const count = (t, re) => (t.match(re) || []).length;
    expect(count(`${S1.done} ${S2.ask}`, /leads at 25%/g)).toBe(1);
    expect(count(`${S1.done_tr} ${S2.ask_tr}`, /%25 ile başta/g)).toBe(1);
  });
  it('both languages, for every step and every label', () => {
    for (const s of cfg.steps) for (const k of ['ask', 'done']) {
      expect(typeof s[k]).toBe('string');
      expect(typeof s[`${k}_tr`]).toBe('string');
      expect(stepText(s, k, 'tr')).toBe(s[`${k}_tr`]);
      expect(stepText(s, k, 'en')).toBe(s[k]);
    }
    expect(Object.keys(FOLLOW_UP_COPY.tr).sort()).toEqual(Object.keys(FOLLOW_UP_COPY.en).sort());
    expect(followUpCopy(FOLLOW_UP_COPY, 'tr')).toBe(FOLLOW_UP_COPY.tr);
    expect(followUpCopy(FOLLOW_UP_COPY, 'en')).toBe(FOLLOW_UP_COPY.en);
    expect(followUpCopy(FOLLOW_UP_COPY, 'de')).toBe(FOLLOW_UP_COPY.en);
    expect(followUpCopy(undefined, 'en')).toBeNull();
  });
  it('names no company and claims nothing about an interview\'s content', () => {
    const all = cfg.steps.flatMap(s => [s.ask, s.ask_tr, s.done, s.done_tr]).join(' ');
    expect(all).not.toMatch(/Stripe|Capital One|Revolut|most[- ]asked|frequently/i);
  });
});

describe('the state', () => {
  const ON = { flagOn: true, challengeId: 362, registry: REG };
  it('starts at step 1 of 2 on the anchor when the flag is on', () => {
    expect(startFollowUp(ON)).toEqual({ challengeId: 362, step: 1, total: 2, result: null, done: false, base: '', baseAt: null });
    expect(startFollowUp({ ...ON, base: 'SELECT 1' }).base).toBe('SELECT 1');
  });
  it('flag off — or anything but true — starts nothing and reports nothing open', () => {
    for (const flagOn of [false, undefined, null, 'true', 1]) {
      expect(startFollowUp({ ...ON, flagOn })).toBeNull();
      expect(followUpOpen({ flagOn, state: startFollowUp(ON), challengeId: 362 })).toBe(false);
    }
    expect(startFollowUp()).toBeNull();
    expect(followUpOpen()).toBe(false);
  });
  it('no follow-ups on any other challenge', () => {
    expect(startFollowUp({ ...ON, challengeId: 280 })).toBeNull();
    expect(followUpsFor(REG, 280)).toBeNull();
    expect(followUpsFor(undefined, 362)).toBeNull();
    expect(startFollowUp({ ...ON, registry: undefined })).toBeNull();
  });
  it('a re-solve never restarts an open or finished follow-up', () => {
    const s = startFollowUp(ON);
    expect(startFollowUp({ ...ON, current: s })).toBeNull();
    expect(startFollowUp({ ...ON, current: { ...s, done: true } })).toBeNull();
    expect(startFollowUp({ ...ON, current: { ...s, challengeId: 361 } })).not.toBeNull();
  });
  it('wrong stays, right moves on, right on the last step finishes', () => {
    let s = startFollowUp(ON);
    expect(followUpStep(s, REG)).toBe(S1);
    s = advanceFollowUp(s, { correct: false, kind: 'row_count', line: 'x', hint: 'y' });
    expect(s.step).toBe(1);
    expect(s.result).toEqual({ correct: false, step: 1, kind: 'row_count', line: 'x', hint: 'y' });
    expect(followUpOpen({ flagOn: true, state: s, challengeId: 362 })).toBe(true);
    s = advanceFollowUp(s, { correct: true });
    expect(s.step).toBe(2);
    expect(followUpStep(s, REG)).toBe(S2);
    s = advanceFollowUp(s, { correct: true });
    expect(s.done).toBe(true);
    expect(followUpOpen({ flagOn: true, state: s, challengeId: 362 })).toBe(false);
    expect(advanceFollowUp(s, { correct: false })).toBe(s);
  });
  it('is open only on its own challenge', () => {
    expect(followUpOpen({ flagOn: true, state: startFollowUp(ON), challengeId: 361 })).toBe(false);
  });
});

describe('one Submit, start to finish (review of #605: the unchanged re-Submit)', () => {
  const ARGS = { registry: REG, run, compare: resultsMatch, diagnose: diagnoseResult, hint: primaryHint };
  const open = () => startFollowUp({ flagOn: true, challengeId: 362, registry: REG, base: anchor.solution });
  it('the query that solved the challenge, sent again (a double-click, Ctrl+Enter), is not graded and sends nothing', () => {
    const s = open();
    for (const q of [anchor.solution, `  ${anchor.solution.replace(/ /g, '\n  ')} ;`]) {
      const out = submitFollowUpStep({ ...ARGS, state: s, query: q });
      expect(out.events).toEqual([]);
      expect(out.user).toBeNull();
      expect(out.next.result).toEqual({ unchanged: true, step: 1 });
      expect(out.next.step).toBe(1);
    }
  });
  it('whitespace and a trailing semicolon do not make a query different; anything else does', () => {
    expect(sameQuery('SELECT a\n  FROM t;', 'SELECT a FROM t')).toBe(true);
    expect(sameQuery('SELECT a FROM t', 'SELECT b FROM t')).toBe(false);
  });
  it('a changed wrong query is graded: followup_submitted {correct:false} and the diagnosis', () => {
    const wrong = anchor.solution.replace('HAVING COUNT(*) >= 5', 'HAVING COUNT(*) >= 6');
    const out = submitFollowUpStep({ ...ARGS, state: open(), query: wrong });
    expect(out.events).toEqual([['followup_submitted', { challengeId: 362, step: 1, correct: false, kind: out.next.result.kind }]]);
    expect(out.next.result.kind).toBeTruthy();
    expect(out.user.rows.length).toBeGreaterThan(0);
  });
  it('a right answer moves on, sends submitted + completed + the next shown, and becomes the new unchanged query', () => {
    const out = submitFollowUpStep({ ...ARGS, state: open(), query: S1.reference });
    expect(out.events.map(e => e[0])).toEqual(['followup_submitted', 'followup_completed', 'followup_shown']);
    expect(out.events[1][1]).toEqual({ challengeId: 362, step: 1, final: false });
    expect(out.events[2][1]).toEqual({ challengeId: 362, step: 2 });
    expect(out.next.step).toBe(2);
    expect(out.next.base).toBe(S1.reference);
    const again = submitFollowUpStep({ ...ARGS, state: out.next, query: S1.reference });
    expect(again.events).toEqual([]);
    const last = submitFollowUpStep({ ...ARGS, state: out.next, query: S2.reference });
    expect(last.next.done).toBe(true);
    expect(last.events[1]).toEqual(['followup_completed', { challengeId: 362, step: 2, final: true }]);
  });
});

describe('the lazy bundle (public/follow-ups.js)', () => {
  // A React.createElement stand-in: the tree as plain objects, and its text.
  const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(c => c !== false && c !== null && c !== undefined) });
  const text = (n) => (n == null || n === false ? '' : typeof n === 'string' || typeof n === 'number' ? String(n) : n.children.map(text).join(''));
  const find = (n, pred) => (n && typeof n === 'object' ? (pred(n) ? n : n.children.map(c => find(c, pred)).find(Boolean) || null) : null);
  const memDb = { exec: (sql) => { const r = exec(sql); if (r.error) throw new Error(r.error); return r.rows.length || r.columns.length ? [{ columns: r.columns, values: r.rows }] : []; } };
  const ctxFor = (state, extra = {}) => {
    const calls = { set: [], show: [], track: [] };
    return {
      calls,
      ctx: {
        state, lang: 'en', query: anchor.solution, db: memDb, compare: resultsMatch, diagnose: diagnoseResult, hint: primaryHint,
        setState: (v) => calls.set.push(v), show: (v) => calls.show.push(v), track: (...a) => calls.track.push(a), ...extra,
      },
    };
  };
  it('start sends followup_shown for step 1 through the app\'s tracker; nothing for a non-anchor', () => {
    const track = [];
    const s = followUpsApi.start(362, null, anchor.solution, (...a) => track.push(a));
    expect(s.base).toBe(anchor.solution);
    expect(track).toEqual([['followup_shown', { challengeId: 362, step: 1 }]]);
    expect(followUpsApi.start(280, null, '', (...a) => track.push(a))).toBeNull();
    expect(track).toHaveLength(1);
  });
  it('answer: the unchanged query (past the double-tap window) shows "Change your query…" and tracks nothing', () => {
    const opened = followUpsApi.start(362, null, anchor.solution);
    const { ctx, calls } = ctxFor({ ...opened, baseAt: opened.baseAt - SUBMIT_DEDUPE_MS });
    followUpsApi.answer(ctx);
    expect(calls.track).toEqual([]);
    expect(calls.show).toEqual([]);
    const card = followUpsApi.card(h, { ...ctx, state: calls.set[0] });
    expect(text(find(card, n => n.props['data-testid'] === 'follow-up-unchanged'))).toBe(FOLLOW_UP_COPY.en.unchanged);
    expect(find(card, n => n.props['data-testid'] === 'follow-up-wrong')).toBeNull();
  });
  it('answer: a changed query runs on the app\'s db, shows its rows, and tracks the submit', () => {
    const { ctx, calls } = ctxFor(followUpsApi.start(362, null, anchor.solution), { query: S1.reference });
    followUpsApi.answer(ctx);
    expect(calls.show[0].rows).toEqual(exec(S1.reference).rows);
    expect(calls.track.map(t => t[0])).toEqual(['followup_submitted', 'followup_completed', 'followup_shown']);
    expect(calls.set[0].step).toBe(2);
  });
  it('the card: the step\'s prompt, the wrong line in the error colour, Skip closes it; nothing without copy or state', () => {
    const s = advanceFollowUp(followUpsApi.start(362, null, ''), { correct: false, kind: 'row_count', line: 'Too many rows', hint: 'Add the rule.' });
    const { ctx, calls } = ctxFor(s);
    const card = followUpsApi.card(h, ctx);
    expect(text(card)).toContain(S1.ask);
    const wrong = find(card, n => n.props['data-testid'] === 'follow-up-wrong');
    expect(text(wrong)).toContain('Too many rows');
    expect(find(wrong, n => /text-\[#FF6B6B\]/.test(n.props.className || ''))).toBeTruthy();
    find(card, n => n.type === 'button' && text(n) === FOLLOW_UP_COPY.en.skip).props.onClick();
    expect(calls.set[0]).toMatchObject({ done: true, skipped: true });
    expect(followUpsApi.card(h, { ...ctx, state: calls.set[0] })).toBeNull();
    expect(followUpsApi.card(h, { ...ctx, state: null })).toBeNull();
  });
  it('returns nothing without copy (guarded before it reads a word)', () => {
    const src = readFileSync(here('../src/follow-ups/entry.jsx'), 'utf8');
    const card = src.slice(src.indexOf('  card(h, ctx = {}) {'));
    const guard = card.indexOf('if (!copy || !state || state.skipped) return null;');
    expect(guard).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(card.indexOf('copy.'));
    expect(followUpCopy(undefined, 'en')).toBeNull();
  });
  it('the accent never appears in the card (DESIGN.md)', () => {
    const src = readFileSync(here('../src/follow-ups/entry.jsx'), 'utf8');
    expect(src).not.toMatch(/FFE34D|yellow-/i);
    expect(src).not.toMatch(/red-400/);
  });
});

describe('after each follow-up Submit, the verdict is on screen (A2 2026-12-08, defect 1)', () => {
  const y = (o) => followUpVerdictScrollY(o);
  it('1366×900: "Change your query…" at y 926–946 is brought up to 30% of the screen', () => {
    expect(y({ top: 926, bottom: 946, scrollY: 400, innerHeight: 900 })).toBe(400 + 926 - 270);
  });
  it('375×812: the card at y 855 (nothing of it visible) is brought up; so is a verdict behind the fixed bottom bar', () => {
    expect(y({ top: 895, bottom: 935, scrollY: 600, innerHeight: 812 })).toBe(Math.round(600 + 895 - 812 * 0.3));
    expect(y({ top: 700, bottom: 740, scrollY: 600, innerHeight: 812 })).toBe(Math.round(600 + 700 - 812 * 0.3));
    expect(740).toBeGreaterThan(812 - FOLLOW_UP_SCROLL_MARGIN);
  });
  it('a verdict above the screen comes back down into view; one already in view is left alone', () => {
    expect(y({ top: -200, bottom: -160, scrollY: 1500, innerHeight: 900 })).toBe(1500 - 200 - 270);
    expect(y({ top: 300, bottom: 360, scrollY: 1500, innerHeight: 900 })).toBeNull();
    expect(y({ top: 300, bottom: 360, scrollY: 0, innerHeight: 812 })).toBeNull();
    expect(y({})).toBeNull();
  });
  const fakes = (rects) => {
    const calls = [];
    const el = (key) => ({ getBoundingClientRect: () => rects[key], querySelector: (q) => (q === '[data-follow-up-verdict]' && rects.verdict ? el('verdict') : null) });
    const doc = { querySelector: (q) => (q === '[data-testid="challenge-follow-up"]' && rects.card ? el('card') : null) };
    const win = { scrollY: 500, innerHeight: 812, scrollTo: (...a) => calls.push(a) };
    return { doc, win, calls };
  };
  it('scrolls to the verdict inside the card, not the card, with an instant scrollTo(x, y)', () => {
    const { doc, win, calls } = fakes({ card: { top: 820, bottom: 1300 }, verdict: { top: 1000, bottom: 1040 } });
    scrollToFollowUpVerdict(doc, win);
    expect(calls).toEqual([[0, Math.round(500 + 1000 - 812 * 0.3)]]);
    expect(calls[0].every(Number.isFinite)).toBe(true);
  });
  it('falls back to the card; does nothing with no card or a verdict in view', () => {
    const a = fakes({ card: { top: 900, bottom: 1300 } });
    scrollToFollowUpVerdict(a.doc, a.win);
    expect(a.calls).toEqual([[0, Math.round(500 + 900 - 812 * 0.3)]]);
    const b = fakes({});
    expect(scrollToFollowUpVerdict(b.doc, b.win)).toBeNull();
    expect(b.calls).toEqual([]);
    const c = fakes({ card: { top: 100, bottom: 700 }, verdict: { top: 200, bottom: 240 } });
    scrollToFollowUpVerdict(c.doc, c.win);
    expect(c.calls).toEqual([]);
  });
  it('every answer — graded or unchanged — schedules that scroll, after the app\'s own post-Submit scroll', () => {
    const timers = [];
    const scrolls = [];
    const card = { getBoundingClientRect: () => ({ top: 900, bottom: 1300 }), querySelector: () => null };
    const saved = { window: globalThis.window, document: globalThis.document };
    globalThis.window = { scrollY: 0, innerHeight: 812, scrollTo: (...a) => scrolls.push(a), setTimeout: (fn, ms) => timers.push([fn, ms]) };
    globalThis.document = { querySelector: () => card };
    try {
      const memDb = { exec: (sql) => { const r = exec(sql); return r.rows.length ? [{ columns: r.columns, values: r.rows }] : []; } };
      const base = { lang: 'en', db: memDb, compare: resultsMatch, diagnose: diagnoseResult, hint: primaryHint, setState() {}, show() {}, track() {} };
      const opened = followUpsApi.start(362, null, anchor.solution);
      const st = { ...opened, baseAt: opened.baseAt - SUBMIT_DEDUPE_MS }; // past the double-tap window
      followUpsApi.answer({ ...base, state: st, query: anchor.solution }); // unchanged
      followUpsApi.answer({ ...base, state: st, query: S1.reference }); // graded
      expect(timers.map(t => t[1])).toEqual([FOLLOW_UP_SCROLL_DELAY_MS, FOLLOW_UP_SCROLL_DELAY_MS]);
      expect(FOLLOW_UP_SCROLL_DELAY_MS).toBeGreaterThan(60); // the app's post-Submit scroll waits 60 ms
      timers.forEach(([fn]) => fn());
      expect(scrolls).toHaveLength(2);
    } finally {
      globalThis.window = saved.window;
      globalThis.document = saved.document;
    }
  });
  it('the card marks its verdicts, and the bundle never asks for smooth scrolling', () => {
    const src = readFileSync(here('../src/follow-ups/entry.jsx'), 'utf8');
    expect(src.match(/'data-follow-up-verdict': ''/g)).toHaveLength(3);
    const NOT_INSTANT = /behavior\s*:|['"]smooth['"]|scrollIntoView\(|scrollBy\(/;
    expect(src).not.toMatch(NOT_INSTANT);
    expect(readFileSync(here('../src/utils/challenge-follow-ups.js'), 'utf8')).not.toMatch(NOT_INSTANT);
  });
});

describe('A2 2026-12-08: the tracker and the touch targets', () => {
  it('step 1\'s followup_shown goes through the ref, so it carries the post-solve solvedCount', () => {
    expect(APP).toContain('const followUpTrack = (...a) => trackActivationEventRef.current(...a);');
    expect(body('openFollowUpAfterSolve')).toContain('track: followUpTrack');
    expect(body('followUpCtx')).toContain('track: followUpTrack,');
    expect(body('openFollowUpAfterSolve')).not.toMatch(/trackActivationEvent\b/);
  });
  it('Skip and Submit follow-up are at least 44 px touch targets (Skip 44×44)', () => {
    const src = readFileSync(here('../src/follow-ups/entry.jsx'), 'utf8');
    const skip = src.slice(src.indexOf("onClick: onSkip"), src.indexOf("copy.skip"));
    expect(skip).toContain('min-h-[44px]');
    expect(skip).toContain('min-w-[44px]');
    const submit = src.slice(src.indexOf("onClick: onSubmit"), src.indexOf("copy.submit"));
    expect(submit).toContain('min-h-[44px]');
  });
});

describe('the loader: one in flight, one retry, a 10 s timeout, then quiet (A2 2026-12-08, review of #610)', () => {
  afterEach(() => { vi.useRealTimers(); });
  // A page stand-in on vitest's fake timers. Each injected tag is recorded;
  // `outcomes` says, tag by tag, what it does when settled: 'ok' defines the
  // API, 'err' fails, 'empty' loads without the API, 'hang' never settles.
  const page = (outcomes) => {
    vi.useFakeTimers();
    const tags = [];
    const win = { setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms), clearTimeout: (t) => globalThis.clearTimeout(t) };
    const doc = {
      createElement: () => ({ removed: false, remove() { this.removed = true; } }),
      head: { appendChild: (el) => tags.push(el) },
    };
    const settle = () => {
      const el = tags[tags.length - 1];
      const how = outcomes[tags.length - 1];
      if (how === 'ok') { win.SQLQuestFollowUps = { api: true }; el.onload(); }
      else if (how === 'empty') el.onload();
      else if (how === 'err') el.onerror();
    };
    return { tags, win, doc, settle, load: followUpsLoader({ doc: doc, win }) };
  };
  const tick = (ms) => vi.advanceTimersByTimeAsync(ms);

  it('loads /follow-ups.js once and hands over the API', async () => {
    const p = page(['ok']);
    const pr = p.load();
    p.settle();
    expect(await pr).toEqual({ api: true });
    expect(p.tags.map(t => t.src)).toEqual([FOLLOW_UPS_SRC]);
    expect(await p.load()).toEqual({ api: true });
    expect(p.tags).toHaveLength(1);
    await tick(FOLLOW_UPS_TIMEOUT_MS * 2);
    expect(p.tags[0].removed).toBe(false); // a loaded tag's timeout was cleared
  });
  it('no duplicate tags on a double Submit: a second call while loading gets the same promise', async () => {
    const p = page(['ok']);
    const a = p.load();
    const b = p.load();
    expect(b).toBe(a);
    expect(p.tags).toHaveLength(1);
    p.settle();
    await a;
    expect(p.tags).toHaveLength(1);
  });
  it('retries once, ~2 s after a failure, having removed the failed tag', async () => {
    const p = page(['err', 'ok']);
    const pr = p.load();
    p.settle();
    await tick(0);
    expect(p.tags[0].removed).toBe(true);
    await tick(FOLLOW_UPS_RETRY_MS - 1);
    expect(p.tags).toHaveLength(1);
    await tick(1);
    expect(p.tags).toHaveLength(2);
    expect(FOLLOW_UPS_RETRY_MS).toBe(2000);
    p.settle();
    expect(await pr).toEqual({ api: true });
  });
  it('a script that loads without defining the API counts as a failure', async () => {
    const p = page(['empty', 'empty']);
    const pr = p.load();
    const caught = pr.catch(e => e);
    p.settle();
    await tick(0);
    expect(p.tags[0].removed).toBe(true);
    await tick(FOLLOW_UPS_RETRY_MS);
    p.settle();
    expect(await caught).toBeInstanceOf(Error);
  });
  it('a hung request times out after 10 s: the tag goes, the single retry runs, and a second hang ends it', async () => {
    const p = page(['hang', 'hang']);
    const caught = p.load().catch(e => e);
    await tick(FOLLOW_UPS_TIMEOUT_MS - 1);
    expect(p.tags[0].removed).toBe(false);
    await tick(1);
    expect(p.tags[0].removed).toBe(true);
    await tick(FOLLOW_UPS_RETRY_MS);
    expect(p.tags).toHaveLength(2);
    await tick(FOLLOW_UPS_TIMEOUT_MS);
    expect(p.tags[1].removed).toBe(true);
    expect(await caught).toBeInstanceOf(Error);
    await tick(60000);
    expect(p.tags).toHaveLength(2);
    expect(FOLLOW_UPS_TIMEOUT_MS).toBe(10000);
  });
  it('a hang, then a retry that loads: the bundle arrives', async () => {
    const p = page(['hang', 'ok']);
    const pr = p.load();
    await tick(FOLLOW_UPS_TIMEOUT_MS + FOLLOW_UPS_RETRY_MS);
    expect(p.tags).toHaveLength(2);
    p.settle();
    expect(await pr).toEqual({ api: true });
  });
  it('a late onload after the timeout changes nothing (settles once)', async () => {
    const p = page(['hang', 'hang']);
    const caught = p.load().catch(e => e);
    const tag = p.tags[0];
    expect(typeof tag.onload).toBe('function');
    await tick(FOLLOW_UPS_TIMEOUT_MS);
    expect(tag.onload).toBeNull();
    expect(tag.onerror).toBeNull();
    await tick(FOLLOW_UPS_RETRY_MS + FOLLOW_UPS_TIMEOUT_MS);
    expect(await caught).toBeInstanceOf(Error);
  });
  it('two failures: rejected for the page, no third tag, and the failure is reported once', async () => {
    const p = page(['err', 'err']);
    const pr = p.load();
    const caught = pr.catch(e => e);
    p.settle(); await tick(FOLLOW_UPS_RETRY_MS);
    p.settle();
    const err = await caught;
    expect(err).toBeInstanceOf(Error);
    const again = await p.load().catch(e => e);
    expect(again).toBe(err);
    expect(p.tags).toHaveLength(2);
    expect([firstReportOf(err), firstReportOf(again), firstReportOf(err)]).toEqual([true, false, false]);
    expect(firstReportOf(undefined)).toBe(false);
  });
});

describe('opening the card: once per load, only on the challenge, one failure event (review of #610)', () => {
  // The app's wiring, run for real: the live state the app keeps in a ref,
  // written before React re-renders; the bundle's real start(); a tracker.
  const app = () => {
    const live = { challengeId: 362, state: null };
    const track = [];
    const sets = [];
    return {
      live, track, sets,
      args: (load) => ({
        load, challengeId: 362, base: anchor.solution, track: (...a) => track.push(a),
        onChallenge: () => live.challengeId === 362,
        getState: () => live.state,
        setState: (next) => { live.state = next; sets.push(next); },
      }),
    };
  };
  const deferred = () => { let resolve, reject; const promise = new Promise((r, j) => { resolve = r; reject = j; }); return { promise, resolve, reject }; };

  it('two Submits during one pending load → one start, one followup_shown {step: 1}', async () => {
    const d = deferred();
    const a = app();
    const load = () => d.promise; // one shared in-flight load, as followUpsLoader gives
    const one = openFollowUpWhenLoaded(a.args(load));
    const two = openFollowUpWhenLoaded(a.args(load));
    d.resolve(followUpsApi);
    const [r1, r2] = await Promise.all([one, two]);
    expect(a.sets).toHaveLength(1);
    expect(a.track).toEqual([['followup_shown', { challengeId: 362, step: 1 }]]);
    expect(r1 && r1.step).toBe(1);
    expect(r2).toBeNull();
    expect(a.live.state.base).toBe(anchor.solution);
  });
  it('no card and no event if the person left the challenge while it loaded', async () => {
    const d = deferred();
    const a = app();
    const p = openFollowUpWhenLoaded(a.args(() => d.promise));
    a.live.challengeId = 361;
    d.resolve(followUpsApi);
    expect(await p).toBeNull();
    expect(a.sets).toEqual([]);
    expect(a.track).toEqual([]);
  });
  it('a failed load sends followup_load_failed once per page, opens nothing, and Submit stays the challenge\'s', async () => {
    const err = new Error('follow-ups did not load');
    const a = app();
    const load = () => Promise.reject(err);
    await openFollowUpWhenLoaded(a.args(load));
    await openFollowUpWhenLoaded(a.args(load));
    expect(a.track).toEqual([['followup_load_failed', { challengeId: 362, step: 1 }]]);
    expect(a.sets).toEqual([]);
    expect(a.live.state).toBeNull();
  });
  it('the app wires it that way: the live ref for the challenge and the state, set before re-render', () => {
    const opener = body('openFollowUpAfterSolve');
    expect(opener).toContain('openFollowUpWhenLoaded({');
    expect(opener).toContain('onChallenge: () => followUpLive.current.challengeId === challenge.id,');
    expect(opener).toContain('getState: () => followUpLive.current.state,');
    expect(opener).toContain('setState: (next) => { followUpLive.current.state = next; setFollowUp(next); },');
    expect(opener).toContain('track: followUpTrack');
    expect(APP).toContain('followUpLive.current.challengeId = currentChallenge?.id ?? null;');
    expect(APP).toContain('followUpLive.current.state = followUp;');
    expect(APP).not.toMatch(/api\.start\(challenge\.id, followUp\b/);
  });
});

// ── The app ─────────────────────────────────────────────────────────────────
// The body of `const <name> = (...) => {` up to its closing `\n  };`.
const body = (name) => {
  const start = APP.indexOf(`  const ${name} = (`);
  expect(start, `${name} is defined`).toBeGreaterThan(-1);
  const ends = ['\n  };\n', '\n  });\n'].map(e => APP.indexOf(e, start)).filter(i => i > -1);
  return APP.slice(start, Math.min(...ends));
};

const ROUTE = 'if (isFollowUpOpen()) { window.SQLQuestFollowUps?.answer(followUpCtx()); return; }';
const CARD = '{followUpsOn() && followUp?.challengeId === currentChallenge.id && window.SQLQuestFollowUps?.card(React.createElement, followUpCtx())}';

describe('flag off: nothing runs (source guards on app.jsx)', () => {
  it('ships dark', () => {
    expect(FLAG_LINE()).toBe('challengeFollowUps: false,');
    expect(FOLLOW_UP_FLAG).toBe('challengeFollowUps');
  });
  it('the flag is read with === true, and PostgreSQL mode counts as off', () => {
    expect(APP).toMatch(/const ftbFlag = \(name\) => window\.FF\?\.feature\?\.\(name\) === true;/);
    expect(APP).toContain('const followUpsOn = () => ftbFlag(FOLLOW_UP_FLAG) && !pgActive;');
  });
  it('the opener reads the flag (and the anchor list) before anything, and the open check starts with the flag', () => {
    expect(body('openFollowUpAfterSolve').split('\n')[1].trim()).toBe('if (!followUpsOn() || !FOLLOW_UP_ANCHORS.includes(challenge?.id)) return;');
    expect(APP).toContain('const isFollowUpOpen = () => followUpsOn() && !!followUp && !followUp.done && followUp.challengeId === currentChallenge?.id;');
  });
  it('the bundle is injected from one place, the opener — so flag off, it never loads', () => {
    expect(APP.match(/loadFollowUps\b/g)).toHaveLength(2); // the one loader and the opener
    expect(APP).toContain('const loadFollowUps = followUpsLoader();');
    expect(body('openFollowUpAfterSolve')).toContain('load: loadFollowUps,');
    expect(APP).not.toContain("'/follow-ups.js'");
  });
  it('setFollowUp gets a value only in the opener and through followUpCtx; everywhere else, null', () => {
    let rest = APP;
    for (const b of [body('openFollowUpAfterSolve'), body('followUpCtx')]) rest = rest.replace(b, '');
    const calls = rest.match(/setFollowUp\b(?!\])[^;\n]*/g) || [];
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(c).toBe('setFollowUp(null)');
    expect(body('followUpCtx')).toContain('setState: setFollowUp');
  });
  it('followUpCtx is reached only behind the flag: the card and the Submit routing', () => {
    expect(APP.match(/followUpCtx\(\)/g)).toHaveLength(2);
    expect(APP).toContain(CARD);
    expect(body('submitChallenge')).toContain(ROUTE);
    expect(APP).toContain('challengeExpected.rows.length > 0 && !isFollowUpOpen() && (');
  });
  it('a follow-up opens from one place: the success branch of submitChallenge, with the solving query as its base', () => {
    expect(APP.match(/openFollowUpAfterSolve\(currentChallenge, challengeQuery\)/g)).toHaveLength(1);
    const submit = APP.slice(APP.indexOf('  const submitChallenge = () => {'));
    const success = submit.indexOf("setChallengeStatus('success');");
    const call = submit.indexOf('openFollowUpAfterSolve(currentChallenge, challengeQuery);');
    expect(success).toBeGreaterThan(-1);
    expect(call).toBeGreaterThan(success);
    expect(call - success).toBeLessThan(600);
  });
  it('reopening a challenge always clears the follow-up (unconditional reset)', () => {
    const open = APP.slice(APP.indexOf('  const openChallenge = (challenge, opts = {}) => {'));
    expect(open.slice(0, open.indexOf('\n  };\n'))).toContain('\n    setFollowUp(null);\n');
  });
  it('the three events carry challengeId and step', () => {
    const util = readFileSync(here('../src/utils/challenge-follow-ups.js'), 'utf8');
    const entry = readFileSync(here('../src/follow-ups/entry.jsx'), 'utf8');
    expect(util).toContain("['followup_submitted', { ...at, correct: graded.correct, kind: graded.kind }]");
    expect(util).toContain("['followup_completed', { ...at, final: !!next.done }]");
    expect(util).toContain("['followup_shown', { challengeId: state.challengeId, step: next.step }]");
    expect(util).toContain('const at = { challengeId: state.challengeId, step: state.step };');
    expect(entry).toContain("track('followup_shown', { challengeId, step: next.step })");
  });
});

describe('not a solve: no quota, no XP, no attempt', () => {
  const FORBIDDEN = [
    'setSolvedChallenges', 'setChallengeAttempts', 'setXP', 'setStreak', 'recordDailyActivity',
    'setSessionSolvedIds', "'challenge_solved'", 'unlockAchievement', 'setChallengeStatus',
    'setWeaknessTracking', 'completeFirstRun', 'setErrorPatterns',
  ];
  for (const name of ['openFollowUpAfterSolve', 'followUpCtx']) {
    it(`${name} hands the bundle no solve, attempt, XP, streak or quota state`, () => {
      const b = body(name);
      for (const f of FORBIDDEN) expect(b, `${name} → ${f}`).not.toContain(f);
    });
  }
  it('the bundle and the pure half name none of it either', () => {
    for (const f of ['../src/follow-ups/entry.jsx', '../src/utils/challenge-follow-ups.js']) {
      const src = readFileSync(here(f), 'utf8');
      for (const x of FORBIDDEN) expect(src, `${f} → ${x}`).not.toContain(x);
    }
  });
  it('the routing returns before submitChallenge records anything', () => {
    const submit = body('submitChallenge');
    const route = submit.indexOf(ROUTE);
    expect(route).toBeGreaterThan(-1);
    for (const f of ['setChallengeAttempts', 'setSolvedChallenges', 'markChallengeFirstRun']) {
      expect(submit.indexOf(f), f).toBeGreaterThan(route);
    }
  });
});

function FLAG_LINE() {
  const m = FLAGS.match(/^\s*(challengeFollowUps: (?:true|false),)/m);
  return m ? m[1] : null;
}

describe('a double tap on Submit after the solve is not an answer (review of #623)', () => {
  // The card opens through a promise; the second tap of a double Submit (~30 ms)
  // can land after it opened, with the unchanged solving query. Inside the
  // window it is ignored — no verdict, no state, no event; after it, a
  // deliberate re-Submit still gets "Change your query…".
  const T = Date.UTC(2026, 11, 8, 12, 0, 0);
  const memDb = { exec: (sql) => { const r = exec(sql); if (r.error) throw new Error(r.error); return r.rows.length || r.columns.length ? [{ columns: r.columns, values: r.rows }] : []; } };
  const tap = (state, query) => {
    const calls = { set: [], show: [], track: [] };
    const out = followUpsApi.answer({
      state, query, lang: 'en', db: memDb, compare: resultsMatch, diagnose: diagnoseResult, hint: primaryHint,
      setState: (v) => calls.set.push(v), show: (v) => calls.show.push(v), track: (...a) => calls.track.push(a),
    });
    return { out, ...calls };
  };
  const quiet = (r) => {
    expect(r.out.echo).toBe(true);
    expect(r.set).toEqual([]);
    expect(r.show).toEqual([]);
    expect(r.track).toEqual([]);
  };
  afterEach(() => vi.useRealTimers());

  it('the window is the challenge\'s own double-Submit window (submit-gate.js), from when the base was set', () => {
    const s = { challengeId: 362, step: 1, total: 2, done: false, result: null, base: 'SELECT a FROM t', baseAt: 1000 };
    expect(followUpEcho(s, 'SELECT a FROM t', 1030)).toBe(true);
    expect(followUpEcho(s, '  SELECT a\n FROM t ;', 1030)).toBe(true); // same answer, as sameQuery reads it
    expect(followUpEcho(s, 'SELECT a FROM t', 1000 + SUBMIT_DEDUPE_MS - 1)).toBe(true);
    expect(followUpEcho(s, 'SELECT a FROM t', 1000 + SUBMIT_DEDUPE_MS)).toBe(false);
    expect(followUpEcho(s, 'SELECT a FROM t', 999)).toBe(false); // a clock that went back
    expect(followUpEcho(s, 'SELECT b FROM t', 1030)).toBe(false); // an edited query is an answer
    expect(followUpEcho({ ...s, baseAt: null }, 'SELECT a FROM t', 1030)).toBe(false);
    expect(followUpEcho(s, 'SELECT a FROM t', undefined)).toBe(false);
    expect(followUpEcho(null, 'SELECT a FROM t', 1030)).toBe(false);
    expect(SUBMIT_DEDUPE_MS).toBe(1500);
  });

  it('the card opened by the solve, then the second tap 30 ms later: ignored; a re-Submit after 1.5 s: "Change your query…"', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(T);
    // The app's wiring, for real: the shared load resolves, the bundle's start() opens the card.
    const live = { state: null };
    const track = [];
    await openFollowUpWhenLoaded({
      load: () => Promise.resolve(followUpsApi), challengeId: 362, base: anchor.solution, track: (...a) => track.push(a),
      onChallenge: () => true, getState: () => live.state, setState: (next) => { live.state = next; },
    });
    expect(live.state.baseAt).toBe(T);
    expect(track).toEqual([['followup_shown', { challengeId: 362, step: 1 }]]);

    vi.setSystemTime(T + 30);
    quiet(tap(live.state, anchor.solution));
    vi.setSystemTime(T + SUBMIT_DEDUPE_MS - 1);
    quiet(tap(live.state, anchor.solution));

    vi.setSystemTime(T + SUBMIT_DEDUPE_MS);
    const later = tap(live.state, anchor.solution);
    expect(later.out.echo).toBeUndefined();
    expect(later.set).toHaveLength(1);
    expect(later.set[0].result).toEqual({ unchanged: true, step: 1 });
    expect(later.track).toEqual([]);
  });

  it('inside the window an edited query is still graded', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(T);
    const s = followUpsApi.start(362, null, anchor.solution);
    vi.setSystemTime(T + 30);
    const r = tap(s, S1.reference);
    expect(r.out.echo).toBeUndefined();
    expect(r.track.map(t => t[0])).toEqual(['followup_submitted', 'followup_completed', 'followup_shown']);
    expect(r.set[0].step).toBe(2);
  });

  it('the card\'s own Submit, double-tapped on a right step: the second tap does not tell step 2 "Change your query…"', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(T);
    const s = followUpsApi.start(362, null, anchor.solution);
    vi.setSystemTime(T + 5000);
    const right = tap(s, S1.reference);
    const step2 = right.set[0];
    expect(step2.step).toBe(2);
    expect(step2.baseAt).toBe(T + 5000);
    vi.setSystemTime(T + 5030);
    quiet(tap(step2, S1.reference));
    vi.setSystemTime(T + 5000 + SUBMIT_DEDUPE_MS);
    expect(tap(step2, S1.reference).set[0].result).toEqual({ unchanged: true, step: 2 });
  });

  it('wired so: the bundle stamps the clock at start and at each answer, and an echo returns before any verdict, state or scroll', () => {
    const entry = readFileSync(here('../src/follow-ups/entry.jsx'), 'utf8');
    expect(entry).toContain('startFollowUp({ flagOn: true, challengeId, current, registry: FOLLOW_UPS, base, now: Date.now() })');
    const answer = entry.slice(entry.indexOf('  answer(ctx) {'), entry.indexOf('  card(h, ctx = {}) {'));
    expect(answer).toContain('followUpsApi.submit({ ...ctx, state: ctx.state, now: Date.now() })');
    const echo = answer.indexOf('if (out.echo) return out;');
    expect(echo).toBeGreaterThan(-1);
    for (const after of ['ctx.show(', 'ctx.setState(', 'setTimeout(']) expect(answer.indexOf(after), after).toBeGreaterThan(echo);
    const util = readFileSync(here('../src/utils/challenge-follow-ups.js'), 'utf8');
    const submit = util.slice(util.indexOf('export function submitFollowUpStep('));
    const check = submit.indexOf('if (followUpEcho(state, query, now)) return { next: state, user: null, events: [], echo: true };');
    expect(check).toBeGreaterThan(-1);
    expect(check).toBeLessThan(submit.indexOf('if (sameQuery(query, state.base))'));
    expect(submit).toContain('advanceFollowUp(state, graded, query, now)');
  });

  it('app.jsx is untouched by it: Submit still goes to the bundle before the challenge\'s own double-Submit gate', () => {
    const submit = body('submitChallenge');
    expect(submit.indexOf(ROUTE)).toBeGreaterThan(-1);
    expect(submit.indexOf(ROUTE)).toBeLessThan(submit.indexOf('submitGateRef.current.admit('));
    expect(APP).not.toMatch(/followUpEcho|baseAt/);
  });
});
