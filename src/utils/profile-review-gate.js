// LinkedIn profile fit review — the only part in app.js (flag
// `profileFitReview`, dark, 2026-12-10). Everything else — the form, the
// PDF reading, the call, the result card — is the lazy bundle
// public/profile-review.js (src/profile-review/entry.jsx), injected only when
// the Interview tab opens with the flag on for a signed-in account. Flag off
// or a guest: no load, no byte. Import-free, so it costs app.js a few dozen
// bytes. Spec: get-hired design doc r2 (founder-approved 2026-12-10).

export const PROFILE_REVIEW_FLAG = 'profileFitReview';
export const PROFILE_REVIEW_SRC = '/profile-review.js';
export const PROFILE_REVIEW_GLOBAL = 'SQLQuestProfileReview';

// Load the bundle? Only on the Interview tab, flag exactly true, a
// registered account (a guest has no session token, so the server would
// refuse it — no reason to ship them the bundle).
export function profileReviewWanted({ flagOn = false, activeTab = null, isGuest = true, username = null } = {}) {
  return flagOn === true && activeTab === 'trials' && !isGuest && typeof username === 'string' && username !== '' && !username.startsWith('guest_');
}
