// Pilot seat codes — the client's pure half (2026-12-01).
//
// An institution's people open /app/?pilot=<CODE> and get Pro for the code's
// term, while it has seats (docs/plans/pilot-codes.md). The server decides
// and grants (supabase/functions/redeem-pilot-code, its pure half
// supabase/functions/_shared/pilot-code.ts, and public.sq_claim_pilot_seat).
// This module only carries the code from the link to a signed-in account:
//
//   1. On load, `?pilot=` is read (readPilotParam), kept in localStorage
//      (savePendingPilot) and taken off the visible URL (stripPilotParam), so
//      it survives the account being created or signed in to.
//   2. A resolver effect asks pilotAction what to do on every auth change:
//      wait while the session settles; start guest mode for a cold visitor
//      and return (the deep-link rule: never act in the same tick as
//      startGuestMode); ask a guest to create an account (or sign in); redeem
//      for a registered account.
//   3. The answer becomes one plain line (pilotResultLine). A final answer
//      clears the pending code; a fixable one (sign in again, offline) keeps it.
//
// Behind the `pilotCodes` flag (dark). Guards: tests/pilot-code.test.js.
// Import-free so vitest runs it as the app does.

// Same pattern as PILOT_CODE_RE in supabase/functions/_shared/pilot-code.ts
// and the check on public.pilot_codes.code (test-bound).
export const PILOT_CODE_RE = /^[A-Z0-9][A-Z0-9-]{3,39}$/;
export const PILOT_PARAM = 'pilot';
export const PILOT_PENDING_KEY = 'sqlquest_pilot_pending';
// A link opened and left for two weeks is not an intent any more.
export const PILOT_PENDING_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export function normalizePilotCode(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  return PILOT_CODE_RE.test(code) ? code : null;
}

export function readPilotParam(search) {
  try {
    return normalizePilotCode(new globalThis.URLSearchParams(search || '').get(PILOT_PARAM));
  } catch {
    return null;
  }
}

// The query string without ?pilot= (every other parameter kept, in order),
// with its leading '?' or '' — the ?ref= strip's shape.
export function stripPilotParam(search) {
  const p = new globalThis.URLSearchParams(search || '');
  p.delete(PILOT_PARAM);
  const qs = p.toString();
  return qs ? `?${qs}` : '';
}

export function savePendingPilot(storage, code, now) {
  const c = normalizePilotCode(code);
  if (!storage || !c) return false;
  try { storage.setItem(PILOT_PENDING_KEY, JSON.stringify({ code: c, at: now })); return true; } catch { return false; }
}

export function readPendingPilot(storage, now) {
  if (!storage) return null;
  let rec;
  try { rec = JSON.parse(storage.getItem(PILOT_PENDING_KEY) || 'null'); } catch { return null; }
  if (!rec || typeof rec !== 'object') return null;
  const code = normalizePilotCode(rec.code);
  if (!code || typeof rec.at !== 'number' || !(now - rec.at < PILOT_PENDING_TTL_MS) || rec.at > now + 60000) return null;
  return { code, at: rec.at };
}

export function clearPendingPilot(storage) {
  try { if (storage) storage.removeItem(PILOT_PENDING_KEY); } catch { /* private mode */ }
}

/**
 * What the resolver does now.
 *   'none'         — flag off, nothing pending, or a request already in flight
 *   'wait'         — the session is still being restored, or a cold visitor
 *                    whose guest mode the mount path starts (see fromLink)
 *   'start_guest'  — a cold visitor who came by the link: start guest mode
 *                    and RETURN (deep-link rule)
 *   'ask_account'  — a guest: ask for an account (or a sign-in) first
 *   'redeem'       — a registered account: send the code
 *
 * fromLink: this page load's URL carried ?pilot=. Only then is the link
 * excluded from the mount path's own guest start (hasDeepLink in app.jsx), so
 * only then does the resolver start guest mode itself — a code kept from an
 * earlier visit must never start a second guest beside the mount path's.
 */
export function pilotAction({ flagOn, pending, waitForSession, currentUser, isGuest, inFlight, fromLink }) {
  if (flagOn !== true || !pending || inFlight) return 'none';
  if (waitForSession) return 'wait';
  if (!currentUser) return fromLink === true ? 'start_guest' : 'wait';
  if (isGuest || String(currentUser).startsWith('guest_')) return 'ask_account';
  return 'redeem';
}

// Every reason the server can give, plus the client's own two.
export const PILOT_REASONS = [
  'not_found', 'expired', 'already_redeemed', 'full', 'account_required',
  'paid_pro', 'already_pro_longer', 'session_required', 'unavailable',
];

// A final answer: the pending code goes. The others can be fixed by signing
// in or trying again, so the code waits for the next sign-in.
const KEEP_PENDING = ['account_required', 'session_required', 'unavailable'];
export function isFinalPilotResult(result) {
  if (!result) return false;
  if (result.ok === true) return true;
  return !KEEP_PENDING.includes(result.reason);
}

// Only the headers on redeem-pilot-code's Access-Control-Allow-Headers. A
// header outside that list drops the browser call at the preflight, silently
// (the live tutor nudge, Sep–Oct 2026); tests/pilot-code.test.js binds the two.
export const PILOT_HEADERS = ['Content-Type', 'apikey', 'Authorization'];
export function pilotHeaders(anonKey) {
  return {
    'Content-Type': 'application/json',
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
  };
}

/** POST the code. Never throws; a network failure is reason 'unavailable'. */
export async function redeemPilotCode({ fetchImpl, endpoint, anonKey, code, username, token }) {
  try {
    const r = await fetchImpl(endpoint, {
      method: 'POST',
      headers: pilotHeaders(anonKey),
      body: JSON.stringify({ code, username, token: token || '' }),
    });
    let j = null;
    try { j = await r.json(); } catch { j = null; }
    if (j && j.ok === true && typeof j.proExpiry === 'string') {
      return { ok: true, org: String(j.org || ''), proType: 'pilot', proExpiry: j.proExpiry };
    }
    const reason = j && PILOT_REASONS.includes(j.error) ? j.error : 'unavailable';
    return { ok: false, reason };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

function formatDay(iso, lang) {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  try {
    return d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

const LINES = {
  en: {
    ok: (day, org) => `Pro is on until ${day} — courtesy of ${org}.`,
    yourProgram: 'your program',
    not_found: 'This pilot code was not found. Check the link you were sent.',
    expired: 'This pilot code is closed. Ask your program for a new link.',
    already_redeemed: 'This account has already used this pilot code.',
    full: 'Every seat on this pilot code has been taken. Ask your program about more seats.',
    account_required: 'Create a free account or sign in, and the pilot code turns Pro on.',
    paid_pro: 'You already pay for Pro, so the pilot code was not used — your plan is unchanged.',
    already_pro_longer: 'Your Pro already runs past the pilot’s end, so the code was not used.',
    session_required: 'Sign in again to use the pilot code — it is kept for your next sign-in.',
    unavailable: 'The pilot code could not be checked right now. It is kept; reload the page to try again.',
  },
  tr: {
    ok: (day, org) => `Pro ${day} tarihine kadar açık — ${org} katkısıyla.`,
    yourProgram: 'programınız',
    not_found: 'Bu pilot kodu bulunamadı. Size gönderilen bağlantıyı kontrol edin.',
    expired: 'Bu pilot kodu kapandı. Programınızdan yeni bir bağlantı isteyin.',
    already_redeemed: 'Bu hesap bu pilot kodunu zaten kullandı.',
    full: 'Bu pilot kodundaki tüm yerler doldu. Programınıza ek yer sorun.',
    account_required: 'Ücretsiz bir hesap açın ya da giriş yapın; pilot kodu Pro’yu açar.',
    paid_pro: 'Pro için zaten ödeme yapıyorsunuz; pilot kodu kullanılmadı, planınız aynı.',
    already_pro_longer: 'Pro’nuz pilotun bitişinden daha uzun sürüyor; kod kullanılmadı.',
    session_required: 'Pilot kodunu kullanmak için yeniden giriş yapın — kod bir sonraki girişiniz için saklandı.',
    unavailable: 'Pilot kodu şu anda kontrol edilemedi. Kod saklandı; denemek için sayfayı yenileyin.',
  },
};

/** The one line shown after an answer: { tone: 'ok'|'info', text }. */
export function pilotResultLine(result, lang = 'en') {
  const L = LINES[lang] || LINES.en;
  if (result && result.ok === true) {
    return { tone: 'ok', text: L.ok(formatDay(result.proExpiry, lang), result.org || L.yourProgram) };
  }
  const reason = result && PILOT_REASONS.includes(result.reason) ? result.reason : 'unavailable';
  return { tone: 'info', text: L[reason] };
}
