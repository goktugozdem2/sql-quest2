// Progressive follow-ups after a correct answer (FB-2026-11-29-2, builder
// 2026-12-07; B6 run 1 item 10).
//
// WHY. A paying user preparing for a Stripe screen asked for questions where,
// once the query is right, the interviewer adds a business constraint or asks
// her to explain an anomaly. That is how a live SQL round runs: the first
// query is the entry ticket, the follow-up is where the signal is. The bank
// had no second question anywhere.
//
// WHAT. After a correct Submit on an anchor challenge (the registry is
// src/data/challenge-follow-ups.js, in data.js), one inline card under
// the verdict: "Follow-up from the interviewer", one short prompt. The editor
// keeps the person's correct query, so they adapt it. Each step is graded by
// the same grader as the challenge (`resultsMatch`, row order only where the
// reference orders, ties tolerated) against a PINNED reference — its rows are
// pinned by tests/challenge-follow-ups.test.js — and a wrong answer gets the
// existing diagnosis (`diagnoseResult` + `primaryHint`). Two steps at most.
//
// THE ANCHOR is 362, "Dispute Rate per Merchant, Last 30 Days", not 280
// (BACKLOG's first suggestion). 280 sits in the Capital One set on the card
// issuer's ledger; 362 is the same shape — a dispute rate per merchant over a
// LEFT JOIN, with a minimum in HAVING — in the Stripe set on the payments
// ledger, and it is one of the three free challenges of the Stripe company
// view (the set gate's free three), so the person who asked can reach it.
//
// WHAT A FOLLOW-UP IS NOT. It is not a challenge solve: no attempt row (the
// Skillmap reads attempts), no solve, no XP, no streak, no free-quota use.
// The challenge was already solved by the Submit that opened the card; the
// follow-up is the interviewer's next question about that answer.
//
// FLAG `challengeFollowUps` (dark). Off, nothing here is reached: the start
// and every "is a follow-up open" answer require `flagOn === true`, and the
// app's call sites read the flag before anything else
// (tests/challenge-follow-ups.test.js pins both).
//
// Events (app.jsx): followup_shown {challengeId, step}, followup_submitted
// {challengeId, step, correct, kind}, followup_completed {challengeId, step,
// final}. Metric `followup_reach` (docs/agent/metrics.md).

export const FOLLOW_UP_FLAG = 'challengeFollowUps';
export const MAX_FOLLOW_UP_STEPS = 2;

// The card's words live beside the steps (window.challengeFollowUpCopy in
// src/data/challenge-follow-ups.js, data.js) for the app.js budget.
export const followUpCopy = (copy, lang) => (copy ? (lang === 'tr' && copy.tr) || copy.en : null);

// The registry is src/data/challenge-follow-ups.js (window.challengeFollowUpsData,
// in data.js); the app passes it, tests pass it.
// The anchor's follow-ups, or null.
export function followUpsFor(registry, challengeId) {
  const cfg = registry && registry[challengeId];
  return cfg && Array.isArray(cfg.steps) && cfg.steps.length ? cfg : null;
}

// The state a correct Submit opens, or null. Null when the flag is off, when
// the challenge has no follow-ups, and when this challenge's follow-up is
// already open or finished (a re-solve never restarts it mid-way).
export function startFollowUp({ flagOn, challengeId, current, registry } = {}) {
  if (flagOn !== true) return null;
  const cfg = followUpsFor(registry, challengeId);
  if (!cfg) return null;
  if (current && current.challengeId === challengeId) return null;
  return { challengeId, step: 1, total: cfg.steps.length, result: null, done: false };
}

// True while a step is waiting for an answer on this challenge. The app routes
// Submit here only when this is true, so the flag is read on every Submit.
export function followUpOpen({ flagOn, state, challengeId } = {}) {
  if (flagOn !== true || !state) return false;
  return state.challengeId === challengeId && !state.done;
}

// The step the state points at (1-based), or null.
export function followUpStep(state, registry) {
  if (!state) return null;
  const cfg = followUpsFor(registry, state.challengeId);
  return cfg ? cfg.steps[state.step - 1] || null : null;
}

export const stepText = (step, field, lang) => (step ? (lang === 'tr' && step[`${field}_tr`]) || step[field] : '');

// Grade one answer. `compare` is grade.js's resultsMatch, `diagnose` and
// `hint` are diagnose.js's diagnoseResult and primaryHint — passed in so this
// file stays import-free and the app's grader is the one that runs.
// Returns { correct, kind, line, hint }.
export function gradeFollowUp({ step, user, expected, query, compare, diagnose, hint } = {}) {
  if (!step || !expected) return { correct: false, kind: 'no_step', line: null, hint: null };
  if (user && user.error) {
    const d = diagnose ? diagnose(null, null, user.error, { query }) : null;
    return { correct: false, kind: 'runtime_error', line: d ? d.headline : null, hint: d && hint ? hint(d, { query, description: step.ask }) : null };
  }
  const rows = (user && user.rows) || [];
  const correct = rows.length > 0 && !!compare(rows, expected.rows, step.reference, expected.columns);
  if (correct) return { correct: true, kind: null, line: null, hint: null };
  const d = diagnose ? diagnose({ columns: (user && user.columns) || [], rows }, expected, null, { query, solution: step.reference }) : null;
  return {
    correct: false,
    kind: (d && d.kind) || 'mismatch',
    line: d ? d.headline : null,
    hint: d && hint ? hint(d, { query, description: step.ask }) : null,
  };
}

// The next state after a graded answer. A correct answer on the last step
// finishes it; a correct answer before that moves to the next step; a wrong
// one stays on the step with the diagnosis attached.
export function advanceFollowUp(state, graded) {
  if (!state || state.done) return state;
  if (graded && graded.correct) {
    if (state.step >= state.total) return { ...state, done: true, result: { correct: true, step: state.step } };
    return { ...state, step: state.step + 1, result: { correct: true, step: state.step } };
  }
  return { ...state, result: { correct: false, step: state.step, kind: graded?.kind || null, line: graded?.line || null, hint: graded?.hint || null } };
}
