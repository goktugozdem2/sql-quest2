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
//   4. the screen's one next step, by `focus` (EDUCATOR_FOCUS_TARGET).
// The screen's words and its view are NOT here: they live in
// src/utils/educator-welcome-copy.js and src/educator-welcome/entry.jsx,
// built into public/educator-welcome.js and loaded only when a teacher's
// welcome is about to show (app.js budget, .size-limit.json).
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

/** The lazy bundle with the screen's words and view (public/educator-welcome.js). */
export const EDUCATOR_WELCOME_SRC = '/educator-welcome.js';
export const EDUCATOR_WELCOME_GLOBAL = 'SQLQuestEducatorWelcome';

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

/** The event metadata: never the name or an email. */
export function educatorEventMeta(result) {
  return { src: result && result.src ? result.src : null, focus: result && result.focus ? result.focus : null, status: result ? result.status : null };
}
