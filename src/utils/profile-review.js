// LinkedIn profile fit review — the browser's pure half (2026-12-10, flag
// `profileFitReview`, dark). Bundled into public/profile-review.js only
// (src/profile-review/entry.jsx), never app.js.
//
// Spec: get-hired design doc r2, founder-approved 2026-12-10; FB-2026-12-10-2
// (a live-mock candidate: applying, no callbacks; called the idea helpful).
// The server half is supabase/functions/_shared/profile-review.ts — the caps,
// the target rule and the statuses are imported from it, so the two cannot
// drift. tests/profile-review.test.js.
//
// What lives here:
//   * the request (headers bound to the function's CORS list; never throws)
//   * the device store: results stay in this browser only, last 3 per
//     account (spec r2 fix 2: never users.data — that blob is anon-saved,
//     merged and loaded everywhere)
//   * the "Proven on SQL Quest" line, built from the person's own Skillmap
//     and solve count — never sent to or written by the model
//   * event payloads: never profile text, never a per-area score
import {
  PROFILE_MAX_CHARS, JD_MAX_CHARS, PROFILE_MIN_CHARS, MONTHLY_LIMIT, AREAS, PROFILE_REVIEW_STATUSES,
  cleanText, resolveTarget,
} from '../../supabase/functions/_shared/profile-review.ts';

export { PROFILE_MAX_CHARS, JD_MAX_CHARS, PROFILE_MIN_CHARS, MONTHLY_LIMIT, AREAS, PROFILE_REVIEW_STATUSES, resolveTarget };

export const PROFILE_REVIEW_EVENTS = {
  opened: 'profile_review_opened',
  submitted: 'profile_review_submitted',
  completed: 'profile_review_completed',
  failed: 'profile_review_failed',
  locked: 'profile_review_locked',
};

// Only the headers on profile-review's Access-Control-Allow-Headers.
export const PROFILE_REVIEW_HEADERS = ['Content-Type', 'apikey', 'Authorization'];
export function profileReviewHeaders(anonKey) {
  return { 'Content-Type': 'application/json', apikey: anonKey, Authorization: `Bearer ${anonKey}` };
}

// Checked before anything is sent: the same rules the server applies, so a
// refusal costs no request and no quota.
export function precheck({ profile, jd, target }) {
  const p = cleanText(profile, PROFILE_MAX_CHARS);
  if (p.text.length < PROFILE_MIN_CHARS) return { ok: false, reason: 'too_short' };
  const j = cleanText(jd, JD_MAX_CHARS);
  const t = target || {};
  if (!resolveTarget({ company: t.company, role: t.role, jd: j.text, intakeRole: t.intakeRole, askedRole: t.askedRole })) {
    return { ok: false, reason: 'no_target' };
  }
  return { ok: true, profileCut: p.cut, jdCut: j.cut };
}

/** POST the review. Never throws; a network failure is reason 'unavailable'. */
export async function requestReview({ fetchImpl, endpoint, anonKey, username, token, profile, jd, target, lang }) {
  try {
    const r = await fetchImpl(endpoint, {
      method: 'POST',
      headers: profileReviewHeaders(anonKey),
      body: JSON.stringify({ username, token: token || '', profile, jd: jd || '', target: target || {}, lang: lang === 'tr' ? 'tr' : 'en' }),
    });
    let j = null;
    try { j = await r.json(); } catch { j = null; }
    if (j && j.ok === true && j.result && j.result.scores) {
      return { ok: true, result: j.result, used: j.used, limit: j.limit, profileCut: !!j.profileCut, jdCut: !!j.jdCut };
    }
    const reason = j && PROFILE_REVIEW_STATUSES.includes(j.error) ? j.error : 'unavailable';
    return { ok: false, reason, used: j && j.used, limit: j && j.limit };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

// ── The device store ────────────────────────────────────────────────────
export const PROFILE_REVIEWS_KEY = 'sqlquest_profile_reviews_v1';
export const PROFILE_REVIEWS_KEEP = 3;

export function readReviews(storage, username) {
  try {
    const all = JSON.parse((storage && storage.getItem(PROFILE_REVIEWS_KEY)) || '{}');
    const list = all && Array.isArray(all[username]) ? all[username] : [];
    return list.filter(r => r && r.result && r.result.scores);
  } catch { return []; }
}

// Newest first, at most 3, for this account only. Stores the result, the
// target label and the date — never the profile text.
export function saveReview(storage, username, entry) {
  try {
    const all = JSON.parse((storage && storage.getItem(PROFILE_REVIEWS_KEY)) || '{}') || {};
    const list = [entry, ...readReviews(storage, username)].slice(0, PROFILE_REVIEWS_KEEP);
    all[username] = list;
    storage.setItem(PROFILE_REVIEWS_KEY, JSON.stringify(all));
    return list;
  } catch { return null; }
}

// ── What the review is measured against ────────────────────────────────
// prepTarget company + the intake/mentor role; the asked role only when
// neither exists. The date is never sent.
export function targetFrom({ prepTarget, intakeRole, askedRole }) {
  const role = typeof intakeRole === 'string' ? intakeRole.replace(/_/g, ' ') : '';
  const company = (prepTarget && typeof prepTarget.company === 'string' && prepTarget.company) || undefined;
  return {
    company,
    role: company && role ? role : undefined,
    intakeRole: role || undefined,
    askedRole: (typeof askedRole === 'string' && askedRole.trim()) || undefined,
  };
}

export function targetLabel(target, lang) {
  const t = target || {};
  const role = t.role || t.intakeRole || t.askedRole || '';
  if (t.company && role) return lang === 'tr' ? `${t.company} — ${role}` : `${role} at ${t.company}`;
  return t.company || role || (lang === 'tr' ? 'ilandaki rol' : 'the role in the job description');
}

// ── "Proven on SQL Quest" — from the person's own record only ──────────
// skillLevels: the 9 canonical skills → 0-100. Lists up to 3 skills at 60+,
// strongest first, and the challenge solve count (solved challenges only —
// not mock answers, so "challenges solved" is literal). Null when there is nothing to prove
// (no solves): the card then says nothing rather than something empty.
export function provenLine({ skillLevels, solvedCount }, lang) {
  const n = Number(solvedCount) || 0;
  if (n <= 0) return null;
  const top = Object.entries(skillLevels || {})
    .filter(([, v]) => Number.isFinite(Number(v)) && Number(v) >= 60)
    .sort((a, b) => Number(b[1]) - Number(a[1]) || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([k, v]) => `${k} ${Math.round(Number(v))}`);
  if (lang === 'tr') return `SQL Quest'te kanıtlı: ${n} challenge çözüldü${top.length ? `; Skillmap: ${top.join(', ')}` : ''}.`;
  return `Proven on SQL Quest: ${n} challenges solved${top.length ? `; Skillmap ${top.join(', ')}` : ''}.`;
}

// ── Event payloads ─────────────────────────────────────────────────────
export function scoreBand(scores) {
  const vals = AREAS.map(a => Number(scores && scores[a])).filter(Number.isFinite);
  if (!vals.length) return null;
  const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
  return avg < 40 ? 'low' : avg < 70 ? 'mid' : 'high';
}
export const submittedPayload = ({ jd, source, targetSource }) => ({ hasJd: !!(jd && String(jd).trim()), source: source === 'pdf' ? 'pdf' : 'text', targetSource: targetSource || null });
export const completedPayload = (result, used) => ({ gaps: (result && result.gaps && result.gaps.length) || 0, scoreBand: scoreBand(result && result.scores), used: Number.isFinite(used) ? used : null });
export const failedPayload = (reason) => ({ reason: PROFILE_REVIEW_STATUSES.includes(reason) || reason === 'pdf_unreadable' ? reason : 'unavailable' });

// ── PDF: LinkedIn's own "Save to PDF" ──────────────────────────────────
// pdf.js loads from the CDN the app already uses (cdnjs), only when a PDF is
// chosen. A scanned PDF yields no text → 'pdf_unreadable' (the form offers
// paste); no request is made and no quota taken.
export const PDFJS_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
// cdnjs's own SRI for that file (api.cdnjs.com, 2026-12-10), like every CDN tag in src/app.html.
export const PDFJS_SRI = 'sha512-q+4liFwdPC/bNdhUpZx6aXDx/h77yEQtn4I1slHydcbZK34nLaR3cAeYSJshoxIOq3mjEf7xJE8YWIUHMn+oCQ==';
export const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
export const PDF_MAX_BYTES = 5 * 1024 * 1024;

export async function pdfTextFrom(pdfjs, bytes) {
  // isEvalSupported: false — the documented mitigation for CVE-2024-4367 in
  // pdf.js 3.x (review of #656); text extraction never needs eval.
  const doc = await pdfjs.getDocument({ data: bytes, isEvalSupported: false }).promise;
  const pages = [];
  for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    pages.push(tc.items.map(it => (it && typeof it.str === 'string' ? it.str : '')).join(' '));
  }
  return pages.join('\n').replace(/[ \t]+/g, ' ').trim();
}
