// One grading per Submit — a double tap wrote two attempt rows (live QA, 2026-12-08).
// Pure half: src/utils/submit-gate.js. Wiring: submitChallenge in src/app.jsx.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { createSubmitGate, SUBMIT_DEDUPE_MS } from '../src/utils/submit-gate.js';

const APP = fs.readFileSync(new URL('../src/app.jsx', import.meta.url), 'utf8');

// The handler's shape: admit → grade (one attempt row) → settle.
const submit = (gate, rows, id, query, start, gradeMs = 5) => {
  if (!gate.admit(id, query, start)) return false;
  rows.push({ challengeId: id, query });
  gate.settle(start + gradeMs);
  return true;
};

describe('the gate', () => {
  it('blocks a second Submit of the same query 30 ms later', () => {
    const gate = createSubmitGate();
    const rows = [];
    expect(submit(gate, rows, 91, 'SELECT 1', 1000)).toBe(true);
    expect(submit(gate, rows, 91, 'SELECT 1', 1030)).toBe(false);
    expect(rows).toHaveLength(1);
  });

  it('blocks a Submit that arrives 30 ms after a slow grading finished', () => {
    const gate = createSubmitGate();
    const rows = [];
    // Grading took 2 s; the second tap was queued behind it.
    submit(gate, rows, 91, 'SELECT 1', 1000, 2000);
    expect(submit(gate, rows, 91, 'SELECT 1', 3030)).toBe(false);
    expect(rows).toHaveLength(1);
  });

  it('grades a re-Submit after the person edits the query, at once', () => {
    const gate = createSubmitGate();
    const rows = [];
    submit(gate, rows, 91, 'SELECT 1', 1000);
    expect(submit(gate, rows, 91, 'SELECT 2', 1030)).toBe(true);
    expect(rows).toHaveLength(2);
  });

  it('grades the same query on another challenge', () => {
    const gate = createSubmitGate();
    const rows = [];
    submit(gate, rows, 91, 'SELECT 1', 1000);
    expect(submit(gate, rows, 92, 'SELECT 1', 1030)).toBe(true);
  });

  it('grades the same query again once the window has passed', () => {
    const gate = createSubmitGate();
    const rows = [];
    submit(gate, rows, 91, 'SELECT 1', 1000, 5);
    expect(submit(gate, rows, 91, 'SELECT 1', 1005 + SUBMIT_DEDUPE_MS)).toBe(true);
    expect(rows).toHaveLength(2);
  });

  it('a dropped duplicate does not extend the window', () => {
    const gate = createSubmitGate(1000);
    gate.admit(91, 'q', 0); gate.settle(0);
    expect(gate.admit(91, 'q', 900)).toBe(false);
    expect(gate.admit(91, 'q', 1000)).toBe(true);
  });

  it('a clock that went backwards never blocks', () => {
    const gate = createSubmitGate();
    gate.admit(91, 'q', 5000); gate.settle(5000);
    expect(gate.admit(91, 'q', 4000)).toBe(true);
  });

  it('Submit → Run → Submit of the same query grades again: reset() forgets the last Submit', () => {
    const gate = createSubmitGate();
    const rows = [];
    submit(gate, rows, 91, 'SELECT 1', 1000);
    gate.reset(); // Run cleared the verdict
    expect(submit(gate, rows, 91, 'SELECT 1', 1100)).toBe(true);
    expect(rows).toHaveLength(2);
  });

  it('reset() on a fresh gate is harmless', () => {
    const gate = createSubmitGate();
    gate.reset();
    expect(gate.admit(91, 'q', 0)).toBe(true);
  });

  it('the window is short: 1.5 s', () => {
    expect(SUBMIT_DEDUPE_MS).toBe(1500);
  });
});

describe('the wiring in src/app.jsx', () => {
  const start = APP.indexOf('const submitChallenge = () => {');
  const end = APP.indexOf('\n  };', start);
  const body = APP.slice(start, end);
  const admitAt = body.indexOf('if (!submitGateRef.current.admit(currentChallenge.id, challengeQuery, Date.now())) return;');

  it('the gate is a ref made above the early returns', () => {
    const decl = APP.indexOf('const submitGateRef = useRef(null);');
    expect(decl).toBeGreaterThan(-1);
    expect(APP).toContain('if (!submitGateRef.current) submitGateRef.current = createSubmitGate();');
    expect(decl).toBeLessThan(APP.indexOf('  if (showAuth) {'));
    expect(decl).toBeLessThan(APP.indexOf('  if (!dbReady) return ('));
  });

  it('admits before anything is graded or recorded', () => {
    expect(admitAt).toBeGreaterThan(-1);
    expect(admitAt).toBeLessThan(body.indexOf('markChallengeFirstRun('));
    expect(admitAt).toBeLessThan(body.indexOf('setChallengeAttempts('));
    expect(admitAt).toBeLessThan(body.indexOf('gradeStateChallenge('));
    expect(admitAt).toBeLessThan(body.indexOf('db.exec(challengeQuery)'));
  });

  it('never stands in front of the follow-up, the starter run or the dataset guard', () => {
    expect(body.indexOf('window.SQLQuestFollowUps?.answer(followUpCtx())')).toBeLessThan(admitAt);
    expect(body.indexOf('runChallengeQuery(); return; }')).toBeLessThan(admitAt);
    expect(body.indexOf('if (!db || !challengeQuery.trim() || !currentChallenge) return;')).toBeLessThan(admitAt);
  });

  it('settles once, in a finally after grading — never clears the gate', () => {
    const settles = body.split('submitGateRef.current.settle(').length - 1;
    expect(settles).toBe(1);
    expect(body).toMatch(/\} finally \{\n\s+submitGateRef\.current\.settle\(Date\.now\(\)\);\n\s+\}$/);
    expect(body).not.toMatch(/submitGateRef\.current\s*=\s*(null|createSubmitGate)/);
  });

  const fnBody = (decl) => {
    const i = APP.indexOf(decl);
    return APP.slice(i, APP.indexOf('\n  };', i));
  };

  it('Run resets the gate before it runs anything, on every branch', () => {
    const run = fnBody('const runChallengeQuery = () => {');
    const at = run.indexOf('submitGateRef.current.reset();');
    expect(at).toBeGreaterThan(-1);
    expect(at).toBeLessThan(run.indexOf('    try {'));
    expect(at).toBeLessThan(run.indexOf('isStateGraded(currentChallenge)'));
  });

  it('opening a challenge resets the gate where it clears the verdict', () => {
    const open = fnBody('const openChallenge = (challenge, opts = {}) => {');
    expect(open).toMatch(/\n {4}setChallengeStatus\(null\);\n {4}submitGateRef\.current\.reset\(\);/);
  });
});
