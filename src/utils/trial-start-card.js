// The trial start card (`trialStartCard`, dark, 2026-12-08).
//
// WHY. A Stripe trial is seven days with a card on file. Of the 13 Stripe
// trial starters in the 60 days to 2026-12-08, 4 solved fewer than 3
// challenges in the first 48 hours, 3 of them nothing in the whole trial —
// and one of those 3 was charged the annual price on day 7
// (docs/agent/ledger.md, "the trial start card"). A trial nobody uses ends in
// a cancellation, or in a charge the person may dispute. Nothing in the app
// said "start here" on day one; the only trial line (M-10,
// src/utils/trial-ending.js) speaks in the last 48 hours.
//
// WHAT. While a person is in a Stripe trial and has solved fewer than
// TRIAL_START_SOLVES challenges since it started, the Coach and the
// challenge list lead with ONE card: "Your trial: start here", one concrete
// challenge (the next unsolved one of their company's plan, else the
// curriculum's next unsolved — never raw bank order, CLAUDE.md "raw-array
// trap"), one line on what Pro opened (only true things), the date the free
// week ends with the price after it (trialChargeLead — the M-10 line's own
// sentence, prices from planPrices), and "Manage subscription". Gone after
// the third solve in the trial, or once dismissed.
//
// HOW THE CLIENT KNOWS IT IS A TRIAL. The webhook writes `proTrial: true` +
// `proTrialEnd` (ISO) on the record at checkout and clears `proTrial` when
// the first charge lands (supabase/functions/stripe-webhook). A trial is
// always TRIAL_DAYS long and never renews as a trial, so its end dates its
// start: start = proTrialEnd − TRIAL_DAYS days. The retired in-app trial
// (`proType === 'trial'`) is not this and never sees the card.
//
// WHERE IT RUNS. This module and the card are in public/trial-start.js
// (src/trial-start/entry.jsx, vite.trial-start.config.js), which the app
// injects only for a person in a Stripe trial with the flag on — the app.js
// budget had ~0.4 kB left. The app keeps the flag read, the loader, the
// shown event and the render call.
//
// Pure: no React, no storage, no clock (callers pass `now`).

import { TRIAL_DAYS } from './checkout-session.js';
import { makeChallengeComparator, pickNextChallengeWith } from './challenge-order.js';
import { companySetOrder } from './free-tier-boundary.js';
import { TARGET_KIND, planLeadIds } from './interview-prep.js';
import { trialChargeLead } from './trial-ending.js';

export const TRIAL_START_FLAG = 'trialStartCard';
export const TRIAL_START_SOLVES = 3;
export const TRIAL_START_DISMISS_PREFIX = 'sqlquest_trial_start_dismissed_';

const DAY_MS = 24 * 3600 * 1000;

function toTime(v) {
  if (v === null || v === undefined || v === '') return null;
  const t = typeof v === 'number' ? v : new Date(v).getTime();
  return Number.isFinite(t) ? t : null;
}

/** When the Stripe trial started (ms), from its end; null without one. */
export function trialStartedAt(proTrialEnd) {
  const end = toTime(proTrialEnd);
  return end === null ? null : end - TRIAL_DAYS * DAY_MS;
}

/**
 * Challenges FIRST solved since `startMs`: a correct attempt at or after the
 * start, on a challenge with no correct attempt before it. The app's own
 * `challenge_solved` event fires on exactly these, so the card and the
 * metric (`trial_activation`) count the same thing.
 *
 * KNOWN LIMIT (review of #630): the record keeps the last 500 attempts, and
 * accounts from before attempt tracking hold solves with no attempt at all.
 * For those, a challenge solved before the trial and solved AGAIN in it has
 * no earlier correct attempt left to see, so the re-solve counts here as a
 * first solve; the solved set as it stood at the trial's start is not on
 * the record, so it cannot be known. The error only ever over-counts — the
 * card leaves a little early for a heavy (500+ attempts) or pre-tracking
 * user — and the metric, which reads `challenge_solved`, is not affected.
 */
export function trialSolveCount(attempts, startMs) {
  if (!Number.isFinite(startMs)) return 0;
  const before = new Set();
  const during = new Set();
  for (const a of Array.isArray(attempts) ? attempts : []) {
    if (!a || a.success !== true || a.challengeId == null) continue;
    const t = toTime(a.timestamp);
    if (t === null) continue;
    (t < startMs ? before : during).add(a.challengeId);
  }
  let n = 0;
  during.forEach(id => { if (!before.has(id)) n += 1; });
  return n;
}

/** The storage key for "dismissed", per person. */
export const trialStartDismissKey = (username) => `${TRIAL_START_DISMISS_PREFIX}${username || 'guest'}`;

/** Dismissed for THIS trial: the stored value is the trial's end. */
export function trialStartDismissed(stored, proTrialEnd) {
  return typeof stored === 'string' && stored.length > 0 && stored === String(proTrialEnd);
}

/**
 * Show the card? All of: the flag exactly true; Pro now; a Stripe trial
 * whose end is still ahead; fewer than TRIAL_START_SOLVES first solves since
 * it started; not dismissed for this trial.
 */
export function shouldShowTrialStartCard({ flagOn = false, isPro = false, proTrial = true, proTrialEnd = null, attempts = [], dismissed = false, now } = {}) {
  if (flagOn !== true || isPro !== true || proTrial !== true || dismissed === true) return false;
  const end = toTime(proTrialEnd);
  const n = toTime(now);
  if (end === null || n === null || end <= n) return false;
  return trialSolveCount(attempts, trialStartedAt(end)) < TRIAL_START_SOLVES;
}

function solvedSetOf(solved) {
  if (solved && typeof solved.has === 'function') return solved;
  return new Set(Array.isArray(solved) ? solved : []);
}

/**
 * The ONE challenge the card hands over.
 *   - a plan target (findPlanTarget on prepTarget.company):
 *       signed archetype → its set in the company view's order
 *         (companySetOrder), first unsolved;
 *       tagged → the plan's lead ids (planLeadIds), then the rest of the set,
 *         each in curriculum order, first unsolved;
 *   - else, or when the set is all solved → the curriculum's next unsolved
 *     (pickNextChallengeWith over SQL_ROADMAP_CHALLENGE_ORDER).
 * Returns { challenge, company } (company null on the curriculum path), or
 * null when everything is solved.
 */
export function pickTrialStartChallenge({ target = null, bank = [], solved = null, order = new Map() } = {}) {
  const solvedSet = solvedSetOf(solved);
  const list = Array.isArray(bank) ? bank.filter(c => c && c.id != null) : [];
  const ord = order instanceof Map ? order : new Map();
  if (target && typeof target.company === 'string' && Array.isArray(target.challengeIds)) {
    const byId = new Map(list.map(c => [Number(c.id), c]));
    const set = target.challengeIds.map(id => byId.get(Number(id))).filter(Boolean);
    let ordered;
    if (target.kind === TARGET_KIND.ARCHETYPE) {
      ordered = companySetOrder(set);
    } else {
      const cmp = makeChallengeComparator(ord);
      const leads = new Set(planLeadIds(target));
      ordered = [...set.filter(c => leads.has(c.id)).sort(cmp), ...set.filter(c => !leads.has(c.id)).sort(cmp)];
    }
    const pick = ordered.find(c => !solvedSet.has(c.id));
    if (pick) return { challenge: pick, company: target.company.trim() };
  }
  const pick = pickNextChallengeWith(ord, list, c => !solvedSet.has(c.id));
  return pick ? { challenge: pick, company: null } : null;
}

/**
 * The prices the card may quote, or null. The record carries no price or
 * region for the trial (stripe-webhook writes proType, proExpiry,
 * proAutoRenew, proTrial, proTrialEnd and the Stripe ids — nothing else), so
 * the amount can only follow the visitor's region, and that region is known
 * only once /api/geo/ has answered (the app caches the country in
 * sessionStorage `sqlquest_geo_country`; until then `priceRegion` is
 * 'default' by fallback, which would show an India trial the default price). No answer →
 * null → the charge line names the plan with no amount. A VPN or travel can
 * still put the visitor in another region than the one bought in; closing
 * that needs the webhook to store the price on the record (an edge deploy).
 */
export function trialCardPrices({ prices = null, geoCountry = null } = {}) {
  return typeof geoCountry === 'string' && geoCountry.trim().length > 0 ? prices : null;
}

/**
 * The words. `prices` is trialCardPrices(...) of planPrices(region) — never a
 * literal. `autoRenew === false` (a cancelled trial): no charge is said.
 * `mockTitle` only for a company mock that is Pro (the caller checks `isFree`).
 */
export function trialStartCardCopy({ pick = null, mockTitle = null, proTrialEnd = null, plan = null, prices = null, autoRenew = true, timeZone = undefined } = {}) {
  const ch = pick && pick.challenge;
  const company = pick && pick.company;
  const name = ch ? `${ch.title} (${ch.difficulty})` : null;
  const next = !ch ? null : company ? `Next in your ${company} plan: ${name}.` : `Next on your path: ${name}.`;
  const opened = company
    ? (mockTitle
      ? `Pro opened the ${mockTitle}, every Hard question and the full ${company} set.`
      : `Pro opened the full ${company} set, every Hard question and the timed mocks.`)
    : 'Pro opened every Hard question, the full company sets and the timed mocks.';
  const end = toTime(proTrialEnd);
  let charge = null;
  if (end !== null) {
    const lead = trialChargeLead({ end, plan, prices, autoRenew, timeZone });
    // No prices (the region is not known yet, trialCardPrices) but a known
    // plan: name the plan, no amount. Kept here, not in trialChargeLead, so
    // app.js (which carries that helper for the M-10 line) does not grow.
    charge = autoRenew !== false && !prices && (plan === 'annual' || plan === 'monthly')
      ? `Your free week ends on ${lead.endsOn}. Then the ${plan} plan is charged.`
      : lead.lead;
  }
  return { title: 'Your trial: start here', next, cta: 'Open it', opened, charge, manage: 'Manage subscription', close: 'Not now' };
}

/** trial_start_card_shown metadata: whole days left, a company target, solves so far. */
export function trialStartShownMeta({ proTrialEnd = null, hasTarget = false, solves = 0, now } = {}) {
  const end = toTime(proTrialEnd);
  const n = toTime(now);
  const daysLeft = end === null || n === null ? null : Math.max(0, Math.ceil((end - n) / DAY_MS));
  return { daysLeft, hasTarget: hasTarget === true, solves: Number(solves) || 0 };
}
