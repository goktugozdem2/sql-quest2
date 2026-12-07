// Progressive follow-ups after a correct answer (FB-2026-11-29-2, 2026-12-07).
// Pure half: src/utils/challenge-follow-ups.js. Wiring: src/app.jsx.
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
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import Database from 'better-sqlite3';
import {
  FOLLOW_UP_FLAG, MAX_FOLLOW_UP_STEPS, followUpCopy, followUpsFor, startFollowUp,
  followUpOpen, followUpStep, gradeFollowUp, advanceFollowUp, stepText,
} from '../src/utils/challenge-follow-ups.js';
import { resultsMatch } from '../src/utils/grade.js';
import { diagnoseResult, primaryHint } from '../src/utils/diagnose.js';
import { companySetFreeIds } from '../src/utils/free-tier-boundary.js';

const here = rel => fileURLToPath(new URL(rel, import.meta.url));
const APP = readFileSync(here('../src/app.jsx'), 'utf8');
const FLAGS = readFileSync(here('../src/data/feature-flags.js'), 'utf8');

const sb = { window: { challengesData: [] }, console: { log() {} } };
vm.createContext(sb);
for (const f of ['payments-data.js', 'sector-challenges.js', 'challenge-companies.js', 'challenge-follow-ups.js']) vm.runInContext(readFileSync(here(`../src/data/${f}`), 'utf8'), sb);
const bank = sb.window.sectorChallengesData;
const anchor = bank.find(c => c.id === 362);
const FOLLOW_UPS = sb.window.challengeFollowUpsData;
const cfg = FOLLOW_UPS[362];
const REG = FOLLOW_UPS;
const FOLLOW_UP_COPY = sb.window.challengeFollowUpCopy;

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
  it('rides in data.js (after the bank), not app.js', () => {
    const files = readFileSync(here('../scripts/data-files.js'), 'utf8');
    expect(files.indexOf("'challenge-follow-ups.js'")).toBeGreaterThan(files.indexOf("'sector-challenges.js'"));
    expect(APP).not.toContain('Copperleaf Books');
  });
  it('only 362 has follow-ups, and no anchor has more than two steps', () => {
    expect(Object.keys(FOLLOW_UPS)).toEqual(['362']);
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
  it('a query that does not run is a runtime_error, not a crash', () => {
    const g = grade(S2, 'SELECT month FROM nowhere');
    expect(g.correct).toBe(false);
    expect(g.kind).toBe('runtime_error');
  });
});

describe('the words', () => {
  it('every number in a step\'s closing line is in the rows (step 2: 15 = 8 + 7 charges before November)', () => {
    const r1 = exec(S1.reference).rows;
    expect(S1.done).toContain(`${r1[0][3]}%`);
    expect(S1.done).toContain(r1[0][0]);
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
    expect(startFollowUp(ON)).toEqual({ challengeId: 362, step: 1, total: 2, result: null, done: false });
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

// ── The app ─────────────────────────────────────────────────────────────────
// The body of `const <name> = (...) => {` up to its closing `\n  };`.
const body = (name) => {
  const start = APP.indexOf(`  const ${name} = (`);
  expect(start, `${name} is defined`).toBeGreaterThan(-1);
  const end = APP.indexOf('\n  };\n', start);
  return APP.slice(start, end);
};

describe('flag off: nothing runs (source guards on app.jsx)', () => {
  it('ships dark', () => {
    expect(FLAG_LINE()).toBe('challengeFollowUps: false,');
    expect(FOLLOW_UP_FLAG).toBe('challengeFollowUps');
  });
  it('the flag is read with === true', () => {
    expect(APP).toMatch(/const ftbFlag = \(name\) => window\.FF\?\.feature\?\.\(name\) === true;/);
    expect(APP).toContain('const followUpsOn = () => ftbFlag(FOLLOW_UP_FLAG);');
  });
  it('every function that sets or grades a follow-up reads the flag first', () => {
    for (const name of ['openFollowUpAfterSolve', 'submitFollowUp', 'skipFollowUp']) {
      const first = body(name).split('\n')[1].trim();
      expect(first, name).toMatch(/^if \(!followUpsOn\(\)( \|\| [^)]+)?\) return;$/);
    }
    expect(body('isFollowUpOpen')).toMatch(/=> followUpsOn\(\) && followUpOpen\(/);
  });
  it('setFollowUp is only ever given a value inside those functions; elsewhere only null, and only when a follow-up exists', () => {
    const inside = ['openFollowUpAfterSolve', 'submitFollowUp', 'skipFollowUp'].map(body);
    let rest = APP;
    for (const b of inside) rest = rest.replace(b, '');
    const calls = rest.match(/setFollowUp\([^)]*\)/g) || [];
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(c).toBe('setFollowUp(null)');
    expect(rest).toContain('if (followUp) setFollowUp(null);');
  });
  it('the card renders only behind the flag, and Submit routes only through isFollowUpOpen', () => {
    expect(APP).toContain('{followUpsOn() && followUp && followUp.challengeId === currentChallenge.id && !followUp.skipped && renderFollowUpCard()}');
    expect(APP.match(/renderFollowUpCard\(\)/g)).toHaveLength(1);
    expect(body('submitChallenge')).toContain('if (isFollowUpOpen()) { submitFollowUp(); return; }');
    expect(APP).toContain('challengeExpected.rows.length > 0 && !isFollowUpOpen() && (');
  });
  it('a follow-up opens from one place: the success branch of submitChallenge', () => {
    expect(APP.match(/openFollowUpAfterSolve\(currentChallenge\)/g)).toHaveLength(1);
    const submit = APP.slice(APP.indexOf('  const submitChallenge = () => {'));
    const success = submit.indexOf("setChallengeStatus('success');");
    const call = submit.indexOf('openFollowUpAfterSolve(currentChallenge);');
    expect(success).toBeGreaterThan(-1);
    expect(call).toBeGreaterThan(success);
    expect(call - success).toBeLessThan(600);
  });
  it('the three events carry challengeId and step', () => {
    for (const ev of ['followup_shown', 'followup_submitted', 'followup_completed']) {
      const hits = APP.match(new RegExp(`trackActivationEvent\\('${ev}', \\{[^}]*\\}`, 'g')) || [];
      expect(hits.length, ev).toBeGreaterThan(0);
      for (const h of hits) { expect(h, ev).toContain('challengeId'); expect(h, ev).toContain('step'); }
    }
  });
});

describe('not a solve: no quota, no XP, no attempt', () => {
  const FORBIDDEN = [
    'setSolvedChallenges', 'setChallengeAttempts', 'setXP', 'setStreak', 'recordDailyActivity',
    'setSessionSolvedIds', "'challenge_solved'", 'unlockAchievement', 'setChallengeStatus',
    'setWeaknessTracking', 'completeFirstRun', 'setErrorPatterns',
  ];
  for (const name of ['openFollowUpAfterSolve', 'submitFollowUp', 'skipFollowUp', 'renderFollowUpCard']) {
    it(`${name} touches no solve, attempt, XP, streak or quota state`, () => {
      const b = body(name);
      for (const f of FORBIDDEN) expect(b, `${name} → ${f}`).not.toContain(f);
    });
  }
  it('the routing returns before submitChallenge records anything', () => {
    const submit = body('submitChallenge');
    const route = submit.indexOf('if (isFollowUpOpen()) { submitFollowUp(); return; }');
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
