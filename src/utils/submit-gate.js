// One grading per Submit (live QA on production, 2026-12-08).
//
// A quick double Submit on a challenge — a real double tap on the mobile
// bottom-bar Submit at 375 px, or two clicks ~30 ms apart at 1366 — graded
// twice and wrote TWO attempt rows into `challengeAttempts`. Grading is
// synchronous, so the second click runs after the first has finished: an
// in-flight flag cleared at the end of grading never sees it. The gate keeps
// the last admitted Submit and moves its time to the end of grading, so a
// Submit of the SAME query on the SAME challenge inside `windowMs` of that
// end is dropped (a slow grade does not eat the window). An edited query, another
// challenge, or a Submit after the window grades as always.
//
// `challengeAttempts` feeds skill-calc's provenance/corroboration, the error
// patterns, the recommender and the metrics — a duplicate row is a fake
// second attempt in all of them.

export const SUBMIT_DEDUPE_MS = 1500;

export function createSubmitGate(windowMs = SUBMIT_DEDUPE_MS) {
  let last = null;
  return {
    // true → grade this Submit; false → a duplicate, do nothing.
    admit(challengeId, query, now) {
      const q = String(query ?? '');
      if (last && last.challengeId === challengeId && last.query === q
        && now >= last.at && now - last.at < windowMs) return false;
      last = { challengeId, query: q, at: now };
      return true;
    },
    // Grading ended (success, wrong or error): the window runs from here.
    settle(now) {
      if (last) last.at = now;
    },
    // The verdict left the screen (Run, a reopened challenge): the next
    // Submit is a new act, even with the same query inside the window.
    reset() {
      last = null;
    },
  };
}
