// The first challenge's banner runs the query — `firstRunBannerRun`, a
// desktop A/B (builder, 2026-12-07; target: open → first run, the leak B1
// ranks first and D2's W50 scorecard says got no builder tokens).
//
// ── What was measured (30 days to 2026-12-06, first session = 2 h from the
// person's first app open, fleet README step 2 human filter) ────────────────
// 659 new people; 568 opened a challenge in their first session; 253 (44.5%)
// ran it, 236 (41.5%) inside 10 minutes. The largest single group is #91 on a
// desktop screen: 233 first opens, 113 ran (48.5%). #91 opens with its whole
// answer already in the editor (ZERO_SQL_FIRST_QUERY), and it sits outside
// every running open → run test: `runnableStarter` skips #91 by design,
// `companyDirectOpen` opens a company question, `mobileRunBar` is phones.
// On #91 the editor is full and Run is one press away, but:
//   - at 1366×768 the Run button sits at y = 920, below the first screen; 206
//     of the 233 desktop openers (88%) had a window under 960 px tall;
//   - the only button on the first screen is "Start writing →", which scrolls
//     to the editor. 22 of 233 pressed it (16 ran); the query it asks them to
//     write is already written;
//   - of the 120 desktop #91 non-runners, the 41 with a `challenge_left`
//     row typed 0 characters, opened 0 hints and left after a median 11.8 s.
//
// ── The test ────────────────────────────────────────────────────────────────
// Behind `firstRunBannerRun` (off by default). Population: a DESKTOP screen
// (innerWidth ≥ 1024 and a fine pointer, `isDesktopScreen` — the phones'
// open → first-run cell is full) and an open of #91 that places the prefilled
// query (no solve yet, no saved draft), while the first-run banner renders for
// it and #91 has not already run in this page session. Arm by aid, assigned
// once per browser at the first such open (decided on the render after it),
// written once as `first_run_banner_run_assigned {arm, test, challengeId,
// viewport}`.
//   control — today: "Start writing →" scrolls to the editor.
//   run     — while the editor still holds the prefilled query and nothing has
//             been run on this open, the banner's button reads "Run this
//             query" and runs it in place (the same handler as the Run
//             button), then scrolls to the editor and its output.
// Grading is untouched: running is never a solve; Submit still grades.
// Metric: `first_run_banner_run_split` (docs/agent/metrics.md).
//
// Pure and import-free.

export const FIRST_RUN_BANNER_RUN_TEST_ID = 'first_run_banner_run_v1';
export const FIRST_RUN_BANNER_RUN_ARMS = ['control', 'run'];
export const FIRST_RUN_BANNER_RUN_KEY = 'sqlquest_first_run_banner_run_v1';
// The challenge that opens with its query already written for a zero-solve
// person (app.jsx: ZERO_SQL_FIRST_QUERY on #91).
export const FIRST_RUN_BANNER_RUN_CHALLENGE_ID = 91;
export const FIRST_RUN_BANNER_RUN_LABEL = 'Run this query';

/**
 * The arm for an aid. FNV-style hash salted with this test's id PLUS the
 * murmur3 finalizer (the construction of `companyAskArm`). Without the
 * finalizer the low bit is the parity of the characters' sum, and a two-arm
 * `% 2` would mirror every other two-arm test (CLAUDE.md, A/B hash trap).
 */
export function firstRunBannerRunArm(aid) {
  let h = 2166136261;
  const s = `${String(aid)}:${FIRST_RUN_BANNER_RUN_TEST_ID}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return FIRST_RUN_BANNER_RUN_ARMS[(h >>> 0) % FIRST_RUN_BANNER_RUN_ARMS.length];
}

/** SQL reduced for comparison: whitespace collapsed, trailing semicolons dropped. */
function squash(sql) {
  return String(sql || '').replace(/\s+/g, ' ').trim().replace(/;+\s*$/, '').trim();
}

/** The editor still holds the prefilled query (whitespace and a final `;` aside). */
export function isUntouchedPrefill(query, prefill) {
  if (typeof prefill !== 'string' || !prefill.trim()) return false;
  return typeof query === 'string' && squash(query) === squash(prefill);
}

/**
 * Is this open in the population?
 *   challengeId    — #91 only
 *   savedQuery     — no saved draft (the branch in openChallenge that places
 *                    the prefilled query)
 *   solvedCount    — no solve yet
 *   bannerShown    — the first-run banner renders for this open
 *                    (showFirstRunSimpleShell && !pathUi.active). Without it a
 *                    person is assigned who can never see a difference:
 *                    lesson-first, list / interview deep links, hired, path arms
 *                    (review of #601, item 1).
 *   ranThisSession — #91 already ran earlier in this page session; that person
 *                    has met the step under test, so a reopen is not assigned
 *                    (review of #601, minor 6).
 */
export function isPrefilledFirstOpen({ challengeId = null, savedQuery = '', solvedCount = 0, bannerShown = false, ranThisSession = false } = {}) {
  if (Number(challengeId) !== FIRST_RUN_BANNER_RUN_CHALLENGE_ID) return false;
  if (solvedCount !== 0) return false;
  if (bannerShown !== true) return false;
  if (ranThisSession === true) return false;
  return !(typeof savedQuery === 'string' && savedQuery.trim());
}

/** The stored record, or an empty one. */
export function normalizeFirstRunBannerRunRecord(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  return { arm: FIRST_RUN_BANNER_RUN_ARMS.includes(r.arm) ? r.arm : null };
}

/**
 * What to do at a challenge open.
 *   flagOn    — `firstRunBannerRun` === true (and no tournament challenger
 *               supersedes today's first screen)
 *   desktop   — isDesktopScreen(...) right now
 *   eligible  — isPrefilledFirstOpen(...) for this open
 *   stored    — the parsed localStorage record, or null
 *   aid       — the anon id
 * Returns { arm, assign, show }:
 *   arm    — the person's arm (stored, or assigned now), or null
 *   assign — write the record and fire `first_run_banner_run_assigned` now
 *   show   — the banner offers "Run this query" on this open
 * Sticky: an arm on record is kept and never re-announced. Nobody is assigned
 * outside the population; flag off, nothing happens and the record is left
 * alone.
 */
export function firstRunBannerRunDecision({ flagOn = false, desktop = false, eligible = false, stored = null, aid = null } = {}) {
  if (!flagOn) return { arm: null, assign: false, show: false };
  const inPopulation = desktop === true && eligible === true;
  const rec = normalizeFirstRunBannerRunRecord(stored);
  if (rec.arm) return { arm: rec.arm, assign: false, show: rec.arm === 'run' && inPopulation };
  if (!inPopulation || !aid) return { arm: null, assign: false, show: false };
  const arm = firstRunBannerRunArm(aid);
  return { arm, assign: true, show: arm === 'run' };
}

/**
 * Does the banner show "Run this query" right now? Only on the open that
 * offered it, while the editor still holds the prefill and nothing has been
 * run (no columns, no error) — after that the banner is today's.
 */
export function showBannerRun({ offered = false, query = '', prefill = '', hasResult = false } = {}) {
  return offered === true && hasResult !== true && isUntouchedPrefill(query, prefill);
}
