# Flag queue — one flag at a time, activation first

Written 2026-09-22 on the founder's decision list:

> Beşini birden açma. Önce aktivasyonu hedefleyenler, tek tek, birer hafta.
> Para bayrakları sonra, aktivasyon oturduktan sonra.

Why it changed: on 2026-09-21 the laptop scheduler was set to flip
`onboardingIntake`, `goalMeasure`, `interviewFirst`, `interviewCountdown`,
`freeQuota` and `deadlineOffer` inside one afternoon. It stalled (two runs
parked on permission prompts, one never started), so nothing flipped and
every flag below is still `false`. The stall was luck, not a decision: six
flags in six hours is six confounded reads on a funnel that measures twelve
first solves in a hundred first visits (`first_solve_10m`, 12.4%, 08-24 →
09-20, n = 1,465).

## How a flip happens now

- The VPS fleet task `flag-flip` (Wednesdays 04:15, `scripts/agent/tasks/flag-flip.md`)
  reads this file, takes the FIRST row whose status is `queued`, and opens a
  PR flipping exactly that flag — if and only if every rule below holds.
  Otherwise it changes nothing.
- The founder merges the PR. That merge is the flip; the fleet cannot push to
  `main`. The merge time goes into the row and into the flag's ledger entry.
- The laptop scheduler no longer flips flags. Its flip tasks are disabled
  (2026-09-22) and stay disabled.

## Rules (the task checks every one; a failed rule means no PR)

1. **One flag per PR, one PR per week.** A row may flip only when the
   previous row's `Flipped` date is at least 7 days ago.
2. **Not before its `Earliest` date**, which exists to keep a named read
   clean.
3. **Guardrail:** `first_solve_10m` (docs/agent/metrics.md) over the 7 days
   since the previous flip must not be more than 3 points below its value in
   the 7 days before it. A drop stops the queue: no PR, and the task writes the
   two numbers into the row's Note for the founder. It does not revert
   anything itself.
4. **Money rows need the founder's go written in the row** (`Go:` with a
   date). Without it the task stops at that row and writes nothing else —
   money never flips because a date arrived.
5. The PR body carries the flag's ledger claim (metric, baseline, target,
   read date) — the claims already exist, one per flag; the task updates the
   claim's Flipped/Read lines, it does not write a new one.

## The queue

| # | Flag | Kind | Earliest | Why here | Ledger claim | Status |
|---|---|---|---|---|---|---|
| 1 | `diagnosisHints` | activation | 2026-09-30 | Aimed at the measured leak: 59% of people who open a challenge never solve one. The wrong-answer panel says what is wrong instead of "Try again!". After the cold-start read (09-29), which reads the same surface. Read written 09-29: inconclusive (22.7%, n=44), extended to 10-13 — this flip is a confound for the extension, recorded in the claim; the 10-13 read splits at the flip. | "the wrong-answer panel says what is wrong, and one hint" · `hint_to_solve` · Read = flip + 21 days | queued |
| 2 | `firstScreenChallenge` | activation — **A/B, half of new visitors** | flip #1 + 7 d | The only row that reaches the 42% who never open a challenge: half land in challenge 91's editor instead of the four-question quiz (406 of the never-openers saw it in their first minute, 15 finished it). Randomised by aid, so it reads cleanly beside row 1. | "the first screen is a challenge, not a quiz" · `first_screen_split` · Read = flip + 21 days | queued |
| 3 | `coachTrustQuizPlacement` | activation | flip #2 + 7 d | Goal starters stop at the Coach placement check (102 handed it, 4 finished, 09-12). **Rule 3 read 2026-11-22, queue stopped:** `first_solve_10m` 13.1% (27 / 206) the 7 days to 11-22 vs 17.6% (32 / 182) the 7 before — −4.5 points, the known crawler sizes excluded by hand (unstamped before #58, 11-20). By window: 11-08..10 27.1% (n 59, a blip), 11-11..14 12.6%, 11-15..20 12.9%, after the 11-20/21 deploys 17.4% (n 23) — the level since 11-11 is the long-run one (12.4% in Aug–Sep), not a regression from a deploy. The founder decides whether the queue resumes. The fleet's `flag-flip` task has opened no PR since 10-08. | the Coach-trust entry · Read = flip + 14 days | queued — stopped by rule 3 (2026-11-22) |
| 4 | `socraticLadder` | activation | flip #3 + 7 d | The tutor walks a stuck person to the fix in three steps. | "the tutor speaks to the query, climbs a ladder…" | queued |
| 5 | `weakSkillNext` | activation | flip #4 + 7 d | The second solve: "next" picks the weakest skill. Reaches only solvers, so it goes after the first-contact rows. | the P1 picker entry | queued |
| 6 | `onboardingIntake` + `goalMeasure` | activation — **adds questions before the first solve** | flip #5 + 7 d | May cut `first_solve_10m` rather than lift it; that is why it is behind the five that cannot. The guardrail in rule 3 is the whole test. `goalMeasure` only acts inside the intake, so they are one flip. | intake + "the goal is asked, measured and planned…" | queued |
| 7 | `interviewFirst` + `interviewCountdown` | interview plan | flip #6 + 7 d | For people with a company or a date; one surface (the countdown card moves under `interviewFirst`). | "interview-first: the plan is the product…" | queued |
| 8 | `freeQuota` + `deadlineOffer` | **money** | founder's go | Only after activation has held. The founder moved these two together on 09-16. | quota + M3 entries | needs Go |
| 9 | `quietEarlyAsks` | money-adjacent | founder's go | Removes asks; still read as a money change. | M4 | needs Go |
| 10 | `goalWallEarly` + `mockDoor` | **money** | founder's go | `mockDoor` is inert without `goalWallEarly`. | M2 + M5 | needs Go |
| 11 | `companySetGate` | **money** | founder's go | Signed archetype companies only. | M1 | needs Go |
| 12 | `adaptivePlacement` | placement | founder's go | Changes who reaches challenge 1; read with the placement mix. **Not flipped on its old calendar date (10-01):** it changes the quiz arm of the first-screen A/B (row 2) while that test is still running — earliest after the 10-17 read. | placement entry | needs Go |
| 13 | `intakeAfterFirstSolve` | activation — **A/B, ask after the first solve** | founder's go, after the founder walks it in production | The founder's plan of 2026-09-25 (P0 1–3): one company question after the first solve, again at the third, then silent; replaces the withdrawn door gate. Cannot move `first_solve_10m` (it comes after the first solve); its guardrail is the second solve in 24 h by arm. | "one question after the first solve" · `company_ask_split` · Read = flip + 7 days | needs Go |
| 14 | `modalPlansFirst` | **money** — A/B, half of modal viewers | founder's go | PLAN item 2: the plan cards above the fold (laptop y 630 → 247, phone 1,203 → 378). Copy and prices unchanged. | "the plans above the fold" · `modal_layout_split` · Read = flip + 21 days | **flipped 2026-10-08** (Go: "50 merge et ve bayrağı aç, go") |
| 15 | `paywallMoments` | **money** — copy and routing, no price or gate change | founder's go | PLAN item 3. Every point where a free person meets Pro offers the way in: the soft-gate toasts carry "See what Pro opens", the 30-day Pro tile and a locked mock card open the modal instead of doing nothing, the tutor's two "Upgrade" links open the plans instead of Profile, three openers name their reason. Small reach by measurement (60 d to 11-14: thirty_day 0 people, daily_difficulty 1, interview 76). | "paywall moments" · `paywall_moment_reach` · Read = flip + 28 days | queued |
| 16 | `companyDirectOpen` | activation — **A/B, half of cold company arrivals** | **2026-12-19** (after the 12-18 company-banner read, same arrivals) | B5, 2026-11-22 (docs/reads/onboarding-walk-2026-11-22.md). The general company door is the one door of five where the hero's "question 1 now" lands on a list and asks for a second press. `direct` opens the banner's question. Asks nothing, gates nothing. Not a money flag, so A0 may flip it. Runs alone: no other onboarding experiment is live while it reads. | "a company arrival opens question 1" · `company_direct_split` · Read 2027-01-30 | **flipped 2026-11-23** at 50/50 (A0, orchestrator-decisions 2026-11-22; ahead of 12-19, banner claim read on the `list` arm) |
| 17 | `runSubmitNudge` | activation — **A/B, half of zero-solve people at their first Run** | the orchestrator's call (row 16 "runs alone") | B5, 2026-11-23 (docs/reads/onboarding-2026-11-23.md). 21 of 32 runners who never solved pressed Run and left without ever being graded; on challenge 91 Run shows the whole answer and nothing says Submit. One line in the output panel. Asks nothing, gates nothing, no accent. Acts after the first run (not `open_to_first_run`) and only before the first solve (not B1's 1 → 3 / 3 → 6). Orthogonal hash to `companyDirectOpen`; not a money flag, so A0 may flip it once the orchestrator allows a second onboarding A/B. | "Run is not Submit" · `first_solve_10m` from assignment by arm · Read flip + 28 d | dark |
| 18 | `freeQuotaHoldout` | **money** — A/B, half of new visitors (first app open in the window) | founder's go, given in chat 2026-11-25 ("Full holdout (Recommended)") — ships ON in its PR | PR #383: day-0 solver 7-day return 44.3% → 23.7% on the 09-25 deploy; `freeQuota` is the suspect the data could not clear. Holdout arm reads `freeQuota` OFF (no wall, no counter, the pre-09-26 in-app wording); returning browsers keep the quota. Enrol 2026-11-28 → 12-25 (moved from 11-26, then from 11-27 on 2026-11-27: each start passed before the merge), balance check 12-04, halfway money read 12-12, read 2027-01-02. | "the free-quota holdout" · `free_quota_holdout` | ON on merge |
| 19 | `healthCheck` | activation — **build-time: a static page + the company-page door + one app door** | **2026-12-02** (fixed deploy date, ledger) | PR #349 (A1/Q1 REVISE): the readiness test becomes the SQL Interview Health Check, the 30+ company pages open it with `src=company-<slug>`, the app's `?goal=` door takes the check's date and role. Asks nothing before the first solve in the app and gates nothing. The flip PR sets the flag, runs `node scripts/build-company-pages.mjs`, `node scripts/build-readiness-test.mjs`, then `npm run build`; `tests/health-check-flag.test.js` fails until the pages match. | "the SQL Interview Health Check" · `readiness_funnel` · Read = flip + 56 days | queued |
| 20 | `leastReadyAsk` | voice — **not money**; one ask a session, shared slot | after A1's walk | 2026-11-25, PR `feat/interview-asks` (plan #367). "Which part of the real interview do you feel least ready for?", eight taps, on a mock's results (first full sitting) and the Interview tab (interview person, 3+ solves, no finished mock); once per browser. The walk checks: the card never sits over Retry / Back or the plans, and Retry still works with the card up. | "what interview-preppers feel least ready for" · `interview_prep_voice` · Read flip + 28 d | dark |
| 21 | `outcomeDebriefAsk` | voice — **not money**; one ask a session, shared slot | after A1's walk | 2026-11-25, PR `feat/interview-asks`; orchestrator decision 2026-11-25 (outcome asked in the app, no email). "Did your interview happen?" on the Coach / Interview tab for a date passed 1–14 d ago or an interview/job_ready intent 21+ d old; passed → the existing offer ask, failed → "What do you wish you had practised more?". The walk checks: never two asks on one screen, the offer modal opens only after "Yes, it went well", the debrief replaces the card in place. | "the interview outcome is asked inside the app" · `outcome_ask_answer` · Read flip + 28 d | dark |
| 22 | `companyMilestoneCopy` | **money copy** — the 6-solve milestone ask, people with a company plan target only; no price, plan, trial or gate change | founder's go, given in chat 2026-11-29 ("6. çözüm şirket metni: evet"); the flip is its own PR after A2 walks it | docs/reads/segment-profiles-2026-11-28.md: interview_company people convert modal → plan at 6% (3/48) at the 6-solve milestone vs 12% at the company-set wall. With `prepTarget.company` and a `findPlanTarget` target, the modal leads with "{solved} of {N} {Company} questions done." and what of that set is Pro (src/utils/milestone-company-copy.js); inside 45 days the deadline headline still leads. Never a readiness number. No A/B (≈ 17 company people reach 6 solves a month): before/after on `seg`. Rows 20–21 are taken by #374 on its branch, so this is 22. | "the 6-solve ask names the company" · `milestone_company_copy` · Read flip + 28 d and + 56 d | dark |

The 42% of first visitors who never open a challenge: row 2 (added
2026-09-23) is the first flag that reaches them.

## Log

| Row | Flipped (merge, UTC) | PR | Guardrail read | Note |
|---|---|---|---|---|
| — `goalGate` (not a queue row) | on 2026-09-25, **off again the same night** | — | none — withdrawn before it reached anyone | Replaced by `intakeAfterFirstSolve` (after the first solve, skippable). Live for minutes; the only shown row was the localhost preview, so rule 1's spacing is unaffected: row 1 stays at its own Earliest (2026-09-30). |
| 2 `firstScreenChallenge` · 8 `freeQuota` + `deadlineOffer` · 10 `goalWallEarly` + `mockDoor` · 11 `companySetGate` | **on 2026-09-26, one commit** | — (direct to main, founder's written Go in chat) | 2026-10-03 (7 d): `first_solve_10m` by first-screen arm; `weekly_engaged`; returned-next-day among 10+ solvers | Founder, 2026-09-26: "bu hedefe ne olursa olsun ulaşmamız lazım" → Go on every money row except 9 (`quietEarlyAsks`) and 12–13. **The one-flag-a-week rule is set aside by that decision, so these reads are confounded by design:** only `firstScreenChallenge` (randomised by aid) reads cleanly; the money rows are read together against O1 (payers / 30 d), not one by one. The free-tier copy shipped in the same commit (3f853276). Daily/weekly challenge solves count toward the 10 (founder accepted, 2026-09-26). **7-day read 2026-10-03** (docs/reads/first-screen-7d-2026-10-03.md): first_solve_10m challenge 51.3% (n 115) vs quiz 21.5% (n 130), bots out; every later step higher in the challenge arm; under n 300 per arm, so nothing changes until the 10-17 read. |
| 1 `diagnosisHints` · 4 `socraticLadder` · 5 `weakSkillNext` | **on 2026-09-30, one commit** | — (direct to main) | 2026-10-07 (7 d): `first_solve_10m` must not fall (25.8% the week to 09-29, confounded upward by the first-screen test); `hint_to_solve` 87.4% (wrong submit → solved in 24 h, week to 09-29) is the claim's metric, read 10-21 | The three P1 solve-surface flags were built to flip together on 09-30 (CLAUDE.md, "P1"); rows 4–5 were spaced a week apart in this queue, and the founder's 09-26 decision ("ne olursa olsun") already set the spacing aside. Read together on `hint_to_solve`, `tutor_ladder`, `next_rec_take` — not separable from each other, separable from the first-screen test (randomised). Found on the flip-day walk and fixed in the same commit: a wrong WHERE that kept the right number of other people was diagnosed as "wrong values" with an AVG() hint (diagnose.js `identityColumn`). **Guardrail read 2026-10-07: tripped on the number** — `first_solve_10m` on the first-screen arms 38.7% (53/137, 09-23→29) → 30.7% (58/189, 09-30→10-06), −8.0 vs a 3-point limit; small n, a weekend and a crawler wave from 10-04 in the window; help-to-solve 64.1% → 68.7% does not implicate the ladder. Recommendation: keep, re-read 10-14 on clean data (docs/reads/p1-guardrail-bing-2026-10-07.md). |
| 5 `weakSkillNext` | **OFF again — PR `flags/weak-skill-next-off` (2026-11-22), on the founder's merge** | this | the ledger read of 11-22: take rate 40.8% → 17.3% (under 10 solves 29.3% → 15.7%) — the claim's own falsification (< 70% of the curriculum arm → revert) | A revert, not a queue flip: the picker stays for the Coach's drill. Turning it on again needs a new claim. |
| 14 `modalPlansFirst` | **on 2026-10-08** | PR #50 (code), flip PR (this) | read 2026-10-29: `modal_layout_split` by arm, bots out | A/B half of modal viewers by aid; control is the pre-10-08 modal byte for byte. Founder's Go in chat. |
| `checkoutTrial` (not a queue row — the money path's own flag) | **on 2026-10-01** | — (direct to main, founder's Go in chat: "go") | 2026-10-09: the first trials reach day 7 — each `pro_trial_started` checked by hand against its user row, then its charge; 2026-10-22: `trial_funnel` | Gate "first session purchase seen through the webhook" met the same morning (India, US$9). The modal says the trial only to a person with none on record. A trial start and its conversion had not been seen live at the flip. Any dispute from a trial conversion turns it off the same day. |
