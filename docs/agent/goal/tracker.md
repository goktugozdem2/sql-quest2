# Goal tracker — G0

The one place that says where the current objective stands today. G0 rewrites
the "Today" block on every run and appends to the other sections. The brief is
`docs/agent/fleet/G0-goal.md`; the objective is `docs/agent/objectives.md`.

---

## Objective: O2, 10 paying customers per 30 days by 2027-02-08

### Today (G0, 2027-01-02, scheduled run). Day 53. Only #812 merged since 12-29; the 12-29 block below stands. Today is the last day a trial can start and still count toward 01-09.

**The wrongful renewal was closed on 12-21** (E1 #803, open since 12-24):
two refunds, two cancels and no 12-23 charge. G0 missed it because it read
only main. A0's merges have been refused by a permission check since 12-23,
so the fleet's week sits in open PRs. No new O2 read since #763. Four days
remain for a trial to start and still count toward 01-09.

| | Value | As of | Source |
|---|---|---|---|
| Payers / 30 d | **5** | 2026-12-17 | B2 day-37 #763 |
| Six-solvers / 30 d | **92 of 285** | 2026-12-17 | B2 day-37 #763 |
| Active paying subscribers | **9** at 12-17, before the wrongful renewal's refund and cancel | 2026-12-17 | B2, #803 |
| Trials in flight | **0 known** (the 12-18 trial ended 12-25, no charge) | 2026-12-24 | E1 #803 |
| Toward 01-09 (target 6) | **1** | 2026-12-17 | B2 |
| Days left | **37** (day 53 of 90) | | |
| Next checkpoint | **2027-01-09: 6** | | objectives.md |

### The gap

- **To 12-10:** only the 11-21 annual is inside that window. Reaching 4 needs
  **3 more first purchases or trial conversions in 18 days**. The last 30 days
  produced 3.
- **To 02-08:** 10 payers a month at today's 3–4% rate needs **~250–330
  six-solvers a month**. Today there are 64, so **×3.9–5.2 short**.
- **The short factor is six-solvers, not the rate after them.** B1's split
  (`docs/reads/funnel-2026-11-22.md`) of the 223 → 64 fall:
  - **~62% volume (L1):** fewer people solve anything. The Bing →
    `/sql-exercises/` door alone is about half of the whole drop (Bing clicks
    292/wk → 21/wk, an impression collapse, not CTR).
  - **~38% the 1 → 6 rate (L3):** it fell from 42% to 26%. Part of it came
    from the `weakSkillNext` handoff, reverted 11-22 (#90). The 10-19 / 10-26
    trough is unexplained.
- **Google is flat** (125–211 clicks a week). It is the floor, not the lever.
- **New on 11-23, L4: India's checkout clicks never convert.** B1's read
  (#208, open) found India is 17 of the 46 people who clicked through to
  checkout in 90 days. Since 10-08, 8 new India-priced people reached a
  Stripe session; none trialled or paid, and none left a decline. They come
  back 21–39 s after the click. The data cannot say why (no UPI/RuPay, a card
  blocked for international use, or no card for a trial). The founder's
  15-minute read of those 8 sessions in Stripe decides the fix. A third of
  the people who reach checkout are on this path, so it is the cheapest lever
  on the 12-10 checkpoint.
- **New on 11-23, L1: Bing's index is RED.** S1's first sentinel run (#203)
  found 833 URLs in Bing's index against a sitemap of 429 (1.94×, red line
  1.3). This fits B1's reading that `/questions/` entered Bing's index while
  clicks fell. #72's bingbot noindex (read 2027-01-08) is the bet on it.
  11-23: still 1.94 (S1); only 8 of 312 question pages re-crawled since #72.
  C1's rule 1 holds: no new page this week; let the two Bing fixes act.
- **11-29, the volume loss is named** (C8, `traffic-drop-2026-11-28.md`).
  People who ran a query halved, 491 → 245 per four weeks, and it is real.
  75% of that drop is the Bing family through `/sql-exercises/` (first
  opens 425 → 67). This is bet 5's question, and it sits in C1/S1's lane.
- **11-29, India checkout is a dead end today** (B1,
  `india-checkout-2026-11-28.md`). 0 of 10 India trial sessions, and the
  only India card fails every off-session charge. G0 recommends to the
  founder: option 1 (the dashboard read), then option 3 (trial off for
  `region IN`).
- **11-28, the quota turned the best returners into the worst** (B1,
  `retention-drivers-2026-11-27.md`). 10+ solves in a first sitting
  returned 68% of the time before 09-26 (n 56) and 10% after (n 29; 27 met
  the wall). Interaction OR 0.07 (0.02–0.27). This is the only behaviour
  that reversed at the flip. The holdout (#384, live 11-28) is the test.
- **11-27, who buys (B1, 90 days, humans only).** Interview-target openers
  (company page, `?company=`, readiness test) are 15% of challenge openers
  and 7 of the 12 payers. They reach trial or paid at about 6× the rate of
  everyone else. Both groups lose the same share before the price (about
  45% never run, about 3 in 4 never see a price). The lever is more
  interview-target people and fewer of them lost before the price, not
  more people in general.
- **11-26, returns halved at the 09-25 flag flip.** Day-0 solvers back within
  7 days: 44% → 24%, on the hour of the six-flag commit. `freeQuota` is the
  strongest suspect, but 78% of the lost returns never met the wall. #384's
  50/50 holdout (founder's go 11-25) is the test, read 12-31. A person who
  does not return does not reach six, so this is L3's biggest open
  question.
- **11-25, where the people are lost (B1 §8c, 28 d, new openers).** Opened a
  challenge → first run loses 202 of 457 (44%), the most of any step, but it
  carries six changes already; #287 (`challenge_left`) is its missing
  instrument and waits on #281. Solve 1 → 6 loses 147 with no experiment on
  it; B1's "Next question first" is queued behind the 12-13 read. Modal →
  plan click loses 90%; price and plans are the founder's.
- **11-24, L3 can't be read before ~12-13.** B1's pre-registered 1 → 6 test
  needs the 11-23 → 12-06 cohorts plus 7 days. Until then nothing new goes on
  the post-solve step (B1's rule), so L3 gets no build rows.

### What the target needs, per lever (planning line, not a forecast)

| Lever | Now | Line for 12-10 | Line for 02-08 |
|---|---|---|---|
| L1 first solvers / 30 d | 222 | ≥ 300 | ≥ 700 |
| L3 1 → 6 (14 d) | 26% | ≥ 36% (the pre-trough level) | ≥ 40% |
| Six-solvers / 30 d | 64 | ≥ 110 | ≥ 280 |
| L4 six → payer | 3–4.7% | hold ≥ 3% | hold ≥ 3.5% |
| Payers / 30 d | 2 | **4** | **10** |

---

## Active bets

Each bet is a merged or soon-merged change with a lever, an expected effect and
a read date. G0 closes a bet only on its read.

| # | Bet | Lever | PR | Expected | Read | Status |
|---|---|---|---|---|---|---|
| 1 | `weakSkillNext` reverted, so the post-solve next step is the ladder again | L3 | #90 | 1 → 6 back to ≥ 36% for the 11-23 → 12-06 cohorts | B1, 11-24 and 12-01 | merged 11-22 |
| 2 | Account ask at 3 solves | L3/L4 | #98 | 3 → 6 does not fall below ~44% among people asked | B1, 12-01 | merged 11-22 |
| 3 | `/sql-exercises/` copy + live counts; site-wide claim guards | L1 | #160, #162 | Bing door impressions stop falling (the cause is not proven to be copy) | C1, 12-14 | **merged 11-23** (#160, #162); deploys on the next Vercel slot |
| 4 | Related links for 15 thin pages | L1 | #163 | ≥ 12 of 15 crawled by Bing after the deploy | C1, 12-20 | **merged 11-23**. The pre-deploy baseline was never read (two plans in a row). The bet is read on 12-20 without it: crawl dates after the deploy only, and the claim says so. |
| 5 | Bingbot noindex on `/questions/` | L1 | #72 | Bing's crawl returns to the money pages | C1, 2027-01-08 | merged 11-20 |
| 6 | Exit-reason ask after a closed modal or wall | L4 (learning) | #155 | reasons for ≥ 10 of the next ~20 expired checkouts | E2, 12-20 | **merged; ON 11-23**. Day 1: 1 shown, 1 answer ("price"). The re-ask defect B1 found is fixed (#286). Read on people. |
| 7 | Company arrival opens question 1, 50/50 | L2 | #156 | company-door `open_to_first_run` up; stop rule in the PR | B5, per PR | **merged; ON 50/50 11-23**. 11-24: 2 vs 5 assigned, ~1% of the harm-check n (B1 §8d). |
| 8 | No onboarding tour over the Pro modal | L4 | #240 | the modal is read, not covered; modal → plan click off its 10% floor | per PR, 12-20 | **merged 11-24** |
| 9 | A failed charge Stripe never attempted does not revoke Pro | L5 | #355 | no payer lost to `attempt_count` 0 again | A3, per run | **merged + deployed (v27) 11-25** |
| 10 | Run is not Submit, after a zero-solve Run | L2 | #243 | first run → solve up for people who ran and never solved | per PR | **merged 11-25; flag still off** (11-28 row 1) |
| 11 | Never promise the trial to someone who has already bought | L4 | #362 | no buyer sees a trial they cannot have | per PR | **merged 11-26** |
| 13 | `freeQuota` 50/50 holdout on new visitors | L3 | #384 | returns and 6-in-7 up in the no-quota arm without money down | B1, halfway money 12-12, final 2027-01-02 | **merged 11-27; enrolling 11-28 → 12-25** |
| 15 | Health Check: goal first, a roadmap back, company pages as the door | L1/L2 | #349 | company-door arrivals reach a plan | per PR | **merged 11-29; door needs `goalMeasure`** (A2) |
| 16 | The 6-solve Pro ask names the person's company | L4 | #474, #495 | modal → plan for interview_company people up from 6% | per PR | **ON 12-01** (A2 walked 11-30) |
| 14 | A runnable starter on desktop empty-editor opens, 50/50 | L2 | #402, #408 | open → first run up on desktop | per `runnable_starter_split` | **ON 11-27** |
| 12 | `challenge_left`: how an open with no run ends | L2 (instrument) | #287 | the 45% open → no-run loss gets a reason | B1, after 7 days | **merged 11-26** |

## Closed bets (what each ruled out)

| Date | Bet | Verdict | What it ruled out or proved |
|---|---|---|---|
| 2026-12-03 | Recover the 11-24 converted India trial (invoice link) | LOST (stop rule, 9 days unsent) | A founder-hand step that waits more than a week is lost money. The off-session India charge cannot work. The fixes for the next person are #355 and #499 (`indiaPayNow`). |
| 2026-11-22 | `weakSkillNext` handoff (09-30) | MISS, reverted | The next-quest takers halved (51–58% → 26–34%) under it. One cause of the rate drop, but not all of it: the 10-05 cohort was under it and still reached six at 40%. |
| 2026-11-22 | Activated-note email (09-12, 10-01) | closed by its own falsification | 80 mailed: 2 came back, 1 plan click, 0 paid. This segment is not mailed again. |
| 2026-11-22 | Hero CTA arm "Test My SQL Skills" | MISS (B2) | 8.7% solved-one against control's 13.3%. |

---

## Run notes

- **2026-11-23.** The scheduled 03:48 UTC run wrote its plan but could not
  push: a fresh routine session has no repository and no GitHub tools, so the
  push was refused with 403. A re-run at 07:07 stopped for the same reason.
  The daily task now fires into the session that holds the repository. This
  run was done there, by hand, at ~07:30 UTC.
- **2026-11-24.** The first scheduled run that worked (03:47 UTC, in the
  session that holds the repository). #176 is still unmerged (A1 REVISE,
  fixed in this run), so the plan goes on #176's branch again.
- **2026-11-25.** First run after #176 merged; the plan goes on
  `goal/2026-11-26` from main. E1's row went unrecorded once and is cut to two
  lines from `stripe_webhook`. #241 sits on one missing orchestrator row; G0
  recommends ON (row 2).
- **2026-11-26.** The trial outcome came from A3's error read, not from E1:
  the money path is better watched by the error lane than by the customer
  lane. The investor 90-day plan is the work order from 11-25; G0's rows now
  name its A-numbers.
- **2026-11-27.** #395 (the 11-27 plan) was still open, so this run went on
  its branch with main merged in, not on a new PR that would conflict in
  the tracker. Two rows were dropped under the two-day rule (E1's lines,
  #241). The 11-24 customer's row cannot be made smaller and stays with the
  founder.
- **2026-11-28.** #395 still open; this run is on its branch again, main
  merged in. The fleet did the experiment-hygiene row itself (#430, #433)
  before G0's row was read. G0 now plans only what no lane owns: the
  founder's money item and the checkpoint call.
- **2026-11-29.** The 11-24 customer's row got sharper, not smaller: B1
  showed the card cannot be charged off-session, so the only working step
  is the invoice link. The first weekly section is due in the 11-30 run.
- **2026-11-30.** The first weekly section is written. A stop rule is set
  on the 11-24 customer's row: it is called lost on 12-03 if the link has
  not gone out.
- **2026-12-01.** The GitHub MCP tools were retired. This PR is opened with
  `gh api` REST, and the run is otherwise unchanged. D2's W49 scorecard
  confirms payers / 30 d drops to 1 on 12-02.
- **2026-12-02.** The founder's 11-30 send day cleared E1's queue: eight
  notes went out about fifteen minutes apart, the $29 note before its
  retry. The rows that stayed open are the ones that need Stripe
  (India, W2, the invoice link) or a production write (A3-2).
- **2026-12-03.** The miss-or-make call: missed, said 7 days ahead as the
  brief requires. B2's row was not written, so the call used E1, A3 and
  D2's dated counts. The 11-24 row closed under its stop rule.
- **2026-12-04.** The Stripe trial converted, the first after-trial
  conversion since the 11-21 annual. `indiaPayNow` is the one money action
  left before 12-10, and its cost is now a named person, not a rate.
- **2026-12-05.** B2 wrote the O2 row from webhook rows (#535). The first
  move on the short factor: six-solvers 64 → 81. One read, not a trend.
- **2026-12-06.** A returning India payer bought again on 12-04, after
  "hired". With the 12-10 trial charge, the checkpoint is reachable on
  paper. The founder-row backlog is the blocker: 3 rows, 2 to 4 days old.
- **2026-12-07.** One payer lost (the $29 renewal, cancel asked), two
  trials gained (both end 12-12). `indiaPayNow` is closed out of the daily
  plan by the stop rule after five days not done.
- **2026-12-08.** D2 counted the 12-04 India payer: 3 payers / 30 d. 12-10
  is one charge away. The short factor is still six-solvers (86 vs ~290);
  D2 asks for half the builder tokens on first-session activation.
- **2026-12-09.** Quiet money days, and E1 has been silent for three days.
  The founder's Stripe cancellation has under 32 hours left. Activation is
  now on a calendar (12-11, 12-18). That is the first time the short factor
  has dated work against it.
- **2026-12-10.** Day 30. Two quiet money days in a row. The assistant
  door is growing, and it carries a stale price from a founder-owned post.
  E1's silence is now the orchestrator's problem, not a G0 row.
- **2026-12-11.** The checkpoint's fourth payer is a person who tried to
  cancel and could not. A target met that way is a refund risk, not
  progress. The cancel and trial-email fixes landed the same evening. They
  only help once deployed, and the next two trials charge today.
- **2026-12-12.** Day 30 read: 4 raw, 3 kept, the reset rule silent. Two of
  the trials converting this week belong to people who never came back after
  day 1. That is money we may have to give back, and the first lever this
  week is honesty with those two, not acquisition.
- **2026-12-13.** Trust before growth: one customer charged after a
  confirmed cancel, one unused $99 annual. Both are founder fixes in
  Stripe. The engaged trial that cancelled is the first case worth an
  answer on why trials do not convert.
- **2026-12-14.** Finding: the activation calendar is not real.
  `firstRunBannerRun` (due 12-11) and the tournament (due 12-12) are both
  still off, with no decision row, three days on. The builders keep
  shipping; the flips that would put the work in front of people do not
  happen.
- **2026-12-15.** The reading lanes stopped (E1, A3 silent since 12-12)
  while the building lanes kept going. A money harm sits unread for four
  days because nobody reads `stripe_webhook`. That is a fleet gap, not a
  founder gap.
- **2026-12-16.** Three days of orchestrator and reading rows undone, while
  building ships daily. G0 cannot route reading work to the cloud (it needs
  production data). So it goes to the founder as "run the laptop loop
  once".
- **2026-12-17.** G0 planned from stale state for three days. It said the
  12-10 refund offer was unsent and the last trial was inactive, and both
  were wrong once E1 read again. A plan is only as good as the last read;
  when the reading lanes stop, G0 says "unreadable", never carries the old
  fact forward as current.
- **2026-12-18.** For the first time since G0 began, the fleet's build
  output is aimed at the short factor (first-session design B1–B4, clarity).
  Whether it moved anything is B1's read, not G0's guess.
- **2026-12-19.** The first new O2 read in nine days moved the count to 5
  and the 01-09 window to 1 of 6. The binding date is now 01-02, the last
  day a trial can start and still count. With 0 in flight, the short lever
  (six-solvers) has two weeks to show, not seven.
- **2026-12-20.** The building lanes shipped three PRs for the first
  session and the filter. The reading lanes shipped none for four days.
  The refund deadline is three days out and nobody can see it.
- **2026-12-21.** A row that asks a lane to read and gets no run twice
  cannot be made smaller. It moves to the person who can see the fact
  directly. Here that is the founder in Stripe.
- **2026-12-22.** The refund fact came back through customer voice
  (#777), not through E1. Any lane that reads `pro_events` can answer a
  money row. G0 scores the fact, whoever read it.
- **2026-12-23.** Reads are now due faster than the laptop loop runs.
  Four came due in two days and none landed. G0 cuts each read to one
  number before adding any new one.
- **2026-12-24.** A row G0 gave the orchestrator to decide came back
  shipped (#795). The fleet moves fastest on product rows and slowest on
  reads, so G0 now folds each read into the one lane that still runs on
  schedule: B2 on Fridays.
- **2026-12-25.** Halfway through O2. Day 45 of 90, 5 payers against 10.
  The gate stopped too (A0 silent since 12-22). Now only the building
  lanes and G0 run every day, and building alone has not moved the count.
- **2026-12-29.** G0 called the refund "unreadable" for five days while
  E1's open PR #803 held the answer. Reading only main is not reading.
  When merges stall, the facts live in open PRs. G0 now reads the open
  PRs of the reading lanes first.
- **Throughput is not the problem.** 149 PRs merged on 11-22 and 11-23 and
  29 are open, while payers / 30 d has not moved. G0's job is to keep the
  merge order money-first, not to add rows.

## Daily log

| Date | Payers / 30 d | Six-solvers / 30 d | Short lever | Rows planned | Rows shipped (previous plan) | Plan |
|---|---|---|---|---|---|---|
| 2026-11-22 | 2 | 64 | L1 (volume), then L3 | 6 | first run | `2026-11-23.md` |
| 2026-11-23 | 2 (a day old) | 64 (a day old) | L1, with L4 (India checkout) new | 6 | 1 shipped, 2 partial, 2 not started, 1 due 11-24 | `2026-11-24.md` |
| 2026-11-24 | 2 (to 11-23 21:34Z) | 64 (11-22) | L1 (Bing: wait), L4 (India: founder) | 4 | 2 shipped, 1 pending, 2 dropped, 1 blocked on founder | `2026-11-25.md` |
| 2026-11-25 | 2 (to 11-24 08:21Z) | 64 (11-22); 56 new-opener 28 d | six-solvers: open → run (44%) and 1 → 6; money path for 12-10 | 5 | 1 not recorded (made smaller), 1 partial, 2 not due | `2026-11-26.md` |
| 2026-11-26 | 2 (to 11-25 07:12Z) | 64 (11-22) | six-solvers, with returns halved since 09-25 (holdout #384); money: the revoked converted trial | 5 | 2 partial, 1 not done (made smaller), 2 not due | `2026-11-27.md` |
| 2026-11-27 | 2 (to 11-26) | 64 (11-22) | interview-target people lost before the price; experiment load on new visitors | 3 | 1 partial, 2 not done (dropped), 1 not done (founder, carried), 1 not due | `2026-11-28.md` |
| 2026-11-28 | 2 first charges (30 d to 11-26) | 64 (11-22); 6-in-7 11.3% | six-solvers; the quota wall turns away heavy first sessions (holdout live) | 2 | 2 shipped (1 row partly), 1 dropped (`runSubmitNudge`), 1 not due | `2026-11-29.md` |
| 2026-11-29 | 2 first charges (30 d to 11-26) | 64 (11-22); runners halved | volume: the Bing family via `/sql-exercises/`; money: India checkout 0 of 10 | 4 | 1 not done (founder, day 5), 1 not due | `2026-11-30.md` |
| 2026-11-30 | 2 first charges (30 d to 11-26) | 64 (11-22) | money: three named people wait on the founder; L4 build #474 | 3 | 1 shipped (weekly), 2 not done (founder), 1 not due | `2026-12-01.md` |
| 2026-12-01 | 2 (→ 1 on 12-02) | 64 (11-22); new six-solvers W48 20 | money: the failing $29 subscriber (retry today), three founder items | 4 | 1 shipped (#474 merged), 1 not done (founder), 1 not due | `2026-12-02.md` |
| 2026-12-02 | 1 (from 12-02) | 64 (11-22) | money: two charges inside 12-10; the call is tomorrow | 3 | 2 shipped ($29 note, flag ON), 1 not done (founder), 1 due 12-03 | `2026-12-03.md` |
| 2026-12-03 | 1 | 64 (11-22) | the call: 12-10 missed (best case 2); reset read on 12-10 | 3 | 1 shipped (the call), 1 not written (B2), 1 not done (founder) | `2026-12-04.md` |
| 2026-12-04 | 2 | 64 (11-22) | money: `indiaPayNow` still off (one India click lost to the trial path) | 3 | 1 half (trial read), 1 not done (founder), 1 due 12-10 | `2026-12-05.md` |
| 2026-12-05 | 2 | 81 (12-03) | money: the 12-10 trial charge; `indiaPayNow` still off | 3 | 1 not done (founder), 2 due | `2026-12-06.md` |
| 2026-12-06 | 2 (+1 uncounted) | 81 (12-03) | money: the 12-10 charge, the India go + secret | 4 | 0 of 2 founder rows | `2026-12-07.md` |
| 2026-12-07 | 2 (+1 uncounted) | 81 (12-03) | money: the 12-10 charge; the Stripe cancellation before 12-11 | 3 | 2 of 3 (note sent, retry read) | `2026-12-08.md` |
| 2026-12-08 | 3 | 86 (12-06) | volume: half the builder tokens on activation (D2 opt 1); money: the 12-10 charge | 4 | unreadable (no E1 run since 12-06) | `2026-12-09.md` |
| 2026-12-09 | 3 | 86 (12-06) | money: the 12-10 charge; volume: firstRunBannerRun 12-11 | 3 | 1 of 2 readable done (activation row) | `2026-12-10.md` |
| 2026-12-10 | 3 | 86 (12-06) | money: the 14:32 charge; L2: the $19 dev.to line | 4 | 0 of 2 readable (E1 silent, cancel unreadable) | `2026-12-11.md` |
| 2026-12-11 | 3 kept + 1 at risk | 86 (12-06) | money: refund offer, deploy before the 12-12 charges | 4 | 0 of 4 (B2 row missing; 3 unreadable) | `2026-12-12.md` |
| 2026-12-12 | 4 (3 kept + 1 at risk) | 90 (12-10) | money: refund offers to two inactive annuals; deploys | 5 | 1 of 4 (B2 row done) | `2026-12-13.md` |
| 2026-12-13 | 4 (3 kept + 1 at risk) | 90 (12-10) | trust: refund the charged cancel; Stripe key permission | 6 | 2.5 of 4 (Snowflake read, webhook live, 12-12 annual moot) | `2026-12-14.md` |
| 2026-12-14 | 4 (3 kept + 1 at risk) | 90 (12-10) | trust: the Snowflake refund; volume: clarity build started | 4 | 0 of 3 readable (no E1/A3 since 12-12) | `2026-12-15.md` |
| 2026-12-15 | 4 (3 kept + 1 at risk) | 90 (12-10) | trust: the Snowflake refund; the reading lanes restarted | 5 | 0 of 3 readable | `2026-12-16.md` |
| 2026-12-16 | 4 (3 kept + 1 at risk) | 90 (12-10) | trust: the Snowflake refund; run the laptop loop | 4 | 0 of 4 (2 not done, 2 unreadable) | `2026-12-17.md` |
| 2026-12-17 | 4 (3 kept + 1 at risk) | 90 (12-10) | trust: refund the wrongful renewal before 12-23; Stripe trial_will_end | 4 | 1.5 of 3 (loop ran; offer had been sent) | `2026-12-18.md` |
| 2026-12-18 | 4 (3 kept + 1 at risk) | 90 (12-10) | read: B2 Friday row; trust: refund before 12-23 | 4 | 0 of 3 readable | `2026-12-19.md` |
| 2026-12-19 | 5 (4 first-ever) | 92 (12-17) | trust: refund before 12-23; runway: trials by 01-02 | 5 | 1 of 1 due (B2 row); refund not done 12-18 | `2026-12-20.md` |
| 2026-12-20 | 5 (4 first-ever) | 92 (12-17) | trust: refund before 12-23; read: B1 12-22 | 5 | 1 of 3 (B2 filter done; refund, Stripe unreadable; E1 not run) | `2026-12-21.md` |
| 2026-12-21 | 5 (4 first-ever) | 92 (12-17) | trust: refund before 12-23 16:37; read: B1 12-22 | 4 | 0 of 3 readable (E1 row out under the stop rule) | `2026-12-22.md` |
| 2026-12-22 | 5 (4 first-ever) | 92 (12-17) | trust: cancel before 12-23 16:37; read: B1 12-22 | 5 | 1 of 2 readable (refund read: not done 12-21) | `2026-12-23.md` |
| 2026-12-23 | 5 (4 first-ever) | 92 (12-17) | trust: cancel before 16:37 today; read: B1 cut to one number | 5 | 0 of 4 (refund, Stripe unreadable; B1, orchestrator not done) | `2026-12-24.md` |
| 2026-12-24 | 5 (4 first-ever) | 92 (12-17) | trust: refund (12-23 charge unread); read: B2 Friday row | 4 | 1 of 4 (#795 shipped; refund, Stripe unreadable; B1 out under the stop rule) | `2026-12-25.md` |
| 2026-12-25 | 5 (4 first-ever) | 92 (12-17) | read: B2 Friday row today; trust: refund + cancel | 4 | 0 of 3 readable (refund, Stripe, deploy unreadable) | `2026-12-26.md` |
| 2026-12-26 | 5 (4 first-ever) | 92 (12-17) | read: B2 O2 row (missed 12-25) | 4 | 0 of 4 (nothing merged in 24 h) | `2026-12-27.md` |
| 2026-12-27 | 5 (as of 12-17) | 92 (12-17) | read: one laptop run (B2, then A0) | 1 | 0 of 4 (nothing merged, second day) | `2026-12-28.md` |
| 2026-12-28 | 5 (as of 12-17) | 92 (12-17) | read: one laptop run (B2, then A0) | 1 | 0 of 1 (nothing merged, third day) | `2026-12-29.md` |
| 2026-12-29 | 5 (as of 12-17) | 92 (12-17) | merge: founder merges A0's order; fix A0 permission | 4 | 0.5 of 1 (laptop ran, no B2 row); refund done 12-21 (#803) | `2026-12-30.md` |
| 2026-12-30 | 5 (as of 12-17) | 92 (12-17) | merge: the founder merges A0's order | 4 | 0 of 3 readable (none done) | `2026-12-31.md` |
| 2026-12-31 | 5 (as of 12-17) | 92 (12-17) | merge: the founder merges A0's order; read: 01-09 checkpoint | 4 | 0 of 3 readable (none done) | `2027-01-01.md` |
| 2027-01-01 | 5 (as of 12-17) | 92 (12-17) | merge queue; read: 01-09 checkpoint | 4 | 0 of 3 readable (none done) | `2027-01-02.md` |
| 2027-01-02 | 5 (as of 12-17) | 92 (12-17) | merge queue; read: 01-09 checkpoint | 4 | 0 of 3 readable (none done) | `2027-01-03.md` |

## Weekly

### Week 1: 2026-11-23 → 11-29 (written Monday 11-30)

**The number.** Payers / 30 d: 2 on 11-22 → 2 on 11-26. Six-solvers / 30 d:
64 (11-22), not re-read on the same definition; B2 reads it 12-03. Active
subscribers: 4, MRR $49.58. **Nothing moved.** About 260 PRs merged in the
week.

**What the week learned** (each from a dated read, none from a guess):
1. **Volume.** People who run a query halved since September, and the drop
   is real. 75% of it is the Bing family through `/sql-exercises/` (C8,
   11-28). Google is flat.
2. **Return.** The quota turned the best first sessions into the worst
   returners: 10+ solves came back 68% of the time before the quota and 10%
   after, with an odds ratio of 0.07 (B1, 11-27). The holdout (#384) has
   been live since 11-28.
3. **Who pays.** Interview-target openers are 15% of openers and 7 of the
   12 payers. They reach trial or paid at 6× the rate of everyone else, and
   are lost before the price at the same rate as everyone else (B1, 11-26).
4. **Where money dies.** India checkout is 0 of 10. The one India card
   fails every off-session charge. The webhook revoked a converted trial on
   our own bug; that bug is fixed (#355), but the customer is still lost
   (A3, B1).

**What the fleet built that bears on O2:**
- the webhook fix (#355);
- the trial-promise fix (#362);
- the holdout (#384);
- `runnableStarter`;
- `mobileRunBar`;
- `challenge_left`;
- the tournament frame (launches 12-12);
- the company first screens (Monzo, Amazon, Wise, Snowflake, Stripe).

None of it can show in payers before 12-10. The holdout reads 12-12 and
2027-01-02, and the tournament launches 12-12.

**What did not happen, and what it cost.** Five founder items were asked
on every day of the week: the 11-24 invoice link, India option 1, the
`checkout-abandon` deploy, the A3-2 index and #281's migration. The first
two are the only purchases within reach before 12-10. Measured in the only
unit that counts here, the week's cost is possibly one of the three
purchases 12-10 needs.

**Lever ranking for week 2:**
1. **Money in hand.** The three named people in plan row 1. They cost
   minutes and stand nearest to a payment.
2. **L4 for the 6× segment.** #474 (company name at the 6-solve ask).
3. **L3.** No new row while the holdout reads.
4. **L1.** No new pages; the Bing fixes act on their own clock.

**G0's own process.** #395 carried four runs because it sat in draft, and it
merged on 11-29. From this week each run opens its own PR from main, as the
brief says. Rows dropped under the two-day rule: E1's lines, #241,
`runSubmitNudge`. None of them could move 12-10.
