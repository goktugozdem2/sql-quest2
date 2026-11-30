# Fleet scorecard — 2026-W49 (D2 retro, Monday 2026-11-30)

**Window:** 2026-11-23 00:00 → 2026-11-30 00:00 UTC (ISO week W48). It
starts where the W48 scorecard (#216) stopped: no PR merged before 11-23
07:00, so nothing is counted twice. The file is named for the Monday it is
written, as the last one was.

**Sources:**
- `gh`: 258 PRs merged, 30 open, A1 verdicts in the comments, 205 runs of
  `Deploy (production)` and the step result of each, 308 commits on `main`.
- The laptop run log `~/.claude/sqlquest-fleet/state.json`: 185 runs in the
  window, aggregated here. Its summaries carry names, so nothing was copied
  from it word for word.
- The repo run ledger `runs/2026-11.jsonl` and the A0 log `decisions.md`.
- One read-only pass of the Supabase MCP on 2026-11-30, 04:08 UTC, using the
  person-level exclusion block of `scripts/scorecard-weekly.sql`. As a check,
  it reproduced the committed W47 row exactly: 569 human visitors, 188
  openers, 148 new, 59 solvers, 14 new six-solvers, 29 modal, 3 checkout.

**Same model family.** D2, A1, A0 and every author share one model family,
so the rule-6d sample in §6 and the A1 counts in §2 share its blind spots.

---

## The three lines for the founder

1. **Shipped:** 258 PRs merged (127 with code, 131 docs-only), 61 production
   deploys, 0 reverts. These went live:
   - `runnableStarter` on at 50/50;
   - `freeQuotaHoldout`, enrolling new visitors since 11-28;
   - the company-set gate now walls only Capital One and Revolut;
   - Stripe's plan leads with its six card-ledger questions;
   - Wise, Amazon and Snowflake first screens.

   The tournament is built and dark for 12-12.
2. **Moved:** nothing on money. W48 had **0 first charges**, 2 trials
   started, 5 people clicked checkout and 31 saw the modal. Payers / 30 d is
   **2**, and it falls to **1** on 12-02. New six-solvers went 14 → 20 and
   `first_solve_10m` went 20.3% → 23.6%. Both are within noise (p 0.50).
3. **Needs you:** in order of payer impact:
   - **(a) #454** (webhook orphaning, held under rule 6d). One payer's
     invoices were likely paid three times while his Pro was lapsed: a
     customer harmed. Review it and deploy `stripe-webhook`.
   - **(b) India checkout.** 0 of 10 new India-priced checkouts completed.
     Pick M-03 (an India pass the buyer pays while present) or trial-off,
     and do the 15-minute Stripe dashboard read.
   - **(c) The A3-2 email index.** A real sign-up timed out on 11-29.
     Production SQL, yours to run.
   - **(d) Deploy `checkout-abandon`** (#398 is merged; the live function is
     still v14).
   - **(e) Look at the two trials started 11-25 and 11-27.** Their day-7
     charges land around 12-02 and 12-04. If both convert, the 12-10
     checkpoint still needs one more payer.

---

## 1. O2 pace (10 payers / 30 d by 2027-02-08)

| | Value | Read |
|---|---|---|
| Payers / 30 d (webhook `pro_purchase_completed`, by username) | **2**: a monthly $29 after a trial (11-02) and an annual $99 after a trial (11-21) | 30 d to 11-29 |
| Payers / 30 d on 12-02 | **1**, when the 11-02 payment leaves the window | arithmetic |
| First charges per week, W40 → W48 | 1, 0, 0, 1, 0, 1, 0, 1, **0**: 4 in 9 weeks, **0.44 a week** | Query 1 money columns + this read |
| Trials in flight | **2** (started 11-25, 11-27) | Query 3 |
| Active paying subscribers / MRR | **4** (1 monthly, 3 annual) / **$49.58**, flat since 11-25. One lifetime grant is outside MRR. | Query 3 |
| Six-solvers / 30 d | **71** of 241 who solved one. It was 72 on day 0 (11-10) and 64 on 11-22. | human block |
| Payers ÷ six-solvers | 2.8% | |

**The 12-10 checkpoint asks for 4 payers in the 11-10 → 12-10 window. The
window holds 1** (the 11-21 annual).
- Both trials converting makes 3. A fourth needs a new first purchase within
  10 days.
- At 0.44 a week, that is about 0.6 expected purchases.
- **Most likely reading on 12-10: 2–3 payers, with six-solvers far below
  200.** That is the written falsification: "below 3 payers AND six-solvers
  below 200 → reset at day 30".
- Read it as written on 12-10 and do not pre-empt it. Today it is more likely
  than not to fire.

**Distance to target.** 10 payers / 30 d is **5×** today's 2. At the measured
~3% payer rate per six-solver, 10 payers need ~330 six-solvers a month; we
have 71, **4.6× short**.

The short factor is still volume:
- Human first app opens fell to 621 in 30 d, from ~1,117 a month before
  (`docs/reads/traffic-drop-2026-11-28.md`).
- About 60% of that drop is the Bing-family door to `/sql-exercises/`
  (425 → 67 first opens in four weeks).

The rate after volume is not the gap.

---

## 2. Per lane

**How the table was built:**
- Runs, tokens and minutes come from `state.json`. Tokens are logged on 123
  of 185 runs and minutes on 126, so every sum is a floor.
- A PR is credited to the lane whose run lists it. Otherwise it goes by
  branch name. 85 merged PRs had no run line; they are grouped at the
  bottom.
- `tok/merged` is the lane's logged tokens divided by its merged PRs.
- "A1 REVISE" counts PRs opened this week with at least one REVISE comment
  (found by a regex on the comment head, so read it as approximate).

| Lane | Runs | Tokens | Min | Merged (code / docs) | Open | tok / merged | Its number this week (brief) | Verdict |
|---|---|---|---|---|---|---|---|---|
| **Builders** (orchestrator-dispatched: tournament, holdout, runnableStarter, gate fix, bundle, plans, re-merges) | 64 | 12.63 M | 659 | 42 (33 / 9) | 14 | 301 k | — (no brief) | **Most of the live funnel change.** 46% of all logged tokens. |
| **Orchestrator** (decision rows, flag flips, index logs, CLAUDE.md) | 24 | 1.30 M | 203 | ~60 (≥ 45 docs) | 0 | — | — | Needed, but it produced **~45 docs-only PRs**, each a push to `main`, and most of the append-file conflicts (§4). |
| **A2** live QA | 10 | 2.26 M | 153 | 11 (4 / 7) | 0 | 205 k | smoke 32/32 all week; caught before people did: #352 host redirect FAIL, #465 drawing on no live surface, guest AI cap 0/20 vs 5, stale homepage usage line | **High value.** Cheapest bug-catcher per merge. |
| **A3** errors | 7 | 1.16 M | 38 | 9 (4 / 5) | 0 | 129 k | no spike after any train; found the sign-up email timeout hitting a real person (11-29) and the checkout-abandon fail-open bug (#398) | **High value.** Its findings wait on the founder. |
| **B1** funnel + special reads (segments, India, webhook map) | 10 | 2.02 M | 185 | 11 (2 / 9) | 1 (#454) | 184 k | trials per 1,000 human visitors: **3.7** (2 / 536) vs 1.8 (1 / 569) in W47, n tiny | **High value.** The week's money findings came from here: company door = 8 of 13 payers; India 0 / 10; orphaned webhook rows. |
| **E1** customers | 10 | 1.53 M | 45 | 5 (0 / 5) | 0 | 306 k | 0 purchases on any day; 2 real replies (a trial user preparing for an interview, a payer saying "too expensive") | Useful only when the founder sends. Most expensive per merge after the builders. |
| **C8** traffic (+ S1 folded in 11-27) | 5 | 0.97 M | 85 | 4 (0 / 4) | 0 | 244 k | traffic-drop read: about 90% real, 60% Bing `/sql-exercises/` | **Read of the week** for O2's short factor. |
| S1 SEO sentinel | 3 | 0.22 M | 55 | 3 (1 / 2) | 0 | 73 k | no anomaly flagged after 11-24; merged into C8 | Fine. |
| **A4** UI/UX (trusted) | 3 | 0.25 M | 15 | ~14 (13 / 1, incl. the cloud `uiux-*` PRs) | 1 | 41 k | critical findings **0** (#461: Critical 0) | Done its job; criticals at 0. |
| **B2** measurement | 4 | 0.47 M | 35 | 2 (2 / 0) | 2 | 237 k | first human scorecard (11-27); experiments-live query (#447) | Fine. |
| **A0** gate (cloud) | — | — | — | 15 docs (own logs) | — | — | reverts of its merges: **0** | Trains ran; #440 and #458 waited despite orchestrator decisions (§4). |
| **A1** reviewer (cloud) | 1 logged | — | 200 | — | — | — | ≈ 24 PRs with a REVISE, 2 REJECT-tagged (#320, #422), 0 reverts | A real gate: REVISE ≈ 1 in 7. |
| **C3** backlinks (reduced) | 6 | 1.06 M | 66 | 6 (0 / 6) | 0 | 177 k | live links earned in November: **0**; 3 runs with no money-page target | **Nothing measurable, two weeks running.** |
| **P1** partnerships (reduced) | 4 | 0.61 M | 4 | 4 (0 / 4) | 0 | 153 k | replies per sent message: **0 of 5** | **Nothing measurable.** The 12-22 check decides. |
| **R1** company research (reduced) | 4 | 0.23 M | 40 | 4 (1 / 3) | 1 | 58 k | — (still no number) | Input only; no run after 11-25. |
| **B6** competitors (reduced) | — | — | — | 4 (docs) | 0 | — | findings shipped in 28 d: **0** | **Nothing measurable, two weeks running.** |
| **G0** goal owner (cloud) | — | — | — | 2 (docs) | 1 (#476) | — | — | Docs only; no number. |
| **C5** revenue content | 1 | — | 20 | 7 (company first screens, via branch name) | 1 (#424, draft, 2.8 d) | — | trials per 1,000 landers on its pages: **not read** | Ships content; never read its own number. |
| Q1 content QA | 3 | 0.26 M | 55 | 2 | 1 | 132 k | defects found after merge: **2** (§3) | — |
| C1, C2, AN, V1, G1, B5, E2, B3 | 1–2 each | ≤ 0.23 M each | — | 1–3 each | 0–2 each | — | — | Small. |
| C6, C7 (paused 11-25) | 0 | — | — | 5 (C6 2, C7 3, merged before the pause took hold) | 1 (#294) | — | — | **Close #294.** Its lane is paused. |
| Unattributed (no run line, branch not mapped) | — | — | — | 17 | 4 | — | — | The record has a hole (§4, optimisation 1). |

**Fleet totals (logged floor):** 185 runs, **27.7 M tokens**, 2,126 minutes.
That is ≈ 107 k tokens per merged PR, or 218 k per merged code PR.

The fleet slowed sharply after the investor plan cut cadences on 11-25:

| Day | 11-23 | 11-24 | 11-25 | 11-26 | 11-27 | 11-28 | 11-29 |
|---|---|---|---|---|---|---|---|
| Runs | 57 | 31 | 37 | 17 | 20 | 11 | 12 |
| Tokens | 1.1 M | 5.5 M | 7.6 M | 4.5 M | 4.1 M | 2.7 M | 2.2 M |

**Where the tokens went, by kind of work:**
- **Money** (Stripe, India, webhook, checkout): 22 runs, 3.5 M. This is the
  part closest to O2.
- **The tournament:** 11 runs, 2.7 M. Dark until 12-12; it has no number
  yet, by design.
- **Bundle budget work:** 8 runs, 1.8 M.
- **Re-merging conflicted PRs:** 12 runs, 1.3 M, 122 min. Pure overhead.

**With/without by brief version.** Every brief went to 1.0.0 on 11-26: the
front-matter, plus the code-lane hard rules on the code lanes. No brief has
moved since, and D3 has not made a single edit.

| Lane | Median minutes before → after 11-26 | Median tokens before → after | Merged share before → after |
|---|---|---|---|
| A2 | 11 → 20 | 232 k → 231 k | 8 / 8 → 5 / 5 |
| A3 | 9 → 6 | 231 k → 237 k | 5 / 5 → 6 / 6 |
| E1 | 5 → 3 | 157 k → 203 k | 1 / 1 → 4 / 4 |
| B1 | 12 → 21 | 190 k → 287 k | 9 / 9 → 2 / 2 |
| C3 | 7 → 7 | 200 k → 218 k | 5 / 5 → 2 / 2 |

- A2's 11 → 20 minutes is the post-deploy walks getting longer: three changes
  per train.
- B1's jump is the 11-26 segment read: one 27-minute run.
- **1.0.0 changed nothing measurable**, which is expected: it was a
  front-matter change, not a behaviour change.
- The real change this week was the 11-25 cadence cut, which is not a brief
  version. The with/without split stays empty until D3 bumps a brief.

---

## 3. Delivery

| Measure | This week | Last week (W48 file) |
|---|---|---|
| PRs merged | **258** (11-23: 85 · 11-24: 43 · 11-25: 42 · 11-26: 23 · 11-27: 32 · 11-28: 16 · 11-29: 17) | 114 |
| Commits on `main` | 308 | 122 |
| Production deploys | **61**, all by `deploy-prod.yml` (8 · 17 · 12 · 6 · 10 · 4 · 4). 113 runs skipped because the site had not changed, and 31 were cancelled. Vercel's Git integration made its last 26 production deploys on 11-23. | 42, with 57% of commits rate-limited |
| Deploy target (≤ 6 a day) | met on 3 of 6 days after the switch (11-26, 11-28, 11-29); missed on 11-24, 11-25 and 11-27 | — |
| Reverts | **0** | 0 |
| CI | 478 green / 11 red runs. No merged PR's final head was red. | — |
| A1 | ≈ 160 MERGE verdicts, ≈ 24 PRs with a REVISE, 2 REJECT-tagged | 41 MERGE / 1 REVISE |

**Change failures (a later PR fixes a defect a PR shipped):**

| Shipped in | Defect | Fix | Time to fix |
|---|---|---|---|
| #352 (C1, `vercel.json`, 11-26 10:58) | the host redirect matched files but not pages (A2 #413: FAIL) | #414, 11-27 13:19 | ~26 h |
| #465 (Stripe plan, 11-29 10:54) | right logic, but nothing live drew it (A2 #466) | #467, 11-29 12:10 | 1.3 h |
| #361 / #407 (C5 content, 11-27 10:49) | the first screens were hand-edited into pages that a generator owns | #434, 11-27 13:30 | 2.7 h |
| #450 (C5, Snowflake, 11-28) | the hero says #117, but "Start with" says #23 (A2 papercut) | **open** | ≥ 1.5 d |
| #236 (challenge 330, 11-23) | the Stripe page says 35 Stripe challenges; the bank and the app say 36 (A2 papercut) | **open** | ≥ 6 d |

**Rule-6c class check** (a fix within 7 days sends a trusted class back to
supervised):
- **A4 did not trigger it.** Its fixes this week (#404–#406, #455) repair
  findings on pages it did not write.
- **Dark code did not trigger it.** #437 merged in the same train as #417 and
  #418, not after them.
- **C5 content triggered it, by the letter**, through #434 for #361 and #407.
  Two more C5 inconsistencies are still open.
- **Recommendation:** take C5 content out of the trusted classes until those
  two are fixed. It is the orchestrator's decision row to write.

---

## 4. Papercuts that repeat

Every row below cost runs more than once this week. **`papercuts.md` got no
new row after 11-25.** The 8 papercuts the runs reported on 11-28 and 11-29
were never copied there, and D3 has not answered a single row.

| Papercut | Evidence this week | Cost | Fix | Owner |
|---|---|---|---|---|
| **Git push over SSH is broken**, and HTTPS needs the credential-helper incantation plus refs fetched first, or the redaction pre-push hook fails closed | the lane notes of 11-29 (#268); every brief spells out the HTTPS command | a failed push and a retry in most code runs | one `scripts/fleet/push.sh <branch>`: fetch main and the branch into private refs, then push over HTTPS. Briefs call the script. | orchestrator |
| **Shared `refs/remotes/origin/main`**: parallel agents move it under each other | remerge papercut on 11-29 ("fetch main into a private ref per worktree") | a wrong merge base and a hook that blocks the push | `refs/rm/<lane>/main` per worktree, stated in README step 5 (today it lives only in `state.json` notes) | orchestrator (D3 for the README) |
| **Append-only files conflict** (`orchestrator-decisions.md`, `metrics.md`, `ledger.md`, `feature-flags.js`, `flag-queue.md`) | open since 11-25; 12 remerge runs, 1.3 M tokens, 122 min; #375 / #376 "will conflict again" | the largest single overhead line | `.gitattributes merge=union` for the `.md` files; batch the decision rows into the twice-daily docs PR | orchestrator |
| **`SKILLS.md` regeneration**: the test requires a fresh `npm run fleet:index` on any brief or ledger edit | every brief or ledger PR must regenerate it, and the file conflicts like the append files. Its run counts are stale anyway, because the ledger is not written (D2 shows "1 run"). | conflicts, and counts that cannot be trusted | generate it in CI (or at read time) instead of committing derived counts | orchestrator |
| **Bundle budget** | `app.js` at 440.31 of 442.18 kB, **1.9 kB headroom**; #440 (−20.7 kB) open for 2.5 days although the 11-29 decision says it merges first; #374 and #474 wait behind it | 8 runs, 1.8 M tokens on budget work | A0 merges #440 in the first train today; then the limit drops to the 428 kB #440 sets; every `app.jsx` PR states its delta | A0 |
| **GitHub schedule delays** | the UI/UX daily cron is set for 05:40 UTC and started at 14:30–16:24 UTC on all 6 days (≈ 9–10.7 h late) | audits land after the day's trains | trigger it from the laptop with `workflow_dispatch`, or move it off the hour; never depend on the cron's clock time | orchestrator |
| **Gmail rewrites URLs**: the connector's `create_draft` stores every link as `google.com/url?q=…` | P1 on 11-24 (a sent mail carried a wrapped link); E1 read on 11-29 | outward mail with a tracking-looking link | drafts carry plain-text domains; the founder pastes links at send. Note it in the E1, C3, P1 and C4 briefs. | D3 (brief edit) |
| **Decided, not merged** | #458 (usage line, decided 11-29) and #440 (decided 11-29) are both open | stale homepage claim live since 10-02 | A0 reads the `orchestrator-decisions.md` rows of the last 24 h at each train | A0 |

---

## 5. What moved a metric vs busywork

**Reached people and has a read coming:**
- `runnableStarter` (#402, #408): 7 / 12 vs 4 / 9, directional.
- `freeQuotaHoldout` (#384): 45 enrolled and balanced by 11-29; balance
  check 12-04, money read 12-12.
- The company-set gate fix (#420): 0 walls outside Capital One and Revolut.
- The Stripe plan (#465, #467): the trial user's company.
- Company first screens (#361, #407, #450).
- The live usage line (still open as #458).

None has moved a number beyond noise yet. The four scorecard numbers for
W48 follow (the fifth, active subscribers, is in §1):

| Number | W48 | W47 | p |
|---|---|---|---|
| `first_solve_10m` | **23.6%** (39 / 165) | 20.3% (30 / 148) | 0.50 |
| `visitor_to_payer` | **0.10%** (2 / 2,066, 30 d) | 0.10% (2 / 2,090) | — |
| `hint_to_solve` (60 min) | **81.4%** (105 / 129, 51 people) | 77.5% (93 / 120) | 0.53 |
| `second_session_7d` (cohort 11-16 → 22) | **12.2%** (18 / 148) | 15.2% (21 / 138, cohort 11-09 → 15) | 0.49 |
| 6+ solves in 7 d (same cohorts) | **8.8%** (13 / 148) | 11.6% (16 / 138) | 0.44 |

The weekly rows here use whole weeks (Monday to Sunday). The 11-27 Friday
row used Friday-to-Thursday windows, so the two series line up only
roughly.

**Reads that pointed at money:**
- The segment profiles (#451): the company door is 17% of people but 8 of 13
  payers.
- India checkout (#453): 0 / 10.
- The webhook map (#454).
- The traffic drop (#460).

These four were the week's most O2-relevant output, and all four end in a
founder decision.

**Busywork, or nothing measurable:**
- **C3:** 0 links.
- **P1:** 0 replies.
- **B6:** 0 findings shipped.
- **G0:** docs only.
- **R1:** input only.
- **~45 orchestrator docs PRs.**
- **12 re-merge runs.**
- **The Debug pack:** #253 parked for 6.5 days.
- **6 PRs 4.7–6.7 days old with a REVISE and no author follow-up:** #227,
  #241, #266, #268, #332, #376. That is stock, not work. A0 should close
  what no lane will revise by 12-02.

---

## 6. The rule-6d sample

Python `random.Random(20261130).sample(...)` over the 258 PRs merged in the
window, sorted by number, gives **#256, #209, #378**.

| PR | What it changed | Risk | Looks right? |
|---|---|---|---|
| **#256** | adds `/sql-debugging-practice/` as one hub for the Debug set, rendered only with `debugQuestions` on (generator, llms.txt, test) | a page that renders when the flag is off would advertise a set nobody can open | **Yes.** It is flag-gated and has its own test. |
| **#209** | R1 batch 4: the Shopify page is sourced, Meta gains its DS screen, and unsourced claims leave the Google and Databricks pages. It also commits `public/app.js` and `public/app.html`. | a company page stating a format without a dated source (CLAUDE.md rule) | **Yes.** It also carried `public/app.js` and `public/app.html`, which was still the rule on 11-23. Bundles stopped gating a merge on 11-24. |
| **#378** | `goalOnRecord` in `weekly-digest` and `goal-note` reads the intent object the app writes (`{goal, source, at}`). Before it, 1,013 stated goals counted as none. | a mail sender (`supabase/`). If it is wrong, people who already answered are asked again, or the wrong people are skipped. | **Yes.** Measured shape: 1,013 objects, 0 strings. Deployed on the founder's go (11-25). |

**For the founder's skim (outside the random sample).** Merged this week, and
touching `supabase/` or money:
- **#355:** `stripe-webhook` v27, deployed with your go.
- **#378:** deployed.
- **#398, #223, #225:** merged; whether each is deployed is your queue.
- **#384:** the holdout, on the paywall.
- **#420:** the paywall gate.
- **#362:** checkout copy.

Read **#454** before it merges. It is the one that decides which account a
paid invoice belongs to.

---

## 7. Three fleet optimisations for next week

1. **Make the run ledger the record again.** Owner: **orchestrator**.
   - `runs/2026-11.jsonl` has **0 lines for 11-26 → 11-28 and 1 for 11-29**,
     against 60 runs in `state.json`.
   - 62 of this week's 185 runs logged no tokens.
   - `state.json` mixes two schemas: `agent`/`prs`/`value` and
     `lane`/`pr`/`summary`.
   - Without the ledger, D2's with/without read and `SKILLS.md`'s counts are
     fiction.
   - **Change:** each run's FLEET-RESULT is appended to the ledger in the
     same PR as the run's output (the cloud lanes already do this). The
     orchestrator backfills 11-26 → 11-29 once, scrubbed.
   - **Change:** `tests/fleet-skills.test.js` fails when a lane state file is
     dated a day that has no ledger line for that lane.
   - **Read 12-07:** ledger lines ≥ 95% of `state.json` runs.
2. **Cut the conflict tax.** Owners: **orchestrator** and **D3**.
   - Mark the append-only `.md` files `merge=union`.
   - Give each worktree a private main ref (`refs/rm/<lane>/main`) and a
     single `push.sh`.
   - Fold the orchestrator's decision rows and index logs into the two daily
     docs batches instead of ~6 PRs a day.
   - **Read 12-07:** re-merge runs ≤ 3 (12 this week), and docs-only pushes
     to `main` ≤ 2 a day.
3. **One Monday money list for the founder, ranked by payer impact.** Owner:
   **orchestrator** (B1 supplies the ranking).
   - Every item that can move a payer this week is founder-gated: #454,
     India, the A3-2 index, the `checkout-abandon` deploy, #277, and the
     `setup_intent.setup_failed` endpoint subscription.
   - They are spread across lane reads, `state.json` `pending` and
     `founderQueue`, so 2–7 days pass between finding and asking.
   - **Change:** one dated list at the top of the orchestrator's Monday
     report, at most 5 items, each with the payer or customer it touches and
     the 1-line action. Builders take no new tournament or infra task while
     an item older than 3 days is waiting for a code half they own.
   - **Read 12-07:** median age of the money items ≤ 2 days.

**Cadence changes, under the brief's rules** (for D3 and the orchestrator to
write; none is made in this PR):
- **C3 pauses.** It has two weeks of zero links, and none of its 4 drafts
  this week has a recorded send. Its own 7-day-unsent rule already says this.
- **B6 goes weekly → every other week.** It has two weeks of zero findings
  shipped.
- **P1 has no new drafts until its 12-22 check.**
- **No lane doubles.** The only lane whose number moved is A2 (bugs caught
  before users), and the deploy budget, not A2's cadence, is the limit.
- **Close #294 (C7, paused) and #253 (parked).**

---

## Changes made by this PR

- This file.
- `state/D2.md`, updated for the next run.

No brief, cadence, cap, flag or decision file is changed. Every item above is
for its named owner to take or reject in its own PR. The brief's target file
`docs/agent/fleet-scorecard.md` still differs from the weekly files actually
written; D3 should change the brief to name `scorecard-<YYYY>-W<NN>.md`.
