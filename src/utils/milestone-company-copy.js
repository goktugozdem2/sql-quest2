// The 6-solve milestone ask speaks to the person's company (2026-11-29).
//
// Founder's written go, chat 2026-11-29: "6. çözüm şirket metni: evet".
// Decision row: docs/agent/fleet/orchestrator-decisions.md (2026-11-29).
// Finding (docs/reads/segment-profiles-2026-11-28.md): for interview_company
// people the 6-solve milestone converts modal → plan at 6%, against 12–17%
// at the company-set and quota walls, which already name the company.
//
// A person whose `prepTarget.company` has a plan target (findPlanTarget in
// src/utils/interview-prep.js: a signed archetype, or ≥ 5 tagged challenges)
// is told how much of THAT set they have solved and what of it is Pro, said
// the way the gates decide it:
//   - a signed archetype with `companySetGate` on → the rest of the set is
//     Pro (the company view's own rule), and its mock is named;
//   - otherwise with the free quota on → the rest is Pro after the quota;
//   - otherwise (quota off: the holdout arm) → only the locked Hard ones
//     are Pro; none locked → null, and the modal is today's.
// Never a readiness number — not for a tagged set (interview-prep.js: no
// readiness over a tag filter), and not for an archetype either: the
// milestone is not where a score is earned. Prices, plans and trial terms
// are not this module's business and it touches none of them.
//
// Pure: no React, no storage, no clock.

import { isFreePreview } from './challenge-order.js';

export const MILESTONE_COMPANY_TIER = 6;

const COPY = {
  en: {
    headline: (s, n, c) => `${s} of ${n} ${c} questions done.`,
    rest: (c, m) => m ? `The rest of your ${c} set and the ${m} are Pro.` : `The rest of your ${c} set is Pro.`,
    quota: (q, c, m) => m
      ? `After your ${q} free solves, the rest of your ${c} set and the ${m} are Pro.`
      : `After your ${q} free solves, the rest of your ${c} set is Pro.`,
    hard: (h, c, m) => m
      ? `The ${h} Hard questions in your ${c} set and the ${m} are Pro.`
      : `The ${h} Hard questions in your ${c} set are Pro.`,
  },
  tr: {
    headline: (s, n, c) => `${c} setindeki ${n} sorunun ${s} tanesi tamam.`,
    rest: (c, m) => m ? `${c} setinin geri kalanı ve ${m} Pro'da.` : `${c} setinin geri kalanı Pro'da.`,
    quota: (q, c, m) => m
      ? `${q} ücretsiz çözümden sonra ${c} setinin geri kalanı ve ${m} Pro'da.`
      : `${q} ücretsiz çözümden sonra ${c} setinin geri kalanı Pro'da.`,
    hard: (h, c, m) => m
      ? `${c} setindeki ${h} Hard soru ve ${m} Pro'da.`
      : `${c} setindeki ${h} Hard soru Pro'da.`,
  },
};

export const companySlug = (name) => String(name || '').trim().toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/**
 * @param {Object} o
 * @param {boolean} o.flagOn       `companyMilestoneCopy`
 * @param {number}  o.tier         milestoneTier()'s answer; only 6 speaks
 * @param {Object}  o.target       findPlanTarget(prepTarget.company, …) or null
 * @param {Array}   o.bank         the live challenge bank
 * @param {Iterable} o.solvedIds   solved challenge ids
 * @param {boolean} o.quotaOn      freeQuotaOn()
 * @param {number}  o.quota        FREE_SOLVE_QUOTA
 * @param {boolean} o.companyGateOn `companySetGate`
 * @param {string}  o.mockTitle    the archetype's mock title, or null
 * @param {string}  o.lang         'en' | 'tr'
 * @returns {null | {company, slug, kind, solved, total, headline, line}}
 */
export function milestoneCompanyCopy({ flagOn = false, tier = 0, target = null, bank = [], solvedIds = [], quotaOn = false, quota = 0, companyGateOn = false, mockTitle = null, lang = 'en' } = {}) {
  if (flagOn !== true || tier !== MILESTONE_COMPANY_TIER) return null;
  if (!target || typeof target.company !== 'string' || !target.company.trim()) return null;
  const ids = Array.isArray(target.challengeIds) ? target.challengeIds : [];
  const byId = new Map((Array.isArray(bank) ? bank : []).filter(c => c && c.id != null).map(c => [Number(c.id), c]));
  const set = [...new Set(ids.map(Number))].map(id => byId.get(id)).filter(Boolean);
  if (set.length === 0) return null;
  const solved = new Set(Array.from(solvedIds || []).map(Number));
  const done = set.filter(c => solved.has(Number(c.id))).length;
  if (done >= set.length) return null;

  const company = target.company.trim();
  const archetype = target.kind === 'archetype';
  const mock = archetype && typeof mockTitle === 'string' && mockTitle.trim() ? mockTitle.trim() : null;
  const t = COPY[lang] || COPY.en;
  let line;
  if (archetype && companyGateOn) line = t.rest(company, mock);
  else if (quotaOn && Number(quota) > 0) line = t.quota(Number(quota), company, mock);
  else {
    const locked = set.filter(c => c.difficulty === 'Hard' && !isFreePreview(c) && !solved.has(Number(c.id))).length;
    if (locked === 0) return null;
    line = t.hard(locked, company, mock);
  }
  return {
    company,
    slug: companySlug(company),
    kind: archetype ? 'archetype' : 'tagged',
    solved: done,
    total: set.length,
    headline: t.headline(done, set.length, company),
    line,
  };
}

/** What `pro_modal_shown` carries: the flag's copy shown, and the company slug. Never a date. */
export function milestoneCompanyEventMeta(reason) {
  const c = reason && reason.companyCopy;
  return { companyCopy: !!c, companySlug: c && c.slug ? c.slug : null };
}
