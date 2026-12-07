// The first step after checkout (`proWelcomeStep`, dark, 2026-12-01).
//
// A person who comes back from Stripe Checkout (trial started or paid) used
// to land on whatever they were looking at, under a crown and "Pro is
// active". Nothing said what to do with it. In the 60 days to 2026-12-01,
// 4 of 11 new Pro accounts opened a Pro item (a locked Hard, a Capital One /
// Revolut set question, a Pro mock) in their first 24 hours, and 2 of the 11
// scheduled their cancellation inside those 24 hours — one of them 3 minutes
// after the trial started (docs/reads/funnel-2026-12-01.md, §4).
//
// This module decides two things, purely:
//   1. whether the one welcome screen is shown (once per account, only for
//      Pro the server granted — the client never grants anything);
//   2. the ONE next step it hands over, from the person's own record:
//        prepTarget.company with a plan target (findPlanTarget) →
//          a signed archetype (Capital One, Revolut) → its mock, unless
//            already sat; then the first Pro question of the set
//            (companySetOrder past the free three);
//          a tagged set → its first unsolved locked Hard (curriculum order);
//        else an interview date today or later → a timed Pro mock;
//        else → a Hard on their strongest solved skill, one level above
//          what they have shown on it where the bank allows (curriculum
//          order — never raw challenge order, CLAUDE.md "raw-array trap");
//        nothing left → the plan (the Coach).
//
// Never a price or a card in an event. The trial line says what TRIAL_TERMS
// says at checkout: the date the free week ends, the price after it, and
// that cancelling before then from Manage plan costs nothing.
//
// Pure: no React, no storage, no clock (callers pass `now`).

import { resolveProAccess } from './pro-access.js';
import { TRIAL_DAYS } from './checkout-session.js';
import { isFreePreview, makeChallengeComparator } from './challenge-order.js';
import { challengeMatchesSkill } from './skill-drill.js';
import { highestSolvedDifficulty } from './user-skill.js';
import { COMPANY_SET_FREE_COUNT, companySetOrder, pickProMockId } from './free-tier-boundary.js';
import { daysUntil, TARGET_KIND } from './interview-prep.js';

export const PRO_WELCOME_VERSION = 1;

export const PRO_WELCOME_KIND = Object.freeze({
  COMPANY_MOCK: 'company_mock',
  COMPANY_QUESTION: 'company_question',
  TIMED_MOCK: 'timed_mock',
  HARD_QUESTION: 'hard_question',
  PLAN: 'plan',
});

/** Where the "came back from checkout" knowledge came from. */
export const PRO_WELCOME_SIGNAL = Object.freeze({
  PAYMENT_RETURN: 'payment_return',   // ?payment=success (Checkout Session or Payment Link)
  CHECKOUT_MARKER: 'checkout_marker', // the plan-click breadcrumb, and the account is now Pro
  FRESH_TRIAL: 'fresh_trial',         // a Stripe trial that started in the last 24 hours
});

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;
/** A checkout breadcrumb older than this is not "just came back". */
export const PRO_WELCOME_MARKER_MAX_MS = DAY_MS;

function toTime(v) {
  if (v === null || v === undefined || v === '') return null;
  const t = typeof v === 'number' ? v : new Date(v).getTime();
  return Number.isFinite(t) ? t : null;
}

/** Is this record a Stripe trial (webhook-written `proTrial` + `proTrialEnd`)? */
export function isStripeTrial(account) {
  return !!account && account.proTrial === true && toTime(account.proTrialEnd) !== null;
}

/**
 * Which signal (if any) says this person has just come back from checkout.
 * `paymentReturn` — the URL carried ?payment=success. `markerAt` — the
 * plan-click breadcrumb's timestamp (ms), when one was found on this load.
 * A trial whose end is more than TRIAL_DAYS − 1 days away started inside
 * the last 24 hours (a trial never renews as a trial, so the end date dates
 * the start). A paid plan has no such date — its expiry moves on every
 * renewal — so a paid return is only ever recognised by the first two.
 */
export function proWelcomeSignal({ paymentReturn = false, markerAt = null, account = null, now } = {}) {
  if (paymentReturn === true) return PRO_WELCOME_SIGNAL.PAYMENT_RETURN;
  const n = toTime(now);
  if (n === null) return null;
  const m = toTime(markerAt);
  if (m !== null && m <= n && n - m <= PRO_WELCOME_MARKER_MAX_MS) return PRO_WELCOME_SIGNAL.CHECKOUT_MARKER;
  if (isStripeTrial(account)) {
    const left = toTime(account.proTrialEnd) - n;
    if (left > (TRIAL_DAYS - 1) * DAY_MS && left <= TRIAL_DAYS * DAY_MS + HOUR_MS) return PRO_WELCOME_SIGNAL.FRESH_TRIAL;
  }
  return null;
}

/** Has this account already been shown the welcome? (`userData.proWelcome`) */
export function proWelcomeSeen(record) {
  return !!record && typeof record === 'object' && typeof record.shownAt === 'string' && record.shownAt.length > 0;
}

/**
 * Show the welcome? Every one of these must hold:
 *   - the flag is exactly `true`;
 *   - a registered account (a guest buyer keeps today's modal, whose one job
 *     is to get the purchase onto an account);
 *   - the SERVER record grants Pro now (resolveProAccess, not the grace
 *     window, not the retired in-app `trial` type);
 *   - a return signal (proWelcomeSignal);
 *   - never shown to this account before.
 */
export function shouldShowProWelcome({ flagOn = false, registered = false, account = null, record = null, signal = null, now } = {}) {
  if (flagOn !== true) return false;
  if (registered !== true) return false;
  if (!signal) return false;
  if (proWelcomeSeen(record) || proWelcomeSeen(account && account.proWelcome)) return false;
  const n = toTime(now);
  if (n === null) return false;
  const access = resolveProAccess(account, n);
  if (!access.isPro || access.inGrace) return false;
  if (access.proType === 'trial') return false;
  return true;
}

function solvedSetOf(solved) {
  if (solved && typeof solved.has === 'function') return solved;
  return new Set(Array.isArray(solved) ? solved : []);
}

function mockSat(mockId, history) {
  return (Array.isArray(history) ? history : []).some(h => h && h.interviewId === mockId);
}

/** A Hard that only Pro opens (a free preview is not the Pro thing). */
function isProHard(c) {
  return !!c && c.difficulty === 'Hard' && !isFreePreview(c);
}

/**
 * The ONE next step. Returns
 *   { kind, challengeId?, mockId?, company?, skill? }
 * and never null — the last resort is `{ kind: 'plan' }`.
 *
 * @param {Object}  o
 * @param {Object}  o.prepTarget  { company, date } from the person's record
 * @param {Object}  o.target      findPlanTarget(prepTarget.company, …) or null
 * @param {Array}   o.bank        the live challenge bank
 * @param {Array}   o.mocks       mockInterviewsData
 * @param {Set|Array} o.solved    solved challenge ids
 * @param {Array}   o.attempts    challengeAttempts
 * @param {Object}  o.userSkill   skillMastery rows (canonical nine)
 * @param {Map}     o.order       curriculum order (buildCurriculumOrder)
 * @param {Array}   o.interviewHistory  mock sittings ({ interviewId })
 * @param {number}  o.now
 */
export function pickProWelcomeStep({ prepTarget = {}, target = null, bank = [], mocks = [], solved = null, attempts = [], userSkill = {}, order = new Map(), interviewHistory = [], now } = {}) {
  const solvedSet = solvedSetOf(solved);
  const list = Array.isArray(bank) ? bank.filter(c => c && c.id != null) : [];
  const byId = new Map(list.map(c => [Number(c.id), c]));
  const cmp = makeChallengeComparator(order instanceof Map ? order : new Map());
  const mockById = new Map((Array.isArray(mocks) ? mocks : []).filter(m => m && typeof m.id === 'string').map(m => [m.id, m]));

  // 1. The company's set.
  if (target && typeof target.company === 'string' && target.company.trim()) {
    const company = target.company.trim();
    const set = (Array.isArray(target.challengeIds) ? target.challengeIds : []).map(id => byId.get(Number(id))).filter(Boolean);
    if (target.kind === TARGET_KIND.ARCHETYPE) {
      const mock = target.mockId ? mockById.get(target.mockId) : null;
      if (mock && !mock.isFree && !mockSat(mock.id, interviewHistory)) {
        return { kind: PRO_WELCOME_KIND.COMPANY_MOCK, mockId: mock.id, company };
      }
      const pro = companySetOrder(set).slice(COMPANY_SET_FREE_COUNT).find(c => !solvedSet.has(c.id));
      if (pro) return { kind: PRO_WELCOME_KIND.COMPANY_QUESTION, challengeId: pro.id, company };
    } else {
      const pro = set.filter(c => isProHard(c) && !solvedSet.has(c.id)).sort(cmp)[0];
      if (pro) return { kind: PRO_WELCOME_KIND.COMPANY_QUESTION, challengeId: pro.id, company };
    }
  }

  // 2. An interview date today or later → a timed Pro mock.
  const days = prepTarget && prepTarget.date ? daysUntil(prepTarget.date, toTime(now)) : null;
  if (days !== null && days >= 0) {
    const mockId = pickProMockId(mocks, prepTarget.company || null);
    if (mockId && mockById.has(mockId)) return { kind: PRO_WELCOME_KIND.TIMED_MOCK, mockId, days };
  }

  // 3. A Hard on their strongest solved skill. Skills they have solved
  //    something on, highest mastery first; within that, a skill whose best
  //    solve is Medium (Hard is exactly one level up) before one already at
  //    Hard. The pick inside a skill is curriculum order.
  const rank = { Medium: 0, Easy: 1, Hard: 2 };
  const skills = Object.entries(userSkill || {})
    .map(([skill, row]) => ({ skill, mastery: row && typeof row.mastery === 'number' ? row.mastery : 0, best: highestSolvedDifficulty(skill, attempts, list) }))
    .filter(s => s.best)
    .sort((a, b) => (rank[a.best] - rank[b.best]) || (b.mastery - a.mastery) || a.skill.localeCompare(b.skill));
  for (const s of skills) {
    const pick = list.filter(c => isProHard(c) && !solvedSet.has(c.id) && challengeMatchesSkill(c, s.skill)).sort(cmp)[0];
    if (pick) return { kind: PRO_WELCOME_KIND.HARD_QUESTION, challengeId: pick.id, skill: s.skill };
  }
  const anyHard = list.filter(c => isProHard(c) && !solvedSet.has(c.id)).sort(cmp)[0];
  if (anyHard) return { kind: PRO_WELCOME_KIND.HARD_QUESTION, challengeId: anyHard.id, skill: null };

  return { kind: PRO_WELCOME_KIND.PLAN };
}

const COPY = {
  en: {
    headline: 'Pro is on.',
    have: 'Every Hard question, the full company sets and the timed mocks are open to you now.',
    trial: (endsOn, price, period) => price
      ? `Your free week runs to ${endsOn}. Then ${price}/${period} — cancel before then from Manage plan and you pay nothing.`
      : `Your free week runs to ${endsOn}. Cancel before then from Manage plan and you pay nothing.`,
    switching: 'Pro is being switched on…',
    switchingBody: 'Stripe has your checkout. This page is waiting for it to reach your account.',
    first: 'Your first Pro thing',
    next: {
      company_mock: (s) => ({ line: `The ${s.mockTitle || `${s.company} mock`}: timed and scored.`, cta: 'Start the mock' }),
      company_question: (s) => ({ line: `The first Pro question of your ${s.company} set: ${s.title}.`, cta: 'Open it' }),
      timed_mock: (s) => ({
        line: s.days === 0
          ? `Your interview is today. One timed mock first: ${s.mockTitle}.`
          : `Your interview is in ${s.days} day${s.days === 1 ? '' : 's'}. Sit a timed mock now: ${s.mockTitle}.`,
        cta: 'Start the mock',
      }),
      hard_question: (s) => ({
        line: s.skill ? `A Hard question on ${s.skill}, the skill you are strongest in: ${s.title}.` : `A Hard question to start with: ${s.title}.`,
        cta: 'Open it',
      }),
      plan: () => ({ line: 'Your plan shows what to do next.', cta: 'Go to my plan' }),
    },
    plan: 'Go to my plan',
    close: 'Not now',
  },
  tr: {
    headline: "Pro açık.",
    have: 'Bütün Hard sorular, şirket setlerinin tamamı ve süreli mock mülakatlar artık açık.',
    trial: (endsOn, price, period) => price
      ? `Ücretsiz haftan ${endsOn} tarihine kadar. Sonra ${price}/${period === 'year' ? 'yıl' : 'ay'} — o tarihten önce Manage plan'dan iptal edersen hiçbir şey ödemezsin.`
      : `Ücretsiz haftan ${endsOn} tarihine kadar. O tarihten önce Manage plan'dan iptal edersen hiçbir şey ödemezsin.`,
    switching: 'Pro açılıyor…',
    switchingBody: 'Ödeme Stripe’a ulaştı. Bu sayfa hesabına işlenmesini bekliyor.',
    first: 'İlk Pro adımın',
    next: {
      company_mock: (s) => ({ line: `${s.mockTitle || `${s.company} mock'u`}: süreli ve puanlı.`, cta: "Mock'u başlat" }),
      company_question: (s) => ({ line: `${s.company} setinin ilk Pro sorusu: ${s.title}.`, cta: 'Aç' }),
      timed_mock: (s) => ({
        line: s.days === 0
          ? `Mülakatın bugün. Önce bir süreli mock: ${s.mockTitle}.`
          : `Mülakatına ${s.days} gün var. Şimdi bir süreli mock çöz: ${s.mockTitle}.`,
        cta: "Mock'u başlat",
      }),
      hard_question: (s) => ({
        line: s.skill ? `En güçlü olduğun ${s.skill} üzerine bir Hard soru: ${s.title}.` : `Başlamak için bir Hard soru: ${s.title}.`,
        cta: 'Aç',
      }),
      plan: () => ({ line: 'Planın sıradakini gösteriyor.', cta: 'Planıma git' }),
    },
    plan: 'Planıma git',
    close: 'Şimdi değil',
  },
};

/**
 * The words on the screen. `prices` is planPrices(region) — never a literal.
 * `step` is pickProWelcomeStep's answer plus `title` / `mockTitle` filled in
 * by the caller from the bank. Returns { headline, have, trialLine, first,
 * line, cta, plan, close }.
 */
export function proWelcomeCopy({ step = { kind: PRO_WELCOME_KIND.PLAN }, account = null, prices = null, lang = 'en', timeZone = undefined } = {}) {
  const t = COPY[lang] || COPY.en;
  let trialLine = null;
  if (isStripeTrial(account)) {
    const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
    const endsOn = new Date(toTime(account.proTrialEnd)).toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', timeZone });
    const plan = account.proType;
    const price = plan === 'annual' ? prices?.annual : plan === 'monthly' ? prices?.monthly : null;
    const period = plan === 'annual' ? 'year' : 'month';
    trialLine = t.trial(endsOn, price || null, period);
  }
  const make = t.next[step && step.kind] || t.next.plan;
  const { line, cta } = make(step || {});
  return { headline: t.headline, have: t.have, trialLine, first: t.first, line, cta, plan: t.plan, close: t.close };
}

/** The "switching on" words, while the webhook has not landed yet. */
export function proWelcomeSwitchingCopy(lang = 'en') {
  const t = COPY[lang] || COPY.en;
  return { headline: t.switching, body: t.switchingBody };
}

/** What rides the save as `userData.proWelcome`. Never a price, never a date of the plan. */
export function proWelcomeRecord({ nextKind = PRO_WELCOME_KIND.PLAN, signal = null, now } = {}) {
  const n = toTime(now);
  return { v: PRO_WELCOME_VERSION, shownAt: new Date(n === null ? 0 : n).toISOString(), nextKind, signal: signal || null };
}

/** pro_welcome_shown metadata: trial, region, nextKind, signal — nothing else. */
export function proWelcomeShownMeta({ account = null, region = 'default', step = null, signal = null } = {}) {
  return {
    trial: isStripeTrial(account),
    region: region === 'IN' ? 'IN' : 'default',
    nextKind: (step && step.kind) || PRO_WELCOME_KIND.PLAN,
    signal: signal || null,
  };
}
