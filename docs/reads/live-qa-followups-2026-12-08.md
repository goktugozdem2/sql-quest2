# Live QA — the interviewer's follow-up on 362, 2026-12-08 (A2, laptop)

A focused walk of the dark feature `challengeFollowUps` (#605, bundle committed in #606) on production, through the flag-override preview, before its flip. origin/main was 56f63e33 (#606).

**What is live (read 00:22 UTC):**
- `/app/` serves `app.js?v=03351a45`. The bundle carries the `/follow-ups.js` loader.
- `https://sqlquest.app/follow-ups.js` answers 200 (8,286 bytes; 4,052 bytes transferred, compressed).
- `challengeFollowUps` is `false` in the shipped flags, so nobody gets the card without the override.

**The override, confirmed:**
- The key is exactly `ff_features_challengeFollowUps=true`, on the **`/app/` URL**. `FF.loadURLOverrides()` (src/data/feature-flags.js:888) reads `location.search` of the page it runs on. It is not stored, so a later `/app/` load without it reads `false` again.
- It is case-sensitive. `ff_features_challengefollowups=true` set a new key, `challengefollowups: true`, and left `challengeFollowUps` `false` (read in the browser).
- The "a missing key reads TRUE" trap (`FF.isEnabled … ?? true`) does not apply here. The key exists (`false`), and the app reads it through `ftbFlag`, which requires `=== true` (src/app.jsx:12223).

**How the walk ran:**
- The in-app Browser pane on https://sqlquest.app, 00:23–00:31 UTC.
- Six fresh guests. Each started on `/robots.txt` with storage cleared and its aid set:

  | Aid | Width | Flag | Free-quota arm | Path |
  |---|---|---|---|---|
  | `a2a21208…0006` | 1366×900 | on | quota | solve → unchanged → step 1 wrong, right → step 2 wrong, right → done |
  | `a2a21208…0007` | 375×812 | on | quota | solve → unchanged → step 1 wrong, right → **Skip at step 2** → Submit grades 362 |
  | `a2a21208…0008` | 375×812 | on | quota | solve → step 1 right → step 2 wrong, right → done |
  | `a2a21208…0003` | 1366×900 | on | holdout | solve → **Skip at step 1** → Submit grades 362 |
  | `a2a21208…0004` | 1366×900 | **off** | holdout | solve only |
  | `a2a21208…0005` | 375×812 | **off** | holdout | solve only |

- `…0001` and an early `…0006` opened 362 and solved nothing. A storage clear went wrong on the early `…0006`, so it was redone clean.
- `…0008` has one extra wrong 362 attempt. A scripted Submit fired before the editor's state had settled. That is a walk artefact, not app behaviour.
- Answers were picked from the reference and the wrong answers `tests/challenge-follow-ups.test.js` pins. At least one "written another way" right answer was used per step: HAVING in the other order, and `substr` for the month with the merchant picked by id.
- "Just exploring" answered the first-solve intent question. There was no sign-in, no Pro modal, no checkout and no tutor call. Storage was cleared at the end, and the viewport was reset to desktop.
- Smoke was not run: this was a single-feature walk.

## Results

| # | Check | 1366 | 375 |
|---|---|---|---|
| 1 | `/follow-ups.js` loads only after a correct 362 Submit with the flag on; the card appears under the result | PASS | PASS |
| 2 | Re-Submit of the unchanged solving query shows "Change your query…", with no grading | PASS | PASS |
| 3 | Step 1: wrong → "Not yet." + diagnosis; right → the card moves to 2 of 2 | PASS | PASS |
| 4 | Step 2: the $250 minimum kept fails; right passes; completion shows | PASS | PASS |
| 5 | Skip: the card closes and Submit grades 362 again | PASS (step 1) | PASS (step 2) |
| 6 | XP, solved count and free-quota counter do not move during the follow-ups | PASS | PASS |
| 7 | Flag off: a correct 362 Submit shows no card and loads no `/follow-ups.js` | PASS | PASS |
| 8 | No console errors; the card adds no accent | PASS | PASS (see note) |

### Detail

**1. Lazy load.**
- Before Submit:
  - no `follow-ups` resource entry;
  - no `<script>` for it;
  - `window.SQLQuestFollowUps` undefined.
- After the correct Submit:
  - one GET `/follow-ups.js` → 200, the first time; 304 on the later guests;
  - the card `[data-testid="challenge-follow-up"]` renders under the "✅ Accepted!" panel.
- A **wrong** 362 Submit (`…0008`'s artefact) loaded nothing.
- Card copy, step 1: eyebrow "FOLLOW-UP FROM THE INTERVIEWER", "1 of 2", the Risk prompt, then "Keep your query in the editor and change it for this. A follow-up is practice: it adds no solve and no XP."
- Card box:
  - 1366: x 55 → 882;
  - 375: x 16 → 359, and no unclipped element past 375. The tables scroll inside themselves.

**2. Unchanged query.**
- Both through the main Submit (1366) and the card's "Submit follow-up" (375), the card shows "Change your query for the follow-up: this is the one already graded."
- No event was sent (fetch log on `…0007`).
- No attempt was recorded, and "Your Output" did not change.

**3. Step 1 wrong.** Two different wrong answers, each with its own sentence:

| Wrong answer | Width | Line | Hint |
|---|---|---|---|
| `AND c.amount >= 250` in WHERE | 1366 | "Not yet. Wrong number of rows — expected 7, got 1" | "You are missing rows: one of your WHERE / HAVING conditions is stricter than the question." |
| `HAVING SUM(c.amount) >= 250` replacing the count | 375 | "…expected 7, got 8" | "You returned too many rows: add the condition the question states, or DISTINCT if duplicates are the extra ones." |

- "Not yet." is `#FF6B6B` (`--error`).
- "Your Output" shows the follow-up's own rows (1 row; 8 rows).
- "Expected Output" stays hidden while a step is open.
- The right answer, via the main Submit at 1366 and the card's button at 375, moves the card to "2 of 2". It shows "**Correct.** Right: a volume rule… Copperleaf Books now leads at 25%." (`#4ADE80`) above the step-2 prompt.

**4. Step 2.**

| Answer | Width | Result |
|---|---|---|
| `HAVING SUM(c.amount) >= 250` | 1366 | "Not yet. Wrong number of rows — expected 3, got 1" |
| `HAVING COUNT(*) >= 5 AND SUM(c.amount) >= 250` | 375 | "Not yet. Wrong number of rows — expected 3, got 1" |
| right, `strftime` | 1366 | passes: "Your Output (3 rows)" 2026-09 8/0/0, 2026-10 7/0/0, 2026-11 8/2/25 |
| right, `substr` + merchant by id, via the main Submit | 375 | passes |

- Completion: "Correct. November. September and October had no disputes on 15 charges; November has 2 on 8. Say it that way: … before calling the merchant risky." Below it: "Both follow-ups done. A follow-up is practice: it adds no solve and no XP."
- The step counter and both buttons are gone.

**5. Skip.**

| Guest | Skipped at | Then |
|---|---|---|
| `…0003` (1366) | step 1 | The card disappeared and "Expected Output" came back. The unchanged solving query was graded by 362 ("✅ Accepted!", a correct attempt row, no XP change). The step-1 answer was then graded **by 362**: "❌ Wrong Answer — expected 9, got 7". The card did not reopen after the correct re-solve. |
| `…0007` (375) | step 2 | The step-1 answer in the editor was graded by 362: "❌ Wrong Answer, expected 9, got 7", recorded as a 362 attempt. That is correct: the follow-up is closed. |

- Skip sends no event (see observation E).

**6. No solve, no XP, no quota.** Read from the guest record in `localStorage`, the header and the profile, before the first follow-up Submit and after the last:

| Guest | XP | Solved | 362 attempts | Free-quota counter | Profile |
|---|---|---|---|---|---|
| `…0006` | 260 → 260 | [362] → [362] | 1 → 1 | "Solved: 1/347 · 1 of 10 free solves used" after the follow-ups | "260 XP · Silver", Solved 1 |
| `…0007` | 260 → 260 | 1 → 1 | 1 → 1 (until Skip) | "1 of 10 free solves used" | — |
| `…0008` | 300 → 300 | 1 → 1 | 2 → 2 | — | — |

- The header for `…0006` read "🥈 Silver 1 | | 260" throughout.
- The "1" in the counter is 362's own solve. The counter is `min(solvedChallenges.size, 10)` (src/app.jsx:39885), and `solvedChallenges` never moved.

**7. Flag off.**
- `…0004` (1366) and `…0005` (375) opened `/app/?challenge=362` with no override. `FEATURE_FLAGS.features.challengeFollowUps` read `false`.
- Each got a correct Submit with "✅ Accepted!", and no card.
- `window.SQLQuestFollowUps` stayed undefined, with 0 `follow-ups` resource entries.
- Across the whole session the network log holds exactly four `/follow-ups.js` GETs, one per flag-on guest that solved.

**8. Console and colour.**
- 0 console errors on every flag-on and flag-off page.
- One page load (`…0008`) logged three "Failed to load resource: net::ERR_CONNECTION_RESET / REFUSED" on cross-origin requests. The pane does not record which, and the other five loads did not repeat them. They are not attributed to this feature.
- The card's colours are all DESIGN.md tokens: `#16181F` surface, `#2A2E38` border, `#8A8E99` muted, `#F2F0EA` text, `#1F222B` button, `#4ADE80` success, `#FF6B6B` error. There is no `#FFE34D` in the card.
- The only accent on screen is on the primary CTAs, which predate the feature: Submit and "Next challenge →".
- Note: the first-solve "Nice! Want a quick tour" banner above the card has a `rgb(253, 224, 71)` title (Tailwind yellow-300). That is not a DESIGN.md colour, but it predates the feature and shows with the flag off too (observation F).

**Events seen** (`…0007`, `pro_events` POST bodies captured in the page):
- On the solve: `challenge_solved`, `first_challenge_solved`, `followup_shown {362, step 1}`.
- The unchanged query sent nothing.
- The wrong answer sent `followup_submitted`.
- The right answer sent `followup_submitted`, `followup_completed` and `followup_shown {step 2}`.
- Skip sent nothing.

## Defects

**1. The follow-up's verdict lands off-screen when the person uses the main Submit.**
- Severity: UX, the main path.
- What happens:
  - While a step is open, the yellow Submit under the editor grades the follow-up (src/app.jsx:25666).
  - The answer appears only in the card, which sits below 362's "✅ Accepted!" panel and the tour banner.
  - The post-Submit scroll (src/app.jsx:8419–8432) is anchored to `challenge-result-anchor` (src/app.jsx:41138), the 362 verdict, which is already on screen. So it does not move.
  - What the person sees after pressing Submit is the old "✅ Accepted! … +60 XP", unchanged.
- Reproduced twice:
  - **1366×900**: unchanged-query Submit. The notice sat at y 926–946 in a 900 px viewport, with the card top at 813.
  - **375×812**: the right step-1 answer via the inline Submit. The card top sat at 855 in an 812 px viewport, with nothing of the card visible. Screenshots are kept out of the repo.
- At 375 the fixed bottom Run/Submit bar helps a person who has already scrolled to the card.
- Proposed fix, behind the same flag: when `isFollowUpOpen()` routes a Submit, scroll the card into view; the same "only if off-screen, only down" rule fits. Pin it with a source guard in `tests/challenge-follow-ups.test.js`.

**2. Step 1's `followup_shown` carries a stale `solvedCount` / `attemptCount`.**
- Severity: measurement, low.
- On `…0007`, `challenge_solved` sent `solvedCount: 1`, but `followup_shown {step 1}`, sent a moment later, carried `solvedCount: 0, attemptCount: 0`.
- Why: `openFollowUpAfterSolve` hands the bundle `trackActivationEvent` from the Submit's render closure (src/app.jsx:25492). The tracker stamps `solvedChallenges.size` / `challengeAttempts.length` from that closure (src/app.jsx:7544–7545).
- `followup_reach` does not read these fields, but a later read splitting by solves would be wrong.
- Fix: pass `(...a) => trackActivationEventRef.current(...a)` (the ref at src/app.jsx:7577).

**3. Skip is a 24×16 px target at 375.**
- Severity: accessibility, low.
- Skip is `text-xs underline` with no padding (src/follow-ups/entry.jsx:95).
- At 375 its box measured 24.4 × 16 px, beside a 34 px-tall "Submit follow-up". That is well under a 44 px touch target.
- Fix: padding (e.g. `px-2 py-2`) or a min-height. It lives in the lazy bundle only.

## Copy that reads wrong

- **"Correct. Right: a volume rule is…"**: the card prints "Correct." (src/follow-ups/entry.jsx, `copy.correct`) and step 1's `done` line opens with "Right:" (src/data/challenge-follow-ups.js:28), so the person reads "Correct. Right:". Drop "Right: " from `done` (and "Doğru: " from `done_tr`, which doubles "Doğru. Doğru:" the same way).
- **"Copperleaf Books now leads at 25%." twice in a row.** Step 1's `done` ends with it and step 2's `ask` (src/data/challenge-follow-ups.js:37) opens with it, one line below. Start step 2 at "Is that new?", or end step 1's `done` at "…Pixelvault drop out." The test that binds `done` numbers to rows allows either.
- **Two verdicts at once.** "✅ Accepted! Your solution is correct. +60 XP" stays above the card while the card says "Not yet." for a follow-up answer, and the main button still reads "Submit". Defect 1's scroll would put the right verdict in view. Whether the button should read "Submit follow-up" while a step is open is a design call.

## Observations (not defects; no fix in this PR)

**A. The first-solve intent question opens over the card.** "One quick question" (interview / job-ready / learning / Just exploring) opens on the first solve for a guest with no intent. At 375 it fully covers the card. That is expected, and the card is there after an answer. It is worth knowing for `followup_reach`: on a first solve the card is shown (`followup_shown` fires) before the person can see it.

**B. After completion, 362's "Expected Output (9 rows)" returns** directly under the follow-up's "Your Output (3 rows)". The two tables answer different questions. Minor; the card says "Both follow-ups done."

**C. A re-solve after Skip or completion does not reopen the card** (`startFollowUp` returns null while this challenge's state exists). Reopening the challenge resets it, as metrics.md's `followup_reach` already says ("count people, not rows").

**D. The 362 solve itself uses one of the ten free solves.** That is by design and predates the feature.

**E. Skip sends no event.** `followup_reach` counts shown → submitted → completed. A person who skips looks the same as one who left. If the read lands UNREADABLE, a `followup_skipped` event is the cheapest way to tell the two apart.

**F. Outside this feature.**
- The tour banner's title colour (`#FDE047`) is not in DESIGN.md.
- The profile reads "keep your 260 XP and 1 solved challenges" (plural with 1).
- Both predate #605 and show with the flag off.

## Verdict for the flip

Every check passes at both widths. The isolation that #605 asked a human to look at holds in the live bundle: no attempt, solve, XP, streak or quota moves during either step, and Skip hands Submit back to 362. **Defect 1** is the one to fix before the flip; it is what a person meets on the main path. Defects 2–3 and the two copy lines are small and can ride the same PR. Everything is behind the flag, so none of it touches anyone today.

## FOUNDER

- Nothing needs you for this walk. The flip itself is flag-queue row 29 (not a money flag) and goes through its own decision row.
