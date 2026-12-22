// Progressive follow-ups after a correct answer (FB-2026-11-29-2, builder
// 2026-12-07; B6 run 1 item 10).
//
// WHY. A paying user preparing for a Stripe screen asked for questions where,
// once the query is right, the interviewer adds a business constraint or asks
// her to explain an anomaly. That is how a live SQL round runs: the first
// query is the entry ticket, the follow-up is where the signal is. The bank
// had no second question anywhere.
//
// WHAT. After a correct Submit on an anchor challenge (the steps are
// src/data/challenge-follow-ups.js), one inline card under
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
// WHERE IT RUNS. Only FOLLOW_UP_FLAG, FOLLOW_UP_ANCHORS and followUpOpen are
// in app.js. Everything else — the steps, the card, the grading call — is in
// public/follow-ups.js (src/follow-ups/entry.jsx, vite.follow-ups.config.js),
// which the app injects only after a correct Submit on an anchor with the
// flag on: no byte of it reaches anyone else (the pg-mode.js pattern; the
// app.js budget had ~40 B left with it inline).
//
// Events (app.jsx): followup_shown {challengeId, step}, followup_submitted
// {challengeId, step, correct, kind}, followup_completed {challengeId, step,
// final}. Metric `followup_reach` (docs/agent/metrics.md).

import { SUBMIT_DEDUPE_MS } from './submit-gate.js';

export const FOLLOW_UP_FLAG = 'challengeFollowUps';
export const MAX_FOLLOW_UP_STEPS = 2;
// The challenges with follow-ups — the keys of FOLLOW_UPS in
// src/data/challenge-follow-ups.js (a test keeps the two equal). The app
// reads this to decide whether to load public/follow-ups.js at all.
export const FOLLOW_UP_ANCHORS = [362, 376];

export const followUpCopy = (copy, lang) => (copy ? (lang === 'tr' && copy.tr) || copy.en : null);

// The anchor's follow-ups, or null.
export function followUpsFor(registry, challengeId) {
  const cfg = registry && registry[challengeId];
  return cfg && Array.isArray(cfg.steps) && cfg.steps.length ? cfg : null;
}

// The state a correct Submit opens, or null. Null when the flag is off, when
// the challenge has no follow-ups, and when this challenge's follow-up is
// already open or finished (a re-solve never restarts it mid-way). `base` is
// the query that solved it: the same query submitted again is not an answer.
// `now` is when the card opens: `baseAt`, the start of the echo window below.
export function startFollowUp({ flagOn, challengeId, current, registry, base = '', now = null } = {}) {
  if (flagOn !== true) return null;
  const cfg = followUpsFor(registry, challengeId);
  if (!cfg) return null;
  if (current && current.challengeId === challengeId) return null;
  return { challengeId, step: 1, total: cfg.steps.length, result: null, done: false, base, baseAt: now };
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

// Two queries are the same answer when they differ only in whitespace and a
// trailing semicolon. (Review of #605: a double-click on Submit after the
// solve re-sent the solving query and was graded "Not yet.")
export const normalizeQuery = (sql) => String(sql || '').replace(/\s+/g, ' ').trim().replace(/\s*;+\s*$/, '');
export const sameQuery = (a, b) => normalizeQuery(a) === normalizeQuery(b);

// The second tap of the Submit that just set `base` (review of #623). A fast
// double tap on Submit after a correct answer on 362: the card opens through a
// promise, so the second tap (~30 ms later) can land after it opened and was
// sent here with the unchanged solving query — and got "Change your query…",
// a verdict nobody asked for. The same happens on the card's own Submit after
// a right step: the next step's `base` is that query. So the base query again,
// inside `windowMs` (the challenge's own double-Submit window, submit-gate.js)
// of `baseAt` — when the card opened or the step moved on — is an echo:
// ignored, no verdict, no event. Outside the window it is a deliberate re-Submit
// and keeps "Change your query…". No `baseAt` (a state made without a clock):
// never an echo.
export function followUpEcho(state, query, now, windowMs = SUBMIT_DEDUPE_MS) {
  if (!state || !Number.isFinite(state.baseAt) || !Number.isFinite(now)) return false;
  return now >= state.baseAt && now - state.baseAt < windowMs && sameQuery(query, state.base);
}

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
// finishes it; a correct answer before that moves to the next step and
// becomes the new `base` (set at `now`); a wrong one stays on the step with
// the diagnosis.
export function advanceFollowUp(state, graded, query, now = null) {
  if (!state || state.done) return state;
  if (graded && graded.correct) {
    const base = query === undefined ? state.base : query;
    if (state.step >= state.total) return { ...state, base, baseAt: now, done: true, result: { correct: true, step: state.step } };
    return { ...state, base, baseAt: now, step: state.step + 1, result: { correct: true, step: state.step } };
  }
  return { ...state, result: { correct: false, step: state.step, kind: graded?.kind || null, line: graded?.line || null, hint: graded?.hint || null } };
}

// One Submit on an open step, start to finish: the unchanged-query check, the
// two runs, the grade, the next state and the events to send. `run(sql)` is
// the app's executor on its loaded database ({columns, rows, error}).
// Returns { next, user, events } — `user` null and `events` empty when the
// query is the unchanged base (nothing graded, nothing sent). An echo of the
// tap that set the base (followUpEcho, at `now`) also has `echo: true` and
// `next` is `state` itself: the caller shows nothing.
export function submitFollowUpStep({ state, registry, query, run, compare, diagnose, hint, now = null } = {}) {
  const step = followUpStep(state, registry);
  if (!step || state.done) return { next: state, user: null, events: [] };
  if (followUpEcho(state, query, now)) return { next: state, user: null, events: [], echo: true };
  if (sameQuery(query, state.base)) {
    return { next: { ...state, result: { unchanged: true, step: state.step } }, user: null, events: [] };
  }
  const user = run(query);
  const graded = gradeFollowUp({ step, user, expected: user.error ? {} : run(step.reference), query, compare, diagnose, hint });
  const next = advanceFollowUp(state, graded, query, now);
  const at = { challengeId: state.challengeId, step: state.step };
  const events = [['followup_submitted', { ...at, correct: graded.correct, kind: graded.kind }]];
  if (graded.correct) {
    events.push(['followup_completed', { ...at, final: !!next.done }]);
    if (!next.done) events.push(['followup_shown', { challengeId: state.challengeId, step: next.step }]);
  }
  return { next, user, events };
}

// After each follow-up Submit, the person sees the follow-up's verdict, not
// 362's old "Accepted!" (A2's walk, 2026-12-08, defect 1: the main Submit
// graded the step and the answer landed below the fold at 1366×900 and at
// 375×812). The verdict is the card's first `[data-follow-up-verdict]` (the
// "Correct." line, "Change your query…", or "Not yet." + diagnosis), else the
// card. Left where it is when it already sits fully between the top and the
// bottom `margin` (the phone's fixed Run/Submit bar); otherwise brought to
// 30% down the screen, up or down. INSTANT window.scrollTo(x, y) — never
// smooth: smooth scrolling is a no-op in some webviews (CLAUDE.md, 2026-09-19).
export const FOLLOW_UP_SCROLL_MARGIN = 140;
export function followUpVerdictScrollY({ top, bottom, scrollY, innerHeight, margin = FOLLOW_UP_SCROLL_MARGIN } = {}) {
  if (![top, bottom, scrollY, innerHeight].every(Number.isFinite)) return null;
  if (top >= 0 && bottom <= innerHeight - margin) return null;
  return Math.max(0, Math.round(scrollY + top - innerHeight * 0.3));
}
export function scrollToFollowUpVerdict(doc, win) {
  const card = doc && doc.querySelector('[data-testid="challenge-follow-up"]');
  if (!card || !win) return null;
  const r = (card.querySelector('[data-follow-up-verdict]') || card).getBoundingClientRect();
  const y = followUpVerdictScrollY({ top: r.top, bottom: r.bottom, scrollY: win.scrollY, innerHeight: win.innerHeight });
  if (y !== null) win.scrollTo(0, y);
  return y;
}

// The loader for public/follow-ups.js (A2's phone re-walk, 2026-12-08: the
// one request timed out — net::ERR_TIMED_OUT — and with no onerror and no
// retry, no card appeared until a second correct Submit).
//   - One load in flight: every call while it runs gets the same promise, so
//     a double Submit injects one tag (the loadPgBundle shape).
//   - A failed tag is removed and the load retried ONCE, `retryMs` later.
//   - If the retry fails too, the promise rejects and stays rejected for the
//     page: no more tags. The rejection is one Error object, so the app's
//     `reportFollowUpLoadFailure` sends `followup_load_failed` once per page.
// `doc` / `win` default to the page's, read at call time (tests pass fakes).
export const FOLLOW_UPS_SRC = '/follow-ups.js';
export const FOLLOW_UPS_RETRY_MS = 2000;
// A request that neither loads nor errors (a hung connection) counts as a
// failure after this long (review of #610): the tag goes, the retry runs.
export const FOLLOW_UPS_TIMEOUT_MS = 10000;
// `name` is the global the bundle sets; the trial start card's bundle
// (public/trial-start.js, `SQLQuestTrialStart`) loads through the same shape.
export function followUpsLoader({ doc, win, src = FOLLOW_UPS_SRC, name = 'SQLQuestFollowUps', retryMs = FOLLOW_UPS_RETRY_MS, timeoutMs = FOLLOW_UPS_TIMEOUT_MS } = {}) {
  let pending = null;
  return () => {
    const d = doc || globalThis.document;
    const w = win || globalThis.window;
    if (w[name]) return Promise.resolve(w[name]);
    const inject = () => new Promise((resolve, reject) => {
      const el = d.createElement('script');
      let timer = null;
      // Settles once: a late onload after the timeout changes nothing.
      const fail = () => {
        w.clearTimeout(timer);
        el.onload = el.onerror = null;
        el.remove();
        reject(new Error(`${src} did not load`));
      };
      el.src = src;
      el.onerror = fail;
      el.onload = () => {
        if (!w[name]) return fail();
        w.clearTimeout(timer);
        resolve(w[name]);
      };
      timer = w.setTimeout(fail, timeoutMs);
      d.head.appendChild(el);
    });
    if (!pending) pending = inject().catch(() => new Promise(r => w.setTimeout(r, retryMs)).then(inject));
    return pending;
  };
}

// Open the card once the bundle is there — at most ONCE per load (review of
// #610: a double Submit attached two callbacks to one pending load, each with
// the follow-up state it captured at Submit time, null, so the card started
// twice and `followup_shown {step: 1}` went out twice). `getState` reads the
// LIVE state and `setState` writes it there before React re-renders, so the
// second callback sees the first one's start and startFollowUp returns null.
// `onChallenge()` is false once the person has left the challenge: no card.
// Two failed tries: `followup_load_failed` once per page (firstReportOf).
export function openFollowUpWhenLoaded({ load, challengeId, base, track, onChallenge, getState, setState } = {}) {
  return load().then(api => {
    if (!onChallenge()) return null;
    const next = api.start(challengeId, getState(), base, track);
    if (next) setState(next);
    return next;
  }, err => {
    if (firstReportOf(err)) track('followup_load_failed', { challengeId, step: 1 });
    return null;
  });
}

// True the first time a given load failure is seen, false after: the app
// reports it once per page however many solves meet the same rejection.
export function firstReportOf(err) {
  if (!err || err.reported) return false;
  err.reported = true;
  return true;
}
