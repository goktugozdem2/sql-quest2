# Fleet scorecard — 2026-W50 (D2 retro, Monday 2026-12-07)

**Window:** 2026-11-30 00:00 → 2026-12-07 00:00 UTC (ISO week W49). It
starts where the W49 file (#481) stopped. The file is named for the Monday
it is written, as the last two were.

**Sources:**
- `gh`: 110 PRs merged in the window, 27 open at its end (31 on 12-07), 110 `CI` runs and
  120 `Deploy (production)` runs on `main`.
- The laptop run log `~/.claude/sqlquest-fleet/state.json`: 100 runs dated
  11-30 → 12-06. Its summaries carry customer names, so nothing was copied
  from it word for word.
- The repo run ledger `runs/2026-11.jsonl` + `runs/2026-12.jsonl` (36 lines
  in the window).
- The Supabase MCP, read-only, 2026-12-07 ~06:00–07:30 UTC:
  - Query 1 and Query 3 of `scripts/scorecard-weekly.sql`, as written;
  - three ad hoc reads on the same exclusion block (the five numbers below,
    six-solvers / 30 d, the hint pairs).
  - **Check:** the ad hoc block gives the same new openers as Query 1 for
    W47 / W48 / W49 (148 / 165 / 203). It also reproduces last week's W47
    `first_solve_10m` (30 / 148) and `second_session_7d` (18 / 148)
    exactly.

**Same model family.** D2, A1, A0 and every author share one model family,
so the rule-6d sample in §6 and the review counts share its blind spots.

---

## The three lines for the founder

1. **Shipped:** 110 PRs merged (40 with code, 70 docs-only), 0 reverts.
   These went live:
   - **Stripe became the third interview-prep member** (#549 set, #552
     free three, #554 flip, #556 and #561 copy fixes);
   - the 6-solve ask names the company (`companyMilestoneCopy` on, #495);
   - the app bundle dropped 436 → 416 kB (#440, #569);
   - the email send-log cap fix (#480) and the streak-hour fix (#546, not
     yet deployed);
   - the "hired" confirm fix (#575, #577), the same day a payer's reply
     showed one press had set it.

   Built dark: `indiaPayNow`, pilot seat codes, `proWelcomeStep`, the
   interview debrief.
2. **Moved:** **money, a little**. The week had 2 first charges after 6
   weeks with at most one: a $29 monthly after a trial (12-02), and a $9
   India monthly bought again by a returning payer (12-04). There was also
   1 renewal (the 11-02 monthly, 12-03) and 3 trials started.
   - Payers / 30 d is **3**.
   - Webhook-backed paying subscribers are **6**, at **$87.58 MRR** (last
     week 4, $49.58).
   - New six-solvers per week went 20 → 27, and `first_solve_10m` went
     24.2% → 26.6%. Every activation number moved up and every move is
     inside noise (p ≥ 0.47).
3. **Needs you:** in order of payer impact:
   - **(a) 12-10:** the US annual trial's day-7 charge (~14:30 UTC) is
     the only way the 12-10 checkpoint reaches 4 without a new purchase.
     Nothing to do but watch it, and read Stripe if it fails.
   - **(b) The A3-2 email index** (production SQL, waiting since 11-23).
     It has now timed out on **10 real sign-ups**.
   - **(c) The $29 renewal in retry** (3 failed attempts, last on 12-05;
     next attempt 12-11). Send the hosted invoice link (A3-10). Also
     answer the past-due payer who asked to cancel (E1, 12-06).
   - **(d) Deploy `streak-reminder`** (#546 merged 12-04; 3 of 5 sends
     went at the wrong hour on 12-05). The other deploys come after it:
     `create-checkout-session` before `indiaPayNow` flips.
   - **(e) #454** (webhook rows named), held under rule 6d. It is 9 days
     old.

---

## 1. The five numbers

Week = Monday 11-30 → Sunday 12-06. Human people on the full exclusion
block of `scorecard-weekly.sql`. Last week's figures are **re-read today**:
two moved by one, from late rows (`first_solve_10m` 39 → 40,
`hint_to_solve` 105 → 106).

| Number | This week | Last week (re-read) | p |
|---|---|---|---|
| `first_solve_10m` (new openers of the week) | **26.6%** (54 / 203) | 24.2% (40 / 165) | 0.60 |
| `visitor_to_payer` (30 d to 12-06) | **0.14%** (3 / 2,175) | 0.10% (2 / 2,066) | — |
| `hint_to_solve` (60 min, first miss in the week) | **85.2%** (173 / 203 pairs, 65 people) | 82.2% (106 / 129, 51 people) | 0.47 |
| `second_session_7d` (another `app_opened` > 1 h and ≤ 7 d later; the cohort a week back, so it has its 7 days) | **14.5%** (24 / 165, first opens 11-23 → 29) | 12.2% (18 / 148, 11-16 → 22) | 0.54 |
| Active paying subscribers / MRR | **6 / $87.58**, webhook-backed (3 annual, 3 monthly). Query 3 reads **7 / $95.83**: see below. | 4 / $49.58 | — |

**The seventh "subscriber" is not counted.** Query 3 counts one more
annual row: Pro, auto-renew, not flagged as a trial, expiry 12-10. It has
**no webhook purchase or renewal row**. Its expiry matches the US annual
trial A3 tracks (started 12-03, ends 12-10). It becomes a payer only if
that charge lands. Until then it is a trial with a missing `proTrial` flag,
and B2 should know Query 3 can over-count it.

**Around the five numbers** (Query 1, W49 row vs W48):

| | This week | Last week |
|---|---|---|
| Human visitors | 606 | 536 |
| New app openers | 203 | 165 |
| New six-solvers (6th distinct solve in the week) | **27** | 20 |
| 6+ solves within 7 d of the first open (same cohorts as row 1) | 22 / 203 (10.8%) | 19 / 165 (11.5%) |
| Modal people / checkout people | 38 / 8 | 31 / 5 |
| Trials / first charges / renewals / failed charges | 3 / **2** ($38) / 1 / 2 | 2 / 0 / 0 / 3 |

The 7-day columns of this week's cohort (`activated_7d`, `returned_7d`) are
floors until 12-14.

---

## 2. O2 pace (10 payers / 30 d by 2027-02-08)

| | Value | Read |
|---|---|---|
| Payers / 30 d (webhook `pro_purchase_completed`, distinct usernames, 11-07 → 12-06) | **3**: annual $99 after a trial (11-21), monthly $29 after a trial (12-02), India monthly $9 (12-04; this buyer's third paid start, so a returning payer, not a new person) | ad hoc |
| Inside the 12-10 window (11-10 → 12-10) | **all 3** | same |
| First charges per week, W40 → W49 | 1, 0, 0, 1, 0, 1, 0, 1, 0, **2**: 6 in 10 weeks, 0.6 a week | Query 1 + W49 file |
| Trials in flight | **3**: US annual (charge 12-10), and an annual and a monthly (charges 12-12, outside the 12-10 window) | webhook rows + Query 3 |
| Six-solvers / 30 d | **86** of 261 who solved one (33%). It was 81 / 257 on 12-03, 64 on 11-22 and 72 on day 0. | ad hoc, `reach_6_rate`'s window rule |
| Payers ÷ six-solvers | 3.5% | |

**The 12-10 checkpoint (target 4) on today's numbers:**
- 3 payers are in hand. The US annual trial converting on 12-10 makes 4.
- The two 12-05 trials charge on 12-12, too late.
- **Day-30 falsification as written:** "below 3 payers AND six-solvers
  below 200".
  - Its payer half is **already false** (3).
  - Its six-solver half is true (86).
  - So the branch that applies is **"payers converting, six-solvers
    flat"**: the constraint is traffic and first-session activation.
  - Read it on 12-10 as written. This file does not pre-empt it.

**The open question from the 12-03 row is answered:** the 11-02 monthly
subscription **renewed on 12-03** (`pro_renewal_completed`). It is one of
the 3 active monthlies.

**Distance to target.** 10 payers / 30 d is **3.3×** today's 3. At 3.5%
per six-solver, 10 payers need ~290 six-solvers a month; there are 86,
**3.4× short**. Last week it was 4.6× short. The short factor is still
volume, as it was.

---

## 3. Per lane

**How the table was built:**
- Runs and tokens come from `state.json`; tokens are logged on 67 of 100
  runs.
- Minutes come from the ledger, which logs minutes but **no tokens on any
  of its 36 lines**.
- A merged PR is credited by branch name, and by the run's PR list where a
  builder branch carries no lane.

| Lane | Runs | Tokens | Min (ledger) | Merged (code / docs) | tok / merged | Its number this week | Verdict |
|---|---|---|---|---|---|---|---|
| **Builders** (orchestrator-dispatched: Stripe set + flip + links, free three, indiaPayNow, pilot codes, proWelcomeStep, debrief, hired confirm, bundle, CI minutes, first-question links) | 24 | 5.46 M | not in ledger | 24 (23 / 1) | 228 k | — (no brief) | 36% of tokens. Most went to the paywall and the Stripe member (≈ 3.0 M); **none to open → first run**, the leak B1 ranks first. |
| Re-merge (`autofix`) | 4 | 0.29 M (2 logged) | — | — | — | 4 runs, after 12 last week; 0 after 12-01 | `merge=union` (#483) worked. |
| **Orchestrator** (ticks, trains, decision rows) | 22 | not logged | — | 5 (1 / 4) + the laptop's merges | — | — | Merged docs PRs without regenerating `SKILLS.md`: main red for 61 min (§4). |
| **A3** errors | 7 | 1.63 M | 182 | 10 (3 / 7) | 163 k | no regression after any deploy; found the streak wrong hour (#546), the `save_*` events logged as `guest` (#573), A3-10 | **High value.** Its two founder items are the oldest money items. |
| **A2** live QA | 7 | 1.51 M | 150 | 7 (0 / 7) | 216 k | smoke 32/32 on every walk; caught the pilot overlay off-screen at 375×667 (#509, before the flip) and the Stripe flip blockers; the "ranked the way {Company} asks" claim → #556 | **High value.** |
| **E1** customers | 7 | 1.48 M | 130 | 7 (0 / 7) | 211 k | a payer's reply showed the false "hired" (fixed the same day by #575/#577); a cancel request from a past-due payer | Useful. Its replies found a live bug this week. |
| **C8** traffic | 6 | 1.32 M | 150 | 6 (0 / 6) | 220 k | #519 first-question links: 0 real clicks in 4 days; Stripe pages: 5 real visitors since the flip, 1 opened #360, 0 solves; Google up, Bing not turning | Reads are sound; the levers it reads have not moved. |
| R1 company research | 3 | 0.70 M | 35 (1 of 3 runs in ledger) | 4 (1 / 3) | 174 k | dossiers feeding C5 (Capital One DAA order, Stripe, Wise) | Input only. Brief 1.1.0 (12-02): 1 run on each side, so no read yet. |
| P1 partnerships | 3 | 0.51 M | 25 | 3 (0 / 3) | 170 k | **0 human replies across 10 orgs**, three weeks running | **Nothing measurable.** |
| C3 backlinks | 2 | 0.44 M | 25 | 2 (0 / 2) | 222 k | **0 links, 0 replies**; paused to 12-14 but run twice on the founder's ask | **Nothing measurable, three weeks.** |
| C5 revenue content (cloud) | — | — | — | 7 (7 / 0) | — | trials per 1,000 landers on its pages: **not read** (fourth week) | Ships; never reads its own number. |
| B1 funnel | 1 | 0.29 M | — | 1 (0 / 1) | 289 k | challenge open → first run **212 / 471 (45%)**, the largest leak | **High value**; nobody built on it. |
| C1 search | 1 | 0.27 M | 50 | 2 (2 / 0) | 134 k | Stripe count 35 → 36 + a guard (#486, closes last week's open defect) | Fine. |
| D2 retro | 1 | 0.27 M | — | 1 (0 / 1) | 272 k | — | Its 11-30 run had no ledger line (added in this PR). |
| G1 GEO | 1 | 0.21 M | 20 | 1 | 212 k | AI landings 20 / 7 d (86 / 28 d) | Fine. |
| S1 SEO sentinel | 1 | 0.20 M | 30 | 1 | 202 k | Google GREEN, Bing RED and easing | Fine. |
| B2 measurement | 1 | 0.20 M | — | 1 | 198 k | the O2 day-23 row | Fine. |
| C2 AI visibility | 1 | 0.19 M | 30 | 1 | 189 k | ai_landings 44 / 30 d (39 before) | Fine. |
| A0 gate (cloud) | — | — | — | 9 docs | — | reverts of its merges: **0** | Slow on docs: the laptop merged #580–#583 because A0 had not reached them in 3 h. |
| G0 (cloud), GSC logs, B6, A4, Dependabot | — / 6 | — | — | 7, 7, 1, 1, 2 | — | — | Small. |

**Fleet totals:**

| | This week | Last week |
|---|---|---|
| Runs (`state.json`) | **100** | 185 |
| Tokens (logged floor) | **14.97 M** | 27.7 M |
| PRs merged | **110** (40 code / 70 docs) | 258 (127 / 131) |
| Tokens per merged PR | 136 k | 107 k |
| Tokens per merged code PR | 374 k | 218 k |
| Reverts | 0 | 0 |

By day, 11-30 → 12-06: 18, 10, 16, 14, 18, 11, 13 runs; 3.0, 2.0, 2.6,
1.4, 3.0, 1.2, 1.7 M tokens.

The fleet halved its runs and tokens. It merged fewer PRs, each costing
more, because there were fewer docs crumbs and larger features.

**With/without by brief version.** Only R1 moved (1.0.0 → 1.1.0 on 12-02,
#526: ranked sources). Since then it has had one run with a logged
duration (9 min, 264 k tokens) and one with a ledger line (7 min,
204 k). Before, it had 4 runs (40 min, 0.23 M in W49). **No read is
possible on one or two runs.** D3 has still not run once, so no other
brief has changed.

---

## 4. Delivery and incidents

| Measure | This week | Last week |
|---|---|---|
| PRs merged by day (code / docs) | 11-30 9/9 · 12-01 6/10 · 12-02 3/9 · 12-03 6/9 · 12-04 9/11 · 12-05 3/9 · 12-06 4/13 | 258 total |
| Docs-only merges per day | **9–13** (target ≤ 2, optimisation 2) | ~19 |
| CI on `main` | 71 green, **14 red**, 25 cancelled (of 110) | 478 / 11 |
| `Deploy (production)` runs | 107 succeeded, 13 cancelled. How many actually deployed vs skipped: **not measured** this week. | 61 deploys |
| Open PRs at the window's end | 27 (13 drafts); 24 of them opened 11-23 → 11-25 | 30 |

**The two red windows on `main`, both honest:**
- **12-03, 21:26 → 21:37 UTC (~11 min, 13 red runs).** A 15-PR train
  landed on a test whose fixture was anchored to `now()`, so it failed by
  time of day. #538 anchored it to 06:00 UTC. A latent test fault; no
  product impact.
- **12-06, 14:10 → 15:11 UTC (61 min).** The laptop merged four docs PRs
  (#580–#583) after an A1-style scan, without regenerating `SKILLS.md`.
  The fleet-skills test failed on `main` until #584 regenerated it. Every
  push to `main` in that hour would have been red.
  - **Cause:** `SKILLS.md` holds derived counts that any brief or ledger
    edit stales. Last week's file named this exact papercut and proposed
    generating it in CI. Nobody took it.
  - **Fix:** optimisation 2 below.

**#266, 12-06:**
- The main re-merge commit `0564471b` (11:02:02 UTC) pushed a conflict
  marker into the sitemap on the PR branch.
- `ad70a641` removed it 18 seconds later, and `81e19ed4` applied Q1's
  REVISE.
- It never reached `main`.
- **Cause:** the merge loop does not grep for conflict markers before it
  commits (memory note: zsh does not word-split the file list).
- **Fix:** a `git diff --check` / `grep -n '^<<<<<<<\|^>>>>>>>'` gate in
  the re-merge script before the commit.

**Change failures** (a later PR fixes a defect a PR shipped):

| Shipped in | Defect | Fix | Time to fix |
|---|---|---|---|
| #554 Stripe flip (12-04 13:38) | a company-set line said the set is "ranked the way {Company} asks" (A2) | #556, 14:04 | 26 min |
| #554 Stripe flip | the signed page's "Start with" still opened #280, a walled question (C8, 12-05) | #561, 12-05 06:34 | ~17 h |
| #575 hired confirm (12-06 05:54) | review follow-ups F1–F9 (tests, undo target) | #577, 05:59 | 6 min (before any walk) |
| last week's open #450 (Snowflake) and #236 (Stripe 35 vs 36) | — | #543 (12-04), #486 (11-30) | closed |

**Rule 6c:** C5 content had two open inconsistencies last week. Both are
fixed now, so the recommendation to take C5 out of the trusted classes
lapses. The Stripe flip's two follow-ups were builder work, not a trusted
class.

---

## 5. Last week's three optimisations, read as written

| Optimisation | Target for 12-07 | Measured | Verdict |
|---|---|---|---|
| 1. The run ledger is the record | ledger lines ≥ 95% of `state.json` runs | **36 of 100 (36%)**. Named lanes: 34 of 42 (81%; R1, P1, C3, A2, A3, C8 and D2 each missed one). Builders, re-merges and the orchestrator: 0 of 58. Tokens: **0 of 36 lines**. | **MISS** |
| 2. Cut the conflict tax | re-merge runs ≤ 3; docs-only pushes to `main` ≤ 2 a day | re-merge runs **4** (3 on 11-30, 1 on 12-01, 0 after, once `merge=union` landed in #483); docs-only merges **9–13 a day** | **HALF**: conflicts fixed, volume not |
| 3. One Monday money list | median age of the money items ≤ 2 days | no ranked list exists. `state.json` `founderQueue` holds **71** items, mostly undated. The A3-2 index has waited **14 days** (10 sign-ups hit), #454 **9 days**. | **MISS** |

---

## 6. The rule-6d sample

Python `random.Random(20261207).sample(...)` over the 110 PRs merged in
the window, sorted, gives **#486, #492, #575**.

| PR | What it changed | Risk | Looks right? |
|---|---|---|---|
| **#486** | the Stripe page states the bank's 36 Stripe challenges (4 / 14 / 18); a new test binds every company page's stated tagged count to the bank | a guard that is wrong would block every company-page PR | **Yes.** It closes last week's open defect; it was superseded in spirit by the 12-04 Stripe set (360–371). Its guard is still in force. |
| **#492** | A0's 11-30 decisions log (18 lines, docs) | none to the product | **Yes.** Docs only. |
| **#575** | "Got the offer?" asks before it sets `hired`; the undo moved to the top and restores the previous goal; new events `hired_confirm_*` | a status that drives the Coach and a retention read; a wrong writer would mislabel people | **Yes.** It has 2 deliberate breaks and #577 tightened the tests 6 min later. A2 walked it live on 12-06 ("writes nothing on one press"). Its PR says the visual walk was not done; A2's walk covered it. |

**For the founder's skim (outside the sample).** Merged this week and
touching `supabase/` or money:
- **#499 `indiaPayNow`:** dark, and it needs a `create-checkout-session`
  deploy.
- **#506 pilot seat codes:** a migration, plus a new `redeem-pilot-code`
  function, dark.
- **#480 email send-log paging:** five senders.
- **#546 `streak-reminder`:** not deployed.
- **#493:** supabase-js pinned.
- **#549 / #552 / #554 / #561:** the paywall gate for the Stripe set.

None had a look from outside the model family.

---

## 7. Three fleet optimisations for next week

1. **Point builder tokens at the short factor.**
   - Owner: the orchestrator, from G0's plan.
   - **Why:** O2 is short on six-solvers (86 a month against ~290), and
     B1's largest leak is challenge open → first run (45%). This week the
     builders spent 5.46 M tokens, about 3.0 M of them on paywall and
     company-set work. Most of it is dark or has no solves yet (Stripe: 5
     visitors, 0 solves). None of it went to open → first run.
   - **Change:** at least half of next week's builder tokens go to
     first-session activation items: B1's queued `starterShapeLine`, the
     open → run cell, and a 6-solve path inside session one. No new
     company set starts before the Stripe set shows 5 real solves.
   - **Know it worked (read 12-14):**
     - the builder token split in `state.json` shows ≥ 50% on activation;
     - an activation PR is live in an A/B by 12-14;
     - new six-solvers per week ≥ 27 holds. The real read is the 12-21
       week: ≥ 35.
2. **Stop docs merges from breaking `main` and flooding it.**
   - Owners: the orchestrator and A0.
   - **Change:**
     - `mergeone.sh` (and A0's train) run `npm run fleet:index` on the
       merge result, and refuse the merge if `SKILLS.md` changes. Better,
       the counts in `SKILLS.md` stop being committed and CI generates
       them.
     - Lane docs PRs ride one laptop docs batch a day plus A0's cloud
       batch.
     - The re-merge script gets a conflict-marker gate before it commits.
   - **Know it worked (read 12-14):**
     - minutes of red `main` caused by docs = **0** (61 this week);
     - docs-only merges ≤ 3 a day (9–13 this week);
     - 0 conflict markers pushed to any branch.
3. **Write the ledger from `state.json` automatically, tokens included.**
   - Owner: the orchestrator.
   - **Why:** asking each lane to append its own line got 36% coverage
     and 0 tokens.
   - **Change:** one small script (`scripts/fleet/log-runs.mjs`) appends a
     scrubbed ledger line for every `state.json` run not yet in the ledger:
     lane, date, tokens, minutes, PRs, outcome, and **no summary text**,
     because the summaries carry names. It rides the daily docs batch, so
     builders and orchestrator runs are covered too.
   - **Know it worked (read 12-14):**
     - ledger lines ≥ 95% of `state.json` runs for 12-07 → 12-13;
     - tokens non-null on ≥ 90% of lines;
     - `SKILLS.md` run counts match the ledger.

**Last week's optimisation 3 (the Monday money list) moves to the
founder lines above** instead of being repeated here. The fleet cannot
shorten the age of an item only the founder can do. What it can do is put
the five items, ranked, in front of him on Monday, and this file now
does that.

**Cadence changes under the brief's rules** (for the orchestrator and D3
to write; none is made in this PR):
- **P1 pauses** until any human reply. It has had 0 across 10 orgs for
  three weeks.
- **C3 stays paused to 12-14** and does not restart then without a live
  link. It ran twice during the pause with 0 links and 0 replies.
- **C5 reads its own number once** (trials per 1,000 landers on its
  pages) before it ships the next first screen. It has not read it for
  four weeks.
- **No lane doubles.** A2 and A3 moved their numbers (defects caught before
  people did), but the deploy cadence, not theirs, is the limit.
- **D2's brief:** change the target file to `scorecard-<YYYY>-W<NN>.md`
  (open since W48, for D3).

---

## Changes made by this PR

- This file.
- `state/D2.md`.
- Two D2 ledger lines in `runs/` (11-30 backfilled from `state.json`, and
  today's).
- `SKILLS.md`, regenerated with `npm run fleet:index`.

No brief, cadence, cap, flag or decision file is changed.
