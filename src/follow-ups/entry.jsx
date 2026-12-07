// The interviewer's follow-ups — the lazy half (flag `challengeFollowUps`).
//
// Built into public/follow-ups.js (vite.follow-ups.config.js), NOT into
// app.js: the app injects it only after a correct Submit on an anchor
// (FOLLOW_UP_ANCHORS) with the flag on, so with the flag off — or for anyone
// who never solves 362 — no byte of it reaches the browser. The same pattern
// as public/pg-mode.js. It holds the steps and copy
// (src/data/challenge-follow-ups.js), the card, and the one-call submit.
//
// window.SQLQuestFollowUps:
//   start(challengeId, current, base, track) → a new state, or null
//   submit({ state, query, db, track, compare, diagnose, hint })
//                                        → { next, user, events }
//   answer(ctx)                         → one Submit, applied through ctx
//   card(h, ctx)                        → a React element, or null
// ctx (app.jsx followUpCtx): { state, setState, lang, query, db, track,
// compare, diagnose, hint, show } — the follow-up's own state, "Your
// Output", the tracker, the app's grader and diagnosis. Nothing else.
// `h` is React.createElement from the app (React stays the app's). The
// grader and the diagnosis are the app's own functions, passed in.
//
// A .jsx file so Tailwind (content: src/**/*.{html,jsx}) sees its classes;
// it uses h(...) rather than JSX syntax so it needs no JSX transform.
import { FOLLOW_UPS, FOLLOW_UP_COPY } from '../data/challenge-follow-ups.js';
import {
  startFollowUp, followUpStep, stepText, followUpCopy, submitFollowUpStep,
} from '../utils/challenge-follow-ups.js';

const MUTED = 'text-[#8A8E99]';
const TEXT = 'text-[#F2F0EA]';

// The app's sql.js database → {columns, rows, error}, the shape the grader
// and the app's "Your Output" panel read.
export const runOn = (db) => (sql) => {
  try {
    const r = db.exec(sql);
    return r.length ? { columns: r[0].columns, rows: r[0].values, error: null } : { columns: [], rows: [], error: null };
  } catch (err) { return { columns: [], rows: [], error: err.message }; }
};

export const followUpsApi = {
  // A new state (and `followup_shown` for step 1 through `track`), or null.
  start(challengeId, current, base, track) {
    const next = startFollowUp({ flagOn: true, challengeId, current, registry: FOLLOW_UPS, base });
    if (next && track) track('followup_shown', { challengeId, step: next.step });
    return next;
  },
  // One Submit: graded, and its events sent through `track`. Returns
  // { next, user } — `user` null when nothing was graded.
  submit({ db, run, track, ...args }) {
    const out = submitFollowUpStep({ ...args, run: run || runOn(db), registry: FOLLOW_UPS });
    if (track) out.events.forEach(([name, props]) => track(name, props));
    return out;
  },
  // A Submit from the app (an open step) or from the card's own button.
  answer(ctx) {
    if (!ctx.db || !String(ctx.query || '').trim()) return null;
    const out = followUpsApi.submit({ ...ctx, state: ctx.state });
    if (out.user) ctx.show(out.user);
    ctx.setState(out.next);
    return out;
  },
  card(h, ctx = {}) {
    const { state, lang, query, setState } = ctx;
    const onSubmit = () => followUpsApi.answer(ctx);
    const onSkip = () => setState({ ...state, done: true, skipped: true });
    const copy = followUpCopy(FOLLOW_UP_COPY, lang);
    if (!copy || !state || state.skipped) return null;
    const step = followUpStep(state, FOLLOW_UPS);
    const last = state.result;
    // The step just answered right: its closing line shows above the next
    // prompt, or alone once the follow-up is finished.
    const answered = last && last.correct ? followUpStep({ ...state, step: last.step }, FOLLOW_UPS) : null;
    const onStep = last && last.step === state.step && !state.done;
    return h('div', { className: 'rounded-lg p-4 bg-[#16181F] border border-[#2A2E38]', 'data-testid': 'challenge-follow-up' },
      h('div', { className: 'flex items-center justify-between gap-3 mb-2' },
        h('p', { className: `text-xs font-semibold uppercase tracking-wide ${MUTED}` }, copy.eyebrow),
        !state.done && h('span', { className: `text-xs tabular-nums ${MUTED}` }, copy.stepOf(state.step, state.total))),
      answered && h('p', { className: `text-sm mb-3 ${TEXT}` },
        h('span', { className: 'font-semibold text-[#4ADE80]' }, copy.correct), ' ', stepText(answered, 'done', lang)),
      state.done
        ? h('p', { className: `text-xs ${MUTED}` }, `${copy.finished} ${copy.noSolve}`)
        : [
          h('p', { key: 'a', className: `text-sm mb-1 ${TEXT}` }, stepText(step, 'ask', lang)),
          h('p', { key: 'l', className: `text-xs mb-3 ${MUTED}` }, `${copy.lead} ${copy.noSolve}`),
          onStep && last.unchanged && h('p', { key: 'u', className: `mb-3 text-sm ${TEXT}`, 'data-testid': 'follow-up-unchanged' }, copy.unchanged),
          onStep && last.correct === false && h('div', { key: 'w', className: 'mb-3 text-sm', 'data-testid': 'follow-up-wrong' },
            h('p', { className: 'text-[#FF6B6B]' }, h('span', { className: 'font-semibold' }, copy.wrong), ' ', last.line),
            last.hint && h('p', { className: `mt-1 ${MUTED}` }, last.hint)),
          h('div', { key: 'b', className: 'flex items-center gap-3' },
            h('button', {
              type: 'button', onClick: onSubmit, disabled: !String(query || '').trim(),
              className: `px-3 py-1.5 rounded-md text-sm font-semibold disabled:opacity-50 bg-[#1F222B] border border-[#2A2E38] ${TEXT}`,
            }, copy.submit),
            h('button', { type: 'button', onClick: onSkip, className: `text-xs underline underline-offset-2 ${MUTED}` }, copy.skip)),
        ]);
  },
};

if (typeof window !== 'undefined') window.SQLQuestFollowUps = followUpsApi;
