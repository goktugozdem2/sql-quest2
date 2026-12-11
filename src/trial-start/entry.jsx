// The trial start card — the lazy half (flag `trialStartCard`, dark).
//
// Built into public/trial-start.js (vite.trial-start.config.js), NOT into
// app.js: the app injects it only for a person in a Stripe trial with the
// flag on, so with the flag off — or for anyone not in a trial — no byte of
// it reaches the browser (the public/follow-ups.js pattern; app.js had
// ~0.4 kB of budget left). Pure half: src/utils/trial-start-card.js.
//
// window.SQLQuestTrialStart:
//   model(ctx) → { copy, pick, meta, ctx } while the card should show, else null
//   card(h, model) → a React element
// ctx (app.jsx trialStartCtx): { user, trialEnd, plan, autoRenew, prices, attempts,
// solved, bank, order, company, companyMap, mocks, manageHref, onManage?, track, open,
// refresh }. The app has already read the flag, Pro and the Stripe trial;
// this checks the trial's end, the solves since its start and the dismissal.
// `h` is React.createElement from the app (React stays the app's).
//
// A .jsx file so Tailwind (content: src/**/*.{html,jsx}) sees its classes;
// it uses h(...) rather than JSX syntax so it needs no JSX transform. Every
// class here is one app.jsx or follow-ups already uses (styles.css unchanged).
import { findPlanTarget, TARGET_KIND } from '../utils/interview-prep.js';
import {
  shouldShowTrialStartCard, trialStartedAt, trialSolveCount, trialStartDismissKey, trialStartDismissed,
  pickTrialStartChallenge, trialStartCardCopy, trialStartShownMeta, trialCardPrices,
} from '../utils/trial-start-card.js';

const MUTED = 'text-[#8A8E99]';
const TEXT = 'text-[#F2F0EA]';

// The country /api/geo/ answered with, cached by the app for the tab; null
// until it answers (then the card quotes no amount — trialCardPrices).
function geoCountry() {
  try { return globalThis.sessionStorage.getItem('sqlquest_geo_country'); } catch (_) { return null; }
}

function readDismissed(ctx) {
  try { return trialStartDismissed(globalThis.localStorage.getItem(trialStartDismissKey(ctx.user)), ctx.trialEnd); } catch (_) { return false; }
}

// The app calls model() on every render of the Coach and the list; the pick
// (a target lookup and a sort over the bank) is redone only when an input
// that moves it changes.
let cache = { key: null, value: null };

export const trialStartApi = {
  model(ctx = {}, now = Date.now()) {
    const dismissed = readDismissed(ctx);
    if (!shouldShowTrialStartCard({ flagOn: true, isPro: true, proTrialEnd: ctx.trialEnd, attempts: ctx.attempts, dismissed, now })) return null;
    const solved = ctx.solved && typeof ctx.solved.size === 'number' ? ctx.solved.size : 0;
    const prices = trialCardPrices({ prices: ctx.prices, geoCountry: geoCountry() });
    const key = [ctx.user, ctx.trialEnd, ctx.plan, ctx.autoRenew, (ctx.attempts || []).length, solved, ctx.company, (ctx.bank || []).length, prices && prices.monthly].join('|');
    if (cache.key !== key) {
      let target = null;
      try { target = ctx.company ? findPlanTarget(ctx.company, ctx.bank || [], ctx.companyMap || {}, ctx.mocks || []) : null; } catch (_) { target = null; }
      const pick = pickTrialStartChallenge({ target, bank: ctx.bank, solved: ctx.solved, order: ctx.order });
      const mock = target && target.kind === TARGET_KIND.ARCHETYPE && target.mockId ? (ctx.mocks || []).find(m => m && m.id === target.mockId) : null;
      const copy = trialStartCardCopy({ pick, mockTitle: mock && !mock.isFree ? mock.title : null, proTrialEnd: ctx.trialEnd, plan: ctx.plan, prices, autoRenew: ctx.autoRenew });
      const solves = trialSolveCount(ctx.attempts, trialStartedAt(ctx.trialEnd));
      cache = { key, value: { copy, pick, meta: trialStartShownMeta({ proTrialEnd: ctx.trialEnd, hasTarget: !!target, solves, now }) } };
    }
    return { ...cache.value, ctx };
  },

  card(h, model) {
    if (!model || !model.copy) return null;
    const { copy, pick, meta, ctx } = model;
    const track = (name, props) => { try { ctx.track(name, props); } catch (_) { /* never blocks the card */ } };
    const dismiss = () => {
      try { globalThis.localStorage.setItem(trialStartDismissKey(ctx.user), String(ctx.trialEnd)); } catch (_) { /* storage off: shows again next load */ }
      track('trial_start_card_dismissed', meta);
      ctx.refresh();
    };
    const open = () => {
      track('trial_start_card_clicked', { choice: 'challenge', challengeId: pick.challenge.id, fromCompany: !!pick.company, ...meta });
      ctx.open(pick.challenge);
    };
    return h('div', { className: 'mb-3 rounded-lg p-4 bg-[#16181F] border border-[#2A2E38]', 'data-testid': 'trial-start-card' },
      h('div', { className: 'flex items-center justify-between gap-3 mb-2' },
        h('p', { className: `font-semibold ${TEXT}` }, copy.title),
        h('button', { type: 'button', 'aria-label': copy.close, onClick: dismiss, className: `inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-2 text-xs ${MUTED}`, 'data-testid': 'trial-start-dismiss' }, '✕')),
      copy.next && h('p', { className: `text-sm mb-1 ${TEXT}` }, copy.next),
      h('p', { className: `text-xs mb-3 ${MUTED}` }, copy.opened),
      h('div', { className: 'flex flex-wrap items-center gap-3' },
        pick && h('button', {
          type: 'button', onClick: open, 'data-testid': 'trial-start-open',
          className: 'min-h-[44px] px-3 py-1.5 rounded-md text-sm font-semibold',
          style: { background: '#FFE34D', color: '#0E0F13' },
        }, copy.cta),
        copy.charge && h('span', { className: `text-xs ${MUTED}` }, copy.charge),
        h('a', {
          href: ctx.manageHref, target: '_blank', rel: 'noopener noreferrer', 'data-testid': 'trial-start-manage',
          // ctx.onManage (2026-12-10): the app's one-click portal session; the
          // href stays the login link for a middle-click or an app without it.
          onClick: (e) => { track('trial_start_card_clicked', { choice: 'manage', ...meta }); if (typeof ctx.onManage === 'function') { if (e && e.preventDefault) e.preventDefault(); ctx.onManage(); } },
          className: 'ml-auto text-xs font-bold underline', style: { color: '#C4B5FD' },
        }, copy.manage)));
  },
};

if (typeof window !== 'undefined') window.SQLQuestTrialStart = trialStartApi;
