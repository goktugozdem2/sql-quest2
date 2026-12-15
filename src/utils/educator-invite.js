// Educator invites (2026-12-15, founder's go: "evet kur, 6 ay olsun").
//
// A teacher who was written to by hand and answered with the email they
// would sign up with gets Pro the moment their account exists, and one
// welcome screen that says it is on, what we asked them to judge, the link
// for their students and how to ask for a set in their course order.
//
// The grant is the server's: supabase/migrations/20261215120000_educator_invites.sql
// (`sq_claim_educator_invite`). The client only asks, with this account's
// session token, and shows what the server answered. The invite list lives
// in that table, never here: this repository is public.
//
// This module decides, purely:
//   1. whether to ask the server on this load (registered, session loaded,
//      not asked yet on this page, not already welcomed as an educator);
//   2. what the answer means (claimStatusFrom);
//   3. whether the welcome screen is shown (once per account);
//   4. the screen's words and its one next step, by `focus`.
//
// Events never carry an email or a name: src and focus only.
//
// Pure: no React, no storage, no clock (callers pass `now`).

export const EDUCATOR_WELCOME_VERSION = 1;

/** Bound to the statuses the SQL function returns (tests/educator-invite.test.js). */
export const EDUCATOR_CLAIM_STATUSES = Object.freeze([
  'ok', 'already_claimed', 'not_invited', 'paid_pro', 'account_required', 'token_invalid',
]);

/** Bound to the table's focus check. */
export const EDUCATOR_FOCUS = Object.freeze({
  GENERAL: 'general',
  COMPANY_SETS: 'company_sets',
  BEGINNERS: 'beginners',
  INTERVIEW_HABIT: 'interview_habit',
});

/** What each focus opens. Ids are the bank's; the test checks they exist. */
export const EDUCATOR_FOCUS_TARGET = Object.freeze({
  general: { kind: 'coach' },
  company_sets: { kind: 'company', company: 'Capital One' },
  beginners: { kind: 'challenge', challengeId: 91 },
  interview_habit: { kind: 'mock', mockId: 'capital-one-codesignal' },
});

export const EDUCATOR_RPC = 'rpc/sq_claim_educator_invite';

/** Should this load ask the server? */
export function shouldClaimEducatorInvite({ flagOn, currentUser, isGuest, isSessionLoading, hasToken, asked, record } = {}) {
  if (!flagOn) return false;
  if (!currentUser || isGuest || isSessionLoading) return false;
  if (String(currentUser).startsWith('guest_')) return false;
  if (!hasToken) return false;
  if (asked) return false;
  if (educatorWelcomeSeen(record)) return false;
  return true;
}

/** Has this account already been welcomed as an educator? */
export function educatorWelcomeSeen(record) {
  return !!record && typeof record === 'object' && typeof record.seenAt === 'number' && record.seenAt > 0;
}

/** The record the account keeps once the screen has been shown. */
export function educatorWelcomeRecord({ src, focus, now }) {
  return { v: EDUCATOR_WELCOME_VERSION, seenAt: now, src: src || null, focus: focus || null };
}

/**
 * Read the server's answer. PostgREST returns the function's table as an
 * array of rows. Anything unreadable (the function not deployed yet: 404,
 * a network failure) is 'unavailable', which shows nothing and is not final
 * for this load only.
 */
export function claimResultFrom(rows) {
  const r = Array.isArray(rows) ? rows[0] : rows;
  if (!r || typeof r !== 'object' || !EDUCATOR_CLAIM_STATUSES.includes(r.status)) {
    return { status: 'unavailable' };
  }
  const focus = Object.values(EDUCATOR_FOCUS).includes(r.focus) ? r.focus : EDUCATOR_FOCUS.GENERAL;
  return {
    status: r.status,
    name: typeof r.name === 'string' ? r.name : null,
    src: typeof r.src === 'string' ? r.src : null,
    focus,
    proExpiry: r.pro_expiry || null,
    termDays: Number.isFinite(r.term_days) ? r.term_days : null,
  };
}

/** Did the server grant (now or before) Pro the browser should show? */
export function grantsPro(result) {
  return !!result && (result.status === 'ok' || result.status === 'already_claimed') && !!result.proExpiry;
}

/** Show the welcome screen? Once per account, only for a grant. */
export function shouldShowEducatorWelcome(result, record) {
  if (!result) return false;
  if (result.status !== 'ok' && result.status !== 'already_claimed') return false;
  return !educatorWelcomeSeen(record);
}

/** Ask the server. Never throws: an unreadable answer is 'unavailable'. */
export async function claimEducatorInvite({ fetchImpl, baseUrl, anonKey, username, token }) {
  try {
    const res = await fetchImpl(`${baseUrl}/rest/v1/${EDUCATOR_RPC}`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_username: username, p_token: token }),
    });
    if (!res || !res.ok) return { status: 'unavailable', httpStatus: res ? res.status : null };
    const text = await res.text();
    return claimResultFrom(text ? JSON.parse(text) : null);
  } catch (_) {
    return { status: 'unavailable' };
  }
}

/** The link a teacher gives their students. */
export function studentLink(src, origin = 'https://sqlquest.app') {
  if (!src || !/^edu_[a-z0-9_]{2,40}$/.test(src)) return null;
  return `${origin.replace(/\/$/, '')}/app/?src=${src}`;
}

/** Whole months in a term, for the words ("six months"). */
function termWords(termDays, lang) {
  const months = Math.round((termDays || 182) / 30.4);
  if (lang === 'tr') return `${months} ay`;
  const words = { 1: 'one month', 2: 'two months', 3: 'three months', 6: 'six months', 12: 'twelve months' };
  return words[months] || `${months} months`;
}

const ASK = {
  en: {
    general: { line: 'Where I would most like your eye: anything that looks wrong or weak to you. Blunt is fine.', cta: 'Open the Coach' },
    company_sets: { line: 'Where I would most like your eye: the Capital One and Stripe sets. Which questions look like the work, and which only look like other interview questions?', cta: 'Open the Capital One set' },
    beginners: { line: 'Where I would most like your eye: the first questions a beginner meets. Where is it too hard, or too thin?', cta: 'Open the first question' },
    interview_habit: { line: 'Where I would most like your eye: a timed mock round. Does it train the habit an interview needs, or the one that falls apart in the room?', cta: 'Start a timed mock' },
  },
  tr: {
    general: { line: 'En çok bakmanı istediğim yer: sana yanlış ya da zayıf görünen her şey. Açık sözlü olabilirsin.', cta: "Coach'u aç" },
    company_sets: { line: 'En çok bakmanı istediğim yer: Capital One ve Stripe setleri. Hangi sorular gerçek işe benziyor, hangileri sadece başka mülakat sorularına?', cta: 'Capital One setini aç' },
    beginners: { line: 'En çok bakmanı istediğim yer: yeni başlayan birinin karşılaştığı ilk sorular. Nerede fazla zor ya da fazla yüzeysel?', cta: 'İlk soruyu aç' },
    interview_habit: { line: 'En çok bakmanı istediğim yer: süreli bir mock tur. Mülakatın istediği alışkanlığı mı kazandırıyor?', cta: 'Süreli mock başlat' },
  },
};

/** The screen's words. */
export function educatorWelcomeCopy({ name, src, focus, termDays, lang = 'en', origin } = {}) {
  const L = lang === 'tr' ? 'tr' : 'en';
  const f = ASK[L][focus] ? focus : EDUCATOR_FOCUS.GENERAL;
  const who = name && String(name).trim() ? String(name).trim() : null;
  const link = studentLink(src, origin);
  if (L === 'tr') {
    return {
      headline: who ? `Hoş geldin, ${who}. Pro hesabın açık.` : 'Hoş geldin. Pro hesabın açık.',
      have: `${termWords(termDays, 'tr')}, benden. Kart yok, kurulacak bir şey yok.`,
      ask: ASK.tr[f].line,
      cta: ASK.tr[f].cta,
      linkLabel: 'Öğrencilerin için link',
      linkNote: 'Senin üzerinden kaç kişinin geldiğini bu linkle görüyorum.',
      link,
      copy: 'Kopyala',
      copied: 'Kopyalandı',
      setAsk: 'Dersinin sırasına göre bir set ister misin? Sırayı yaz, ben kurayım.',
      setCta: 'Sırayı yaz',
      close: 'Sonra',
      sign: 'Göktuğ, Founder, SQL Quest',
    };
  }
  return {
    headline: who ? `Welcome, ${who}. Your Pro is on.` : 'Welcome. Your Pro is on.',
    have: `${termWords(termDays, 'en').replace(/^./, c => c.toUpperCase())}, on me. No card, nothing to set up.`,
    ask: ASK.en[f].line,
    cta: ASK.en[f].cta,
    linkLabel: 'The link for your students',
    linkNote: 'It shows me how many of them come through you.',
    link,
    copy: 'Copy',
    copied: 'Copied',
    setAsk: 'Want a set in the order you teach? Write the order and I will build it.',
    setCta: 'Write the order',
    close: 'Later',
    sign: 'Göktuğ, Founder, SQL Quest',
  };
}

/** The event metadata: never the name or an email. */
export function educatorEventMeta(result) {
  return { src: result && result.src ? result.src : null, focus: result && result.focus ? result.focus : null, status: result ? result.status : null };
}
