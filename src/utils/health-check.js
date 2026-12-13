// The SQL Interview Health Check's two rules that the page and the app must
// share (PR #349 follow-up, 2026-11-30; read docs/reads/live-qa-2026-11-29-r2.md
// section 2b). Pure: no React, no storage, no clock.
//
// 1. WHO GETS A COMPANY NUMBER. interview-prep.js never puts a readiness
//    number over a tag filter of the bank. The Health Check keeps that rule:
//    a company-weighted score only for a signed interview archetype member
//    (Capital One, Revolut — src/data/interview-archetypes.js); every other
//    company gets the score across the skills asked, and says why. The page
//    (scripts/build-readiness-test.mjs, `archetype`) and the app's measure
//    overlay and status strip (app.jsx `goalMeasureWeightsFor`) both ask
//    `companyReadinessAllowed`, so one person never meets "no Stripe number"
//    and then "you are at 69/100 on the Stripe set" one screen apart.
//    With `healthCheck` off the live page is today's readiness test, which
//    weights every company's set (the set-match wording CLAUDE.md allows),
//    and the app keeps mirroring it — off is today, unchanged.
//
// 2. THE APP DOOR. The check's plan link (`?src=readiness&goal=…`) carries the
//    person's own date and role through the stored record. Before this, the
//    app landed them only inside the `goalMeasure` flow, so flipping
//    `healthCheck` alone shipped a page whose answers never reached the
//    Coach. `linkGoalHandoff` lets the check land them under its own flag
//    without opening anything `goalMeasure` gates (no measure overlay).

import { archetypeForCompany } from '../data/interview-archetypes.js';
import { summarizeScores } from '../data/readiness-questions.js';

/**
 * May this surface show a company-weighted readiness number for `company`?
 * Off: any named company (today's readiness test and its app mirror; the
 * caller still needs a tagged set to weight by). On: signed archetypes only.
 */
export function companyReadinessAllowed(company, { healthCheck = false, archetypes } = {}) {
  if (typeof company !== 'string' || company.trim().length === 0) return false;
  if (!healthCheck) return true;
  // `archetypes`: the page generator passes the registry as the committed
  // flags decide it; the app leaves it out and gets the live one.
  return !!archetypeForCompany(company, archetypes);
}

const sameCompany = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

/**
 * The overall and weakest to show back for a stored readiness record.
 * Under `healthCheck`, a record the Health Check wrote (it carries
 * `healthGoal`) for the same company is shown as the check scored it — its
 * own number, role lean included — so the app repeats the page instead of
 * re-deriving a second one. Everything else is re-weighted the way it is
 * today (`summarizeScores` over the caller's weights, or equal weights).
 */
export function shownReadinessSummary(rec, { company = null, weights = null, healthCheck = false } = {}) {
  if (!rec || !rec.scores) return { overall: 0, weakest: null };
  if (healthCheck && rec.healthGoal && sameCompany(rec.company, company) && Number.isFinite(Number(rec.overall))) {
    const fallback = summarizeScores(rec.scores, weights);
    return { overall: Math.round(Number(rec.overall)), weakest: rec.weakest || fallback.weakest };
  }
  return summarizeScores(rec.scores, weights);
}

/**
 * Which handoff a `?goal=` link arrival gets once the session is ready.
 *   'measure' — `goalMeasure` on: today's flow (intake from the link, then
 *               the measure overlay).
 *   'check'   — `goalMeasure` off, `healthCheck` on, and the arrival is the
 *               check's plan link carrying a date or a role: complete the
 *               intake from the link so the Coach and the countdown start
 *               from them; open nothing else.
 *   null      — nothing to do (today, with both flags off).
 */
export function linkGoalHandoff({ link, goalMeasure = false, healthCheck = false } = {}) {
  if (!link) return null;
  if (goalMeasure) return 'measure';
  if (healthCheck && link.src === 'readiness' && (link.date || link.role)) return 'check';
  return null;
}
