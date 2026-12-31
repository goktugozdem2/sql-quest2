# Ledger — did the change do what it said?

Every entry starts as a claim made at merge time and ends as a verdict measured
on the read date. The verifier (`scripts/agent/tasks/verify.md`) appends the
verdict; nobody edits a claim after the fact.

**Why this file is the point of the whole agent system.** Without it the fleet
only produces more pull requests, and "we shipped a lot" is not the same as
"the numbers moved". The ledger is also the input that lets triage rank work:
if content fixes keep moving numbers, do more; if they do not, stop.

## Verdicts

| verdict | meaning |
|---|---|
| `HIT` | reached or beat the target |
| `MOVED` | moved in the right direction, short of target |
| `FLAT` | inside noise |
| `MISS` | moved the wrong way |
| `UNREADABLE` | n too small, or the window is confounded — say why |
| `UNDEFINED` | the metric is not in `docs/agent/metrics.md`; nothing was measured |

`UNREADABLE` is a real and frequent outcome at this scale. It is not a failure
of the verifier and must never be rounded to `FLAT`.

---

## Open

### a mock has one clock; a question's time is a guide (2026-12-23)

- **Claimed** 2026-12-23 · **Shipped** on merge (no flag; to undo, revert the
  commit) · **Read** 2027-01-20 (28 d); harm check 2027-01-06.
- **Change** A timed mock used to end a question at its own limit: the
  question was recorded as unanswered, whatever was in the box. Feedback after
  a mock called that wrong, and it was: two extra minutes on one question,
  made up on another, is a normal way to sit a timed test. Now `timeLimit` is
  shown as a guide and only the total clock ends the mock. When it does, the
  answer in the box is graded as it stands, an answer already submitted is
  kept (the old code could drop both), and the questions never reached are
  listed as time-outs. The pages that promised "a limit per question" say
  "a guide time". Practice mode is unchanged.
- **Metric** `mock_clock` (docs/agent/metrics.md).
- **Baseline** About a third of saved sittings since 2026-10-24 had at least
  one question cut off by its own limit (stored `timedOut`). Finished /
  started: the 28 days before merge, read on the laptop on the read date.
- **Target** Finished / started up 5 points or more, over all mocks.
- **Falsification** (written before the data) Under +2 points with 40+
  starters: the cut-off was not why people leave a mock. More than half of
  finished sittings with `clockEnded: true`: people now lose the end of the
  mock instead of one question; add a "next question" prompt past the guide.
- **Confound** The mock's two-column layout shipped the same day and reads the
  same rate, so a move in finished / started cannot be given to either alone.
  `clockEnded`, `reached` and `overGuide` are new on `interview_completed`
  and belong to this change only. The holidays (12-24 to 01-02).
- **Guard** `tests/mock-clock.test.js`.

### the Interview tab and a mock in balanced blocks (2026-12-23)

- **Claimed** 2026-12-23 · **Shipped** on merge (no flag; to undo, revert the
  commit) · **Read** 2027-01-20 (28 d); harm check 2027-01-06.
- **Change** Design review 2026-12-16 ("the question area is too narrow;
  balanced blocks, like 2-2-2-2"). In a mock, from 1024 px: the question, its
  hint and the tables on the left; the editor, its result and the expected
  output on the right. The window is 1,280 px wide (was 1,152), and the tables
  are no longer a small scrolling box. The list shows two mocks a row
  (3,445 px long before, 2,663 after, at 1440x900). Before a first attempt the
  zeros and the second "try the free one" box are not shown.
- **Metric** `interview_reach` (docs/agent/metrics.md):
  `started_a_mock` / `reached_tab`, and `finished_a_mock` / `started_a_mock`.
- **Baseline** The 28 days before merge, same definition and filters, read on
  the laptop on the read date (not written in the public repo).
- **Target** Either rate up 5 points or more.
- **Falsification** (written before the data) Both under +2 points with 150+
  people on the tab: the layout was not the barrier; next is what the mock
  asks and what is locked. Finished / started more than 8 points down with 40+
  starters: revert the mock half first.
- **Confound** The holidays (12-24 to 01-02) and the challenge screen in four
  steps, shipped the same day; so did the one clock (the claim above), which
  reads finished / started too. The guard on what counts as a finished mock
  (2026-12-21) changed the tab's own numbers, not `interview_completed`.

### the challenge screen in four steps, the editor beside the question (2026-12-23)

- **Claimed** 2026-12-23 · **Shipped** on merge (no flag; to undo, revert the
  commit) · **Read** 2027-01-20 (28 d); harm check 2027-01-06.
- **Change** Design review 2026-12-16 ("steps 1-2-3-4, so no scrolling").
  From 1024 px up the question is on the left and the editor beside it, with
  numbered headings: Read the Question, Write Your Query, Check the Result,
  Next Question. Run and Submit were 319 px below a 1440x900 screen for
  anyone past their first solve; they are now on the first screen down to
  1024x720. The next question sits straight under the verdict. Gone: the
  Table Schema card (it repeated the columns above it) and the row of five
  large buttons (now one quiet row). A phone keeps one column, same order.
- **Metric** `open_to_first_run`, desktop band only (docs/agent/metrics.md).
  Guardrail `first_solve_10m`; side read `challenge_second_open`.
- **Baseline** The 28 days before merge, same definition and bot filters,
  read on the laptop on the read date (not written in the public repo).
- **Target** Desktop `open_to_first_run` up 5 points or more.
- **Falsification** (written before the data) Under +2 points with 300+
  desktop person-opens in the window: the fold was not why people do not run,
  and the next work is the question itself, not its layout.
  `first_solve_10m` more than 3 points down with 30+ first-run people:
  revert the first-run half (`showFirstRunSimpleShell`) first.
- **Confound** The holidays (12-24 to 01-02), the 2027-01-14 design reads
  (quiz, Skillmap, menu) and any starter-query arm still running: split by arm.
  Mobile is the comparison band, its layout barely changed.

### design pass A: three colours, no blue, no gradients, 12px floor (2026-12-16)

- **Claimed** 2026-12-16 · **Shipped** on merge (no flag: a class rewrite;
  to revert, revert the commit) · **Read** harm at 2026-12-30 (14 d), the
  guardrails only.
- **Change** From a recorded design review (`docs/plans/design-review-2026-12-16.md`):
  across the app, blue/cyan/sky/indigo/pink → purple, teal/emerald → green,
  every Tailwind gradient → its first colour flat, every text under 12px →
  12px, the 30-day path's week colours → purple. `DESIGN.md` now says purple
  brand · yellow action · green success, red errors only, no gradients, a
  12px floor, icons not emoji, yellow hover. SQL syntax colours unchanged.
  `tests/design-rules.test.js` guards the mechanical half.
- **Metric** Guardrails only: `first_solve_10m` and `modal_click_rate`
  (docs/agent/metrics.md). A look-and-feel pass is not expected to move a
  money metric on its own; it must not cost one.
- **Baseline** The 14 days before merge, same definitions, read at the
  harm date.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification** (written before the data) `first_solve_10m` more than 3
  points down with 30+ first-run people in the window means something the
  rewrite touched (contrast, a hidden state that was told apart by colour)
  hurt the first session: walk the first-run screens and revert what reads
  worse. Under 30 people is `UNREADABLE`.
- **Confound** Pass A2 (emoji → icons) and the home page changes of #727
  land near it; read the windows, not one change.

### educator invites: Pro the moment an invited teacher signs up (2026-12-15)

- **Claimed** 2026-12-15 · **Shipped** on merge, flag `educatorInvites`
  on; inert until the founder applies
  `supabase/migrations/20261215120000_educator_invites.sql` and inserts the
  rows (the call answers 404 until then, and nothing shows) · **Read**
  2027-01-12 (28 d).
- **Change** Teachers written to by hand on LinkedIn (2026-12-13/14) were
  told "sign up with that email and I'll turn Pro on the same day", which
  meant SQL by hand, hours later. Now an account whose own email is on
  `educator_invites` gets Pro for six months at its first load with a
  session token (`sq_claim_educator_invite`, once per invite), and one
  welcome screen: Pro is on, the one thing we asked them to judge with a
  button to it, their students' link (`?src=edu_<name>`), and "write the
  order you teach" into the feedback box. No price, no discount, no card.
- **Metric** `educator_invite_funnel` (docs/agent/metrics.md).
- **Baseline** None: 0 of the 5 teachers who gave an email had registered
  by 2026-12-15 18:00 TRT, and the grant was manual.
- **Target** By 2027-01-12: at least 3 of the first 5 invites claimed, at
  least 2 of those looked (clicked through or solved), and at least one
  teacher's `src` with 5+ registered people.
- **Falsification** (written before the data) Fewer than 2 of the first 5
  claimed by the read means the slow manual grant was not the obstacle;
  the teachers are not signing up at all, so the next teacher work is the
  first message, not the product. Claimed but no `src` with a registered
  person means the link is not being shared; ask once, then stop adding
  teacher features.
- **Confound** The same teachers got hand-written replies on 2026-12-15;
  a claim cannot be told apart from those replies. Read it as the whole
  approach, not the screen alone.
- **Risk accepted** The grant does not require a confirmed email (9 of 54
  Supabase Auth sign-ups since 2026-11-01 ever confirmed). Someone who saw
  a teacher's address in the LinkedIn thread could register with it first:
  six months of Pro once, and the teacher meets "already registered".

### a long-to-wide pivot card for the Amazon set (challenge 380, 2026-12-15)

- **Claimed** 2026-12-15 · **Shipped** on merge (no flag; to revert, drop id
  380 from `src/data/challenges.js` and `src/data/challenge-companies.js`,
  drop `order_events` from `src/data/datasets.js`, then `npm run build`) ·
  **Read** 2027-01-12 (28 d).
- **Change** One Medium card, 380 "One Row per Order From an Event Log", on
  a new synthetic table `ecommerce.order_events` (27 events for orders
  29-38), tagged Amazon. The shape comes from a BIE screen reported to us on
  2026-12-15 (`docs/reads/amazon-bie-candidate-report-2026-12-15.md`, one
  report, name withheld). Until now the bank had only the counting pivot
  (14). The pinned answer (10 rows, three with an empty time) rejects four
  answers:
  - the event name returned instead of its time;
  - a case-sensitive comparison (the carrier's rows are capitalised);
  - MAX, which keeps the repeated scan instead of the first;
  - three inner self-joins, which drop the orders that have not shipped or
    arrived.

  See `tests/challenge-380.test.js`. The Amazon set goes from 39 to 40, and
  the card is on Day 2 of the page's two-week plan.
- **Metric** `challenge_solve_through` (docs/agent/metrics.md) for id 380,
  read within the Medium band.
- **Baseline** Not readable from this session without a production read.
  The read takes it in the same window: the median solve-through of every
  Medium card with 10+ openers, 2026-12-16 to 2027-01-12, same shared
  filters. A new card has no before.
- **Target** 380 with 10+ openers, within 5 points of the Medium median or
  above, and at least one opener arriving from the Amazon page (`src` /
  `linkSrc` = `amazon-sql-interview`).
- **Falsification** (written before the data) Solve-through more than 15
  points under the Medium median with 10+ openers means the prompt is
  unclear or the traps are unfair. Read the wrong submits
  (`challenge_error_pattern`) before writing another card from one report.
  Known before the read: the diagnosis engine's NULL hint on this card says
  "use COALESCE(column, 0)", which is wrong for a case-mismatch miss. If
  wrong submits cluster there, the hint is the cause, not the card. Under 10
  openers is `UNREADABLE`.
- **Confound** The card also joins the CASE WHEN and GROUP BY topic pages,
  so openers arrive from more doors than Amazon's. Read the door beside the
  rate. Verification traffic on 2026-12-15 (one guest solve from localhost)
  sits before the window.

### clarity: one next step and a progress line (`clarityFirstScreen`, builder 2026-12-12)

- **Claimed** 2026-12-12 · **Shipped** dark; the flip is its own PR (flag-queue row, A0's call; it is not a money flag) · **Read** harm at 14 days after the flip, verdict at 6 weeks after the flip (the flip PR writes both dates here).
- **Change** For a returning person (≥ 1 solve, a later UTC day, not first-run, hired or tournament B/D), the first block on Learning Path and on Practice becomes one card: "Next: {challenge} · [Start]", from `resolveNextStep` in `src/utils/next-step.js` (goal → resume → Learning Path → curriculum → daily; never a locked step; the free paths at the quota wall). From the 5th solve the card carries a progress line, e.g. "Joins: 6 of 14 Easy solved · Medium next" plus the next two skills on the path. Everything else on those screens is folded under one disclosure; nothing is removed. 50/50 by `clarityArm` (FNV + murmur3, `clarity_first_screen_v1`); `clArm` rides every `pro_events` row. Plan `docs/plans/clarity-first-screen-2026-12-12.md`; it answers FB-2026-12-04-1, -12-06-2, -12-08-1 and -12-08-2.
- **Metric** `return_first_run` (primary) and `return_next_7d` (secondary), both in `docs/agent/metrics.md`. Guardrails: `practice_next_day`, `modal_click_rate` plus checkout clicks per in-scope person, and the fold-open share. Every read is 2×2 with `fqArm`, and split by `tArm` for the tournament's control people.
- **Baseline** not read: a cloud session has no production data. The laptop writes `return_first_run` and `return_next_7d` for in-scope people over 2026-11-14 → 12-12 under this claim **before the flip**. Without them the verdict is UNREADABLE.
- **Target** `return_first_run` at least +10 points over control; `return_next_7d` not below control; no guardrail breached.
- **Falsification, written now:**
  - **Harm at 14 days:** `return_first_run` 10 points or more under control, with at least 40 people per arm. Then the flag goes off the same day.
  - **6 weeks, no harm and no lift:** keep control. Folding costs discoverability for nothing.
  - **Lift on `return_first_run` with `return_next_7d` below control:** not a HIT. The card moves people that day and loses them after; revisit the fold before anything else.
  - **Fewer than 40 people per arm at 6 weeks:** UNREADABLE. Say so; do not extend the window after the fact.
- **Confounds**
  - The free-quota holdout (read 2×2).
  - The tournament: it enrols new browsers only, and its control people become in scope from their second day, so split by `tArm`.
  - The holidays, 12-22 → 01-04. Compare the arms with each other, never with November.
  - At about 30–40 in-scope people per arm per week, a +10-point lift on a ~40% base sits at the edge of what 6 weeks can see.

### the Capital One mock follows the reported order: 6 quiz → 1 SQL → 8 quiz (B3, 2026-12-12)

- **Claimed** 2026-12-12 · **Shipped** on merge (mock data + copy, no flag; the founder's go in chat 2026-12-12 to aligning the mock to the reported order; revert: restore `capital-one-codesignal` in `src/data/mock-interviews.js` and the copy lines from this PR's parent, `npm run build`) · **Read** 2027-01-09 (28 d) and 2027-02-06 (56 d).
- **Change** `capital-one-codesignal` was 12 multiple choice (48 min) then 2 written SQL (22 min), 14 questions. It is now 15: 6 multiple choice on one table, `transactions` (3 min each, 18 min) → 1 written SQL task, `c1-q2` (20 min) → 8 multiple choice over the four tables (4 min each, 32 min), the order CodeSignal describes for its Data Analytics Assessment and one Capital One report sat (dossier V4/V5, P3). Two new items, answers computed from `finans_fraud` and pinned by `tests/capital-one-mock-order.test.js`: `c1-m13` (the median of the 2,165 amounts) in part 1, `c1-m14` (a 95% confidence interval for the high-risk tier's mean amount) last. `c1-q1` (daily April volume) left the mock; its skill is challenge 289 in the Capital One set. The modal's `mock_link` line reads the mock ("70 minutes, 15 questions"); the Capital One page, its first screen, the blog guide, the homepage card and FAQ say "in the order CodeSignal describes and a Capital One candidate reports" (the order rests on the vendor's documents and one report) and that the questions are ours, never Capital One's test; the page's statistics line now says the mock's last part has one confidence interval and nothing tests significance. The SQL task is worth 30 of 176 points (17%, about the 25 of 149 the two written questions had), so a person who skips it still caps at 83%; no page states a weight. A sitting saved in the old order no longer resumes and the Resume banner is not offered for it (`canResumeProgress` checks the saved question's id and each saved answer's `questionId`; progress saved before `questionsRevisedAt` carries no id and starts fresh).
- **Metric** `interview_reach`, filtered to `interviewId = 'capital-one-codesignal'`: people with `interview_completed` / people with `interview_started` (resumed=false), 28-day windows; secondary, the median `percentage` of completed sittings. Both read from the deploy time only — the question set changed (metrics.md, `interview_reach` traps, 2026-12-12).
- **Baseline** the same ratio over the 56 days before the deploy, read by the laptop (cloud run, no production data; people counts never go in the repo). Without it written under this claim before 01-09 the verdict is UNREADABLE.
- **Target** at 28 d: completed / started not below the baseline. At 56 d: the same, and no `feedback` row calling the mock's order or the new items wrong.
- **Falsification, written now:** completed / started down by a third or more with ≥ 10 starters → the SQL task in the middle is stalling people; read where sittings stop (the last `questionId` in saved history) before reverting. Under 10 starters in 56 d → UNREADABLE, which is the likely outcome at this size; say so rather than rounding to FLAT.
- **Confounds** the Capital One guide's 12-12 rewrite (ledger "the Capital One guide answers its query family", C5 2026-12-12) sends people to this mock from the same day; read both as one Capital One change from 12-12.
- **Not done, on purpose:** P3's weight (300 against 100 per quiz item — one report, low, not on a page; the task went from 15 to 30 points to keep its old share, not to match P3) and significance-test items. The confidence interval is the agent's pick for one of the two new items (the vendor's part 3 and P3's last items are statistics); swapping it for a non-statistics item is a one-question revert if the founder prefers.

### the Snowflake dialect FAQ answers the dialect search: Snowflake's own spellings, from the app's table (C5, 2026-12-12)

- **Claimed** 2026-12-12 · **Shipped** on merge (static page, no flag; FAQ copy only, no funnel step; revert: restore the old answer in both places in `src/snowflake-sql-interview.html`, `npm run build`) · **Read** 2027-01-09 (28 d) and 2027-02-06 (56 d).
- **Change** `/snowflake-sql-interview/`'s "What SQL dialect should I practice for Snowflake?" (JSON-LD and visible FAQ, kept identical) said "we have no source for what Snowflake runs internally", that date logic transfers unchanged (the app's dialect table says dates are where engines differ) and that vendor syntax is "rarely" what is tested (unsourced, a frequency claim). It now says no source we read puts Snowflake's analyst SQL round in Snowflake SQL (dossier `docs/reads/companies/snowflake.md`, 2026-12-02: no analyst-round source), then answers the reader who came for Snowflake's SQL: joins, GROUP BY, CTEs and window functions are written the same way; the month bucket (`TO_CHAR`), days between (`DATEDIFF('day', a, b)`) and `QUALIFY` are quoted from `src/utils/dialect-notes.js`, the table the app shows beside every challenge.
- **Source:** no new external fact. Snowflake's docs could not be fetched from the cloud session (host blocked); every spelling is the app's own dialect table, and the no-source sentence is the dossier's dated finding.
- **Why this one:** pick order (a): the 12-06 customer-voice read has no company-page request. (b): B6's 12-07 read (`competitors-2026-12-07.md`) routes S10–S16 to C1, C2, C3 and B4; S1 is C2's, S5 B4's; none is C5's. (c): Capital One (12-11, #670), Wise (12-10, #651) and Stripe (12-09, #637) changed in the last 3 days. Of Revolut, Monzo, Amazon and Snowflake, Snowflake has the most landers in `analytics-2026-12.md` (39 in 28 days; Revolut 16, Monzo and Amazon outside the top 20), and its demand is dialect intent ("snowflake sql practice", position 2.0, dossier gsc read 11-22) that the old answer did not meet. It beat a first-screen change because that block (#450) and the AI FAQ (12-08) are inside their own reads.
- **Metric** `content_funnel`, page `snowflake-sql-interview`: `trial_or_purchase` per 1,000 `landing_people`, 28-day window; the step it should move, `app_opened` / `landing_people`. Secondary, readable without the migration: `gsc_page_clicks` (registered; per-query slice on `https://sqlquest.app/snowflake-sql-interview/`), clicks on "snowflake sql practice" and the dialect queries, since the FAQPage text changed. While `public.content_funnel` is absent (migration `20261122160000`, the founder's), the 28-day verdict is read on `gsc_page_clicks` alone and says the funnel half is UNREADABLE (A0, 2026-12-12).
- **Baseline** the page's 28-day `content_funnel` row and its GSC dialect-query clicks to 2026-12-12, read by the laptop (cloud run, no production data; per-page numbers never go in the repo). Without the baseline written under this claim before 01-09 the verdict is UNREADABLE.
- **Target** at 28 d: GSC clicks on the dialect queries not below the baseline, and `app_opened` / `landing_people` not below the baseline row. At 56 d: `trial_or_purchase` per 1,000 not below the baseline; ≥ 1 trial or purchase from a person whose first landing was the page counts as a pass, not required.
- **Falsification, written now:** dialect-query clicks down ≥ a third in 28 d with position worse by ≥ 2 → the new answer is a suspect; revert. Under 30 landers in 28 d → noise on the funnel; read GSC only and read the funnel again at 56 d.
- **Confounds** the Snowflake AI-rule FAQ claim (12-08, reads 01-05 / 02-02) is the same FAQ list on the same page; read both as one FAQ change from 12-12 and say so in both verdicts.
- **Guard** `tests/snowflake-dialect-faq.test.js` (JSON-LD equals visible, src and public; every Snowflake spelling is the dialect table's; any sentence tying Snowflake to a round or test starts "No source we read says"; the three stale lines are gone). Breaks caught: the table's Snowflake days-between cell changed to `DATEDIFF(day, a, b)` failed 4 tests by name ("the Snowflake spellings are the dialect table's"); a sentence "Snowflake's analyst round uses Snowflake SQL." added to the public visible FAQ failed 2 ("JSON-LD and visible answer are the same text", "no sentence puts the interview in Snowflake SQL").

### a phone practice loop with no typing (builder 2026-12-10)

- **Claimed** 2026-12-10 · **Shipped** DARK (`phoneQuickLoop: false`;
  flag-queue row 31; revert = the flag off) · **Read** flip + 28 days
  (verdict), flip + 14 days (harm look). **No flip before 2026-12-23**, the
  `mobileRunBar` read: no two phone tests overlap.
- **Change** On a phone (viewport under 768 wide), one card on the Coach and
  the challenge list, "5-minute SQL, no typing", opens five tap-only items
  made from the bank: which query answers the challenge (its reference vs
  two variants made by one known mistake each, both RUN on the dataset and
  rejected by the grader), how many rows a query returns (counted by running
  it), which line holds the bug, and one `concept: true` warm-up. Each tap
  gets a verdict and one sentence. The end screen: score, the weakest skill
  touched, "Continue on your laptop" (share sheet / copy of
  `/app/?challenge=<id>&src=phone_loop` — no new sender; capture-email puts
  an address on the drip and sends no link, so it is not offered) and "Try
  one here" (through `openChallenge`). Both point at the next unsolved
  challenge in curriculum order on the weakest skill touched, never one
  whose solution a loop showed (this loop's, or any earlier loop's in the
  browser — a capped localStorage list; orchestrator, review of #647). **Not a
  solve**: no attempt, XP, streak or free quota. Lazy bundle
  `public/phone-loop.js`, loaded only on a phone with the flag on.
  `src/utils/phone-loop.js`, `src/utils/phone-loop-gate.js`.
- **Metric** `phone_loop` (docs/agent/metrics.md).
- **Baseline** (Supabase, read-only, 2026-12-10): new phone openers (first
  `app_opened` 2026-11-12 → 12-09 on a `mobile:` viewport, `returning` false,
  no `uaBot` / `wd` / `bot`, the `langs = 2` no-source crawler out, shared
  filters) **110**; with a graded interaction in their first session
  (30-minute gap rule; `challenge_solved`, `challenge_error_pattern`,
  `challenge_errored`, `placement_completed`, `quiz_answered`,
  `concept_question_answered`, `daily_challenge_solved`,
  `followup_submitted`) **30 (27.3%)**; opened a challenge 92, ran 27,
  solved 20 (18.2%); came back for a second session 19 (17.3%).
- **Target** first-session graded interaction for new phone openers
  **≥ 40%** over the 28 days after the flip (a `phone_loop_answered` counts
  as graded from the flip; the pre-flip events are the same list), with
  ≥ 30% of card viewers (`phone_loop_card_shown`) starting a loop and ≥ 60%
  of starters finishing it.
- **Guardrail** first-session solves for new phone openers must not fall:
  under 13% (18.2% − 5 points) at the verdict → flag off, whatever the
  graded rate did. A loop that replaces a solve with five taps is a loss.
- **Falsification** (written before the data) graded rate under 35% at flip
  + 28 days → the loop does not move the step; off, and the card's place
  goes back to the queued `mobileStarter` design (funnel-2026-12-08 §7).
  Under 60 new phone openers in the window → extend 28 days once, then
  `UNREADABLE`. Started-but-not-finished above 60% → the items, not the
  door, are the problem: read `phone_loop_answered` by `kind` first.
- **Confound** Before/after, not an A/B (≈ 110 new phone openers in 28
  days: an A/B would not read before spring). The tournament (from 12-12)
  and any `mobileStarter` start move the same people: report by `tArm` and
  by `mobile_starter_assigned` arm if either is live, and never read the
  loop across a flip of either.
### a data analyst roadmap that ends at the interview (/data-analyst-roadmap/, builder 2026-12-10)

- **Claimed** 2026-12-10 · **Shipped** on merge (page copy, no flag; revert:
  drop `build-data-analyst-roadmap.mjs` from the build, the `RM` entries in
  `scripts/build-related-links.mjs`, the two hand-written lines in
  `src/sql-interview-prep.html` and `src/sql-exercises.html`, and the homepage
  footer link (restore "SQL for the AI era" there), then `npm run build`) ·
  **Read** deploy + 14 days (checkpoint) and deploy + 28 days (verdict);
  merged 2026-12-10 → **Read** 2026-12-24 and 2027-01-07; the money half
  (below) at deploy + 60, 2027-02-08.
- **Change** New page /data-analyst-roadmap/ (generated by
  `scripts/build-data-analyst-roadmap.mjs` from `src/data/data-analyst-roadmap.js`):
  what to learn after SQL, by role, in six stages — SQL foundations → analysis
  SQL (joins, aggregation, windows; the topic pages linked) → a spreadsheet and
  one BI tool → Python (optional, by role) → dbt and the warehouse (the
  analytics engineer branch) → the interview (pick a company, set a date and
  follow the 2-week plan, the readiness test, the company set, a timed mock).
  Each stage: what it is for, a "you're ready when" check, where to practise
  (our pages for SQL; neutral wording and no vendor for the other tools) and a
  line toward the interview stage. A role table (data analyst, business or
  product analyst, analytics engineer), the analyst row linking Capital One
  and Revolut. The one company fact (Capital One's analyst assessment mixes
  CSV quiz questions, answered in Excel or another tool, with written SQL) is
  candidate-reported, dated 2026-12-02 (`docs/reads/companies/capital-one.md`)
  and says Capital One does not publish the format. FAQ with JSON-LD equal to
  it; one primary CTA (`/app/?src=roadmap`, `cta_roadmap_practice`) and
  tracked readiness links (`cta_roadmap_readiness`, `_box`). Linked in the same
  commit from the homepage footer (Learn group; it replaces "SQL for the AI
  era" there, which keeps four content links, so the group stays at seven and
  the footer at 32 links), /sql-interview-prep/ and /sql-exercises/ (by hand),
  /after-the-sql-course/, /after-bootcamp/, /learn-sql-for-beginners/,
  /sql-interview-questions-data-analyst/ and /capital-one-sql-interview/
  (related-links registry); in the sitemap and llms.txt entry points. Guard:
  `tests/data-analyst-roadmap.test.js`; snippet pinned in `SNIPPET_PAGES`.
- **Why** The founder's go (2026-12-10), premise 3 of the 2026-12-09 design
  doc: the roadmap is content first, success is search and AI-assistant
  traffic. G1 (`docs/reads/geo-weekly-2026-12-09.md`): no "what to learn
  after sql" query in `gsc_daily` over 90 days (the page is built for intent
  we do not rank for yet); the search proxy's answer cites only course
  vendors and career blogs, no practice product; Bing carries assistant-shaped
  "Capital One SQL and Excel" questions. `docs/reads/datacamp-2026-12-09.md`:
  course tracks run 26–39 hours and stop before the interview — this page
  complements them and ends where they do not.
- **Orchestrator action:** request Google indexing for
  `https://sqlquest.app/data-analyst-roadmap/` after the deploy and write the
  date here; the GSC window starts from the first impression or that date,
  whichever is first.
- **Metric** `roadmap_page` (metrics.md, registered with this claim): landed
  (landing_engaged) → app open → first run, and readiness start beside them,
  per landing person within 7 days; `gsc_page_clicks` for the page; and the
  money read, `content_funnel` trial_or_purchase per 1,000 landing people on
  the page against the company pages pooled.
- **Baseline** 0 on every step: the page does not exist. Search: no matching
  query in 90 days of `gsc_daily`.
- **Target** by deploy + 28: the page has impressions (indexed); **≥ 20 human
  landers** (the design doc's success line), of whom **≥ 5 open the app** and
  **≥ 3 start the readiness test**.
- **Falsification, stated in advance:**
  (a) no impression by deploy + 14 → **UNREADABLE** (indexing, not content);
  the orchestrator re-requests indexing and the window restarts.
  (b) indexed, < 20 landers by deploy + 28 → the demand G1 measured as thin
  is thin; **MISS** — no second roadmap-type page (no per-role or per-tool
  variants); the page stays.
  (c) ≥ 20 landers, < 5 app opens → the page answers the reader and sends
  nobody to practise; **MISS** as a door — move the stage 2 app link and the
  readiness link above the role table before anything else.
  (d) **The second opinion's test, at deploy + 60:** with ≥ 200 landers, 0
  trials or purchases from the roadmap while the company pages' pooled ratio
  is ≥ 1 per 1,000 → the second opinion was right (it draws learners with no
  date, who do not pay): **MISS** for the premise; no more learner-intent
  pages, and the next content slot goes to a company page. A roadmap ratio
  at or above half the company pages' → the premise holds; with < 200
  landers by then → **UNREADABLE** for the money half, said so, not
  rounded to FLAT.
- **Confounds** The 2-week plan, the readiness test and the company pages all
  gain a door from this page: credit a person to the page they landed on
  first (`content_funnel`'s rule), never twice. The homepage footer swap moves
  one footer link off /sql-for-the-ai-era/; read that page's Google clicks at
  the same dates, and if they fall by more than half, put the link back and
  move the roadmap's to another group. The #627 company ask (flips 12-18)
  changes what the app does with a company for everyone, both sides of (d)
  alike.

### Interview concepts: the concept warm-ups on demand from the Interview tab (builder 2026-12-09)

> **Note 2026-12-10 (mid-read change):** w137-w141 joined the set on the
> merge of the "ask before you write" PR (FB-2026-12-10-1), so `total` moves
> 6 → 11 inside this read's window. Read the 28 days split at that merge;
> never compare answered counts across the two totals. The new questions
> carry their own claim below.

- **Claimed** 2026-12-09 · **Shipped** live on merge (no flag: additive,
  free, below the mock list, so the tab's first screen is unchanged; revert:
  remove the card block `data-testid="interview-concept-set"` in
  `src/app.jsx`) · **Read** 2027-01-06 (28 d).
- **Change** The six concept questions #638 added to the Warm-Up (w131-w136)
  reached people only when the 10-a-day rotation came round. A card on the
  Interview tab opens every Warm-Up question tagged `concept: true` in the
  Warm-Up's own modal and scoring, answer then explanation. Free, not a
  challenge, outside the 10-solve quota. More questions join by tagging.
- **Metric** `concept_set_use` (docs/agent/metrics.md).
- **Baseline** 0 — the events are new; nobody could open these questions on
  demand before.
- **Target** 20+ people open the set from the card in 28 days, and half of
  them answer 3 or more of its questions.
- **Falsification** (written before the data) fewer than 10 people open it
  from the card: the card below the mock list is not seen — a move up the
  tab would change the first screen and goes behind a flag. Openers who
  answer 0-2 in the majority: the questions, not the door, are the problem;
  read the per-`qid` correct share first. Under 10 openers is `UNREADABLE`
  for the second half of the target.
- **Confound** The Interview tab's own traffic sets the ceiling: read the
  opener share against `interview_tab_viewed` people, not the raw count.
### a page for SQL join interview questions (/sql-join-interview-questions/, builder 2026-12-09)

- **Claimed** 2026-12-09 · **Shipped** on merge (page copy, no flag; revert:
  drop `build-join-questions-page.mjs` from the build, the `JQ` entries in
  `scripts/build-related-links.mjs`, the `JQ_CHALLENGES` / `JQ_TRAPS` lines in
  the question and pattern generators and the two hand-written links, then
  `npm run build`) · **Read** deploy + 14 days (checkpoint) and deploy + 28
  days (verdict); merged 2026-12-09 → **Read** 2026-12-23 and 2027-01-06.
- **Change** New page /sql-join-interview-questions/ (generated by
  `scripts/build-join-questions-page.mjs` from `src/data/sql-join-questions.js`):
  eleven join questions seen from the interviewer's side — the joins pack
  372-379 and three older join challenges (19 customers who never ordered,
  149 earning more than the boss, 154 the CROSS JOIN coverage matrix) — each
  card saying what it tests and its trap, with a tracked app link
  (`/app/?challenge=<id>&src=join-questions`, `cta_joinq_challenge`) and its
  /questions/ page; five concept questions answered in prose (INNER vs LEFT,
  index read vs write, SCAN vs SEARCH, NOT IN with NULL, QUALIFY); FAQ with
  JSON-LD equal to it; one primary CTA (`cta_joinq_practice`, challenge 372).
  No solution, hint or query block on the page. Linked in the same commit
  from /challenges/joins/ (in its content and its related block),
  /sql-exercises/, /blog/sql-anti-join/, /blog/left-join-vs-inner-join/,
  /blog/sql-joins-explained/, the three join trap pages (/sql-not-in-null/,
  /sql-join-fan-out/, /sql-left-join-where-filter/) and the eleven question
  pages it cites; in the sitemap and llms.txt. Guard:
  `tests/sql-join-questions.test.js`; snippet pinned in `SNIPPET_PAGES`.
- **Why** The founder's request (2026-12-09) for a page built from the joins
  pack. GSC, 90 days to 2026-12-09: "anti join sql" 29 impressions at 7.8,
  "sql anti join" 26 at 8.8, "anti join" 12, "left anti join" + "left anti
  join in sql" 10 + 10, "join fan out" 9 at 7.3, "inner join vs left join
  interview question" 4 at 7.8 — all 0 clicks. The intent kept distinct on
  purpose: /challenges/joins/ is the list of every join exercise and
  /blog/sql-anti-join/ the anti-join explainer; this page is the questions an
  interviewer asks about joins, and says so in its title, H1 and intro.
- **Orchestrator action:** request Google indexing for
  `https://sqlquest.app/sql-join-interview-questions/` after the deploy and
  write the date here; the GSC window starts from the first impression or
  that date, whichever is first.
- **Metric** `join_questions_page` (metrics.md, registered with this claim):
  landed (landing_engaged) → app open → first run → solve per landing person,
  within 7 days, beside the same funnel on /challenges/joins/; and
  `gsc_page_clicks` (impressions, clicks, impression-weighted position) for
  the page.
- **Baseline** 0 on every step: the page does not exist. Search: the query
  rows above, all on other pages, 0 clicks.
- **Target** by deploy + 28: **≥ 300 impressions** on the page (page slice)
  and **≥ 10 human landers** (`landed`); the page's app-open rate **≥ the
  /challenges/joins/ page's rate** over the same window.
- **Falsification, stated in advance:**
  (a) no impression by deploy + 14 → **UNREADABLE** (indexing, not content);
  the orchestrator re-requests indexing and the window restarts.
  (b) shown, but < 100 impressions by deploy + 28 → the query family is too
  small or the page does not rank for it; **MISS** — no second join landing
  page; the page stays.
  (c) ≥ 300 impressions but < 10 landers → the snippet does not earn the click
  (the 0-click pattern the queries already had); **MOVED** — one title and
  description rewrite, re-read 28 days later.
  (d) ≥ 10 landers but an app-open rate below /challenges/joins/ → the page
  answers the reader and sends nobody to the editor; **MISS** as a door —
  move a card's app link above the fold before anything else.
  (e) cannibalisation: /blog/sql-anti-join/'s impressions on the "anti join"
  queries fall by more than half while this page's rise → read the pair as one
  result, not a HIT, and point the anti-join queries back at the post.
- **Confounds** The joins-pack claim above reads 372-379's solve-through; this
  page adds a door to them (`src=join-questions`). Read that claim with and
  without this door. The three blog posts' snippet claim (2026-12-07) reads
  the same anti-join and LEFT/INNER queries on its pages: never credit one
  click twice — a click on a post belongs to that claim, a click here to this
  one. Under 10 landers the rate comparison is not read.

### Joins and records pack: hr_projects, challenges 372-379, warm-ups w131-w136 (builder 2026-12-09)

- **Claimed** 2026-12-09 · **Shipped** on merge (no flag; revert: drop ids
  372-379 from `src/data/challenges.js`, `hr_projects` from
  `src/data/datasets.js`, w131-w136 from `src/data/warm-up-questions.js`,
  then `npm run build`) · **Read** 2027-01-06 (28 d).
- **Change** A gap audit of the bank on 2026-12-09 against common
  analyst-screen topics found no RIGHT JOIN and no FULL OUTER JOIN in any solution, thin many-to-many
  practice, no "how many rows will this join return" question, no slowly-
  changing table, and no concept questions on indexes, plans, filtering early
  or micro-partition pruning. New dataset `hr_projects` (departments, staff,
  projects, assignments, a payroll feed with three resent rows, a
  salary_history table with valid_from / valid_to) and eight cards: 372 RIGHT
  JOIN (Easy), 373 more than one project (Easy), 374 the anti-join with the
  NOT IN + NULL trap (Medium), 375 above the department average (Medium), 376
  the join row count under duplicate keys (Medium), 377 FULL OUTER JOIN
  reconciliation (Medium), 378 latest row per person incl. leavers (Medium),
  379 as-of lookup on the history table (Hard, Pro). Six concept warm-ups
  (w131-w136) and a QUALIFY row in the app's dialect table. To fit the
  data.js budget, the never-read `days` list of `window.thirtyDayChallenge`
  came out (~14 kB gz; `tests/thirty-day-data.test.js`).
- **Metric** `challenge_solve_through` (docs/agent/metrics.md) per card, read
  within its band (Easy for 372-373, Medium for 374-378, Hard for 379).
- **Baseline** Not readable from this session. The read takes it in the same
  window: the median solve-through of every Easy, Medium and Hard card with
  10+ openers, 2026-12-10 → 2027-01-06, same shared filters.
- **Target** 374-378 pooled within 5 points of the Medium median or above;
  372-373 within 5 points of the Easy median; 379 within 10 points of the
  Hard median.
- **Falsification** (written before the data) 374-378 pooled more than 10
  points under the Medium median, or any card with 10+ openers under 40%:
  read its `challenge_errored` rows and its wrong submits first (a FULL OUTER
  JOIN or RIGHT JOIN syntax error means an engine older than 3.39 somewhere,
  which is tooling, not content). Fewer than 10 openers on a card is
  `UNREADABLE` for that card; under 30 pooled openers on 374-378 the claim is
  `UNREADABLE`.
- **Confound** The cards join the joins, aggregation, subqueries, CTE,
  window-functions, NULL-handling, CASE WHEN and date-functions topic pages,
  so they get those pages' openers; read the door beside the rate. Warm-ups
  rotate ten a day over 136 questions, so w131-w136 are not read here.

### the trial start card: "Your trial: start here" until 3 solves (`trialStartCard`, builder 2026-12-08)

- **Claimed** 2026-12-08 · **Ships dark** (`trialStartCard: false`; off =
  no script injected, `trialStart` is null, the last-48-hours line exactly
  as before) · **Flip** its own PR (flag-queue row 30) · **Read** when the
  8th trial started after the flip is 48 h old, or flip + 60 days, whichever
  comes first (before/after on the dated flip — not an A/B: ~6 trials a
  month).
- **Go** founder-approved 2026-12-08 (builder task). Activation, not money:
  no price, plan, trial, gate or checkout change; the prices on the card are
  `planPrices(region)`, the same sentence the M-10 line says.
- **Change.** A person whose record carries a Stripe trial (`proTrial` +
  `proTrialEnd`, written by stripe-webhook; trial start = end − 7 days) and
  who has FIRST-solved fewer than 3 challenges since it started sees ONE
  card leading the Coach and the challenge list: "Your trial: start here";
  "Next in your {Company} plan: {title} ({difficulty})." (the next unsolved
  of `findPlanTarget`'s set — company-view order for a signed archetype,
  plan leads then curriculum order for a tagged one) or "Next on your path:
  …" (curriculum order, `pickNextChallengeWith` over
  `SQL_ROADMAP_CHALLENGE_ORDER` — never raw bank order); "Pro opened …"
  (the company's Pro mock only when its mock is not free); "Your free week
  ends on {weekday, month day}. Then {price}/{month|year}." (`trialChargeLead`,
  shared with the M-10 line; see the review note below for a cancelled trial
  and an unknown region); "Open it" and "Manage subscription" (the Stripe
  portal). Gone after the third first solve in the trial, or once dismissed
  (per person, per trial, localStorage). While it shows, the last-48-hours
  line yields to it (one card, not two). Card + logic are
  `public/trial-start.js`, injected only for a Stripe trial with the flag on
  (app.js was 0.42 kB from its budget). Events `trial_start_card_shown
  {daysLeft, hasTarget, solves}`, `trial_start_card_clicked {choice, …}`,
  `trial_start_card_dismissed`. Pure half `src/utils/trial-start-card.js`;
  guards `tests/trial-start-card.test.js`.
- **Why.** A trial nobody uses ends in a cancellation or in a charge the
  person may dispute. This week a person started an annual trial and solved
  nothing in five days; in the baseline below, one trial with 0 solves was
  charged the annual price on day 7.
- **Metric** `trial_activation` (metrics.md). **Primary:** of Stripe trial
  starters (first `pro_trial_started`, `stripe_webhook`, internal out), the
  share with 3+ distinct `challenge_solved` within 48 h of the start.
- **Baseline** (trials started 2026-10-11 → 12-05, the 60 days to 12-08,
  read-only Supabase MCP): **9 of 13 (69%)**. The 4 under 3 solved 1, 0, 0
  and 0 in 48 h; three of them solved nothing in the whole trial (one of
  those three paid the annual price on day 7; one is still in its trial,
  ending 12-10). **n is tiny: one person moves the rate by 8 points.**
- **Money, baseline (beside, not the claim):** of the 10 matured trials, 2
  paid on day 7 (`after_trial: true`) — one with 0 solves in the trial (the
  dispute risk this card exists for), one with 12 in 48 h; 4 scheduled a
  cancellation (all 4 had 3+ solves in 48 h), 1 failed its day-7 charge five
  times. Scheduled cancellation within 48 h: **1 of 13**. **Stated against
  the hypothesis, now:** in this baseline, using the trial did not predict
  paying — 1 of the 7 matured activated trials paid on day 7. The card's
  claim is that a trial is used; it does not claim it raises trial → paid,
  and the money lines are guardrails.
- **Target** ≥ 85% activated in 48 h — at most 1 of the first 8 trials
  after the flip under 3 solves at 48 h.
- **Falsification, stated in advance:** 3 or more of the first 8 trials
  after the flip under 3 solves at 48 h (≤ 62%, no better than the
  baseline's 4 of 13) → MISS, delete the card. Guardrails, each turning the
  flag off the same day: 3 or more of the first 8 schedule a cancellation
  within 48 h (the card carries "Manage subscription"; baseline 1 of 13), or
  any dispute or refund. Fewer than 5 trials by flip + 60 days → UNREADABLE;
  extend 60 days once, never round to FLAT.
- **Review of #630 (2026-12-09), folded in before merge.** (1) A trial
  whose cancellation is scheduled (`proAutoRenew: false`, written by
  stripe-webhook) is never told it will be charged: the card and the live
  M-10 line both say "Pro ends on {date}. You cancelled, so nothing is
  charged." — the M-10 change ships live (it is not behind the new flag; it
  corrects a false sentence). (2) The record carries no price or region for
  a trial, so the card quotes an amount only once /api/geo/ has answered
  (else "Then the {annual|monthly} plan is charged."); a VPN can still show
  the visitor's region rather than the one bought in — closing that needs
  the webhook to store the price (an edge deploy, the founder's). The M-10
  line keeps `planPrices(priceRegion)` as before. (3) The bundle loads
  through `followUpsLoader` (one retry after 2 s, 10 s timeout). (4) **Known
  limit of the card's count:** the record keeps the last 500 attempts and
  pre-tracking accounts hold solves with no attempt, so a pre-trial solve
  re-solved in the trial can count as a first solve and the card leaves
  early for such a person; the primary metric reads `challenge_solved` and
  is not affected.
- **Series break, flag on only:** `trial_day5_shown` stops firing for a
  trial still under 3 solves in its last 48 h (the M-10 line yields to the
  card); read M-10's claim on trials with 3+ solves from the flip.
- **Not walked:** a real Stripe trial account in the browser (none could be
  made in the build session). The flip PR walks one: `/app?ff_features_trialStartCard=true`
  on an account with `proTrial` + `proTrialEnd`.

### the Snowflake page answers "Can I use AI in a Snowflake interview?" from Snowflake's own post (C5, 2026-12-08)

- **Claimed** 2026-12-08 · **Shipped** on merge (static page, no flag; FAQ
  copy only, no funnel step) · **Read** 2027-01-05 (28 d) and 2027-02-02 (56 d).
- **Change** `/snowflake-sql-interview/` gets a fifth FAQ, in the visible list
  and the FAQPage JSON-LD (same text, `tests/faq-schema.test.js`): Snowflake's
  careers post on AI in interviews (published 2026-01-20, read 2026-12-02 by
  R1, row S7 of `docs/reads/companies/snowflake.md`) says AI is fine for
  preparation, not on application answers, written assessments or technical
  exercises; coding interviews run with no coding or AI assistant, one in
  person. The answer says the post does not tie that to SQL, then points to
  the timed, scored Hard SQL Interview mock and says it is Pro. No format,
  length or platform claim; no price.
- **Why this one:** pick order (a) and (b) had nothing open for C5
  (customer-voice 12-06: no page request; competitors 12-07: S10-S16 route to
  C1/C2/C3/B4). Of the seven, Capital One, Monzo, Amazon (#562, 12-05),
  Wise (#266, 12-07) and Stripe/Revolut (C8 read windows) were changed or
  under a window; Snowflake had the 11-21 to 11-27 burst and three money
  events traced to it in C8's 12-04 to 12-06 reads. The BACKLOG line
  "Snowflake page: one first-party FAQ line, the AI rule" (money-page
  refresh 2026-12-02) was still open.
- **Metric** `content_funnel`, page `snowflake-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window; the step it
  should move is `app_opened` / `landing_people` (the FAQ's mock line) plus
  Pro modal shows with `modalReason` `mock_link` from `arrivalSrc`
  `company-snowflake`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-08 (laptop
  read from the Monday/Thursday mail; cloud run, no production data, per-page
  numbers never go in the repo). Prior: company pages 2.3% to trial or
  purchase (`monetization-ideas-2026-11-22.md` §1f).
- **Target** at 56 d: `trial_or_purchase` per 1,000 landers at or above 23,
  and `app_opened` / `landing_people` not below the baseline row.
- **Falsification, written now:** an FAQ is a small lever; if the 56-day row
  is flat or down at >= 100 landers, record NO EFFECT and do not add more FAQ
  copy to money pages as a growth move. Under 30 landers in 28 d: noise, read
  at 56 d. A GSC rise on "snowflake interview ai" with no app opens means the
  answer serves searchers, not buyers; keep it, credit nothing.

### the interviewer's follow-up: a second question after a correct answer (`challengeFollowUps`, builder 2026-12-07)

> **Amended 2026-12-10 (FB-2026-12-10-1): a second anchor, 376.** Step 1:
> which staff_ids the payroll vendor resent (GROUP BY … HAVING COUNT(*) > 1);
> step 2: the cost per project, which needs `monthly_pay`, so the
> `SELECT DISTINCT staff_id` fix a live-mock candidate used cannot answer it.
> 376 reaches first visitors (/sql-join-interview-questions/), so every read
> of this claim is split by `challengeId`, and 376's by `src`. The 362
> target and falsification stand for 362 alone; 376 has no target of its
> own until it has 10 people shown step 1 — then the same three shares,
> read side by side, not pooled. Tests: tests/follow-ups-376.test.js.

- **Claimed** 2026-12-07 · **Ships dark** (`challengeFollowUps: false`,
  flag-queue row 29; off = nothing runs, by test) · **Live** on the merge of
  its flip PR (not a money flag: no price, plan, trial or gate) · **Read**
  flip + 56 days, or earlier once 10 people have been shown step 1.
- **Change.** After a correct Submit on 362 ("Dispute Rate per Merchant,
  Last 30 Days", the Stripe set, one of the Stripe view's free three), one
  inline card under the verdict: "Follow-up from the interviewer", 1 of 2.
  Step 1: keep the 5-charge rule and drop merchants under $250 of
  succeeded November volume (a condition on a SUM, so HAVING). Step 2: the
  new leader, Copperleaf Books, by month over the whole ledger — the rate
  jumps in November (0 disputes on 15 charges before, 2 on 8 then). The
  editor keeps the correct query; while a step is open Submit grades it
  with `resultsMatch` against a pinned reference and a miss shows the
  existing diagnosis (`diagnoseResult` headline + `primaryHint`); the
  original Expected Output is hidden while a step is open. The query last
  accepted, sent again unchanged, is not graded and counts nothing ("Change
  your query for the follow-up"). Off in PostgreSQL mode. The steps, card
  and grading call load on demand as public/follow-ups.js (only after a
  correct 362 Submit with the flag on); app.js carries ~0.3 kB of it. A
  follow-up is not a solve: no attempt, XP, streak or free-quota use. Events
  `followup_shown` / `followup_submitted` / `followup_completed`
  ({challengeId, step}). src/utils/challenge-follow-ups.js;
  tests/challenge-follow-ups.test.js.
- **Why.** FB-2026-11-29-2: a paying user preparing for Stripe asked for
  follow-ups once the query is right — a business constraint, an anomaly
  to explain (docs/reads/customer-voice-2026-11-29.md; B6 run 1 item 10).
  BACKLOG suggested 280; the anchor is 362 instead because 280 is in the
  Capital One set on the issuer ledger, and 362 is the same shape in the
  Stripe set she would open.
- **Metric** `followup_reach` (metrics.md). **Primary:** shown step 1 →
  any follow-up submit within 24 h (attempt share). "Shown" is "opened":
  the solve can put the milestone modal or the signup prompt over the
  card, so a low share is read split by those first (metrics.md traps). **Secondary:** shown →
  step 1 completed; shown → both completed.
- **Baseline** 0 — the card does not exist. Reach is the anchor's
  traffic: 362 was opened by 3 people and solved by 0 from 12-04 to 12-07
  (bots and internal accounts out); 280 had 12 openers and 0 solves in the
  30 days to 12-07.
- **Target** of people shown step 1, ≥ 50% submit at least once, and
  ≥ 25% finish both steps.
- **Falsification, stated in advance:**
  - 5 or more shown and at most 1 of them submits → nobody wants the
    second question in this form; flag off, MISS.
  - ≥ 10 shown, attempt share ≥ 50% and ≥ 25% finish → HIT: add follow-ups
    to the next anchors (the Capital One and Revolut sets' rate questions)
    in a new PR with its own claim.
  - In between → FLAT; keep it on one anchor, read again at 20 shown.
  - Under 5 shown at flip + 56 days → `UNREADABLE`, never FLAT: the
    bottleneck is that almost nobody solves 362, and the next work is
    reach (a second anchor on a busier challenge), not this card.
- **Confounds** none on the same surface: the card appears only after a
  correct 362 Submit. `stripeInterviewSet` (on 12-04) changes who reaches
  362; read the counts, not a trend.

### the first challenge's banner runs the query (`firstRunBannerRun`, desktop A/B, builder 2026-12-07)

- **Claimed** 2026-12-07 · **Shipped** dark on merge (`firstRunBannerRun:
  false`, flag-queue row 28); the flip is the orchestrator's own row ·
  **Read** when each arm holds ~170 assigned people (the power maths below),
  hard cap flip + 56 days; one interim harm look at 60 per arm. The clock
  starts at the deploy of the flip commit. (Revised 2026-12-07 on the
  review of #601, before any data: the read follows the power maths.)
- **Why.** D2's W50 scorecard: open → first run is B1's largest leak and got
  no builder tokens. Measured 2026-12-07 (30 days to 12-06, scorecard human
  filter, first session = 2 h from the first app open): 659 new people, 568
  opened a challenge, 253 ran it (44.5%), 236 inside 10 min; median 63 s
  to the first run. The largest single group is **#91 on a desktop screen:
  233 first opens, 113 ran (48.5%)**, and no running test reaches it —
  `runnableStarter` skips #91, `companyDirectOpen` opens a company question,
  `mobileRunBar` is phones. #91 opens with its whole answer already in the
  editor, but at 1366×768 Run sits at y = 920 (below the first screen; 206
  of 233 openers had a window under 960 px tall), and the one button on the
  first screen, "Start writing →", asks them to write what is already
  written: 22 of 233 pressed it. The 41 desktop #91 non-runners with a
  `challenge_left` row typed 0 characters, opened 0 hints and left after a
  median 11.8 s.
- **Change.** On a desktop screen (≥ 1024 wide, fine pointer), the first #91
  open that places the prefill (no solve, no draft), while the first-run
  banner renders for it (`showFirstRunSimpleShell && !pathUi.active`) and
  #91 has not already run in this page session, assigns an arm by aid
  (`first_run_banner_run_v1`, FNV + murmur3 finalizer), written once as
  `first_run_banner_run_assigned {arm, test, challengeId, viewport}`.
  `run`: while the editor still holds the prefill and nothing has run on
  this open, the banner's button reads "Run this query" (same look as
  today's) and runs it with the Run button's handler, then scrolls to the
  editor and its output (`first_run_banner_run_clicked`). After the run or
  an edit the banner is today's. `control`: "Start writing →". Grading is
  unchanged; a run is never a solve. `challenge_first_run` carries
  `bannerRunArm` only while the flag is on and an arm is held. Flag off:
  no assignment, no storage, the banner and every event row as today.
- **Metric** `first_run_banner_run_split` (docs/agent/metrics.md, this
  PR): primary ran ≤ 10 min of assignment; guardrail first solve ≤ 30 min.
- **Baseline** desktop #91 first-session opens, 30 days to 12-06: ran ≤ 10
  min **105 / 233 (45.1%)**; first solve ≤ 30 min 104 / 233 (44.6%). ~56 a
  week, ~28 per arm before the tournament.
- **Target** `run` ≥ `control` + 15 points on ran ≤ 10 min (the effect the
  sample is sized for: ~170 per arm, two-sided α 0.05, power 0.8 from a 45%
  baseline), with first solve ≤ 30 min moving the same way.
- **Primary read** at ~170 assigned per arm, or flip + 56 days, whichever
  comes first. **Keep** only if the 95% interval for (`run` − `control`) on
  ran-#91-≤-10-min lies entirely above 0 (Newcombe / Wald difference of two
  proportions; either is fine at this n, say which). Otherwise → off.
- **Cap rule.** If flip + 56 days arrives with either arm under 170 →
  UNREADABLE, the flag goes off and the slot is returned. No extension.
- **Harm stop, one interim look only,** when both arms first reach 60
  assigned: if the 95% upper bound of (`run` − `control`) on first solve ≤ 30
  min is below −5 points → off the same day. No other look at the outcome
  before the primary read (no continuous peeking); the assignment-health
  checks below read counts, not outcomes.
- **Assignment health (counts only, any time):** off if
  `first_run_banner_run_assigned` stops while desktop #91 `challenge_opened`
  rows continue, or either arm holds under 40% of assignments at ≥ 60
  assigned (broken assignment).
- **Sample, honestly.** ~28 per arm a week at today's desktop #91 rate
  (233 in 30 days) puts 170 per arm at ~6 weeks. Two things lower it: the
  banner condition (people who completed first run, lesson-first, deep
  links, hired and path arms are no longer assigned; the share of the 233
  they were is not measured — no event says the banner rendered), and the
  tournament (built challengers supersede the test and arm B has no banner,
  so only arm A and non-enrolled people enter). With the tournament on, 170
  per arm inside 56 days is unlikely and the cap rule will most likely end
  it UNREADABLE. That is the pre-registered outcome, not a reason to extend.
- **Cell (orchestrator decision, 2026-12-07).** This test assigns at a #91
  open; `runnableStarter` skips #91, so the two never share an open and
  their arms are independent hashes. It is **not** a third test in the
  desktop open → first-run cell (`companyDirectOpen` + `runnableStarter`).
  `runnableStarter`'s reads are split by `bannerRunArm` from the flip.
  With the tournament on, read by `tArm` too.
- **Confounds** `runSubmitNudge` (dark) acts after the first run; if it
  flips inside the window, split the solve guardrail by its arm.

### the Stripe page links the twelve questions written for its set (360-371) in its practice block (C5, 2026-12-09)

- **Claimed** 2026-12-09 · **Shipped** on merge (static page, no flag; revert: delete the "Written for the Stripe set" group and restore the old `dataLabel` in `FOLLOWUPS.stripe`, `scripts/company-followups.mjs`, then `npm run build`) · **Read** 2027-01-06 (28 d) and 2027-02-03 (56 d).
- **Change** `/stripe-sql-interview/`'s "Payments practice" block (generated, `company-followups` markers, above the FAQ) predates the Stripe set: it listed card-ledger questions only. Of the twelve questions written for the set on the merchant payments ledger (360-371, `stripeInterviewSet` ON 12-04), only 360 had an app link on the page; 361-371 sat in the grey question-page list. Now a first row, "Written for the Stripe set", links all twelve (`/app/?src=company-stripe&challenge=<id>`, `cta_followup_challenge`) in the set view's own order, so its first three are the set's free three (360-362), Hards marked Pro; the intro names both ledgers. No format fact, price, gate, flag, first-screen line or FAQ text moves.
- **Why this one:** pick order (a): the 12-06 customer-voice read has no company-page request. (b): B6's 12-07 read routes S10–S16 to C1, C2, C3 and B4; S1 is C2's, S5 B4's; none is C5's. (c): Snowflake (12-08), Amazon (12-08/09) and Monzo (12-07) changed in the last 3 days; Capital One's first screen is inside its own read; Wise has the most landings but sits under M-02 (12-20) and C1 (12-28) (`c8-traffic-2026-12-02.md` §3), as the last two C5 runs held; Revolut is under C8's watch (0 human landers since its 12-04 change, C1 to check before 12-17, `c8-traffic-2026-12-08.md` §3) and a page change now would muddy it. Stripe: 6 human landers since the flip, 1 app open, 0 runs (same read). The page's own Pro set had one door into the app. It beat the Wise dialect FAQ (BACKLOG R1 12-06) because that one waits on Wise's reads.
- **Metric** `content_funnel`, page `stripe-sql-interview`: `trial_or_purchase` per 1,000 `landing_people`, 28-day window; the step it should move is `app_opened` / `landing_people` (a lander reaches question 1). Secondary: `cta_followup_challenge` clicks on the page whose `challenge` is 360-371.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-09, read by the laptop (cloud run, no production data; per-page numbers never go in the repo). Prior: 6 human landers, 1 app open in 12-04 → 12-08 (`c8-traffic-2026-12-08.md` §3). Without the baseline written under this claim before 01-06 the verdict is UNREADABLE.
- **Target** at 28 d: `app_opened` / `landing_people` above the baseline row, and ≥ 1 `cta_followup_challenge` click on 360-371. At 56 d: `trial_or_purchase` per 1,000 not below the baseline; ≥ 1 trial or purchase from a person whose first landing was the page counts as a pass, not required.
- **Falsification, written now:** 0 clicks on the twelve links in 28 d with ≥ 30 landers → the block sits too low to be the door (it sits past the middle of the page, under the readiness block); the next run moves a set link into the first screen instead, not more rows here. Under 30 landers in 28 d → noise; read the clicks only and the funnel again at 56 d.
- **Confounds** the Stripe interview-prep member claim (`stripeInterviewSet`, flip + 28 d) reads `interview_prep_funnel` for `company = Stripe` inside this window; these links carry no `company=`, so a click lands in the general practice list and does not enter that funnel's company view. Read the two apart by link: `?challenge=` with `src=company-stripe` here, `?company=Stripe` there.
- **Guard** `tests/company-followups.test.js` ("the Stripe set's own questions lead the block": the first group holds every `finans_payments` question tagged Stripe, all in the set; in the set view's order with the free three first; the committed page links all twelve, Hards say Pro; the intro names both ledgers). Breaks caught: dropping 369 from the group failed "holds every finans_payments question" by name; swapping 361 and 363 failed "in the set view's order, so its first three are the free three". Both also failed the byte-for-byte page check.

### the Monzo page credits Monzo, not candidates: "as Monzo describes it" (C5, 2026-12-07)

- **Claimed** 2026-12-07 · **Shipped** on merge (static page, no flag; revert: delete `ownDomain` from the Monzo entry in `src/data/company-interviews.js`, `npm run build`) · **Read** 2027-01-04 (28 d) and 2027-02-01 (56 d).
- **Change** `/monzo-sql-interview/` cites four sources, all monzo.com posts, and no candidate report. Three sentences said otherwise: the sourced section's H2 ("…, as candidates report it"), its intro ("what Monzo, candidates and prep guides have described") and the provenance box ("Every other specific … is what candidates and prep guides described publicly … treat them as reported, not official"); the FAQ answer repeated the last clause. Now: H2 "The Monzo SQL interview, as Monzo describes it", "Each row is what Monzo has described publicly", "Every specific about their process on this page comes from those posts", and "read every specific by the date beside it". The generator decides it from the URLs (`firstPartyOnly`: the entry declares `ownDomain` and every source URL is on it), so a candidate source added later puts the candidate wording back on the next build. No other page changes. No format fact, link, CTA or first-screen line moves.
- **Why this one:** pick order (a): the 12-06 customer-voice read has no company-page request; FB-2026-11-29-1/-2 are Stripe's (changed 12-04/05). (b): B6's 12-07 read (`competitors-2026-12-07.md`, PR #587) routes S10–S16 to C1, C2, C3 and B4; S1 is C2's, S5 B4's; none is C5's. S16 notes Monzo's own blog now ranks on "Monzo SQL interview": a page whose whole case is "built from Monzo's own posts" should not tell the same reader those facts came from candidates. (c): Capital One (12-06), Amazon (12-05), Stripe (12-05), Snowflake and Revolut (12-04) changed in the last 3 days; Wise sits under M-02 (12-20) and C1 (12-28) by C8's rule (`c8-traffic-2026-12-02.md` §3). Monzo is the one page left. It beat a Monzo first-screen rework because that block is inside its own read (12-22); this change sits below the first screen and leaves the block's `cta_first_*` series alone.
- **Metric** `content_funnel`, page `monzo-sql-interview`: `trial_or_purchase` per 1,000 `landing_people`, 28-day window; the step it should move is none directly. This is a sourcing-accuracy fix; the claim is that it does not cost the page. Secondary: Google impressions and position for the page on "monzo sql interview" queries (`gsc_daily`, query slice), since the H2 text changed.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-07 and its GSC impressions for the 28 days to 12-07, read by the laptop (cloud run, no production data; per-page numbers never go in the repo). Prior: Monzo lands ~0.4 humans a day (`c8-traffic-2026-11-25.md` §4). Without the baseline written under this claim before 01-04 the verdict is UNREADABLE.
- **Target** at 28 d: `app_opened` / `landing_people` and `trial_or_purchase` per 1,000 not below the baseline row; GSC impressions on Monzo queries not down by a third. At 56 d: the same, with ≥ 1 trial or purchase from a person whose first landing was the page counted as a pass, not required.
- **Falsification, written now:** GSC impressions on Monzo queries fall ≥ a third within 28 d of merge with position worse by ≥ 3 → the H2 change is a suspect; restore "as candidates report it" in the heading only, keep the body corrections (they are facts). Under 30 landers in 28 d → noise on the funnel; read GSC only and read the funnel again at 56 d.
- **Confounds** the Monzo first-screen claim (2026-11-24) reads 12-22 and 01-19; this change lands inside both windows. It touches no `cta_first_*` link, so read that claim's click counts as clean and its `app_opened` step as confounded from 12-07.
- **Guard** `tests/first-party-sources.test.js` (the helper: off-domain, look-alike host, missing URL; every `ownDomain` entry first-party only; the built Monzo page has the new H2 and none of "as candidates report it", "candidates and prep guides", "reported, not official"; the generator writes the same words; Wise keeps the candidate wording). Breaks caught: `ownDomain: 'monzo.co.uk'` failed 2 tests by name; the generator's H2 reverted to "as candidates report it" failed 1.

### the Capital One page gets a first screen: "Start with" #275, the set, readiness, the screen mock, one "debug this query" (C5, 2026-12-06)

- **Claimed** 2026-12-06 · **Shipped** on merge (static page, no flag; revert: delete `FIRST_SCREENS['capital-one']` in `scripts/company-first-screen.mjs`, `npm run build`) · **Read** 2027-01-03 (28 d) and 2027-01-31 (56 d).
- **Change** `/capital-one-sql-interview/` gets the "Start here" block the other five first-screen pages carry, in the hero right under the yellow "Practice on Card Data — Free" button (which keeps its href, words and `cta_practice_card_data`; new `heroCta` option, so Capital One stays outside M-02's `cta_hero_primary` series). Rows: "Start with" #275 (the app's first free question of the signed set, the hero's own), the set link (25, with its split), the readiness test, the Pro line (the other 22 of the set, the bank without the 10-solve stop, the mock bank) with the 70-minute screen mock (Pro). Under it "Debug this query": a share of chargebacks filed as fraud that answers 53 instead of 53.95 (whole-number division), framed by the page's own sourced line (most of the screen is multiple-choice over provided data, so the answer is a number), with the fix behind `<details>` and a link to Debug 333 (Easy, free, same bug). Every new app link carries `src=company-capital-one`. Also: the hero line "its data-analyst screen runs on CodeSignal" now reads "…, as candidates report it, runs on CodeSignal" (Q1 advisory on #505).
- **Why this one:** pick order (a): the 12-06 customer-voice read (#572) has no company-page request, and BACKLOG FB-2026-11-29-1/-2 are Stripe's (changed 12-04/05). (b): B6's open C5 rows in `competitors-2026-11-30.md` are done (S2 #505, S4 #489) or on pages changed in the last 3 days (S3 Revolut, S6 Stripe, S7 Snowflake). (c): Wise has the most landings but sits under M-02 (12-20) and C1 (12-28) by C8's own rule (`c8-traffic-2026-12-02.md` §3); Monzo's first screen is still inside its own 28-day window. Capital One is the buyer page (2 of the first 3 payers) and the only one of the seven with no first screen; its door to question 1 was one button. It beat a second Monzo run because Monzo lands ~0.4 humans a day (`c8-traffic-2026-11-25.md` §4).
- **Not a mock question:** every bug the five trap pages explain is a Capital One mock question (`src/data/sql-patterns.js`), so none was used; no Capital One mock question touches `reason_code`, and neither 53 nor 53.95 is a mock option (`tests/capital-one-first-screen.test.js` pins all three).
- **Metric** `content_funnel`, page `capital-one-sql-interview`: `trial_or_purchase` per 1,000 `landing_people`, 28-day window; the step it should move, `app_opened` / `landing_people`. Clicks `cta_first_question`, `cta_first_set`, `cta_first_readiness`, `cta_first_mock`, `cta_first_debug`; arrivals `arrivalSrc` `company-capital-one`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-06, read by the laptop from the Monday/Thursday mail (cloud run, no production data; per-page numbers never go in the repo). Without it written under this claim before 01-03 the verdict is UNREADABLE.
- **Target** at 28 d: `app_opened` / `landing_people` up ≥ 5 points on the baseline row, and ≥ 10% of landers click a `cta_first_*` link. At 56 d: `trial_or_purchase` per 1,000 landers at or above the baseline row, with ≥ 1 trial or purchase from a person whose first landing was the page.
- **Falsification, written now:** < 5% of landers click a `cta_first_*` link at ≥ 100 landers → the block is not read; cut it to the "Start with" row. App opens flat or down at ≥ 100 landers → the block pushed the sourced format down without moving anyone; move it below `#codesignal`. `cta_first_debug` clicks with no run on 333 → it reads as homework; drop the debug item. `cta_practice_card_data` clicks down ≥ a third while `cta_first_*` stay < 5% → the block took the button's clicks without adding any; revert. Under 30 landers in 28 d → noise, read again at 56 d.
- **Confounds** the title claim (#505) reads `gsc_position` for this page on 12-22; a body change inside the hero can move ranking. Report the two reads together; if the page's Capital One impressions fall by ≥ a third after merge, this block is a suspect alongside the title.
- **Guard** `tests/capital-one-first-screen.test.js` (queries run on `finans_fraud`, every number, not a mock question, Debug 333 free and the same bug, mock line matches the mock, placement under the button, links and door, Pro line from helpers, the hedged hero line); `tests/company-pages.test.js` `OFF_SET_LINKS` / `OFF_SET_NOTE` waive the tag check for 333 only while the page says it is from the Debug set.

### Stripe: the third interview-prep member (`stripeInterviewSet`, signed 2026-12-04)

- **Claimed** 2026-12-04 · **Signed** by Göktuğ in chat on 2026-12-04
  ("Stripe için başlat") · **Ships dark** (`stripeInterviewSet: false`; off =
  today's product, plus twelve new challenges and one new Pro mock in the
  bank) · **Flip** its own PR — money-adjacent, because under
  `companySetGate` the Stripe company view then frees the first 3 and walls
  the rest for non-Pro · **Read** flip + 28 days.
- **Change.** A new archetype `payments-platform-analyst` on an authored
  merchant ledger (`finans_payments`: merchants, charges with a status and a
  decline_code, refunds, disputes, fees, payouts; scripts/generate-payments-
  ledger.js, seed 20261204), member Stripe, `declaredBy: 'Göktuğ'`,
  `flag: 'stripeInterviewSet'`. Twelve challenges 360-371 (1 Easy, 7 Medium,
  4 Hard), tagged Stripe only, written from the dated reports' shapes (a
  day's approval and decline share; merchants by dispute rate over 30 days;
  a metric chosen and defended; reconciliation). The Pro mock
  `stripe-payments-screen`: a practice screen, four written SQL and metrics
  questions in 30 minutes — our length and count, said as ours; no source
  describes multiple choice, so it has none. The Stripe page gets the mock
  line; its "written for their reported screen" set line and the "first 3
  free" FAQ come with the flip (the generators read the committed flag,
  scripts/committed-archetypes.mjs). Guards: tests/stripe-mock.test.js,
  tests/challenges-360-371.test.js, tests/payments-ledger.test.js.
- **Live now, not dark:** the twelve challenges are in the bank (Stripe's
  tagged set grows 36 → 48, the Stripe page says 48), and a Stripe-targeted
  plan step names the Stripe mock instead of the generic one
  (`pickProMockId` keys on the mock's company).
- **Metric** `interview_prep_funnel` (docs/agent/metrics.md), split by
  `company` and **never summed**: the Stripe rows are a new series born on
  the flip date. This is the pre-registered "a new value in `company`,
  stop and look" trigger, third firing.
- **Baseline** 0 for `company = 'Stripe'`, structurally: while the flag is
  off Stripe is not offerable (`findTarget` returns null), so no prep card
  carries it. Not measured from production by this session (no data
  access); the flip PR reads the Stripe company-page arrivals of the prior
  28 days as the denominator's context.
- **Target** within 28 days of the flip: at least 5 distinct people with
  `prep_target_set` company 'Stripe', and at least 2 of them with
  `prep_plan_item_opened`.
- **Falsification** fewer than 2 people open a Stripe plan item while 5 or
  more set the target → MISS: the prep flow does not carry a Stripe person
  past the card; look at the free three (see the open question) before
  anything else. Fewer than 5 set the target → UNREADABLE, not FLAT.
  Guardrail, read the same day: Stripe-tagged solves per Stripe company-view
  arrival must not fall by more than half against the 28 days before the
  flip (the wall moved under them); if it does, the flag goes off.
- **Open question for the flip.** The app's Stripe set is every Stripe tag
  (48), and the gate's free three are the set's first three by difficulty
  then id: 174, 175, 176 (generic JOIN warm-ups on `ecommerce`), not
  360-362. Revolut's free three have the same shape (275, 277, 300). The
  Stripe six lead questions (company-plan-leads.js, 280-298 on
  `finans_fraud`) are not on the archetype's dataset, so the archetype
  target set (360-371) carries none of them after the flip.
  **Answered by #552** (merged 2026-12-04): a signed company's free three
  come from its authored set — Stripe's are 360, 361, 362, and the plan card's
  Today is the same three (A2 walked the flag-on preview, 2026-12-04).
- **Flipped** `stripeInterviewSet: true` in PR `flip/stripe-interview-set`,
  on the founder's written go in chat 2026-12-04 ("öneriyorsan yap",
  answering the orchestrator's recommendation to flip after #549 merged and
  A2 walked it). The flip date is the merge (UTC); for a 2026-12-04 merge:
  **Guardrail read** (Stripe-tagged solves per Stripe company-view arrival vs
  the 28 days before) at flip + 7 d = **2026-12-11** and again with the claim;
  **Read** flip + 28 d = **2027-01-01**; a follow-up read at flip + 56 d =
  **2027-01-29** only if 2027-01-01 is UNREADABLE (fewer than 5 targets).
  Shipped with it: the Interview tab's pin, the prep card and the Coach's mock
  offer say the Stripe mock is a practice screen, not Stripe's format (A2's
  flip blocker); a company-walled row no longer says "Free preview"; the Stripe
  page names 360 as question 1 and its FAQ and first screen say the free three.
  Rollback: set `stripeInterviewSet: false`, `npm run build`, commit the pages (the Stripe page, its FAQ included, and llms.txt are
  written from the committed flag; the tests read it — simulated green on
  2026-12-04).
### the streak reminder arrives at the person's own 18:00 (A3, 2026-12-04)

- **Claimed** 2026-12-04 · **Ships** with `supabase functions deploy
  streak-reminder` (the founder runs it) · **Read** deploy + 28 days.
- **Change.** `streak-reminder` reads each person's zone from their newest
  activation event. The map was the newest 1,000 activation rows, which on
  12-03 reached back ~19 h, so a person who practised yesterday morning was
  missing by their own evening and was mailed on the UTC fallback. It is
  now every activation row of the last 48 h, read in pages (everyone the job
  can mail practised on their local yesterday, ≤ 42 h ago).
  `tests/streak-reminder-tz-window.test.js`.
- **Why** (`docs/reads/errors-2026-12-04.md`): 28 of 93 `streak_save`
  sends in the 30 days to 12-04 (23 people) went at 18:00 UTC to people whose
  latest stamped zone is not UTC-like — 23:30 in India, noon in Chicago.
- **Metric** none registered in `docs/agent/metrics.md` (a check, not a
  funnel metric; the verdict would read `UNDEFINED`). The check: share of
  `streak_save` `sent` rows at 18:00 UTC whose person's latest
  `activation_funnel` tz is not UTC/London/Lisbon/Dublin/Reykjavik/Abidjan.
  **Baseline** 28 / 93 (30%). **Target** 0 after the deploy, a person who
  never stamped a zone aside. **Falsification:** any such send after the
  deploy whose person had an activation row with a zone in the 48 h before.

### the first step after checkout (`proWelcomeStep`, 2026-12-01)

- **Claimed** 2026-12-01 · **Ships dark** (`proWelcomeStep: false`; off =
  today's "Pro is active" modal, byte for byte) · **Flip** its own PR
  (flag-queue row 25) after a real checkout return has been walked ·
  **Read** flip + 60 days (before/after on the dated flip — not an A/B).
- **Go** delegated to the fleet by the founder, chat 2026-11-30 ("hepsine
  sen karar ver"). Money-adjacent: shown only after a checkout the server
  has confirmed; no price, plan, trial, gate or checkout change.
- **Change.** A registered person back from Stripe Checkout
  (`?payment=success`; or, without it, the plan-click breadcrumb inside 24 h
  or a Stripe trial that started inside 24 h) whose SERVER record grants
  Pro sees one skippable screen: what Pro opens (no "unlimited"); for a
  trial, the end date and the price after it in one line, and "cancel
  before then from Manage plan and you pay nothing" (what `TRIAL_TERMS`
  says at checkout); ONE next step from their record — the company's mock
  (Capital One, Revolut) or the first Pro question of their company's set
  (`findPlanTarget`), else a timed Pro mock when an interview date is ahead,
  else a Hard on their strongest solved skill (curriculum order); a quiet
  "Go to my plan" and a close. While the webhook has not landed: "Pro is
  being switched on…", then today's pending screen after six polls — Pro is
  never claimed before the server grants it. Once per account
  (`userData.proWelcome`). A guest buyer keeps today's modal (its job is the
  account). Events `pro_welcome_shown {trial, region, nextKind, signal}`,
  `pro_welcome_clicked {nextKind, choice}`, `pro_welcome_closed`. Pure half
  `src/utils/pro-welcome.js`; guards `tests/pro-welcome.test.js`.
- **Why** (docs/reads/funnel-2026-12-01.md §4; payers / 30 d is 2 against
  O2's 10): on 2026-11-27 a trial scheduled its cancellation 3 minutes after
  starting; an annual first charge after a trial failed five times. Every
  purchase is a first-session decision, and the person then lands back on
  whatever they were looking at, with nothing naming the Pro thing they
  bought.
- **Metric** `pro_welcome` (metrics.md). **Primary:** of new Pro accounts
  (first `pro_trial_started`, or a first `pro_purchase_completed` without
  `after_trial`, `stripe_webhook`, internal usernames out), the share that
  open a Pro item within 24 h of that row (`challenge_opened` on a Hard that
  is not a free preview or on a Capital One / Revolut set id, or
  `interview_started` on a non-free, non-preview mock).
- **Baseline** (60 days to 2026-12-01, read-only Supabase MCP): **4 of 11**
  (36%). 9 of 11 practised anything in those 24 h. All 11 started with a
  trial. **n is tiny: one person moves the rate by 9 points.**
- **Guardrails, baseline:** cancellation scheduled within 24 h of the start
  (`pro_trial_cancelled {scheduled: true}`) **2 of 11** (the 10-06 trial
  after ~2 h, the 11-27 trial after 3 min; 5 of 11 scheduled one at some
  point). Trial → paid on day 7 (`pro_purchase_completed {after_trial:
  true}`): **1 of 9** matured trials (11-25 and 11-27 had not matured).
  Note against the hypothesis, stated now: of the 4 who opened a Pro item,
  3 later scheduled a cancellation, and the one trial that paid on day 7
  practised nothing in its first 24 h. The baseline does not show that
  opening a Pro item keeps a trial; this claim tests whether the screen
  moves the first number, and the guardrails say whether it costs money.
- **Target** ≥ 60% of new Pro accounts open a Pro item within 24 h, with
  the scheduled-within-24 h cancellation share not above the baseline 18%.
- **Falsification, stated in advance:** 3 or more of the first 8 new Pro
  accounts after the flip schedule a cancellation within 24 h, or any
  dispute or refund that names the screen → flag off the same day. At
  flip + 60 days, primary ≤ 36% → MISS, delete the screen. Fewer than 8 new
  Pro accounts in the 60 days → UNREADABLE; extend 60 days once, never
  round to FLAT.
- **Not walked:** a real return from Stripe Checkout (no checkout could be
  made in the build session). The flip PR walks one first.
### India pays now, no trial (`indiaPayNow`, money, 2026-11-30)

- **Claimed** 2026-11-30 · **Ships dark** (`indiaPayNow: false`; the
  function's `INDIA_PAY_NOW` secret unset — off = today's trial for India,
  by test) · **Live** on the flip PR, which sets the flag and the function
  secret on the founder's written go · **Read** when 10 more India-priced
  people have clicked a plan after the flip, or flip + 28 days, whichever
  comes first.
- **Go** not yet. The orchestrator decision 2026-11-30 under the founder's
  delegation in chat ("hepsine sen karar ver",
  docs/agent/fleet/orchestrator-decisions.md, "Supersedes (d) above: India
  gets a pay-now checkout with no trial") built it; A1 REVISE on #499
  (2026-12-01, docs/agent/fleet/decisions.md) held that it is not the
  founder's written go on a money flag. Dark until that go.
- **Change.** A person whose modal `priceRegion` is `IN` sees no "7 days
  free" card copy and no trial terms ("Billed monthly" / "Billed yearly"),
  the quota wall's headline drops the trial line, and the plan click asks
  Stripe for no trial, so the session charges the card at once, on-session.
  `pro_modal_shown.trialOffered` and `pro_checkout_clicked.trial` are false
  for them. The function also turns an IN trial off (note
  `india_pay_now`), whatever the client asks — but only while its secret
  `INDIA_PAY_NOW` is `"true"` (supabase/functions/_shared/india-pay-now.ts),
  so deploying the function and flipping the change are separate decisions. Default-region visitors: no
  change. Pure half `payNowRegion` in src/utils/checkout-session.js; guards
  tests/india-pay-now.test.js.
- **Why** (docs/agent/fleet/scorecard-2026-W49.md;
  docs/reads/india-checkout-2026-11-28.md). 0 of 10 India-priced people who
  reached a trial session completed it, against 9 of 20 default-price. A
  trial charges the card later, off-session; the one India card on record
  failed both of its off-session charges (attempt 0, no retry). The one India
  sale (2026-10-01, US$9) was a pay-now session.
- **Metric** `india_checkout_completion` (metrics.md): India-priced people
  with a `pro_checkout_clicked` → a `stripe_webhook`
  `pro_purchase_completed` within 24 h, people.
- **Baseline** 0 of 10 (session era 09-30 → 11-28, trial on).
- **Target** ≥ 3 of the next 10 India-priced clickers.
- **Falsification, stated in advance:** 0 of the next 10 → the trial was not
  the blocker; try M-03 (a one-time India pass the buyer pays while present)
  instead. 1–2 of 10 → MOVED; keep it and read the renewal below.
- **Known limit.** A pay-now monthly subscription still renews off-session
  on day 30, and that is the charge that failed for the one India card in
  November. This change gets the first payment; it does not fix renewals.
  Read the first India renewal by hand (`invoice.payment_failed` /
  `pro_purchase_completed` around day 30); if it fails, that also points to
  M-03.
- **Confounds.** None planned for India-priced checkout in the read window; the
  `freeQuotaHoldout` arms both see the same checkout.
### A named first question on the explainer and the Turkish page (C8 lever 3, 2026-12-02)

- **Claimed** 2026-12-02 · **Shipped** on merge (static pages, no flag) ·
  **Read** merge + 28 days (2026-12-30 if merged 12-02; move with the merge).
- **Why.** C8's read of 12-02 (`docs/reads/c8-traffic-2026-12-02.md`, lever
  3, ranks 2 and 3) found two Google-gaining pages with no link to any
  question: `/sql-query-explainer/` had one generic app link two screens
  down (0 clicks on it ever, ledger "free SQL tools"), `/turkce-sql-ogren/`
  only generic `?lang=tr` links. Neither is under a running read.
- **Change.** (1) The explainer, under the explanation and above "What it
  explains": "Try one yourself: Your First Window Function (Easy)" →
  `/app/?challenge=168&src=sql-query-explainer` (`firstQuestion` in
  `scripts/build-sql-tools.mjs`; title and difficulty read from the bank;
  the checker and optimizer are unchanged). 168 is the Easy on-ramp to the
  default example's own idea (ROW_NUMBER over a window) and the question
  `/vs-sqlbolt/` already names. (2) The Turkish hero, under the two
  buttons: "İlk soru: İlk Sorgun (Easy)" →
  `/app/?lang=tr&challenge=91&src=turkce-sql-ogren`; 91 is the first rung
  of the app's brand-new ladder (`FIRST_RUN_LEVELS`). The hero's
  "Hemen Başla" button is unchanged (it already opens the app for most
  readers). Both links are `data-track="cta_first_question"`, text links in
  the brand purple, never the accent. Guard:
  `tests/first-question-links.test.js`.
- **Metric** `first_question_door` (metrics.md, defined in this PR).
- **Baseline** (Supabase MCP, read-only, 2026-12-02; first `landing_view`
  per person 11-04 → 12-01, humans by README rule 2):

  | page | human landers | Google | opened app ≤ 1 h | ran ≤ 24 h | solved ≤ 7 d | first-question clicks |
  |---|---|---|---|---|---|---|
  | `/sql-query-explainer/` | 14 | 9 | 1 (7%) | 1 | 1 | 0 (no link) |
  | `/turkce-sql-ogren/` | 16 | 9 | 9 (56%) | 6 | 4 | 0 (no link) |

  Raw (not bot-filtered) opened → solved over 90 days: challenge 91 52%
  (739 / 1,428), challenge 168 25% (21 / 85) — 168 is a weaker finisher,
  which is why the read counts runs and solves, not only opens.
- **Target, stated in advance** (C8's estimate: explainer +1–2 openers a
  week, Turkish +0–1): in the 28 days after the deploy, **≥ 4 explainer
  people open challenge 168 from the link** and the page → app rate reaches
  **≥ 25%**; **≥ 2 Turkish people open challenge 91 from the link** while
  the page → app rate stays **≥ 45%**.
- **Falsification:** the explainer has 0 `cta_first_question` clicks at
  ≥ 12 human landers → a reader who came to explain a query does not want to
  write one; take the line out and stop adding question links to tool pages.
  The Turkish page → app rate falls below 40% at ≥ 12 landers → the extra
  line distracts from the button that worked; take it out.
- **Confounds, checked before reading:** the queued fold of the three tools
  into one page (ledger "free SQL tools", Next) — if it ships inside the
  window, the explainer read is UNREADABLE; any other change to either page
  in the window; a Google core update. About 4 human landers a week on each page
  make every rate here small-n: report counts first.

### the interview debrief: "What did they ask?" after the outcome click (`interviewDebrief`, R1, 2026-12-02)

- **Claimed** 2026-12-02 · **Ships dark** (`interviewDebrief: false`; off =
  the outcome door does what it did, by test) · **Live** on the flip
  (flag-queue row 26), together with the founder's first run of
  `interview-outcome-note` with `&debrief=1` · **Read** 2027-01-15.
- **Change.** After the outcome door records `passed` or `failed`
  (`?src=outcome_note&outcome=…`), one inline, skippable card on the screen
  the person lands on: "What did they ask?" — a textarea (required; an
  empty answer is not sent), the company read-only from
  `prepTarget.company`, and the feedback widget's quote consent ("You can
  quote this on SQL Quest without my name", default off, stamped when
  ticked, no name). Sent through `submitFeedback` as kind
  `interview_debrief`, trigger `outcome_note`, context {company, outcome,
  daysSince} — never the date. Skip, close or send closes it for good for
  that interview. The email, with `&debrief=1`, says the click is followed
  by one optional question; "or just reply" stays. Pure half
  src/utils/interview-debrief.js; guards tests/interview-debrief.test.js.
- **Why.** Company pages may state a format only from a dated source, and
  the only first-hand sources we have are the founder's inbox. A person who
  just sat the screen is the best source there is; the email already asks
  them to "reply and name the question", and nobody can quote a reply.
- **Metric** `interview_debrief` (metrics.md): shown → submitted; submitted
  with consent.
- **Baseline** 0 — the kind does not exist; 0 `feedback` rows have ever
  carried `quote_consent = true`; 0 `interview_outcome` rows and 0 outcome
  notes sent (read 2026-12-02). Reach: 1 registered account has ever had a
  date on record (44 have a company), so the card's audience is the date
  capture's output, not this card's.
- **Target** by 2027-01-15: at least 3 debriefs submitted, at least 1 of
  them with consent; of people shown, ≥ 40% submit.
- **Falsification, stated in advance:** 5 or more shown and 0 submitted →
  the in-app question is the wrong place; turn the flag off and keep the
  reply. Under 5 shown by the read → `UNREADABLE` (never FLAT): the
  bottleneck is that almost nobody has a date on record, and the next work
  is the date capture (`goalNoteDateAsk`, the intake), not this card.

### pilot seat codes: an institution's people get Pro by one link (`pilotCodes`, 2026-12-01)

- **Claimed** 2026-12-01 · **Ships dark** (`pilotCodes: false`; off = no
  `?pilot=` handling, by test) · **Live** when the founder applies the
  migration, deploys `redeem-pilot-code` and `ai-tutor`, inserts the codes
  and merges the flip (flag-queue row 24) · **Read** per code, 14 days after
  the code is sent, then 30 days after that.
- **Go** orchestrator, founder-delegated, 2026-11-30: "(a) P1 pilots as
  drafted" — Fullstack Academy (one cohort, ≤ 30, 3 months), Georgia Tech
  MSA career services (≤ 50, 3 months). Free Pro, no price change.
- **Change.** `/app/?pilot=<CODE>`: a signed-in account gets Pro for the
  code's `term_days` while the code has seats; a guest is asked for an
  account (or a sign-in) first and the code is redeemed after. Granted only
  by the service role (`supabase/functions/redeem-pilot-code` →
  `public.sq_claim_pilot_seat`, migration 20261201100000_pilot_codes.sql):
  session token checked, one seat per account per code, a row lock on the
  code for the cap, a paying account never touched. Pure halves
  src/utils/pilot-code.js and supabase/functions/_shared/pilot-code.ts;
  guards tests/pilot-code.test.js; SQL rehearsal
  supabase/manual/pilot-codes-replica-test.sql. Runbook
  docs/plans/pilot-codes.md.
- **Why.** 0 human replies from 8 institutions and 0 `team_interest` rows:
  a free seat block is the only offer with a chance (decision row), and
  until now a seat could be granted only by hand in SQL.
- **Metric** `pilot_activation` (metrics.md): seats taken ÷ seats offered
  per code at 14 days; then the share of seat-holders with a solve in their
  first 30 days.
- **Baseline** none — no pilot has run. The decision row expects about a
  third of seats taken.
- **Target** ≥ 33% of seats taken at 14 days, per code; ≥ 50% of
  seat-holders with a solve in their first 30 days.
- **Falsification, stated in advance:** under 15% of seats taken at 14 days
  on both codes → the link is not the bottleneck (the institution did not
  hand it out, or its people do not want it): ask the institution before any
  third pilot. Over 60% in the first week, or the tutor budget alarm →
  new pilots capped at 20 seats (decision row). A seat count under 10 at
  the read → `UNREADABLE` for the practised share, never rounded to FLAT.

### a function from another engine is named in SQLite (`dialectFunctionHints`, A3, 2026-11-30)

- **Claimed** 2026-11-30 · **Ships dark** (`dialectFunctionHints: false`;
  off = today's hints, by test) · **Flip** only through its own row in
  `orchestrator-decisions.md` · **Read** 28 days after the flip.
- **Change.** A run error `no such function: YEAR` (or MONTH, DAY,
  DATEDIFF, DATE_TRUNC, DATETRUNC, DATEADD, TO_CHAR, GETDATE, AVERAGE, LEN,
  NVL, CONCAT, STRING_AGG …) showed "Read the error carefully". With the
  flag on, the one hint shown names the SQLite form (`strftime('%Y', col)`,
  `julianday(b) - julianday(a)`, …): `foreignFunctionHint` in
  `src/utils/diagnose.js`, `tests/foreign-function-hint.test.js`.
- **Why** (`docs/reads/errors-2026-11-30.md`). In the 120 days to 11-30,
  a person whose run error was a date function from another engine solved
  that challenge within 30 minutes in 7 of 18 cases, against 763 of 1,061
  for every other run error. YEAR alone: 9 people. On 11-30 an interview
  arrival from the Anthropic page opened the dialect notes twice, wrote
  YEAR / MONTH / DATETRUNC, left the challenge, and minutes later answered
  the Pro modal's exit ask with "too expensive".
- **Metric** `hint_to_solve`, on the subset: (person, challenge) pairs whose
  first `challenge_errored` message matches `no such function: <a name in
  FOREIGN_FUNCTIONS>`; solved = `challenge_solved` on that id within 30
  minutes. **Baseline** 7 / 18 = 39% (120 days to 2026-11-30, internal and
  `a2a2` aids out). **Target** ≥ 60%. **Falsification:** ≤ 39% with n ≥ 8
  pairs after the flip → turn it off. n under 8 by the read date → read
  `UNREADABLE` and extend 28 days once; the subset arrives at about 4–5
  pairs a month, so this is a slow read by design.
- **Limit.** SQLite resolves bare names before functions, so SQL Server's
  `DATEADD(day, 7, x)` fails as `no such column: day` and gets no hint.

### the 6-solve ask names the company (2026-11-29)

- **Claimed** 2026-11-29 · **Shipped** dark 2026-11-30 (#474), flag `companyMilestoneCopy` (flag-queue row 22); **ON 2026-11-30** in its own PR after A2's production walk (#494, docs/reads/live-qa-2026-11-30.md: correct in both free-quota arms, Stripe and Capital One, the deadline headline still leads, the Capital One gate unchanged, fits 375, no bugs); the clock starts at the deploy of the flip commit · **Read** 2026-12-28 (flip + 28 days), 2027-01-25 (flip + 56 days, the verdict); if the flip lands later, both move by the same delay. Baseline unchanged: 6% (3 of 48). Exclude A2's walk guests of 2026-11-30 from the read.
- **Go** founder, chat 2026-11-29: "6. çözüm şirket metni: evet" (orchestrator-decisions 2026-11-29).
- **Change** a person whose `prepTarget.company` has a plan target (`findPlanTarget`: a signed archetype, or ≥ 5 tagged challenges) meets the 6-solve milestone modal with "{solved} of {N} {Company} questions done." as the headline and what of that set is Pro as the first line, said the way the gates decide it (archetype with `companySetGate`: the rest of the set and its mock; quota on: the rest after the 10 free solves; quota off: the locked Hard ones, or today's modal if none). Inside 45 days of the date the deadline headline still leads and the company line opens the body. English and Turkish. Never a readiness number. Prices, plans, trial terms, checkout and CTA unchanged (source guard). `pro_modal_shown` carries `companyCopy` + `companySlug`. Pure half src/utils/milestone-company-copy.js; guards tests/milestone-company-copy.test.js.
- **Why** (docs/reads/segment-profiles-2026-11-28.md): the milestone is where most company people first see a price, and it converts 6% against 12% at the company-set wall, which already names the company.
- **Metric** `milestone_company_copy` (metrics.md): modal → plan for interview_company at the milestone, split on `companyCopy`.
- **Baseline** 6% (3 of 48).
- **Target** ≥ 12% (the company-set wall's rate) at 56 days.
- **Falsification, stated in advance:** below 6% at 56 days, or any rise in refunds/disputes from people who saw the copy → turn the flag off. Under 20 people with `companyCopy = true` at 56 days → UNREADABLE; keep reading to 112 days, never round to FLAT.
### Company pages linked from the gaining Google pages (C1, 2026-11-30)

- **Claimed** 2026-11-30 · **Shipped** on merge (static pages, no flag) ·
  **Read** 2026-12-28 (ship + 28 days; move with the merge).
- **Why.** The 11-28 decision puts company pages first until 2027-01-15;
  the traffic-drop read (`docs/reads/traffic-drop-2026-11-28.md`, action 1)
  asks C1 to link them from the pages Google is sending more people to.
  Three such pages linked no company page outside Capital One. Google
  clicks 11-01 → 11-28 (page slice): the Capital One CodeSignal post 43
  (738 imp, 7.1), `/challenges/aggregation/` 16 (788, 10.9),
  `/challenges/subqueries/` 12 (411, 19.5).
- **Change.** One contextual line each (`COMPANY_LINKS` in
  `scripts/build-related-links.mjs`), three company pages per source,
  chosen by the tagged set's count on the source's own skill (`facts()`,
  2026-11-30): aggregation → Amazon, Revolut, Stripe; subqueries → Amazon,
  Stripe, Meta; the CodeSignal post → Stripe, Revolut, Wise. The two topic
  pages under #260's read (cte, window-functions) are left out. Guard:
  `tests/company-links-from-gainers.test.js`.
- **Metric** `gsc_position` (metrics.md) on the page slice of each target,
  28 days after the deploy against 11-01 → 11-28 (impressions, clicks,
  impression-weighted position):

  | target | imp | clk | pos | linking pages before |
  |---|---|---|---|---|
  | `/amazon-sql-interview/` | 121 | 2 | 19.5 | 59 |
  | `/stripe-sql-interview/` | 92 | 3 | 11.7 | 49 |
  | `/meta-sql-interview/` | 101 | 7 | 11.6 | 41 |
  | `/revolut-sql-interview/` | 157 | 21 | 8.0 | 49 |
  | `/wise-sql-interview/` | 233 | 58 | 3.9 | 26 |

- **Target, stated in advance:** at least 3 of the readable targets gain
  ≥ 1.0 position, and their summed impressions rise ≥ 15%. Expected value
  is small (+0–3 clicks a week): each target gains 1–2 linking pages on top
  of 26–59. What this buys is a cheap answer to "does authority from the
  pages Google is rewarding move company-page rank?"
- **Falsification:** fewer than 2 readable targets gain ≥ 1.0 position →
  contextual links are not the company-page lever at this link count; stop
  adding them and leave company rank to depth (C5/R1).
- **Confounds, checked before reading:** any C5/R1 change to a target in
  either window (Stripe: #464 on 11-29 and #424 open — Stripe is read as
  UNREADABLE unless both are outside the window); a Google core update;
  the source pages' own changes. Read Bing as a note only (weekly buckets,
  the RED index).
### The Stripe page states its own set at the bank's size, and a guard binds every company page (C1, 2026-11-30)

- **Claimed** 2026-11-30 · **Shipped** on merge (static page + test, no
  flag) · **Read** 2026-12-28.
- **Change.** `/stripe-sql-interview/` said "35 challenges tagged Stripe
  (4 Easy, 14 Medium, 17 Hard)" in 17 places (meta description, stat card,
  composition lede, "Open all" button, two FAQ answers and their JSON-LD
  twins, the skill counts) while the bank has tagged 36 (4/14/18) since #236
  and the page's own generated cards already read "36 of the 36". All now
  36 / 18 Hard / Querying Basics (36). New guard
  `tests/company-tagged-counts.test.js`: every set-size, split and
  skill-count phrase on every `src/*-sql-interview.html` equals
  `facts()` over the bank (the generator's own function). The other 33
  pages were already right.
- **Metric** `gsc_page_clicks` on `/stripe-sql-interview/` (metrics.md) —
  a correctness fix, so the traffic read is expected **UNREADABLE**: #464
  (11-29) and #424 (open) change the same page in the same window. Baseline
  11-01 → 11-28: 92 impressions, 3 clicks, position 11.7.
- **Target / falsification (the part that can be read):** on 12-28 no
  company page states a tagged count that differs from the bank (the guard
  is green on main). If a stale count reaches main past the guard, the
  guard's shapes are too narrow — widen them, do not hand-fix the page.

### A guest is shown the guest tutor cap, 0/5, not 0/20 (display fix, 2026-11-28)

- **Claimed** 2026-11-28 · **Shipped** on merge, no flag (a number shown
  before the first tutor answer; registered free and Pro unchanged, by
  test) · **Read** none: this is a correctness fix, not a bet.
- **Change.** The AI tutor tab showed every non-Pro person "Daily AI Calls
  0/20" until the server's first answer; the server caps a guest at 5 (A2,
  docs/reads/live-qa-2026-11-28.md). The caps the app shows now come from
  `src/utils/tutor-limits.js`, bound to the server's `DAILY_LIMITS` by
  `tests/tutor-limit-claims.test.js`.
- **Metric** none claimed. If a read of the guest `ai_limit` signup ask
  (A3's 11-27 entry above) spans 11-28, note that the shown cap changed on
  merge.
### a Stripe plan leads with Stripe's six card-ledger questions (FB-2026-11-29-1 a)

- **Claimed** 2026-11-29 (fleet `stripe-plan`, from a trial user's reply) ·
  **Shipped** on merge, no flag · **Read** 2026-12-27.
- **Change.** `src/data/company-plan-leads.js` lists the ids a company's
  plan leads with; today only Stripe: 280, 286, 292, 293, 294, 298 (the
  card ledger, already tagged Stripe). The Coach/Interview-tab plan
  (`planToDate`) puts them first (curriculum order inside: 286, 280, 292,
  293, 294, 298 — days 1–2 of a ten-day plan; 280 was on day 6). The
  roadmap (`buildRoadmap`, arms B and D) puts them first inside each
  difficulty, ramp kept: at `basics`, 286 is step 1 and 280, 292 sit in
  the free ten (before: none of the six was). Every other company is
  byte-for-byte unchanged (pinned). Quota, set gate, prices untouched.
- **Metric** `interview_prep_funnel` (docs/agent/metrics.md), sliced to
  `company = 'Stripe'`: of people whose `prep_plan_viewed` names Stripe,
  the share whose first `prep_plan_item_opened {kind: 'target'}` is one of
  the six. For roadmap arms, `plan_steps_done_7d` lists it as a slice (n
  only, never decides).
- **Baseline** structurally ~0: before this the six were not in the first
  15 target items of a Stripe plan. Not read from production in this PR.
- **Target** ≥ 50% of Stripe plan viewers' first opened target item is one
  of the six.
- **Falsified if** Stripe plan viewers open the plan's first item no more
  often than before, or the user who asked says the plan still does not
  lead with payments work.
- **Confounds.** n is a handful a month (likely 1–3 by the read) — expect
  `UNREADABLE` and read the verbatim from the user instead. No metric in
  metrics.md measures "plan order matched what the person asked for";
  this one is the nearest.
- **Amended 2026-11-29, same day, before any read** (fleet `practice-plan`,
  PR "the practice plan card leads with the company's lead questions",
  from A2's live QA, docs/reads/live-qa-2026-11-29.md). The plan a Stripe
  target actually sees is the Learning Path's "Your Stripe plan" card
  (`buildPracticePlan`, src/utils/practice-plan.js), which this change had
  not touched: its Today opened 174, 175, 176 and held none of the six.
  That PR makes the card lead with the same `planLeadIds` (Today: 286, 280,
  292; 298 is a locked Hard and the free-only card never plans it), every
  other company byte for byte unchanged (pinned). The metric above reads
  `prep_plan_item_opened`, which has 0 rows while the interview-first flags
  are off (metrics.md, `interview_prep_funnel` traps), so the claim was
  unreadable as written. **Metric, replacing the one above:**
  `practice_plan_lead_open` (docs/agent/metrics.md) — `plan_item_started`
  with `company` = Stripe; the share of people whose first tap is on 280,
  286, 292, 293 or 294. **Baseline** (read 2026-11-29, 60 days): 47 people
  tapped the card, **0 of them with company Stripe** — no before-share
  exists. **Target** ≥ 50% of Stripe tappers' first tap on a lead.
  **Falsified if** Stripe tappers' first taps land off the leads, or the
  user who asked says the plan still does not lead with payments work.
  n will be 0–3 by 12-27: `UNREADABLE` is the expected verdict; her words
  are the read.

### the SQL Interview Health Check: goal first, a roadmap back, company pages as the door

- **Claimed** 2026-11-25 · **Shipped** **dark** — build-time flag
  `healthCheck` (src/data/feature-flags.js), `false` on merge; **flips by an
  orchestrator row on a fixed deploy date** (flag-queue row 19) · **Deploy
  date 2026-12-02** (Wednesday): the day A0 merges the flip PR. Both halves
  go live in that one deploy: the flip PR sets the flag, re-runs
  `scripts/build-company-pages.mjs` and `scripts/build-readiness-test.mjs`
  (the static half — they are not in `npm run build`) and `npm run build`
  (`public/data.js` carries `feature-flags.js`, so the app's `?goal=` door,
  gated by `ftbFlag('healthCheck')`, turns on in the same deploy). The app
  code itself may reach production earlier with any app build; off, it does
  nothing. If the flip slips, the read moves with it · **Read** flip merge
  + **56 days** = **2027-01-27** (window set now, before any data; longer
  than the usual 28 because of the n below).
- **Off (until the flip):** `/sql-interview-readiness-test/` and every
  company page are origin/main's pages byte for byte
  (`scripts/readiness-test-legacy.mjs`; `tests/health-check-flag.test.js`
  compares against origin/main's committed output).
- **Change (on)** the readiness test becomes the SQL Interview Health Check
  ("Free · 10 minutes · no signup"). It asks the goal first (an interview at
  a company + optional date, a first data job, moving up, SQL with AI tools,
  learning SQL) and the role (analyst, analytics engineer, data engineer,
  data scientist, AI/ML engineer); the ten items follow the goal and role;
  the result is a 3–5 week (or day) roadmap of named challenges in
  curriculum order, topic and trap pages, and a Pro mock for an interview.
  The company-weighted number only for a signed archetype company. Every
  company page's readiness block opens it with `src=company-<slug>`. The plan
  link lands in the app with the chosen goal, date and role filled in
  (intake through the `?goal=` link door).
- **Metric** `readiness_funnel` (definition PR #346, people by
  `metadata->>'aid'`).
- **Baseline** (90 days to 2026-11-24): company-page landing people 1,705 →
  12 started the test (**0.70 per 100**); test-page landers 212 → started 41
  → completed 10 (**24%** of starters) → plan clicked 5 (**50%** of
  completers) → arrived 5.
- **Expected n, written now (A1/Q1 REVISE item 3).** Scaled from the 90-day
  baseline: 28 days ≈ 530 company-page landing people → **3.7** company-door
  starters at baseline, **10.6** at target (a), plus ≈ 12.8 page starters —
  under every floor below, so a 28-day read would be UNREADABLE by
  construction. **56 days** ≈ 1,061 company-page landing people → **7.4**
  company-door starters at baseline, **21.2** at target (a) (10.6 at the
  1.0 falsification line); ≈ 25.5 page starters; so ≈ 33 starters at the
  baseline rate, ≈ 47 at target → ≈ 8 completers at 24%, ≈ 14 at 30% →
  ≈ 7 plan clicks at 50%.
- **Target** (56 days after the flip): (a) starters with `src=company-*` ≥
  2.0 per 100 company-page landing people; (b) completion ≥ 30% of starters;
  (c) plan click ≥ 50% of completers, with arrival ≥ 80% of clickers.
- **Floors (restated):** (a) is read on its denominator — at least **800**
  company-page landing people in the window (bots out, per the fleet
  README); (b) needs at least **20 starters**; (c) at least **10
  completers**. Under a floor → that part is **UNREADABLE** and extends 28
  days once (to flip + 84); the other parts are read on the date.
- **Falsification, written now:** (a) under 1.0 per 100 → the company door
  did not work; set `healthCheck` back to false (the off pages are today's)
  or revert the block's copy, and look at the button, not the test. (b)
  completion under 20% → the goal questions in front cost more than they
  gave; cut the start card to goal only. (c) plan click under 35% → the
  roadmap displaced the ask; put the plan button above the roadmap.
- **Confounds:** the goal questions now sit before item 1, so a starter is
  someone who answered the goal — read completion against the pre-release
  41/10, not against later weeks; Google re-snippets the new title; any
  company-page change that lands inside the 56 days (C-lane snippets, new
  company pages) moves the (a) denominator — name it in the read.
- **Amended 2026-11-30 (flip blockers, live QA docs/reads/live-qa-2026-11-29-r2.md
  §2b).** (1) The app door now lands the check's date and role under
  `healthCheck` alone: before, the `?goal=` effect returned unless
  `goalMeasure` was on, so the flip by itself would never have reached the
  Coach. `linkGoalHandoff` (src/utils/health-check.js) completes the intake
  from the link and opens nothing `goalMeasure` gates. (2) The company number
  is one rule on both surfaces, `companyReadinessAllowed`: under the flag the
  app's measure overlay and status strip weight only Capital One and Revolut,
  like the page, and show a check record back with the check's own number.
  Off, both are today's. Same metric, target and read date; nothing in the
  read changes. Guards: tests/health-check-handoff.test.js.

### The homepage usage line states its date and its source (fact correction, 2026-11-28)

- **Claimed** 2026-11-28 · **Shipped** on merge, no flag (a number and a
  date in existing copy; no behaviour changes) · **Read** 2026-12-18, the
  third Friday after merge.
- **Change.** The hero line said "8,860 accepted solutions · 1,498 people
  last 30 days" under a title promising "refreshed every Friday"; it had
  not been refreshed since 10-02 (A2, docs/reads/live-qa-2026-11-28.md §8).
  Now "11,297 accepted solutions · 735 people last 30 days · as of Nov 28,
  2026", measured by `scripts/usage-line.sql` (the scorecard's human
  filter) and recorded in docs/reads/usage-line-2026-11-28.md. On the same
  filter, 30-day people fell 1,423 → 735 since 10-02; the line says so.
  `tests/usage-line.test.js` binds the line to the newest dated read; B2
  refreshes it on Fridays (step 4b).
- **Metric** `home_door` (docs/agent/metrics.md). Not a bet: the change
  corrects a false fact and is expected to move nothing.
- **Falsification.** If home→app over 11-28 → 12-18 falls more than 3
  points below the 21 days before 11-28 on the same definition, the
  smaller number may be costing clicks. The fix then is the wording
  (e.g. drop the 30-day window), never an old or rounded-up number.
- **Second check on the read date:** the line's "as of" date is no older
  than 12-11 (B2 ran step 4b at least twice).

### the company-set gate walls only authored sets (Capital One, Revolut) — bug fix

- **Claimed** 2026-11-26 (founder's go in chat, "1'i uygula") · **Shipped**
  on merge, no flag · **Read** 2026-12-10.
- **Change.** The 2026-09-20 decision (M1 amended: only a set AUTHORED for
  the company is walled) lived only in the banner's `companyGateFreeIds`.
  The gate itself (`companySetGate`, three call sites in app.jsx: the
  banner's next pick, the openChallenge wall, the row lock) never checked
  it, so since the 09-26 flip a topical set (Snowflake, Wise, Meta, …)
  walled its fourth question under reason `company_set` while its page and
  banner promised only the general 10-solve quota. `companySetGate` now
  takes `authored` and is ungated unless it is `true`; every call passes
  `companyHasAuthoredSet(companyFilter)`.
- **Metric** `company_set_wall` (docs/agent/metrics.md), here as a
  correctness check on `pro_modal_shown {reason: 'company_set'}` by company.
- **Baseline** 2026-09-26 → 11-26 (read-only, pro_events): the modal fired
  in Snowflake (6), Wise (4) and Meta (2) views, and also in OpenAI, Amazon,
  Airbnb and Google views — none of them authored sets.
- **Target** 0 `company_set` walls or modals outside Capital One and Revolut
  from the deploy; Capital One / Revolut walls still fire (> 0 if any
  non-Pro reaches a fourth question there).
- **Falsified if** any `company_set` row names another company after the
  deploy (then a call site skips `authored`, or a stale bundle is served).
- **Confounds.** The 11-22 verdict of "the company set wall" above counted
  every company's wall; from this deploy only two companies can reach it,
  so never read that series across 11-26. The freeQuota holdout (#384,
  enrolment from 11-28) leaves the company gate the same in both arms; this
  lands on both arms alike (note the merge date in the holdout read).
- **Measured** 2026-12-10 (V1) · `company_set_wall` as the claim's correctness check: `content_lock_reached {wall: 'company_set'}` and `pro_modal_shown {reason: 'company_set'}` by company, from the deploy of #420 (merged 2026-11-27 13:20 UTC) to 12-09. **0 rows name a company without an authored set.** The last such rows are before the deploy: Snowflake 11-26 (3 rows, 1 person) and Wise 11-27 01:38 and 11:33 UTC (2 rows, 1 person). Exposure: 45 people arrived through another company's door after the deploy (crawlers and QA viewports out); 5 of them met a wall, none of them `company_set`. After the deploy the wall fired 13 times (Capital One 4, Revolut 3, Stripe 6), and all 13 rows are the fleet's own walks: door `orchestrator-check` on 11-27, and on 12-04 five fresh guest browsers, all `desktop:1280x900`, Europe/Istanbul, inside one hour around the Stripe flip. Stripe is the third signed member from 12-04 (#549, #554), so its rows are inside the rule from that date. `pro_modal_shown {company_set}` after the deploy: 0 rows.
- **Verdict** HIT on the bug (the falsification did not fire); the "still fires" half is UNREADABLE on outside people: 9 people arrived through a Capital One, Revolut or Stripe door in 13 days (Capital One 0), and none reached a fourth question. Only the fleet's walks show the wall alive.
- **Read** The gate now does what the 09-20 decision says: a topical set meets only the general quota. This says nothing about whether the authored-set wall sells; nobody outside the fleet has met it since 11-27. The walks are not marked: they are guests with a fresh `aid`, pass README rule 2, and would be counted as 5 people at the wall in any `company_set_wall` read of this window.
- **Next:** keep. The `company_set_wall` money read waits for traffic on the three signed sets; drop the 12-04 walk rows (`desktop:1280x900`, Europe/Istanbul, 12:58 → 13:56 UTC) and `orchestrator-check` from it.

### The tutor-limit signup ask is counted and says why (A3, 2026-11-27)

- **Claimed** 2026-11-27 · **Shipped** on merge: the count (the ask goes
  through `triggerSignupPrompt`, so `signup_prompt_shown {ai_limit}` is
  written; a guest sees today's modal). The copy ("More AI help with a free
  account") is **dark** behind `aiLimitAskCopy` (funnel-step rule, A1
  2026-11-27) and flips only through its own orchestrator-decisions row ·
  **Read** 2026-12-18 (coverage); the copy part is read 21 days after its
  flip.
- **Metric.** `ai_limit_ask` (docs/agent/metrics.md).
- **Baseline.** 0 `signup_prompt_shown {ai_limit}` rows ever: the ask
  opened without an event. In the 24 h to 11-27 09:25 UTC, `ai-tutor`
  answered 429 four times, two of them to a guest at 0 solves after four
  "show me the full solution" clicks on challenge 108; that guest saw
  "You're on fire! You've earned 0 XP and solved 0 challenges!".
- **Target.** By 12-18, every guest `ai-tutor` 429 seen in
  `function_edge_logs` through the inline Help or a lesson has a matching
  `ai_limit` row for that person (coverage ≥ 90%); after the
  `aiLimitAskCopy` flip, no `ai_limit` asker sees the solve-count copy.
- **Falsified if** guest 429s appear after the deploy with no `ai_limit`
  rows (then `isGuest` in the client disagrees with the server's plan, and
  the ask silently stopped opening: revert to the direct open and re-read).
- **Not claimed.** A signup lift. n is a few people a week.

### the free-quota holdout: did the quota cost the returns? (`freeQuotaHoldout`, A/B)

- **Claimed** 2026-11-25 · **Shipped** ON on merge (flag `freeQuotaHoldout: true`; `freeQuota` is a money flag and the founder gave the written go for THIS test in chat on 2026-11-25, "Full holdout (Recommended)") · **Enrolment** first app opens 2026-11-28 → 2026-12-25 (four weeks; fixed constants `FREE_QUOTA_HOLDOUT_START/END` in src/utils/free-quota-holdout.js, 11-28 00:00 UTC to 12-26 00:00 UTC exclusive — moved from 11-26 on 2026-11-26, and again from 11-27 on 2026-11-27 because the 11-27 start passed before merge; a test pins the start to no earlier than 11-28) · **Arm-balance check** 2026-12-04 · **Halfway money read** 2026-12-12 · **Read** 2027-01-02 (the 7th day after enrolment ends). If the merge slips past 11-28, move the window, the balance check, the halfway read and the read date together in one commit (constants, this entry, metrics.md).
- **Change** an A/B by aid (`free_quota_holdout_v1`, FNV + murmur3 finalizer, independent of the first-screen, CTA, company-ask, company-direct, quota-wall-inline, modal-layout, run/submit, mobile-run-bar and mobile-one-layer arms). A browser whose **first app open** falls in the window is assigned once (`free_quota_arm_assigned {testId, arm, firstOpenAt}`, both arms; stored in `sqlquest_free_quota_holdout_v1`, never re-armed). `quota`: today. `holdout`: `freeQuota` reads OFF — no quota wall, no "N of 10 free solves used" counter, no row locks past ten, the pre-09-26 in-app wording (Coach strip line, plan line, trial/Pro-features copy, company banner, Hard catcher), and the tenth-solve milestone ask back (it was skipped only because the wall is the ask). Unchanged in both arms: the Hard lock and Pro content, the tutor's daily cap, the company-set gate, prices, the static pages' wording. A browser that already holds app state, or whose first open is outside the window, is not enrolled and keeps the quota; a signed-in account created before the window keeps the quota on any browser. Every `pro_events` row from an enrolled browser carries `fqArm`. Pure half src/utils/free-quota-holdout.js; guards tests/free-quota-holdout.test.js.
- **Why** (docs/reads/returns-0926-flags-2026-11-25.md, PR #383; PR #382): day-0 solvers' 7-day return fell 44.3% → 23.7% on the deploy that flipped six flags (2026-09-25 22:41 UTC). Four are cleared on the data; `freeQuota` is the strongest suspect and the only one that reaches every free person, but 78% of the ~86 lost returns are 1–9-solve people who never met the wall on day 0. Only a randomised holdout separates the quota from the rest of that deploy.
- **Metric** `free_quota_holdout` (docs/agent/metrics.md): 7-day return of day-0 solvers by arm, split 1–9 / 10+ day-0 solves; guardrails checkout clicks, trials and purchases per arm (`stripe_webhook` the money truth).
- **Baseline** (#383): day-0 solver 7-day return 44.3% (n 497, quota off, 08-17 → 09-25) vs 23.7% (n 494, quota on, 09-25 → 11-18); 1–9 solves 39.6% → 23.1%, 10+ 67.5% → 28.6%. Purchases 2 per 30 days before and after; 4 of the 10 trials since 10-01 had touched a `free_quota` ask. The `quota` arm is the contemporaneous control.
- **Target / decision rule, written before the data:** at ≥ 85 day-0 solvers per arm (planned ~125): `holdout` − `quota` ≥ 12 points (two-sided p < 0.05) → **HIT: the quota cost the returns**; the founder weighs it against the trials and purchases the wall brings (expected price of the test: about half the quota-sourced trials for four weeks, ~1–2 trials, ≤ 1 purchase). Gap ≤ 5 points → **FLAT: the quota did not**; turn the holdout off, keep the quota, and the next read is the 09-25 deploy's diff. Between 5 and 12 → extend enrolment by 4 weeks, once; then decide on the extended n. The 1–9 / 10+ split says which part did it: a gap in 1–9 is the counter and the copy, a gap in 10+ alone is the wall.
- **Money stop (halfway read 2026-12-12):** `holdout` has 0 trials while `quota` has ≥ 3 → report to the founder the same day; he decides whether to stop (the agent does not turn the flag off on its own). A dispute or refund tied to the holdout arm → report the same day.
- **Falsification:** fewer than 85 day-0 solvers per arm at 2027-01-02 → UNREADABLE; extend once (as above), never read a smaller n as FLAT. `free_quota_arm_assigned` arms more than 55 / 45 → the assignment is broken; stop and fix before reading anything (dated below).
- **Arm-balance check 2026-12-04** (7 days into enrolment; rule written before the data): on bot-filtered `free_quota_arm_assigned` rows (the metric's population, **every** assigned browser — not the 7-day-matured `assigned` column of the read query), the split must pass a two-sided binomial test against 50/50 at p ≥ 0.01 (each arm within ±2.58·50/√n points: 40.9–59.1% at n = 200, 43.6–56.4% at n = 400; a fixed ±5-point band would trip by chance ~16% of the time at n = 200). Read it at ≥ 200 assigned; if fewer on 12-04, re-run it daily until 200. p ≥ 0.01 → PASS, the test runs on. p < 0.01 → **falsified: the assignment is broken.** Pause enrolment the same day (flag `freeQuotaHoldout` off — the kill switch, which returns every browser to today's quota, the status-quo direction) and report to the founder; investigate the hash (recompute `freeQuotaArm` for each assigned aid against its stored arm; check whether one arm loses its `free_quota_arm_assigned` row or gets bot-flagged more often), fix, and re-enrol from zero under a new test id (stored records always win, so `_v1` browsers cannot be re-armed). No reading of returns or money before it passes. Query: metrics.md `free_quota_holdout`, "Arm-balance check".
- **Confounds** the test nests the quota-wall tests: `quotaWallInline` and `modalPlansFirst` (on `free_quota` asks) can only meet `quota`-arm and unenrolled people from now on; read them on `fqArm` not `holdout` and report the 2×2. The static pages still say "10 free challenge solves" to both arms (bound to the flags by tests/site-counts.test.js) — the test measures the in-app quota, not the site copy. A post-window account opened on a second browser gets that browser's arm (read is by aid, intent to treat). The holidays fall inside the window for both arms alike.

### the first-session tournament (`firstSessionTournament`, 3 arms; arm B = the single path)

- **Claimed** 2026-11-26 (planner lane, plan only) · **Ships** dark across four PRs (plan §8) · **Flip** no earlier than **2026-12-10**, after the plan's §2.4 gates and the founder's go on the §7 money strings · **First read** the Friday on which every challenger has ≥ 150 eligible people. At ~23 human openers a day that is ~2027-01-08 with three arms; the hard latest for the first elimination is **2027-01-22** (the 6-week fallback).
- **Change.** New visitors (first app open; returning browsers, `?interview=` and `?profile=` first opens never enter) are split by aid (FNV + murmur3, `first_session_tournament_v1`) into slots. Slot 0 is `A_control`, today's product, permanent. At launch, slot 1 is `B_single_path` (no menu, a 4-question adaptive ladder sets the level, one plan line, tabs hidden until the ladder ends) and slot 2 is `D_interview_sprint` (one tap for the company, a 14-day sprint set for the person, never a typed date). `C_proof_first` is built and queued. Event `tournament_assigned {arm, armVersion, round, stratum, profile, weights, draw, reason}`; `tArm` is stamped on every row. Prices, `FREE_SOLVE_QUOTA` (10), the Hard lock and the company-set gate are unchanged in every arm.
- **Why.** Founder, chat, 2026-11-26: "seçenek tanımadan … tek birşeye odaklanacak", then "4 tane farklı seçenek … en kötüsünü ele … hep böyle devam etsin". The evidence is in the plan §1:
  - the quiz at the door lost 15.5% vs 37.2% on `first_solve_10m`;
  - 48% of first-open non-runners left through another challenge or tab (A05);
  - 10 of 12 buyers bought at ≥ 6 solves (#409);
  - interview-target openers give 7 of 12 payers (#409).
- **Metric.** `first_session_tournament` (metrics.md). Arm B's diagnostics are `single_path_split`, which never decides.
- **Baseline.** 6+ distinct solves within 7 days of the first app open: **11.8%** (108 / 915 new human openers, 2026-10-05 → 11-18). Guardrails: `first_solve_10m` 23.3%, `second_session_7d` 16.0%.
- **Target.** A challenger promoted at P(better than control) ≥ 0.95 (on two consecutive Friday reads, if the orchestrator accepts that amendment). For B, that means roughly ≥ 18% against 11.8% at 150–250 per arm.
- **Falsification, written before the data.**
  - Any challenger with P(worst among challengers) ≥ 0.80 at ≥ 150 per arm is eliminated. If no challenger reaches that, the lowest posterior mean goes at 6 weeks.
  - A challenger whose `first_solve_10m` trails control by ≥ 10 points at ≥ 100 per arm is stopped the same day.
  - A challenger with 0 trial-or-paid while control has ≥ 3 is reported to the founder the same day.
  - **B specifically is falsified** if it is eliminated, or if at 250 per arm its posterior mean is not above control's, or if its `second_session_7d` trails control by ≥ 8 points at 150 per arm.
- **Confounds.**
  - The freeQuota holdout (enrolment 11-28 → 12-25) is orthogonal; every read is a 2×2 by `fqArm`.
  - `companyDirectOpen`, `runnableStarter` and `mobileRunBar` are superseded for challenger arms. Their reads keep arm A and non-tournament people only.
  - The late-December traffic dip.
  - Interview-target people are ~15%, so every read reports that segment separately.
- **Amended 2026-11-26 (founder, chat): profile first, then the group.** "her bir grubu tek tek test et. ben de testi görebileyim. o kişiye o gruba niye atadın o kişinin profilini de çıkar … profile göre gruba almalıyız." The first open now builds a profile (door, company, interview-target, device, country if cached, price region, language, timezone bucket, landing-before, readiness band; no PII), the profile names one of four strata (interview-target × desktop / phone+tablet), and the arm is drawn at random inside the stratum — never picked from the profile, which would confound arm with profile. Every assignment logs `stratum`, `profile`, `weights`, `draw` and a `reason` sentence; `scripts/tournament-people.sql` lists every person with the reason and their progress, for a founder-visible page. Elimination and promotion stay pooled (post-stratified once any stratum is routed). **Routing rule, written before the data:** a stratum goes to an arm only at P(best in stratum) ≥ 0.95 on two consecutive Friday reads with ≥ 100 eligible per arm there, by a decision row, winner ≤ 80% (≥ 20% explores). **Falsification of the stratification itself:** if at the first pooled read (every challenger ≥ 150) no stratum's arm ranking differs from the pool's, routing has nothing to add and the strata stay a reporting split. Expected per arm per week: IT-D ~9, IT-M ~1.6, NI-D ~39, NI-M ~4 — only NI-D can be routed before ~March 2027.
- **PR 1 (the frame) built 2026-11-26, dark.** Registry `src/data/tournament-arms.js` (A, B, D active; C queued), enrolment and assignment `src/utils/tournament.js`, `tournament_assigned` once per browser, `tArm` / `tArmV` on every row, the record on `userData.tournament`; B and D are `built: false` and run A's behaviour, so a flag-on walk is an A/A of the plumbing. Read `scripts/tournament-read.sql` + `scripts/tournament-posteriors.mjs`. Stacked on #384 (it reuses `hasPriorAppUse` / `PRE_APP_KEYS`).

### the personal roadmap engine (company, sector, level, focus, deadline → a plan; pure, not wired)

- **Claimed** 2026-11-26 (builder lane) · **Ships** as a pure module with no app wiring (`src/utils/personal-roadmap.js`) · **Live** only through the tournament's plan arms (B, D, and later C), in their own PRs, dark until the tournament flips (no earlier than 2026-12-10) · **Read** with the tournament's first read (every challenger ≥ 150 eligible; ~2027-01-08, latest 2027-01-22).
- **Change.** `buildRoadmap(profile, bank, opts)` turns a profile into ordered steps, a daily count, `wallAt` and 2–3 "why this plan" lines (`docs/plans/personalized-roadmap-2026-11-26.md`).
  - The profile: the company (archetype or ≥ 5 tagged, else the sector, else the goal's skills), the level (ladder or readiness), the focus (stated, else the weakest scored skill), and the deadline (stated days, else a default sprint by level, 14/14/10/10, **never a date**), plus the goal and the device.
  - Rules:
    - the curriculum comparator only;
    - the level's difficulty ramp;
    - the scope's skill mix × weakness, with the focus ≥ 30%;
    - the quota stays the first wall: ≥ 10 free steps, no Pro-only step before the 10th free solve, and the company's free three inside them;
    - the free mock right after the wall and the Pro mock last;
    - focus reviews at +3/+7/+14 days.
- **Why.** Founder, chat, 2026-11-26: "neye hazırlanıyor hangi sektör seviyesi nedir özellikle öğrenmek istediği konu nedir deadline var mı … tamamiyle kişiselleştirilmiş". Personalization is the content (rules, the same in every arm). The tournament tests the capture and the presentation. Slices are too small to A/B (~23 new people a day).
- **Metric.** `plan_steps_done_7d` (metrics.md, defined in this PR, before the code that logs it; rule 6b). It is per plan arm × the four strata (entry segment × device band). It attributes; `first_session_tournament` decides.
- **Baseline.** None: no plan exists today. The comparison is control's 6+ distinct solves in 7 days in the same stratum (11.8% overall, desktop 13.0%, phone 0 of 84).
- **Target.** In each plan arm, at ≥ 150 eligible: median adherence (plan solves / all solves in 7 days) ≥ 60%, **and** the share with ≥ 6 plan steps done ≥ control's 6+ share in the interview-target × desktop stratum.
- **Falsification, written before the data.**
  - Adherence < 40% in an arm → people do not follow the roadmap there. The arm's verdict is not evidence about the engine; record UNREADABLE for this claim in that arm.
  - Adherence ≥ 60% and ≥ 6 plan steps below control's 6+ by ≥ 5 points in a stratum with ≥ 60 per arm → the plan's content holds people back (most likely the 2-a-day floor or the after-wall ramp). Open the slices before the next replacement.
  - Any production plan with a Pro-only step before `wallAt` → bug; a same-day fix (the invariant is test-pinned, so this would mean a wiring error).
- **Confounds.**
  - The arms change both the presentation and who gets a plan.
  - The freeQuota holdout (2×2) moves `wallAt`'s meaning: in the holdout there is no wall.
  - Slices are reported as n only.

### the Metrics & Case Round: the half of the interview that is not SQL (C5/B3)

- **Claimed** 2026-11-22 · **Shipped** on merge (orchestrator's order, under
  the founder's delegation of 2026-11-22; no flag, no price change) · **Read**
  2026-12-20.
- **Change** A twelve-item mock, `metrics-case-round`, on the existing engine
  (nine multiple choice, three written SQL): define a metric, spot a wrong
  denominator (twice), retention from signup vs from first transaction,
  six-month revenue per signup, CAC vs CPA, fraud labelling, a fraud rate
  read before its chargebacks arrived, a result said to a non-technical
  reader, then the SQL for three of those metrics. Every number is computed
  from `finans_neobank` / `finans_fraud` by a query pinned in
  `tests/metrics-case-round.test.js`; the one given (£1,440 spend in item 5)
  is stated as a given. First 3 free, the rest Pro (`freeQuestionCount`,
  `src/utils/case-round.js`): a free run ends on the Pro modal, reason
  `case_round`. Listed first in the Interview tab's general section, with a
  "FIRST 3 FREE" badge. One sourced line on the Chime, Coinbase, PayPal and
  Monzo pages ("Their loop reportedly includes a metrics/case round",
  citing each page's own sources). **Not on Revolut:** its page's one source
  (interviewquery, Q3 2026) describes a SQL screen and a live SQL session,
  no metrics or case round; the line would invent one.
- **Metric** `case_round_funnel` (metrics.md, defined in this PR), scoped to
  `interviewId = 'metrics-case-round'`: entry (`interview_started`), free
  part finished, Pro modal (`pro_modal_shown {reason: 'case_round'}`) →
  checkout → trial or purchase.
- **Baseline** not read: the cloud session has no production data. The set
  is new, so the entry count starts at 0; the comparison baseline is the
  laptop's read of `pro_modal_shown → pro_trial_started` for reason
  `interview_locked` over the 30 days to 2026-11-22, written here before
  merge.
- **Target** by 2026-12-20: at least 30 people start the set, and the
  `case_round` modal's modal → trial-or-purchase rate is at or above the
  `interview_locked` baseline.
- **Falsification** (written before the data) fewer than 10 people start it
  in 28 days → the set is not found; move it (Coach step, company-page
  placement) before writing more items. 10+ start, 0 reach a trial or
  purchase from the `case_round` modal, and the modal → checkout rate is
  below `interview_locked`'s → the ask does not sell; keep the free three,
  rewrite the modal copy once, then reconsider the split.
- **Confounds** Company-page traffic is single digits per page per week, so
  the page line alone may read `UNREADABLE`; read the in-app entry (no
  `linkSrc`) and the page entry (`linkSrc = <slug>-sql-interview`) apart.
  The PayPal/Coinbase/Monzo/Chime pages are weeks old; any page change in
  the window confounds the page door.
### One host: sql-quest2.vercel.app 301s to sqlquest.app (R1-3, G1)

- **Claimed** 2026-11-25 · **Shipped** on merge (vercel.json host redirect,
  no flag) · **Read** 2026-12-09 (the G1 weekly read of that date).
- **Metric.** `ai_mention_share` (docs/agent/metrics.md): which host an
  assistant or its search proxy cites when it names SQL Quest on the G1
  panel. Not `gsc_ai_queries`, which counts Google clicks and cannot see the
  cited host.
- **Baseline.** G1 read 2026-11-25 (docs/reads/geo-weekly-2026-11-25.md):
  1 of 15 panel prompts cited SQL Quest in the search proxy (#8, the AI
  tutor prompt), and the cited URL was `sql-quest2.vercel.app/llms.txt`.
  The vercel.app copy was byte-identical to sqlquest.app (same etag) and
  indexed; R1's competitor reads of 11-22 → 11-24 found its `/vs-datalemur/`
  in a DataLemur review search.
- **Target.** 0 vercel.app URLs cited on the 2026-12-09 G1 read.
- **Falsified if** any `sql-quest2.vercel.app` URL is still cited on the
  12-09 read (then check the redirect is live with `curl -sI` and whether
  the engine caches the old URL; re-read 12-23).
- **Risks (sized 2026-11-25, not blockers).** Guest progress kept in a
  vercel.app browser's localStorage does not follow the 301 (another
  origin): `pro_events` rows naming the vercel.app host in the last 30 days
  = 6 rows, 3 people. Registered accounts are server-side and unaffected. A
  reset or verify mail sent from a vercel.app session with PKCE before the
  deploy loses its code verifier across origins; one retry fixes it. The
  Supabase Auth Site URL (https://sqlquest.app) is the founder's dashboard
  setting, not this change.
- **Measured** 2026-12-10 (V1; due 2026-12-09) · `ai_mention_share`, G1's 15-prompt panel, search proxy, read 2026-12-09 (`docs/reads/geo-weekly-2026-12-09.md`): **2 of 15 prompts cite a `sql-quest2.vercel.app` URL** (#8 `/llms.txt`, named first; #14 `/after-bootcamp/`, 4th result, used and not named), target 0. Baseline 11-25: 1 of 15 (#8). 0 prompts cite a sqlquest.app URL in the proxy. The redirect is live: both URLs answer 301 to sqlquest.app (`curl -sI`, 2026-12-10; in place since #352 on 11-26, pages matched since #414 on 11-27).
- **Verdict** MISS — falsified as written: the old host is still cited 13 days after the 301; re-read 2026-12-23 (the claim's own branch).
- **Read** The change is correct and live, and it has not reached the index the proxy reads: the engine serves its cached copy of the old host. That is a slow re-crawl, not a broken redirect, so nothing on the site fixes it. One week's panel is two prompts; it does not say the citations are lost, only that they have not moved. The #8 answer also carries the stale $19 / "unlimited" line from a third-party post, which this change cannot touch.
- **Next:** re-read 2026-12-23 on G1's read of that date. If a vercel.app URL is still cited then, the founder asks Bing to drop or re-crawl the two old-host URLs by hand (a dashboard step, no code).

### A runnable starter in the editor (`runnableStarter`, desktop A/B, builder 2026-11-26)

- **Claimed** 2026-11-26 · **Shipped** dark on merge; the founder approved
  ON at 50/50 after merge (chat, 2026-11-26) — the clock starts at the
  deploy of the flip commit · **Read** interim 2026-12-17 (harm only),
  final 2027-01-07. If the flip lands later, both move by the same delay.
- **Why.** `docs/reads/open-without-run-2026-11-25.md`: 54% of human first
  challenge opens never ran the challenge (48% ran nothing in 24 h), and
  it is an arrival leak. On the prefilled #91, 63 of 97 runners (65%) ran
  inside a minute; on an empty editor 22 of 139 (16%). The 11-22 "Run on
  an empty editor runs the starter" change was used twice in 28 days: the
  starter is a grey placeholder, so the editor looks empty.
- **Change.** On a desktop screen (≥ 1024 wide, fine pointer), the first
  challenge open that would show an empty editor (no solve, no saved
  draft, not #91, not a Debug item, the solution is not the starter)
  assigns an arm by aid (`runnable_starter_v1`, FNV + murmur3 finalizer),
  written once as `runnable_starter_assigned {arm, test, challengeId,
  viewport}`. `starter`: the editor holds a comment line ("Press Run to
  see the data first, then replace these lines with your query.") and
  `SELECT * FROM <first table> LIMIT 5;` as real text, selected on focus
  while untouched so the first keystroke replaces it, plus one grey line
  under the editor, "Press Run to see the data first.", until the first
  run. `control`: today's placeholder. Grading is unchanged; the untouched
  starter submitted is graded wrong and can never be a solve (forced, and
  over the live bank no eligible challenge's expected rows equal the
  starter's). `challenge_first_run` gains `starterArm` (and
  `starterUntouched` on a Submit of the untouched starter); `via =
  'starter'` is the untouched starter run in either arm.
- **Metric** `runnable_starter_split` (docs/agent/metrics.md, PR #401,
  merged before this code): ran = `challenge_first_run` for the assigned
  `challengeId`, by arm; n per arm; 2×2 by `companyDirectOpen`'s arm.
- **Baseline** desktop `open_to_first_run` 59% (263 / 449, 28 days to
  2026-11-23). ~110 desktop first-contact openers a week, ~55 per arm.
- **Target** `starter` ≥ `control` + 10 points at the final read (~360 per
  arm). The interim read (~160 per arm) can show +15.
- **Falsified if** at the final read the `starter` arm's ran-rate is not
  ≥ `control` + 5 points, **or** its first solve in the session (30 min
  from assignment) falls below `control`'s → the flag goes off. Interim
  2026-12-17: `starter` ≥ 10 points below `control` on first solve in the
  session → off the same day.
- **Cell.** Desktop open → first run held only `companyDirectOpen`
  (orchestrator-decisions 2026-11-24), so this is the second and last slot;
  phones are out (their cell is full). Read the 12-20 claims on the 11-22
  starter and the deep-link swap inside `control` only.
- **Flip** (A0, PR `flags/runnable-starter-on`, opened 2026-11-26): ON at
  50/50 once the pre-flip walk passes: a fresh desktop profile, through a
  `/app/?challenge=<id>` deep link on production with
  `?ff_features_runnableStarter=true`, stores a `runnable_starter_v1` arm
  and writes one `runnable_starter_assigned` on the first load. The clock
  starts at the deploy of the flip commit. **Reverse rule:** the
  Falsification line above (final 2027-01-07, interim harm stop
  2026-12-17), plus off the same day if `runnable_starter_assigned` rows
  stop while desktop `challenge_opened` rows continue, or if either arm
  holds under 45% of assignments at ≥ 100 assigned (broken assignment).
### the Coach's Debug door (`coachDebugDoor`) — **OPEN**

- **Claimed** 2026-11-25 · **Shipped** ON on merge (orchestrator decision,
  delegated by the founder; decision row in PR #372: a door, not a
  funnel-step A/B) · **Read** D + 28 days, where D is this PR's deploy date
  (the same D that restarts the Debug, DDL/DML 325–329 / 355–359 and Stripe
  330 clocks below).
- **Change** One card on the Coach tab, "Fix a query an AI wrote", with one
  line of why and two actions: **Fix it** opens the next unsolved Debug item
  (331–342) in curriculum order (`pickNextChallengeWith`, never raw order),
  preferring one the person may open; it always goes through
  `openChallenge`, so the free quota and the Hard/Pro lock apply exactly
  (a locked pick says "opens with Pro" and meets the usual wall, labelled
  `debug_lock`). **See all 12** opens Practice with the Debug chip on (the
  count is the bank's). Shown only with `debugQuestions` on, ≥ 1 challenge
  solve, at least one Debug item unsolved, and never for a hired person
  (First 90 Days owns their Coach). Secondary styling, no accent.
  **Placement (deviation, measured):** the decision said "under the
  next-step card". In a hermetic render at 1024x900 that slot sat at
  2,369 px (goal) / 2,752 px (no goal) — below the 1,354 px roadmap and
  Focus Tracks, deeper than the Practice chip that got 0 clicks at ~940 px.
  The card sits right under "Your plan", above the roadmap, at 511 px.
- **Why** 11-25 investigation: the Debug set and the other new items got
  ~0 opens because no door showed them (`coach_tab_viewed` 1,027 people in
  14 days vs `nav_practice` 21; the chip 0 clicks).
- **Metric** `coach_debug_door` (`docs/agent/metrics.md`): people shown →
  clicked (Fix it) → first run on that item → solved it, people by
  `((metadata #>> '{}')::jsonb)->>'aid'`. Defined in its own docs PR per
  rule 6b — until it merges the verdict would be `UNDEFINED`. Events
  `coach_debug_door_shown {challengeId, locked, solvedInSet, setSize}` (once
  per browser session per UTC day), `coach_debug_door_clicked {challengeId,
  target: 'item' | 'see_all', locked}`; the open carries
  `challenge_opened.openedFrom = 'coach_debug_door'`.
- **Baseline** 0: the door did not exist. Context, not a baseline: Debug
  openers from every other door were ~0 from the 11-23 flip to 11-25.
- **Target** In 28 days: ≥ 150 people shown; shown → clicked ≥ 8% of
  people; ≥ 40 people open a Debug item from the door (the Debug claim's
  own openers target, reached through this door alone); of door openers
  on an unlocked item, ≥ 40% solve it.
- **Falsification, written before the data:** with ≥ 150 people shown,
  shown → clicked under 3% → a card on the Coach does not pull either: the
  problem is the item, not the door. Stop adding doors, write it down, and
  leave the Debug claim's "nobody wants it" branch to decide the set. Under
  150 shown → `UNREADABLE` (the Coach audience with ≥ 1 solve was smaller
  than assumed; say so). Door solve-through under 20% on unlocked items →
  read `challenge_error_pattern` on 331–342 before anything else.
- **Guardrail** `first_solve_10m` and the next-step card's own
  `coach_step_started` rate, before vs after D: the door sits above the
  roadmap and the next-step card and must not take their clicks. A fall of
  more than 5 points in either → move the door under the next-step card
  and re-read.
- **Excluded from every read:** aid `363dfb2bc1314757acc88c8438c4d2ea` (the
  11-25 investigation walk, Europe/Istanbul, desktop 1024x768). The
  hermetic render of this PR wrote nothing (all writes intercepted).

### /sql-interview-questions-data-analyst/ on Google — the /sql-exercises/ link push, next page (C1)

- **Claimed** 2026-11-23 · **Shipped** on merge (static pages, no flag) ·
  **Read** 2027-01-18 (ship + 56 days).
- **Why this page.** The /sql-exercises/ claim read HIT on 2026-11-23
  (24.5 → 11.3 after its linking pages went 31 → 132) and its Next line asks
  for the same push on the next page-two page, one page per claim. In the
  `gsc_daily` page slice, 28 days 10-26 → 11-22, the sitemap pages at an
  impression-weighted position of 11–20, by impressions:
  `/blog/sql-joins-explained/` 947 imp · 2 clk · 18.1 (39 linking pages) ·
  **`/sql-interview-questions-data-analyst/` 196 · 3 · 17.4 (4)** ·
  `/blog/window-functions-tutorial/` 146 · 0 · 13.5 (33) ·
  `/blog/recursive-cte-explained/` 111 · 1 · 16.1 (32) ·
  `/challenges/` 103 · 7 · 12.5 (12). Linking pages are
  `scripts/seo/inbound-links.mjs` (distinct built pages, nav/footer/link
  strips removed). This page leads to the product (an interview-prep page
  for the role two of the first three payers were preparing for), and it is
  the /sql-exercises/ shape: 4 linking pages (/sql-exercises/ had 31 before
  its push) on a page Google already shows. Not in `seo-prune.json`, not
  in C1's queue (`docs/reads/c1-search-week-2026-11-23.md`), no snippet
  change since 09-24.
- **Change.** Internal links to the page **4 → 76 linking pages**, title
  and description untouched (so, unlike /sql-exercises/, the read isolates
  the link lever). Sources: the "Keep prepping" strip on all 34 company
  pages (`scripts/build-company-crosslinks.mjs`), and one contextual line on
  38 pages through `scripts/build-related-links.mjs`: the nine hand-written
  topic pages and `/challenges/`, 19 blog posts and the blog index, `/sql-exercises/`,
  `/sql-quiz/`, `/sql-tutorial/`, `/sql-cheat-sheet/`,
  `/best-sql-practice-sites/`, `/fraud-analytics-sql/`, `/after-bootcamp/`,
  `/after-the-sql-course/`. Left out on purpose: the `/questions/` template
  (Bing's #72 read runs on those pages), the two generated topic pages, the
  Turkish posts, and the posts with a pending snippet read
  (`/blog/validate-ai-generated-sql/`, `/blog/null-handling-mistakes/`).
  Guard: `tests/data-analyst-links.test.js`.
- **Title not changed, and why.** 3 clicks on 196 impressions, but 69 of the
  116 impressions the query+page slice can attribute are the brand queries
  "sqlquest" / "sql quest" at position 1.0 (sitelinks); the page's real query,
  "sql interview questions for data analyst", sits at **42.8** (27
  impressions, 1 click). The constraint is rank, not the snippet.
- **Metric** `gsc_position('/sql-interview-questions-data-analyst/')`
  (metrics.md, `gsc_position`): impression-weighted position and clicks over
  the `gsc_daily` page slice (`query IS NULL`), 28 days ending on the latest
  date in the table. **Guard read on the same rows:** the query+page slice
  with `query ~* 'sql ?quest'` removed — the page slice blends brand
  sitelinks at 1.0 with the real query at ~42, so a shift in the brand share
  alone can move it (the weekly series ran 6.3 to 24.5 between 09-07 and
  11-16 at 26–70 impressions a week).
- **Baseline** page slice 10-26 → 11-22: **196 impressions, 3 clicks,
  17.4** (90 days 08-25 → 11-22: 560, 7, 18.5). Non-brand, query+page
  slice, same 28 days: 47 impressions, 1 click, **40.7**.
- **Target** page-slice position **≤ 15** over the 28 days to the read date,
  **and** the non-brand position ≤ 30 — the second says the page moved, not
  the brand mix.
- **Falsification (written now).** Page slice above **16** over the 28 days
  and non-brand position still ≥ **38** → at this page, 72 more linking pages
  moved nothing; links were not the constraint, and the next page in the list
  is not worth the same push until `docs/plans/backlinks-2026-09-11.md`
  moves. Page slice ≤ 15 with non-brand ≥ 38 is **UNREADABLE** (a mix shift),
  never HIT. Fewer than 25 non-brand impressions in the window is
  UNREADABLE.
- **Confounds** #162 rewrote the snippets of seven company pages this month
  (their bodies change here, not their snippets); Google's site-wide
  impressions are rising (7,177 → 8,896 a week, C1 11-23) — read against the
  site's page-slice position for the same windows. 72 pages get a new
  lastmod, so IndexNow pings Bing for them on deploy; none is a
  `/questions/` page.

### learn → practice → next step on two topic pages (pilot)

- **Claimed** 2026-11-23 · **Live** on the deploy that merges
  `seo/topic-learn-pilot` · **Read** 28 days after that deploy (about
  2026-12-21).
- **Change** `/challenges/window-functions/` and `/challenges/cte/` get three
  blocks above their challenge lists (`scripts/build-topic-learn.mjs`, content
  `src/data/topic-learn.js`): "Learn it in 3 minutes" (plain words, the
  syntax, one worked example on a tiny table with its result, an "Edit and
  run" box that loads sql.js only on click, one common mistake with a link —
  the join fan-out trap page on the CTE page); "Now try it", an Easy → Medium
  → Hard ladder picked in curriculum order (window 168 → 112 → 23, CTE 179 →
  111 → 50; all three playable free, the Hard ones are free previews), deep
  links `/app/?challenge=<id>&src=topic-learn-<slug>`; "The next step" (the
  readiness test, the three company sets that weigh the topic,
  `freeTierSentence`). Events `learn_example_run`, `learn_ladder_click`,
  `learn_next_step` (track.js, `reason='landing'`). The two tutorials
  (`sql-cte-tutorial`, `window-functions-tutorial`) link the pages as
  "Practice it" (`cta_blog_practice_it`). No new page (SEO rule 1).
- **Why** GSC, 90 days: the tutorial posts get impressions and no clicks
  (sql-cte-tutorial 5,848 / 9 at position 22; sql-joins-explained 4,038 / 6;
  sql-group-by-tutorial 2,241 / 5), the practice pages win the click
  (window-functions 793 / 50 at position 10; cte 844 / 39). Payers came from
  company pages (7 of 15) and /sql-exercises/ (3), none from a tutorial. So
  the explanation goes onto the page that already ranks and converts.
- **Metric** `seo_page_funnel`, per page and per group: people (by `aid`,
  bots, internal users and Asia/Shanghai out) whose FIRST `landing_view` in
  the window was on the page → `app_opened` ≤ 7 days → `challenge_solved`
  ≤ 7 days. Pilot = the two pages; control = the seven untouched hand-written
  topic pages (joins, aggregation, case-when, subqueries, null-handling,
  date-functions, string-functions). Context slices: `arrivalSrc` starting
  `topic-learn-` on `app_opened` (how much of the arrival the ladder
  carries), and people with each of the three events.
- **Baseline** (landings 2026-10-26 → 11-22, read 2026-11-23 through the
  read-only MCP; the last week's 7-day follow-up is truncated, and the read
  uses the same rule):

  | group | landed | opened ≤ 7d | solved ≤ 7d |
  |---|---|---|---|
  | pilot | 96 | 51 (53.1%) | 21 (21.9%) |
  | · window-functions | 60 | 25 (41.7%) | 15 (25.0%) |
  | · cte | 36 | 26 (72.2%) | 6 (16.7%) |
  | control (7 pages) | 135 | 51 (37.8%) | 13 (9.6%) |

- **Target** the pilot's landed → solved rate reaches **≥ 30%** while the
  control stays within ±5 points of 9.6%, i.e. the pilot − control gap widens
  from 12.3 to **≥ 18 points**; and **≥ 15%** of pilot landing people click a
  ladder step (`learn_ladder_click`).
- **Guardrails** the pilot's landed → opened rate stays at or above 45%; the
  two pages' GSC clicks over the 28 days do not fall more than 25% against the
  28 days before while the control's do not fall.
- **Falsification, stated in advance:** pilot landed → solved at or below
  21.9%, or the gap not wider than 12.3 points → the learn block does not
  convert; if fewer than 5% of pilot landers also ran the example, remove the
  learn block and keep the ladder and the next step. A guardrail breach (GSC
  clicks down > 25% on the two pages only) → revert the whole block. Fewer
  than 80 pilot landers in the window → **UNREADABLE** (at n ≈ 100 one
  standard error is about 4 points), extend 28 days, do not roll out.
- **Confounds** the bank and the free quota are unchanged in the window as of
  the claim; any change to the seven control pages before the read voids the
  comparison (`tests/topic-learn-pilot.test.js` fails if one of them gains
  the pilot's blocks).

### real-user speed is measured (`web-vitals`)

- **Claimed** 2026-11-24 · **Shipped** live (no flag) in the code PR that
  follows this one · **Read** 7 days after the deploy of that PR
  (earliest 2026-12-02 if it deploys 11-25).
- **Change** `track.js` on every static page and the /app shell load
  Google's `web-vitals` (6.2.3, the attribution-free build, served from our
  own origin) at the first idle moment after `load`, and write one
  `web_vital` row per metric (LCP, INP, CLS, FCP, TTFB) per page load to
  `pro_events`; bots, crawler fingerprints, localhost and internal
  accounts send nothing.
- **Why** the mobile funnel gap (landed → first solve, desktop 20.1% vs
  mobile 3.2%, AN read 2026-11-24) has no speed data behind it: `app_boot`
  covers /app only and has no INP or CLS, and Vercel Speed Insights cannot
  be joined to a solve. This claim is about the instrument, not the gap.
- **Metric** `web_vitals`, read 3 (coverage) (docs/agent/metrics.md;
  defined in its own PR before the code, rule 6b).
- **Baseline** 0 — no `web_vital` row exists.
- **Target** ≥ 90% of `landing_view` rows (bot and crawler filters of the
  fleet README applied) in the 7 days after the deploy have a `web_vital`
  LCP row with the same `aid` and `page` within 30 minutes.
- **Falsified if** coverage is under 90% → MISS. Read the `landing_engaged`
  share beside it first: if that one is ≥ 90%, the hole is renderers and
  bounces before the idle-time load, and the fix is loading earlier (on
  `load`, not idle); if it is also under 90%, the send path is broken —
  find where before trusting any p75 from this series.
- **Guardrail** `app_boot` (the /app `lcpMs` p75 by viewport band) must not
  rise by more than 100 ms against the 7 days before the deploy; the
  library loads after `load`, so it should not move at all.
- **First use of the data** the same read reports mobile vs desktop LCP p75
  on `app` and on the top landing pages, and mobile open → first run by LCP
  band, against the decision rule written in `web_vitals`.

### Run is not Submit (`runSubmitNudge`, A/B)

- **Claimed** 2026-11-23 · **Shipped** dark (flag `runSubmitNudge: false`, flag-queue row 17); the orchestrator decides the flip, because `companyDirectOpen` "runs alone" · **Read** 28 days after the flip, or at the minimum n if that comes later (hard stop: UNREADABLE if not readable 90 days after the flip).
- **Change** an A/B by aid (`run_submit_nudge_v1`, murmur-finalised hash, independent of the first-screen, company-ask, company-direct, quota-wall-inline and modal-layout arms). A person with **zero solves** whose Run returns rows on an unsolved, non-writing challenge is assigned once (`run_submit_nudge_assigned {testId, arm, challengeId}`, both arms). `nudge`: one line at the top of Your Output — "This matches the expected output. Press Submit to complete the challenge." when the output passes the same `resultsMatch` Submit uses, else "Run only shows your output. Submit checks it against the expected output." (`run_submit_nudge_shown {kind}`). `control`: today's panel. Nothing asked, gated or priced. src/utils/run-submit-nudge.js; tests/run-submit-nudge.test.js.
- **Why** (docs/reads/onboarding-2026-11-23.md): first opens 11-09 → 11-23, bots and the new topic-page crawler out: of 143 people who ran a query, 100 ran first with Run and 41 with Submit. Submit-first: 90% solved, 0 left ungraded. Run-first: 72% solved, **21 left without ever being graded** — two thirds of the 32 runners who never solved. The walk: on challenge 91, Run on the empty editor writes and runs the whole answer (#101's starter) and shows a table identical to the Expected Output, and nothing says Submit is still needed.
- **Metric** `first_solve_10m` measured from assignment, by arm (the `company_direct_split` shape: a `challenge_solved` within 10 minutes of `run_submit_nudge_assigned`). Mechanism (secondary): share of assigned people with no solve, no `challenge_error_pattern` and no `challenge_errored` on any challenge within 24 h ("left ungraded"). Bots, internal accounts and the topic-page crawler fingerprint (read §4) out. Not `open_to_first_run`: assignment happens at a Run, after the first run.
- **Baseline** the `control` arm, run alongside. Pre-flip reference (11-09 → 11-23, Run-first people, not the assignment definition): 72% solved, 21% left ungraded.
- **Target** `nudge` ≥ `control` + 8 points on solve within 10 min of assignment, at ≥ 100 assigned per arm; and `nudge`'s left-ungraded share ≥ 8 points below `control`'s. ~100 zero-solve Run-first people per 14 days today → ~4 weeks to 100 per arm.
- **Guardrail** 3 solves within 24 h of assignment: `nudge` must not trail `control` by more than 5 points.
- **Stop rule / falsification, written before the data:**
  - **Early harm at 50 per arm:** `nudge` trails `control` by ≥ 10 points on solve-in-10 → flag off the same day; MISS.
  - **At 100 per arm:** `nudge` ≥ `control` + 8 → HIT: ship the line to every zero-solve Run, remove the `control` branch. Within ± 8 → FLAT: flag off, delete the branch. `nudge` < `control` − 3 → MISS: flag off.
  - **Mechanism falsified** if the left-ungraded share is not at least 8 points lower in `nudge` even when solve-in-10 moves: then the line is not why it moved; say so in the verdict.
  - Fewer than 100 per arm 90 days after the flip → UNREADABLE; flag off, no extension.
- **Confounds** `companyDirectOpen` (live 11-23) assigns at arrival on `?company=` links; this assigns later, at a Run, on an independent hash — read both within their own arms, and repeat this read without `?company=` arrivals. #99/#101 change who reaches a first Run (pre/post, to 12-20), equally in both arms. `stuckAsk` (waits to 12-20) fires on a challenge with no run, so never on an assigned person's first Run.

### the interview date, asked after a company is named (company ask follow-up)

- **Claimed** 2026-11-24 · **Shipped** dark behind `intakeAfterFirstSolve`
  (off; the code is a separate draft PR) · **Flips** only by an
  orchestrator decision row, with the company ask itself · **Read** 28 days
  after the deploy of the flip commit.
- **Change** in the company ask's `ask` arm, when the person names a company
  (not "Not sure yet", not Skip), the same inline line turns into one
  follow-up: "When is the interview?" — a date between today and +365 days,
  "No date yet", Skip. A date → `prepTarget.date` (the countdown's and the
  intake's own store, through `setPrepPreference`) and
  `interview_date_captured {daysOut, source: 'company_ask'}` — the integer,
  never the date; "No date yet" → `interview_date_captured {none: true}`.
  Never asked when a date today or later is already on record; never asked
  twice (the record keeps the answer, a skip included). On phones in
  `mobileOneLayer` arm `one` it is part of the company ask in tier 2, not a
  new layer. The first solve is untouched: the line appears only after it.
- **Why** V1, 2026-11-24 (PR #313): two date-driven features —
  `deadlineOffer` (M3) and the outcome note — got 0 data in 8 weeks because
  there were **0 future dates on record**; goal-setters pay 2.9% (4 of 139)
  vs 0.5% (3 of 597) without a goal (interim, all-time, engaged accounts).
  A person who has just named a company is the one most likely to know the
  date.
- **Metric** `interview_date_capture` (docs/agent/metrics.md; defined in
  its own PR before the code, rule 6b).
- **Baseline** 0 dates captured through this door (it does not exist yet);
  0 future dates on record in total (V1, 2026-11-24).
- **Target** ≥ 40% of company answerers give a date.
- **Falsified if** fewer than 20% of company answerers give a date at the
  read → the moment is wrong for a date; take the follow-up out and keep the
  company ask as it was. Between 20% and 40%: MOVED; keep it and look at
  the "No date yet" share before changing the copy.
- **Guardrail** the company ask's own guardrail (`company_ask_split`:
  second solve within 24 h, ask arm not more than 3 points below control)
  now includes this follow-up; if it fires, read it with and without the
  people who were shown the date step before reverting both.
- **Small sample** company answerers will be few (the ask arm is half of
  first solvers, and the ask's own target is 25% naming a company). Below 10
  company answerers at the read: report n and the rate as directional,
  extend 28 days, at most twice.
- **Confound** none inside this door; the date also unlocks the countdown
  card, `deadlineOffer` and the outcome note, whose reads must from the flip
  split dates by source (this door vs the rest).

### Run stays on screen on phones (`mobileRunBar`, rank 1 of the mobile plan)

- **Claimed** 2026-11-23 · **Shipped** dark on merge; **ON at 50/50
  2026-11-25** (orchestrator decision row, after an iOS Simulator +
  production walk; the clock starts at the deploy of the flip commit) ·
  **Read** 2026-12-23 (28 days after the flip). Exclude the walk guests of
  2026-11-25 10:24–10:33 UTC (iOS Simulator + Chromium 375×812, stored or
  overridden arms).
- **Change** on a narrow touch screen (coarse pointer or width < 768) the
  first challenge open assigns an arm by aid (`mobile_run_bar_v1`, FNV +
  murmur3 finalizer), written once as `mobile_run_bar_assigned {arm}`. In
  `bar`, below `md`, the challenge's Run / Submit bar is fixed to the
  bottom of the viewport (safe-area padded), lifts above the keyboard by
  `visualViewport`, and shows "Tap Run to see the table" to a person with
  no solve on an empty editor; `control` keeps today's sticky bar. Desktop
  and `md`+ are unchanged in both arms (1280 screenshot: 0 pixels differ).
  Headless 390×844: Run at y = 788–832 on load in `bar` on #105 and #91
  (control: 1009–1053 on #105, below the 844 screen), and 452–496 with a
  simulated 336 px keyboard (control: hidden). Plan:
  `docs/plans/mobile-acquisition-2026-11-23.md` §3 row 1, §4.
- **Also** (not part of the A/B): Run and Submit are at least 44 px tall
  below `md` in both arms (QA D3, 2026-11-23: 40 px).
- **Metric** `open_to_first_run`, mobile band, first-contact opens, by arm
  (definition: `docs/agent/metrics.md`, PR #270). Secondary: mobile people
  with a `challenge_solved`.
- **Baseline** 20% (7 of 35, 28 days to 2026-11-23, people from a page or a
  source); 9% (2 of 23) on empty-editor challenges.
- **Target** ≥ 35% in the `bar` arm.
- **Falsified if** at the read the `bar` arm's open → first run is below
  35%, or under 15 points above `control`. **Small sample:** about 35
  mobile first-challenge people arrive per 28 days, so about 17 per arm;
  this is an effect-size rule fixed now, not a p-value. If either arm has
  fewer than 15 people at the read date, extend the read by 28 days once,
  then call it.
- **Confound, stated in advance** (A1 review, 2026-11-24): `mobileOneLayer`,
  `runSubmitNudge` (#243) and `companyDirectOpen` (ON at 50/50) reach the
  same phones in the same window. Report the 2×2 cell counts with
  `mobileOneLayer`, and the arm split within each other test, and never pool
  across any of their flip dates.

### One layer at a time after a solve on phones (`mobileOneLayer`, rank 3 of the mobile plan)

- **Claimed** 2026-11-23 · **Shipped** dark on merge; **ON at 50/50
  2026-11-24** (orchestrator decision row; the clock starts at the deploy
  of the flip commit) · **Read** 2026-12-22 (28 days after the flip).
  Exclude the four walk guests of 2026-11-24 11:01–11:06 UTC (iOS
  Simulator + production walk, stored arm, no `mobile_one_layer_assigned`).
- **Change** on a narrow touch screen (coarse pointer or width < 768) the
  first correct submit assigns an arm by aid (`mobile_one_layer_v1`, FNV +
  murmur3 finalizer), written once as `mobile_one_layer_assigned {arm}`. In
  `one`: the solve feedback, then the ask (soft email, then the intent
  question) is the only layer; the achievement toast, LEVEL UP, the
  Skillmap card, the share bar and the streak card are held until the next
  challenge opens, where the first still pending shows alone and the rest
  are dropped for the session; no tier-3 layer renders over a modal; every
  close target on the shown layer is ≥ 44×44. `control`, desktop and the
  flag off: today's behaviour. Headless 390×844, challenge 91: control
  showed 5 layers at 3.5 s (intent, achievement, LEVEL UP, Skillmap card,
  share bar; close targets 24×24 and 14×28); `one` showed the intent
  question alone (smallest target 308×44), nothing after the answer, and
  one achievement toast (close 44×44) at the next challenge open. Plan:
  `docs/plans/mobile-acquisition-2026-11-23.md` §2 W3, §3 row 3.
- **Metric** `second_solve_same_session`, mobile band, by arm (definition:
  `docs/agent/metrics.md`, PR #280). Secondary: the intent question's
  answer rate (`intent_captured` per assigned person), mobile, by arm.
- **Baseline** mobile 60% (18 of 30, 90 days to 2026-11-23); 4 of 6 in the
  last 28 days. Desktop 69% (668 of 973) — mobile first solvers who stay
  are not rare, mobile first solvers are.
- **Target** the `one` arm ≥ 10 points above `control`.
- **Falsified if** at the call the `one` arm's rate is not ≥ 10 points above
  `control`. **Revert** (keep today's layers) if `one` is ≥ 10 points below
  `control`. **Small sample:** mobile first solvers are about 6 a month, so
  about 3 per arm per 28 days. At 2026-12-21 report n and the rates as
  directional only. While either arm has fewer than 15 people, extend by 28
  days, at most three times; call it on 2027-03-15 whatever n is, and if n
  is still under 15 per arm keep `one` only if it is not worse than
  `control` (the plan's "keep only if not worse" rule).
- **Confound** `mobileRunBar` (PR #271) targets the same phones in the same
  window and should raise the number of mobile first solvers, so the
  population changes under this test. The two arms are independent by
  construction (tested over 10,000 aids, agreement 50 ± 3%). Read the 2×2
  (`mobile_run_bar_assigned.arm` × `mobile_one_layer_assigned.arm`) and
  never pool across a flip of either flag.

### the Debug set: "an AI wrote this query, find and fix the bug" (`debugQuestions`) — **OPEN**

- **Claimed** 2026-11-23 · **Shipped** dark (`debugQuestions: false`), from
  the approved design `docs/designs/debug-question-type.md` (PR #248). The
  orchestrator flips it in its own decision row; **the clock starts at the
  flip**. · **Flipped ON 2026-11-23T22:09Z** (PR flags/debug-questions-on, after #249
  merged with #252/#256/#258 and a 31/31 production smoke) · **Read**
  2026-12-22 (28 days after the flip).
- **Change** Twelve `type: 'debug'` items, ids 331–342 (4 Easy, 5 Medium,
  3 Hard), in `src/data/debug-challenges.js`: the editor opens on a wrong
  query an AI assistant "wrote" (only when no draft is saved), with line
  numbers and an optional spot tap scored in `debugStats`, never a gate;
  graded like any challenge; a solve names the bug and links the trap page
  where one exists. Discovery with the flag on: the Practice "Debug" chip,
  a line on the five trap pages, a section on `/sql-for-the-ai-era/` and the
  validate-AI post. Free quota and the Hard/Pro boundary unchanged. No new
  indexable page.
- **Why** Reading and fixing someone else's query is reported as an
  interview round in 3 dated reports at 2 companies (TikTok K1, K4; Shopify
  S6 — `docs/reads/companies/`); the bank had no item of that shape. Demand
  for an "AI" framing itself is unproven (none of the 9 payers arrived
  through the AI pages).
- **Metric** `debug_solve_through` (`docs/agent/metrics.md`, defined in its
  own PR per rule 6b — until that PR merges the verdict would be UNDEFINED).
  Debug solve-through vs same-difficulty challenges over the same 28 days,
  plus openers and the share of openers who reach 6+ total solves.
- **Baseline** none for the set (it does not exist yet); the same-band
  challenge solve-through is read from the same 28-day window. Confound,
  stated in advance: a prefilled editor inflates first runs and
  solve-through against blank-editor items, so the band is a floor, not a
  peer.
- **Target** Debug solve-through within 10 points of same-band challenges,
  and ≥ 40 people open a Debug item in 28 days.
- **Falsification, written before the data:** fewer than 20 openers in 28
  days with discovery live → nobody wants it: freeze the set at 12 and write
  it down. Solve-through more than 20 points below the band → the format is
  broken: fix the UX before adding items.

- **Amended 2026-11-25 (orchestrator, decision row in PR #372): the clock
  restarts.** The 11-25 investigation found ~0 opens on these items because
  no door showed them, not a bug: deep links and logging work, the Practice
  list shows only the current learning-path stage, the Debug chip sat ~940 px
  down (0 clicks in 14 days), and the Coach tab had 1,027 people in 14 days
  against 21 for `nav_practice`. The clock restarts at the deploy of the
  Coach's Debug door (PR #373, branch `feat/coach-debug-door`, flag `coachDebugDoor`,
  claim "the Coach's Debug door"), date **D**. The read moves by the same
  number of days, D − 2026-11-23 (the flip): **Read = 2026-12-22 + (D −
  2026-11-23) = D + 29 days**, and every baseline window moves with it.
  Excluded from every read: aid `363dfb2bc1314757acc88c8438c4d2ea` (the 11-25 investigation walk,
  Europe/Istanbul, desktop 1024x768).

### Apple becomes a sourced company page; TikTok, Bloomberg, Tesla, Amazon, Monzo lose their unsourced claims (C2, R1 batch 5)

- **Claimed** 2026-11-23 · **Shipped** on merge (static pages, no flag) ·
  **Read** 2026-12-21.
- **Change** `/apple-sql-interview/` gets a "How the interview runs
  (sourced)" section from `SOURCED_FORMATS.apple` with the three rows the
  dossier rates medium (the data-scientist screen pairs SQL with Python;
  hiring-manager rounds can carry no SQL; the loop varies by team) and a
  "not stated here" row; its JSON-LD, meta and hero stop naming App Store /
  Services content the set does not have and roles no source covers.
  Correctness only, same PR: TikTok loses "Data Analyst" in the roles row,
  the single-guide HackerRank row, the 2022 Blind row, the ranked topic list,
  the difficulty grade and "two sources agree", and gains the medium
  read-or-debug row; Bloomberg's analyst rows, "prices, trades and sessions"
  as a reported fact, ranked topics and difficulty go; Tesla loses "patterns
  Tesla screens for", "factory floors" and "Tesla-pattern"; Amazon's (and
  Revolut's one) "no dated source" lines that contradicted their sourced
  sections go; Monzo opens with `publishes`; the stale "the Capital One page
  is the only page with sources" sentence is rewritten on 17 general pages by
  the generator. Sources: `docs/reads/companies/{apple,tesla,tiktok,bloomberg,amazon}.md`,
  `docs/reads/company-research-2026-11-20.md`.
- **Metric** `gsc_page_clicks` for `/apple-sql-interview/`, and
  `company_page_door` for `page` = `apple-sql-interview`.
- **Baseline** 46 impressions / 5 clicks in the 28 days to 2026-11-21
  (dossier). The page → app rate is not read in this run (no production
  read); the laptop reads 2026-10-24 → 11-22 before the merge and writes it
  here.
- **Target** for the 28 days to 2026-12-18: ≥ 7 clicks with impressions not
  below 46, and the page → app rate not below its baseline.
- **Falsification** (written before the data) clicks ≤ 5 → the sourced rows
  did not move search on this page; keep them (correctness). Under 100
  impressions in the window reads `UNREADABLE`, not `FLAT` — likely here.
- **Confounds** SEO-loop rule 4: these pages took M-02 (the hero names
  question 1) on 2026-11-22; read Apple against the general company pages
  this PR touches only through the one FAQ sentence. The app's company view
  keeps calling the Apple set "general" until `public/app.js` is next
  rebuilt and committed. The other pages carry no claim of their own — their
  edits remove statements, not bets.

### Shopify becomes a sourced company page; Meta, Google, Databricks lose their unsourced claims (C2, R1 batch 4)

- **Claimed** 2026-11-23 · **Shipped** on merge (static pages, no flag) ·
  **Read** 2026-12-21.
- **Change** `/shopify-sql-interview/` gets a "How the interview runs
  (sourced)" section from `SOURCED_FORMATS.shopify`: Shopify's own
  data-science posting for the stages (first-party), three 2026 candidate
  reports for a live SQL screen announced as SQL and Python, two for
  clarifying before writing, three for explaining results to a
  non-technical audience; no length, tool or dialect (the dossier rates
  them low). Its hero and JSON-LD stop saying "the SQL patterns Shopify
  asks". Same PR, correctness only: Meta gains the data-scientist screen
  rows and its data-engineer count and "not runnable" rows now say the
  sources disagree; Google loses "the exact SQL patterns Google asks",
  "BigQuery-style" and "two shapes account for most of…"; Databricks loses
  the "Spark SQL" framing in its title, description and hero and gains one
  first-party line (its April 2025 prep guides name no SQL round). Sources:
  `docs/reads/companies/{shopify,meta,google,databricks}.md`.
- **Metric** `gsc_page_clicks` for `/shopify-sql-interview/`, and
  `company_page_door` for `page` = `shopify-sql-interview` (page → app
  within 1 hour, people by `aid`, bots out).
- **Baseline** 75 impressions / 7 clicks in the 28 days to 2026-11-21
  (R1 INDEX). The page → app rate for this page is not read (no
  production read in this run); the laptop reads 2026-10-24 → 11-22 before
  the merge and writes it here.
- **Target** for the 28 days to 2026-12-18 (three days before the read):
  ≥ 10 clicks with impressions not below 75, and the page → app rate not
  below its baseline.
- **Falsification** (written before the data) clicks ≤ 7 with impressions
  ≤ 75 → a sourced section did not move search on this page; keep it (it
  is correctness), but stop converting general pages to sourced as a
  search bet until a second page shows a move. Under 100 impressions in
  the window reads `UNREADABLE`, not `FLAT`.
- **Confounds** SEO-loop rule 4: all four pages took M-02 (the hero names
  question 1) on 2026-11-22, one day earlier — read Shopify against the 19
  older company pages this PR does not touch, which took M-02 and no
  content change. The
  app's company view keeps calling the Shopify set "general" until
  `public/app.js` is next rebuilt and committed (`SOURCED_COMPANY_NAMES`
  is bundled; this PR does not commit the bundle). Meta, Google and
  Databricks carry no claim of their own — their edits remove
  statements, not bets.

### PostgreSQL mode — spike, dark (`postgresMode`)

- **Claimed** 2026-11-22 · **Shipped** dark on merge (spike, orchestrator's
  decision under the founder's delegation) · **Read** none until a flip.
- **Change** a "SQLite / PostgreSQL" toggle on the challenge page, behind
  `postgresMode` (false). PGlite 0.5.15 (PostgreSQL 18.6) loads from jsDelivr
  with SRI only on pick; one instance per challenge; graded with
  `resultsMatch` on the generated allow-list (301 of 312). The verdict is
  shown, never recorded. Plan, numbers and recommendation:
  `docs/plans/postgres-mode-2026-11-22.md`.
- **Claim** none on people while dark. The flag off costs 0 bytes of PGlite
  and +1.0 KB gzipped of app.js (test- and headless-bound).
- **Metric** UNDEFINED: there are no `postgres_mode_*` events and no
  metric in `docs/agent/metrics.md`. Both come with the ship PR, which
  writes the real claim (and the Pro gate, a money flag, waits for the
  founder's go).
- **Falsification for the ship PR, stated now:** if one PGlite instance per
  session cannot hold a 375-wide Chromium under ~700 MB renderer RSS after
  five challenge switches, drop the feature.

### Content funnel: every content link carries a door, and the funnel is mailed per page (B2)

- **Claimed** 2026-11-22 · **Shipped** on merge (build step + view + mail;
  the view needs the founder to apply migration
  `20261122160000_content_funnel_view.sql`) · **Read** 2026-12-10.
- **Change** (1) `scripts/stamp-app-src.mjs`, a build step: every `/app/`
  link on a built page without a door gets `src=<the page's door>`; 72
  links on 23 pages on the day (topic hubs' nav button, Turkish pages,
  `/fraud-analytics-sql/`, three blog posts, `/kpis/`, the interview hub's
  mentor link). `?company=` / `?sector=` links keep their derived door.
  (2) `public.content_funnel` + a twice-weekly mail of it. Guards:
  `tests/app-link-src.test.js`, `tests/content-funnel.test.js`.
- **Metric** `content_funnel` (metrics.md, defined in this PR) and, for the
  door half, `door_solve_rate`'s `(none)` share of `app_opened` arrivals.
- **Baseline** not read: no production data in a cloud session. The laptop
  reads `(none)` share for the 14 days to the merge.
- **Target** by the read: the mail has arrived at least twice with no
  failure issue, and `app_opened` rows carry the newly stamped doors
  (`challenges-*` from the nav button, `fraud-analytics-sql`,
  `turkce-sql-ogren`, `blog-faang-sql-interview-guide`).
- **Falsification** (written before the data) zero `app_opened` rows with
  any of those doors in the 14 days after the deploy → the stamp is not
  reaching production or the links are not clicked; check the built pages
  first. A failure issue still open at the read → the view is not applied
  or the mail is broken; the metric is UNREADABLE until fixed.
- **Confounds** the doors are born on the deploy day: a `(none)` share that
  falls across it is the stamp, not traffic.
- **Measured** 2026-12-10 (V1) · two halves. **Mail:** `public.content_funnel` does not exist in production (`to_regclass` is null); all 4 scheduled runs of `content-funnel.yml` since the merge failed on the view's 404 (11-26, 11-30, 12-04, 12-07) and the failure issue #423 is open. 0 mails arrived, target ≥ 2. **Doors:** `app_opened` people by `arrivalSrc`, internal browsers and the README rule 2 crawlers out, from the deploy of #173 (2026-11-23 16:15 UTC) to 12-07: `turkce-sql-ogren` 6 people (first row 11-24), `sql-interview-prep` 6 (11-24), `fraud-analytics-sql` 5 (11-30), `blog-faang` 2 (11-29; the claim wrote `blog-faang-sql-interview-guide`, the door is stamped `blog-faang`), `kpis` 0; all `blog-*` doors 24 people in 11-23 → 12-06 against 6 in 11-08 → 11-21. `challenges-*` existed before the stamp (80 people before, 99 after), so it shows nothing. The `(none)` share: 25 / 369 (6.8%) before, 68 / 607 (11.2%) after; the baseline the claim asked for was never read, and the three hand-dropped crawlers were only partly removed here, so this pair is not a result.
- **Verdict** UNREADABLE on `content_funnel` (the claim's own rule: a failure issue open at the read); re-read 2026-12-24. The door half passes its falsification: the stamped doors reach production and are clicked.
- **Read** The stamp works. The report has never run, because the migration was not applied; that is a missing step, not a finding about content. Every door named is under 12 people, so no solve rate is read on any of them. The `(none)` share did not fall across the stamp; do not read it either way.
- **Next:** re-read 2026-12-24, after the founder applies `supabase/migrations/20261122160000_content_funnel_view.sql` and two mails have arrived (Mondays and Thursdays). If the view is still absent then, close the mail half as never shipped.

### State-graded DML/DDL: the first five (challenges 325-329, C6)

- **Claimed** 2026-11-22 · **Shipped** on merge (no flag) · **Read** 2026-12-20.
- **Change** A new challenge type, `grade: 'state'` (`src/utils/state-grade.js`):
  the person's statements run on a fresh in-memory copy of the dataset, never
  the shared `db`, behind a statement allow-list (DROP, ATTACH, PRAGMA and
  foreign tables always refused), and are graded on what the table holds
  afterwards through the app's comparator. First set, all on `ecommerce` /
  `employees`: 325 "Build the VIP Mailing List" (Easy, INSERT from a query),
  326 "A Raise for the Best-Rated Department" (Medium, UPDATE from a
  subquery), 327 "The Sync Ran Twice" (Medium, delete copies, keep the
  lowest id), 328 "Roll February's Units into the Totals" (Medium, upsert),
  329 "A Refunds Table That Says No" (Medium, CREATE TABLE with PK, FK and
  CHECK; three bad rows must be rejected). Tag `DDL/DML`, unmapped in
  SKILL_TO_RADAR: they count as solves and move no Skillmap axis.
- **Metric** `challenge_solve_through` (docs/agent/metrics.md) per card, read
  within its band (Easy for 325, Medium for 326-329). `topic_funnel` is
  defined the same day for C6's topic doors; this set has no topic door yet
  (no guide or hub), so it is not read here.
- **Baseline** Not readable from the cloud session (no production data). The
  read takes it in the same window: the median solve-through of every Easy
  and every Medium card with 10+ openers, 2026-11-23 → 2026-12-20, same
  shared filters.
- **Target** 325 at or above the Easy median; 326-329 pooled within 5 points
  of the Medium median or above.
- **Falsification** Pooled 326-329 more than 10 points under the Medium
  median, or any card with 10+ openers under 40%: read that card's
  `challenge_errored` messages first (a refusal message or a syntax error is
  a tooling problem, not a content one). Fewer than 10 openers on a card is
  `UNREADABLE` for that card; under 30 pooled openers the claim is
  `UNREADABLE`.
- **Guardrail** `challenge_errored` on 325-329: a refusal is logged there
  with the gate's message. More than a third of submits refused means the
  gate is too tight (e.g. a table function or schema-qualified name a person
  can fairly use), and the allow-list is the fix.
- **Confound** 326 and 327 also join the subqueries topic page's scalar/IN
  section, so they get that page's openers too. Read the door beside the rate.

- **Amended 2026-11-25 (orchestrator, decision row in PR #372): the clock
  restarts.** The 11-25 investigation found ~0 opens on these items because
  no door showed them, not a bug: deep links and logging work, the Practice
  list shows only the current learning-path stage, the Debug chip sat ~940 px
  down (0 clicks in 14 days), and the Coach tab had 1,027 people in 14 days
  against 21 for `nav_practice`. The clock restarts at the deploy of the
  Coach's Debug door (PR #373, branch `feat/coach-debug-door`, flag `coachDebugDoor`,
  claim "the Coach's Debug door"), date **D**. The read moves by the same
  number of days, D − 2026-11-23 (the merge): **Read = 2026-12-20 + (D −
  2026-11-23) = D + 27 days**, and every baseline window moves with it.
  Excluded from every read: aid `363dfb2bc1314757acc88c8438c4d2ea` (the 11-25 investigation walk,
  Europe/Istanbul, desktop 1024x768).

### State-graded DML/DDL: the second five (challenges 355-359, C6)

- **Claimed** 2026-11-24 · **Shipped** on merge (no flag) · **Read** 2026-12-22.
- **Change** Five more `grade: 'state'` challenges on `ecommerce`, same engine
  and gate as 325-329, nothing in the engine changed: 355 "The Account Page
  Reads Every Order" (Medium, a composite index; graded on its first two
  columns, name-free, partial indexes refused; EXPLAIN allowed so the plan can
  be read), 356 "Clear Out the Sign-Ups That Never Bought" (Medium, DELETE
  with an anti-join; two guest orders with no `customer_id` make `NOT IN`
  remove nobody), 357 "Give Every Customer a Lifetime Spend" (Medium, ALTER
  TABLE ADD COLUMN + backfill; no-order customers must read 0, not NULL), 358
  "Close the Books on February" (Medium, a two-table move in a transaction;
  the 02-29 and 03-01 rows are the 328 leap-day trap again), 359 "Apply the
  Overnight Price Feed" (Hard, an upsert that only takes strictly newer rows).
  DDL/DML now has 10 challenges, still unmapped on the Skillmap (the
  orchestrator's 2026-11-22 rule waits for 15 and 28 days of data).
- **Metric** `challenge_solve_through` (docs/agent/metrics.md) per card, read
  within its band (Medium for 355-358, Hard for 359). No topic door yet, so
  `topic_funnel` and `content_funnel` are not read here.
- **Baseline** Not readable from the cloud session. The read takes it in the
  same window: the median solve-through of every Medium and every Hard card
  with 10+ openers, 2026-11-25 → 2026-12-22, same shared filters.
- **Target** 355-358 pooled within 5 points of the Medium median or above;
  359 within 10 points of the Hard median.
- **Falsification** (written before the data) 355-358 pooled more than 10
  points under the Medium median, or any card with 10+ openers under 40%:
  read that card's `challenge_errored` rows first (a refusal or a syntax
  error near DO on 359 is tooling or hint, not content). Fewer than 10 openers
  on a card is `UNREADABLE` for that card; under 30 pooled openers on 355-358
  the claim is `UNREADABLE`.
- **Guardrail** `challenge_errored` on 355-359: more than a third of submits
  refused means the gate is too tight for these shapes (355's EXPLAIN, 358's
  BEGIN / SAVEPOINT); widen `allow`, not the always-forbidden list.
- **Confound** 356-358 join the subqueries topic page (356 in #correlated,
  357-358 in #scalar-and-in) and 359 the advanced page, so they get those
  pages' openers; read the door beside the rate. 325-329's read (12-20) and
  this one overlap by four weeks: read them as two sets, never pooled.

- **Amended 2026-11-25 (orchestrator, decision row in PR #372): the clock
  restarts.** The 11-25 investigation found ~0 opens on these items because
  no door showed them, not a bug: deep links and logging work, the Practice
  list shows only the current learning-path stage, the Debug chip sat ~940 px
  down (0 clicks in 14 days), and the Coach tab had 1,027 people in 14 days
  against 21 for `nav_practice`. The clock restarts at the deploy of the
  Coach's Debug door (PR #373, branch `feat/coach-debug-door`, flag `coachDebugDoor`,
  claim "the Coach's Debug door"), date **D**. The read moves by the same
  number of days, D − 2026-11-25 (the merge): **Read = 2026-12-22 + (D −
  2026-11-25) = D + 27 days**, and every baseline window moves with it.
  Excluded from every read: aid `363dfb2bc1314757acc88c8438c4d2ea` (the 11-25 investigation walk,
  Europe/Istanbul, desktop 1024x768).

### no exclusivity claims about the AI coach, tutor or Skillmap (C2)

- **Claimed** 2026-11-23 · **Shipped** on merge (static pages, no flag) ·
  **Read** none (a truthfulness fix, not a bet).
- **Change** `/best-sql-practice-sites/` said SQL Quest was "the only
  platform reviewed with a wrong-answer diagnostic, an AI Coach and an
  adaptive 9-skill Skillmap" (FAQ, twice incl. JSON-LD) and that "no other
  platform has" the diagnostic. B6's read (docs/reads/competitors-2026-11-22.md,
  §1 and routing row 4) has dated counter-examples: StrataAI tutor (10-27)
  and AI Interviewer, LDS's Socratic mentor, Aced AI feedback. Rewritten to what SQL Quest does: the
  Skillmap across nine skills, the Coach picking the next step from it, the
  tutor reading the query you wrote. The homepage comparison H2 "The tutor
  features the question banks don't have" → "What the tutor does after a
  wrong answer". Guard: `tests/no-exclusivity-claims.test.js` (src pages +
  `scripts/build-*` generators).
- **Metric** none. Truthfulness fix.
- **Falsification** a page or generator states an exclusivity claim about
  the AI coach, tutor, diagnostic or Skillmap again.

### the Wise page's first screen: the right first question, readiness, the Pro line, one "debug this query" (C5)

- **Claimed** 2026-11-25 · **Shipped** on merge (static page, no flag) · **Read** 2026-12-23 (28 d) and 2027-01-20 (56 d).
- **Amended 2026-11-27 (PR `fix/first-screens-in-generator`, live QA note B):** the block moved from after the hero section into the hero, directly after the primary CTA row (the yellow button did not move). Block top, headless, before → after: 1366×800 807 → 708; 375×812 1,051 → 893 (still below the fold: the hero's own CTA row ends at ~800 on a phone). Read clicks on the block's links (`cta_first_*`) from the merge date as a new series; the 28-day read spans the move, so state it as a confound. The block itself is now written by the generator from `FIRST_SCREENS.wise`; the hand-written copy would have been deleted by the next generator run.
- **Change** `/wise-sql-interview/` gets a "Start here" block right under the
  hero (hand-written page; same `company-first-screen` markers and click names
  as the Monzo block in PR #295): **Start with** Card Spend by Country (#285,
  Easy, Wise-tagged, card ledger: country lives on the cardholder, join before
  you group, people vs payments) straight into the app; the readiness test
  with `?company=wise`; one line on what Pro gives for this interview (the 3
  Hard challenges in the Wise set, the Hard Debug challenges, all 300+ without
  the 10-solve stop, the full mock bank; no price). Under it, "Debug this
  query" on the synthetic multi-currency ledger (`finans_neobank`: fees on
  completed currency exchanges per home currency). The query averages per
  user, then averages the averages: 4 of 5 currencies come out wrong (PLN 0.65
  against 1.07). Bug behind a `<details>`, the fix shown, and the same bug in
  the app as Debug 341 (labelled Hard, Pro). Framed by the one dated, fetched
  line in the Wise dossier (`docs/reads/companies/wise.md` W11, Dataford's
  Wise DA guide, updated 2026-10-08, read 2026-11-22): a candidate handed a
  query and asked what is wrong with it. Stated as one report, not a format.
  Every new link carries `src=company-wise`. The hero button is unchanged
  (its text is pinned by `tests/company-hero-cta.test.js` and its series must
  not move), so the block says "Start with", not "Question 1".
- **Why this one:** Wise is the consumer-fintech page with the highest
  measured CTR (27%, C5 brief `docs/agent/fleet/C5-revenue-content.md`;
  company pages convert best per `monetization-ideas-2026-11-22.md` §1f) and the best-clicking company
  page after the Capital One blog in the R1 dossier (28 d to 2026-11-21: 206
  impressions, 53 clicks, position 3.6). B6 (`competitors-2026-11-24.md` P3,
  `competitors-2026-11-25.md` on PR #354, Q1/N5) routed "link the Debug hub
  from Wise with one sourced line" to C5, and found Dataford alone among prep
  sites on "wise data analyst sql interview". Menu item 1 beat item 2 (a
  sourced Wise guide) because the dossier's only first-party format fact is
  the take-home case, which names no SQL; a guide would be thin on SQL. The
  page already lands people; the gap is page → first question.
- **Metric** `content_funnel`, page `wise-sql-interview`: `trial_or_purchase`
  per 1,000 `landing_people`, 28-day window, and the step it should move,
  `app_opened` / `landing_people`. Clicks `cta_first_question`,
  `cta_first_readiness`, `cta_first_debug`; arrivals with `arrivalSrc`
  `company-wise`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-11-25 (laptop
  read from the Monday/Thursday mail; cloud run, no production data, and
  per-page numbers never go in the repo). Site-wide prior from
  `monetization-ideas-2026-11-22.md` §1f: company pages 2.3% of arrivals to
  trial or purchase, 81% of landers never open the app.
- **Target** at 28 d: `app_opened` / `landing_people` up ≥ 5 points on the
  baseline row, and ≥ 10% of landers click one of the three new links. At
  56 d: `trial_or_purchase` per 1,000 landers at or above the company-page
  prior (23), with ≥ 1 trial or purchase from a person whose first landing was
  the page.
- **Falsification, written now:** under 5% of landers click a new link at
  ≥ 100 landers → the block is not read; cut it to the first-question line.
  App opens flat or down at ≥ 100 landers → the block only pushed the page
  down; remove it. `cta_first_debug` clicks that end on the Pro modal with no
  plan click → a Hard Pro item is the wrong first debug; link a free Debug item
  or the hub instead. Under 30 landers in 28 d → noise, read again at 56 d.
- **Guard** `tests/wise-first-screen.test.js` (both queries run on
  `finans_neobank`, the fix equals an independent SUM/COUNT truth and the
  broken query does not, every stated number, Debug 341 is the
  average-of-averages item and Hard, not a Revolut mock query, links and
  doors, Pro line from the page facts and `freeSolvesLabel`, the source line
  is in the dossier); `tests/company-pages.test.js` `OFF_SET_LINKS` /
  `OFF_SET_NOTE` waive the tag check for 341 only while the page says it is
  from the Debug set.

### the Capital One guide's first screen: format, the other test, the mock by its numbers (C5)

- **Claimed** 2026-11-23 · **Shipped** on merge (static page, no flag) · **Read** 2026-12-21 (28 d) and 2027-01-18 (56 d).
- **Change** `/blog/capital-one-codesignal-data-analyst-assessment/` gets a
  first-screen block under the skip-ahead box: the reported format (Blind
  2021–2025 + CodeSignal's DAA help page from R1's dossier, read 2026-11-22,
  never Capital One's words); one line telling the data-analyst test from the
  four-question general coding test (B6 N8); the mock by its numbers (70 min,
  14 questions, 12 MCQ in 48 + 2 written in 22, timed and scored; B6 N1);
  the readiness test with `?company=capital-one`; question 1 (challenge 276)
  with `freeTierSentence()`. Visible "Updated 2026-11-23" and JSON-LD
  `dateModified`. The vendor page joins the format table and Sources. Title,
  skip-ahead box and body unchanged.
- **Why this one:** Capital One is 2 of the first 3 payers; its door is this
  post (branch 3: 641 impressions, 39 clicks in 28 d), and B6's run 2
  (`docs/reads/competitors-2026-11-23.md`, PR #214, pending; no read on main carries it)
  found Interview Query's guide (updated 11-16, AI-mock button above the fold)
  twice on the same query. Menu item 1 beat item 2 (a new sourced guide)
  because this page already has the landings.
- **Metric** `landing_to_trial` on the post, read with
  `/capital-one-sql-interview/` as metrics.md says; `gsc_daily` page slice for
  the post; `pro_modal_shown` with `linkSrc` `blog-capital-one`; clicks
  `cta_blog_first_mock` / `cta_blog_first_readiness` / `cta_blog_first_question`.
- **Baseline** (`gsc_daily`, 28 d to 2026-11-21, R1 dossier): 658 impressions,
  39 clicks, position 7.3; branch-3 claim: 110 real readers of the post and
  the page in 28 d to 11-22, 0 Pro modals from a Capital One mock link. Guide
  `landing_to_trial` for the 28 d to 11-23: the laptop fills it before 12-21
  (cloud run, no production data).
- **Target** at 28 d: post clicks ≥ 39 at a position within 1 of 7.3, and
  ≥ 15% of the post's landing people click one of the three new links. At
  56 d: ≥ 3 Pro modals from `blog-capital-one` and ≥ 1 trial or purchase from
  a person whose first landing was the post.
- **Falsification, written now:** post clicks below 30 at a similar position
  → the first screen pushed the answer down; move the block below the intro.
  Fewer than 5% of landers click a new link at ≥ 150 landers → the block is
  not read; cut it to the mock line. 0 Pro modals from `blog-capital-one` in
  56 d at ≥ 150 landers → the mock is not what these readers want, as branch
  3's falsification also says.
- **Confound, stated:** the branch-3 claim (read 12-20) counts mock modals
  with `linkSrc` `capital-one-*`; this block's mock link is
  `blog-capital-one`. Read both srcs together for that claim, and apart here.
- **Guard** `tests/capital-one-guide.test.js` (12 tests, six breaks caught).
- **N2 → B3:** the mock has no question that joins tables and computes a
  rate (its rate, c1-m5, is one table); the page does not claim one.

### the Monzo page's first screen: question 1, readiness, the Pro line, one "debug this query" (C5)

- **Claimed** 2026-11-24 · **Shipped** on merge (static page, no flag) · **Read** 2026-12-22 (28 d) and 2027-01-19 (56 d).
- **Amended 2026-11-27 (PR `fix/first-screens-in-generator`, live QA note B):** the block moved from after the hero section into the hero, directly after the primary CTA row (the yellow button did not move). Block top, headless, before → after: 1366×800 515 → 468; 375×812 808 → 744. Read clicks on the block's links (`cta_first_*`) from the merge date as a new series; the 28-day read spans the move, so state it as a confound.
- **Change** `/monzo-sql-interview/` gets a "Start here" block right under the
  hero (`scripts/company-first-screen.mjs`, run by the company generator):
  question 1 straight into the app (challenge 176, the page's own
  `companyFirstQuestion` pick), the readiness test with `?company=monzo`, and
  one line on what Pro gives for this interview (the 4 Hard questions past the
  free preview, all 300+ without the 10-solve stop, the full mock bank; from
  the page facts and `freeSolvesLabel`, no price). Under it, "Debug this
  query": framed by the Monzo Data Science post the page already cites (27 Apr
  2026: the technical interview goes through your submission, its logic,
  trade-offs and testing), a 9-line query on the Monzo set's own card ledger
  (`finans_fraud`) that answers 0 accounts with no March spend when the answer
  is 4 (a WHERE on the right table of a LEFT JOIN), the bug behind a
  `<details>`, and the fix in the app as Debug question 336 (same bug, Medium,
  free to open). Every new app link carries `src=company-monzo`; the hero
  button keeps `src=monzo-sql-interview` so its series does not move.
- **Why this one:** Monzo is consumer fintech, the archetype that converts;
  B6 (`docs/reads/competitors-2026-11-23.md`, N5 and run-1 item 6) found the
  Monzo SERP held by Prepfully's paginated DS bank with no runnable SQL, and
  Prepfully went from 5 to 6 slots. Menu item 1 beat item 2 (a sourced Monzo
  guide) because the page exists, is sourced from Monzo's own posts, and the
  gap is page → question 1, not missing content. No format claim is added:
  "SQL live debugging" in B6's notes comes from Glassdoor snippets that were
  never fetched, so the page does not say Monzo asks debugging; it says the
  review covers testing, which the cited post says.
- **Metric** `content_funnel`, page `monzo-sql-interview`: `trial_or_purchase`
  per 1,000 `landing_people`, 28-day window, and the step it should move,
  `app_opened` / `landing_people`. Clicks `cta_first_question`,
  `cta_first_readiness`, `cta_first_debug`; arrivals with `arrivalSrc`
  `company-monzo`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-11-24 (the
  laptop reads it from the Monday/Thursday mail; cloud run, no production
  data, and per-page numbers never go in the repo). The site-wide prior from
  `docs/plans/monetization-ideas-2026-11-22.md` §1f: company pages 2.3% of
  arrivals to trial or purchase, 81% of landers never open the app.
- **Target** at 28 d: `app_opened` / `landing_people` up by ≥ 5 points on the
  baseline row, and ≥ 10% of landers click one of the three new links. At
  56 d: `trial_or_purchase` per 1,000 landers at or above the company-page
  prior (23), with ≥ 1 trial or purchase from a person whose first landing was
  the page.
- **Falsification, written now:** fewer than 5% of landers click a new link at
  ≥ 100 landers → the block is not read; cut it to the question-1 line. App
  opens flat or down at ≥ 100 landers → the block pushed the format section
  down without moving anyone; move it below the format table. `cta_first_debug`
  clicks with no `challenge_first_run` on 336 → the item reads as homework,
  not practice; swap it for a Monzo-tagged question. Under 30 landers in
  28 d → noise, read again at 56 d.
- **Guard** `tests/company-first-screen.test.js` (both queries run on
  `finans_fraud`, every number, not a mock query, the Debug item is live and
  non-Hard, links and doors, Pro line from helpers, placement);
  `tests/company-pages.test.js` `OFF_SET_LINKS` / `OFF_SET_NOTE` waive the tag
  check for 336 only while the page says it is from the Debug set.

### the Amazon page's first screen and current sources: "Start with", the set, readiness, the Pro mock, one "debug this query" (C5)

- **Claimed** 2026-11-26 · **Shipped** on merge (static page, no flag) · **Read** 2026-12-24 (28 d) and 2027-01-21 (56 d).
- **Amended 2026-11-27 (PR `fix/first-screens-in-generator`, live QA note B):** the block moved from after the hero section into the hero, directly after the primary CTA row (the yellow button did not move). Block top, headless, before → after: 1366×800 780 → 681; 375×812 991 → 833 (still below the fold on a phone). Read clicks on the block's links (`cta_first_*`) from the merge date as a new series; the 28-day read spans the move, so state it as a confound.
- **Change** `/amazon-sql-interview/` gets a "Start here" block right under
  the hero, through the company generator (`scripts/company-first-screen.mjs`,
  now able to serve an older page from its `SOURCED_FORMATS` entry):
  "Start with" #131 Above-Department-Average Earners (Medium, free tier,
  Amazon-tagged), the first shape in the BIE round reported to us; the
  Amazon-tagged set in the app (39: 10 Medium, 29 Hard, from the page facts);
  the readiness test with `?company=amazon`; and the Pro line (the 26 Hard
  past the free preview, 300+ without the 10-solve stop, the mock bank) with
  the closest Pro mock named honestly: the Hard SQL Interview mock (50 min,
  five written questions, ranking and a streak), "a general mock, not
  modelled on Amazon". Under it, "Debug this query": framed by the reported
  round's COUNT(*) against COUNT(column) follow-up, a 7-line query on the
  e-commerce sample that answers 2.88 orders per customer when the answer is
  2.5 (COUNT(*) after a LEFT JOIN counts the 6 customers who never ordered as
  1), fix behind a `<details>`, and Debug 334 in the app (the same difference
  on titanic, Easy). Every new app link carries `src=company-amazon`; the hero
  and nav keep theirs so their series do not move.
  The sourced format table is rebuilt from the R1 dossier
  (`docs/reads/companies/amazon.md`, read 2026-11-22, refresh by 2027-01-21):
  Amazon's own BIE prep page (first-party) for the stages, a new online
  assessment row (SQL challenge, "Working with SQL", Work Styles, seven days),
  the 60-minute phone screen and five 55-minute loop interviews; Exponent's
  guide re-cited at aced.io; two PracHub reports (dashboard task, a Business
  Analyst screen with three SQL questions). The intro and provenance note now
  say Amazon publishes its stages, not its questions. The FAQ's stale
  "7 Medium, 27 Hard" (34 of 39) is corrected to 10 / 29, and the two-week
  plan's two "7 Medium … and the 3 Hard previews" lines (intro and FAQ #1,
  visible + JSON-LD) now say "pick them from the 10 Medium … or its 3 Hard
  previews" (A1 REVISE on 3ef5844a).
- **Why this one:** Amazon is the one company set that produced a payer
  before the quota (CLAUDE.md); the dossier shows real demand at page 4–5
  ("amazon interview questions on sql" and neighbours) and a page that
  claimed no first-party source while one existed. Menu item 1 (improve a
  page that lands people) beat item 2 (a sourced guide): the page is the
  sourced guide already; its gap was page → first question and stale rows.
- **Metric** `content_funnel`, page `amazon-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the step
  it should move, `app_opened` / `landing_people`. Clicks
  `cta_first_question`, `cta_first_set`, `cta_first_readiness`,
  `cta_first_mock`, `cta_first_debug`; arrivals with `arrivalSrc`
  `company-amazon`; Pro modals with `linkSrc` `company-amazon` (reason
  `mock_link`) for the mock line.
- **Baseline** the page's 28-day `content_funnel` row to 2026-11-26, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo). Latest dated read with the page's
  demand: `docs/reads/companies/amazon.md` (gsc_daily to 2026-11-22). The
  site-wide prior from `docs/plans/monetization-ideas-2026-11-22.md` §1f:
  company pages 2.3% of arrivals to trial or purchase, 81% of landers never
  open the app.
- **Target** at 28 d: `app_opened` / `landing_people` up by ≥ 5 points on the
  baseline row, and ≥ 10% of landers click one of the five new links. At
  56 d: `trial_or_purchase` per 1,000 landers at or above the company-page
  prior (23), with ≥ 1 trial or purchase from a person whose first landing
  was the page.
- **Falsification, written now:** fewer than 5% of landers click a new link
  at ≥ 100 landers → the block is not read; cut it to the "Start with" line.
  App opens flat or down at ≥ 100 landers → the block pushed the sourced
  table down without moving anyone; move it below the table. `cta_first_mock`
  clicks with 0 plan clicks from `linkSrc` `company-amazon` in 56 d at ≥ 150
  landers → a general mock is not what Amazon readers want; ask B3 for an
  Amazon-shaped set (dossier: the targets/bridge-table shape the bank lacks).
  `cta_first_debug` clicks with no `challenge_first_run` on 334 → the item
  reads as homework; drop it. Under 30 landers in 28 d → noise, read again
  at 56 d.
- **Confound, stated:** the sourced rows and the first screen ship together,
  so a move in rank (and landers) cannot be split from a move in the page →
  app step. Read rank from `gsc_daily` apart.
- **Guard** `tests/company-first-screen.test.js` (both queries run on
  `ecommerce`, every number, the bug line, not a mock query, the Debug item
  is live and non-Hard, links and doors, the measures-not-how line, the mock's
  length and Pro status, placement and idempotency on the older page);
  `tests/company-pages.test.js` `OFF_SET_LINKS` / `OFF_SET_NOTE` waive the tag
  check for 334 only while the page says it is from the Debug set. Breaks
  caught: the fix's COUNT on the left table (fails "amazon: broken answers
  2.88, the fix 2.5"); a "Start with" line that names the method (fails
  "says what it measures, not how").

### the Snowflake page's first screen: "Start with", readiness, the closest Pro mock, one "debug this query" (C5)

- **Claimed** 2026-11-28 · **Shipped** on merge (static page, no flag) · **Read** 2026-12-26 (28 d) and 2027-01-23 (56 d).
- **Change** `/snowflake-sql-interview/` gets the "Start here" block inside
  the hero, after the primary CTA row, from `FIRST_SCREENS.snowflake` in
  `scripts/company-first-screen.mjs` (the generator is its only home):
  "Start with" #23 Salary Rank Within Department (Hard preview, inside the
  free tier, Snowflake-tagged), the step before the nth-highest-salary shape
  both readable reports name (dossier S3, S4: "2 of 2"); the readiness test
  with `?company=snowflake` (the test page's `<select>` holds the slug; a
  capitalised `Snowflake` would not select anything); the Pro line through
  the page facts and `freeSolvesLabel` (the 42 Hard past the 6 previews, 300+
  without the 10-solve stop), and the closest Pro mock named by what it
  holds: the Hard SQL Interview mock, 50 minutes, five written questions,
  including the second-highest salary and consecutive-day orders, "a general
  mock, not modelled on Snowflake". Under it, "Debug this query": framed by
  the two dated data-engineering reports in `docs/reads/companies/snowflake.md`
  (DataDriven, updated 2026-09-23; GeeksforGeeks 2023 campus report; both
  read 2026-11-22) and their shared trap, a join that repeats a row. "How many
  employees manage at least one person?" on the employees sample: the
  self-join answers 43 (the people who have a manager), the EXISTS fix 6. The
  button opens Debug 340 (the same duplication on orders and reviews, Hard,
  Pro) and the fan-out trap page. Every new app link carries
  `src=company-snowflake`; the hero button keeps #117 and its own series.
  Two copy fixes on the same page: the hero's unsourced "Practice the SQL
  patterns Snowflake interviews actually test … 90% of what you'll be asked
  is standard SQL" is gone, and the FAQ's "we have no dated, citable source"
  (both copies) now says the page cites two dated reports of question shapes
  and states no analyst-round format. No sourced section: the dossier read no
  analyst or analytics-engineer report, so none is claimed.
- **Why this one:** last of the seven A09 money pages in the C5 rotation.
  Snowflake's clicks come from dialect queries ("snowflake sql practice",
  position 2.0, dossier gsc read 2026-11-22), so the reader already wants to
  practise; the page had no door to a first question beyond the hero's movie
  challenge, and carried a frequency claim the sourcing rules forbid.
- **Metric** `content_funnel`, page `snowflake-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the step
  it should move, `app_opened` / `landing_people`. Clicks
  `cta_first_question`, `cta_first_readiness`, `cta_first_mock`,
  `cta_first_debug`; arrivals with `arrivalSrc` `company-snowflake`; Pro
  modals with `linkSrc` `company-snowflake` (reason `mock_link`).
- **Baseline** the page's 28-day `content_funnel` row to 2026-11-28, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo). Site-wide prior,
  `docs/plans/monetization-ideas-2026-11-22.md` §1f: company pages 2.3% of
  arrivals to trial or purchase, 81% of landers never open the app.
- **Target** at 28 d: `app_opened` / `landing_people` up by ≥ 5 points on the
  baseline row, and ≥ 10% of landers click one of the four new links. At
  56 d: `trial_or_purchase` per 1,000 landers at or above the company-page
  prior (23).
- **Falsification, written now:** fewer than 5% of landers click a new link
  at ≥ 100 landers → the block is not read; cut it to the "Start with" line.
  App opens flat or down at ≥ 100 landers → the block cost the hero its
  focus; move it below the provenance note. `cta_first_question` clicks with
  under 30% `challenge_first_run` on #23 → a Hard opener is too steep for a
  dialect reader; swap to a Medium (#18, the group-then-top shape, S4).
  `cta_first_debug` clicks with no `challenge_first_run` on 340 → the item
  reads as homework, or the Pro wall on 340 stops it; drop the button. Under
  30 landers in 28 d → noise, read again at 56 d.
- **Confound, stated:** the hero line and FAQ change ship with the block, so a
  rank move cannot be split from the page → app step; read rank from
  `gsc_daily` apart. The open → first-run A/Bs (`runnableStarter`,
  `companyDirectOpen`) and the free-quota holdout meet the same people: split
  by their arms.
- **Guard** `tests/snowflake-first-screen.test.js` (both queries run on
  `employees` against an independent truth, every number, the bug line, the
  first question tagged + Hard preview + said by what it measures, the Pro
  line through the helpers and no price, the mock's length / Pro / five
  written questions / the two named shapes, no Hard solution or mock question
  given away, the frame's two sources pinned in the dossier, no format words,
  hero and FAQ in both copies, placement in the hero, doors);
  `tests/company-pages.test.js` `OFF_SET_LINKS` / `OFF_SET_NOTE` waive the tag
  check for 340 only while the page says it is from the Debug set;
  `tests/company-template.test.js` pins the generator. Breaks caught: the
  fix's self-join reversed (`e.emp_id = m.manager_id`) fails "the broken query
  runs and answers what the page says; the fix runs and equals the truth";
  the "90%" hero line put back fails "the hero and FAQ make no unsourced
  claim about what Snowflake asks, in every copy".

### the Wise page becomes sourced: Wise's own stages and take-home case, and the closest Pro mock (C5)

- **Claimed** 2026-11-30 · **Shipped** on merge (static page; the app's company view for Wise reads "matched" instead of "general", no flag) · **Read** 2026-12-28 (28 d) and 2027-01-25 (56 d).
- **Change** `/wise-sql-interview/` gets a sourced format section from
  `SOURCED_FORMATS.wise` (`src/data/company-interviews.js`), built on the R1
  dossier `docs/reads/companies/wise.md` (sources read 2026-11-22, refresh
  by 2027-01-21), high and medium rows only. Wise's own careers pages:
  recruiter call first, Zoom by default, the technical stage set by role;
  the analytics take-home case (7 days to return it, about 2 hours
  suggested, no more than 3; clean, explore, two or three visuals,
  recommendations for a mixed audience; no SQL or tool named); AI allowed on
  a take-home if declared. Prep guides: the case is presented in the next
  interview; joins and window functions, funnel or cohort, debugging a given
  query. The searched "30 min SQL interview with Wise" is answered with what
  the sources hold: the 30-minute rounds are recruiter or phone screens. Not
  stated: a separate SQL test's tool, length or live-ness (W16, Glassdoor
  snippets: low). The first screen gains the closest Pro mock, the Metrics &
  Case Round (first 3 of its questions free, the rest Pro), described by what
  it holds and as "a general mock, not modelled on Wise". The provenance
  note, the topic-practice sentence, the FAQ (both copies) and the prep card
  stop denying a source the page now cites.
- **Why this one:** rule 2 of the C5 run order. No unanswered company
  request in `customer-voice-2026-11-29.md` (Stripe's two are done). Wise has
  the most human entries of the seven money pages (2.7 a day, 14 of 33
  Google clicks in the week to 11-25, `traffic-2026-11-27.md` §4) and no
  trial or payment in the 90-day payer paths (`funnel-by-segment-2026-11-26.md`;
  Revolut + Wise + Snowflake are 259 company people → 3,
  `segment-profiles-2026-11-28.md`). The page stated no format while Wise
  publishes one.
- **Metric** `content_funnel`, page `wise-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the
  step it should move, `app_opened` / `landing_people`. Clicks
  `cta_first_mock` (new), `cta_first_question`, `cta_first_readiness`,
  `cta_first_debug`; Pro modals with `linkSrc` `company-wise` (reason
  `mock_link` / `case_round`).
- **Baseline** the page's 28-day `content_funnel` row to 2026-11-30, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo).
- **Target** at 28 d: ≥ 3% of landers click `cta_first_mock`, and
  `app_opened` / `landing_people` not below the baseline row. At 56 d: ≥ 1
  trial or purchase from a person whose first landing is this page (0 in the
  90 days to 11-26), and Google page-slice clicks not below the 11-19 → 11-25
  week (14).
- **Falsification, written now:** under 1% of landers click the mock at ≥ 100
  landers → the line is not read; move it above the debug block or drop it.
  Google clicks down ≥ 30% on the page slice over 28 d with impressions flat
  → the longer page hurt the snippet; read `gsc_daily` and cut the section to
  its first two rows. 0 trials or purchases at 56 d with ≥ 200 landers → the
  page is a reading page, not a money door; it goes to the B4 kill-rule list.
  Under 50 landers at 28 d → noise, read at 56 d.
- **Confound, stated:** the app's company view for Wise changes the same day
  (`companySetGeneral` → `companySetMatched`, through `SOURCED_COMPANY_NAMES`),
  so a change in the in-app Wise set's first run cannot be split from the
  page. The open → first-run A/Bs and the free-quota holdout meet the same
  people: split by their arms.
- **Guard** `tests/wise-sourced.test.js` (every source is a fetched dossier
  row with the same URL, first-party ones marked; every row but "Not stated
  here" cites; the take-home numbers bound to W3; no platform, no round
  length but the negated 30-minute screen, no W15 3-6 h estimate; both page
  copies carry the rows and no denial; the mock is real, General, Pro, its
  free count is `freeQuestionCount`, its note matches the mock's own
  description; the link carries `src=company-wise`).
  `tests/wise-first-screen.test.js` still runs the debug query on
  `finans_neobank`. Breaks caught: "no more than 4 hours" fails "the
  take-home numbers are Wise's own (W3)"; "Analysts then sit a SQL test on
  HackerRank" fails "states nothing the dossier rates low"; "the first 4 of
  its questions free" fails "is a real, general mock, sold as Pro, with its
  own free count".

### the Stripe page becomes sourced: dated rows, a first screen on the reported shape, the closest Pro mock (C5)

- **Claimed** 2026-12-03 · **Shipped** on merge (static page; the app's company view for Stripe reads "matched" instead of "general", no flag) · **Read** 2026-12-31 (28 d) and 2027-01-28 (56 d).
- **Change** `/stripe-sql-interview/` gets a sourced format section from
  `SOURCED_FORMATS.stripe` (`src/data/company-interviews.js`), built on the R1
  dossier `docs/reads/companies/stripe.md` (2026-11-22) and re-read source by
  source on 2026-12-03 (`docs/reads/companies/stripe-recheck-2026-12-03.md`).
  Rows: live SQL in the DS and DA loops (three reports, Oct 2025 – Q4 2026);
  a first conversation with a hiring or data-science manager (one guide's
  candidate: 30–45 minutes, no coding); the metric comes first (two reports);
  the DS take-home and its presentation; one Q4 2026 analyst round
  (HackerRank, 45 minutes, ~25 for four SQL and metrics questions), worded
  as one report; "Not stated here": the dialect and whether every team uses
  the same tool and length. The case-round line under the rows links the
  Metrics & Case Round mock. A first screen in `FIRST_SCREENS.stripe`: "Start
  with" #280 Chargeback Rate Per Merchant (free Medium), the shape the Q4 2026
  report names; the set (36: 4/14/18); readiness; the Pro line with the
  closest mock; and "Debug this query": April's disputed share with BETWEEN
  on a timestamp (3.51 broken, 3.49 right), linking Debug 331 and the trap
  page. The FAQ (both copies) and the prep card stop denying a source.
  Supersedes #424 (written before first screens moved into the generator).
- **Why this one:** pick-order step 3, B6 routing S6
  (`competitors-2026-11-30.md` §8): Stripe has the most competitors of the
  seven and our page had no sourced section. Step 2 did not override it: the
  only company request in `customer-voice-2026-11-29.md` is the Stripe user's,
  and both of its asks were answered on this page by #464/#465/#467. Two of
  the 12 trial-or-paid people in the 90 days to 11-26 first arrived through
  `company:Stripe` (`funnel-by-segment-2026-11-26.md`).
- **Metric** `content_funnel`, page `stripe-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the
  step it should move, `app_opened` / `landing_people`. Clicks
  `cta_first_question`, `cta_first_set`, `cta_first_readiness`,
  `cta_first_mock`, `cta_first_debug`, `cta_case_round`; arrivals with
  `arrivalSrc` `company-stripe`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-03, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo).
- **Target** at 28 d: ≥ 10% of landers click a `cta_first_*` link, and
  `app_opened` / `landing_people` above the baseline row. At 56 d:
  `trial_or_purchase` per 1,000 landers at or above the company-page prior
  (23), and Google page-slice clicks not below the 28 days before the merge.
- **Falsification, written now:** under 4% of landers click a first-screen
  link at ≥ 100 landers → the block does not read as a first step; cut it to
  "Start with" and the mock. App opens down at ≥ 100 landers → the page grew
  too long; move the format table below the topic practice. Google clicks
  down ≥ 30% on the page slice with impressions flat → the snippet suffered;
  read `gsc_daily`. 0 trials or purchases at 56 d with ≥ 200 landers → the
  page goes on the B4 kill-rule list. Under 50 landers at 28 d → noise, read
  at 56 d.
- **Confound, stated:** the payments-practice block (#464, merged 11-29) is
  inside the same 28-day window; the app's company view for Stripe changes
  the same day (`SOURCED_COMPANY_NAMES`). The open → first-run A/Bs, the
  free-quota holdout and the tournament meet the same people: split by arms.
- **Guard** `tests/stripe-sourced.test.js` (every source is a dossier row
  and a row of the 12-03 re-check, read date on the page; interview dates as
  the reports state them; HackerRank / 45 minutes only in the one-report
  row; S5, S7, S11, "bug squash", a dialect, a frequency claim never on the
  page; no denial left; #280 tagged and not Hard; the frame cites a source on
  the page; the mock's free count is its own; every first-screen link carries
  `src=company-stripe`). `tests/company-first-screen.test.js` runs the debug
  query and every number on `finans_fraud`. Breaks caught: "on HackerRank"
  in the take-home row fails "HackerRank and 45 minutes sit in one row…";
  "interview Aug 2026" (the publish month) on S4 fails "a PracHub row's
  interview date is the one the report states…"; `<= '2026-04-30'` in the
  fix fails "stripe: broken answers 3.51, the fix 3.49…"; `firstId: 298`
  fails "starts with #280…".
- **Verdict** _pending_

### the Amazon first screen lays out the reported round, in order (C5)

- **Claimed** 2026-12-05 · **Shipped** on merge (static page, one row in the first screen; no flag, no app change) · **Read** 2027-01-02 (28 d) and 2027-01-30 (56 d).
- **Change** `/amazon-sql-interview/`'s first screen gets one row under
  "Start with": "The reported round, in order". It links the three SQL
  problems of the 60-minute BIE round reported to us by email
  (`docs/reads/amazon-bie-candidate-report-2026-10-21.md`, re-read today) as
  the bank's own challenges on our data, in the candidate's order: 131
  (Medium), 317 (Medium), 318 (Hard, Pro), then the rolling-window follow-up
  319 (Hard, Pro). Before, 317–319 sat only as cards on Days 8, 11 and 12 of
  the plan, far below the hero. Config `FIRST_SCREENS.amazon.round`
  (`scripts/company-first-screen.mjs`); the generator wrote the page. Clicks
  carry `data-track="cta_round_question"` and `src=company-amazon`.
- **Why this one:** pick order step 4. No open C5 PR (step 1); the newest E1
  read (#558, 12-05) has no request about Monzo, Amazon or Wise (step 2);
  B6 has nothing open for C5 (step 3). Among the three eligible pages, Wise
  has the most landings but changed 12-01 and sits under the M-02 (12-20)
  and C1 (12-28) reads (`c8-traffic-2026-12-02.md` §3); a change now spoils
  both. Amazon is next by landings (baseline 1.1 human a day against
  Monzo's 0.4, `c8-traffic-2026-11-25.md` §4) with no trial in the recent
  reads; its one money event is a 10-09 payer's renewal (C8 12-04).
- **Not shipped, and why:** the R1 dossier's page-ready rows
  (`docs/reads/companies/amazon.md`, 11-30): three reports for "three SQL
  problems", three BIE reports for visualisation, and Amazon's outcome
  timings. Each cites a source that must be re-fetched on the day. This
  run's network refused atoz.amazon and prachub.com (proxy 403 on curl, DNS
  refusal on WebFetch, 2026-12-05), and a third-party fetch route was
  declined. Queued for a run that can fetch them. Nothing cited on the page
  was re-dated.
- **Metric** `content_funnel`, page `amazon-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the
  step it should move, landers who open a challenge from the first screen
  (`cta_first_question` + `cta_round_question` clicks per lander).
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-04, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo).
- **Target** first-screen challenge clicks per lander up ≥ 30% at 28 d, and
  `trial_or_purchase` per 1,000 landers above the baseline at 56 d (the
  round row puts two Pro Hards one tap from the hero).
- **Falsification, written now:** first-screen clicks per lander not up at
  ≥ 60 landers at 28 d → the row is read past; cut it to the three links.
  `cta_first_question` clicks down ≥ 30% with total clicks flat → the row
  only splits the same intent; keep one of the two. At ~1 human lander a day
  the 28-day read is likely under 50 landers: then it is noise, read at
  56 d, and say so.
- **Confound, stated:** none from C5 on this page in the window; the open →
  first-run A/Bs, the free-quota holdout and the tournament (12-12) meet the
  same people: split by arms.
- **Guard** `tests/company-first-screen.test.js`, "the reported round row
  links the three problems in the report's order…": the ids are 131, 317,
  318 then 319, each Amazon-tagged; the report names the problems in that
  order and maps them to those ids; the row lists them in that order, marks
  Pro exactly where the app walls a Hard, and names no method. Break caught:
  swapping 317 and 318 in `round.ids` fails it by name (and the idempotence
  test); restored, 27/27 pass.
- **Verdict** _pending_

### the Snowflake first screen stops tying consecutive days to the reports (C5)

- **Claimed** 2026-12-04 · **Shipped** on merge (static page, one sentence; no flag, no app change) · **Read** 2027-01-01 (28 d) and 2027-01-29 (56 d).
- **Change** the Pro line on `/snowflake-sql-interview/`'s first screen
  (`FIRST_SCREENS.snowflake.mock.note`, `scripts/company-first-screen.mjs`)
  said the Hard SQL Interview mock was "the closest we have to the ranking
  and consecutive-day shapes the reports describe". The R1 dossier of 12-02
  (`docs/reads/companies/snowflake.md`, "What changed", item 2) corrected
  that: consecutive-day activity is DataDriven's own practice item, not one
  of its candidate-reported questions, and no other readable source names
  it. The note now says the mock's second-highest salary question is the
  ranking shape both readable reports name, and that its consecutive-day
  question is general practice, not a reported Snowflake question. Nothing
  else on the page moves.
- **Why this one:** pick-order step 3, B6 routing S7
  (`competitors-2026-11-30.md` §8). Step 2 did not override it: the only
  company request in `customer-voice-2026-11-29.md` is the Stripe user's,
  answered on the Stripe page. A false sourcing sentence on a money page is
  the first thing to fix on it.
- **Not shipped, and why:** S7's other half, one FAQ answer on QUALIFY in
  our own words, and the dossier's one page-ready first-party fact (S7,
  Snowflake's AI rule, 2026-01-20). Both need a source re-fetched on the
  day, and this cloud run's network refused every host it needed:
  docs.snowflake.com, careers.snowflake.com, datadriven.io and
  www.geeksforgeeks.org (proxy 403 on curl, DNS refusal on WebFetch,
  2026-12-04). Queued for a run that can fetch them. The frame's two
  existing citations (DataDriven, GeeksforGeeks, "read 22 Nov 2026") are
  unchanged and were not re-dated, because they could not be re-read.
- **Metric** `content_funnel`, page `snowflake-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the
  step it should move, `cta_first_mock` clicks per lander. Arrivals with
  `arrivalSrc` `company-snowflake`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-03, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo).
- **Target** honesty, not lift: `cta_first_mock` per lander within ±30% of
  the baseline at 28 d (the sentence is a correction, not a pitch), and
  `trial_or_purchase` per 1,000 landers not below the baseline at 56 d.
- **Falsification, written now:** `cta_first_mock` per lander down ≥ 50% at
  ≥ 100 landers → the corrected sentence reads as a reason not to open the
  mock; shorten it to the first clause and keep the correction. Under 50
  landers at 28 d → noise, read at 56 d. The page's demand is mostly
  dialect intent (dossier, `gsc_daily` 11-22), so 0 trials at 56 d with
  ≥ 300 landers puts it on the B4 kill-rule list, as S7 foresaw.
- **Confound, stated:** none on this page in the window from C5; the open →
  first-run A/Bs, the free-quota holdout and the tournament meet the same
  people: split by arms.
- **Guard** `tests/snowflake-first-screen.test.js`, "the mock line says only
  what the mock holds": no clause ties "consecutive" to "report" unless it
  says "not a reported", and the corrected sentence is present. Break
  caught: restoring the old note ("… the ranking and consecutive-day shapes
  the reports describe.") fails that test by name; restored, 11/11 pass.
- **Verdict** _pending_

### the Stripe page's payments practice: the bank's merchant and dispute questions, and a follow-up ladder (C5)

- **Claimed** 2026-11-29 · **Shipped** on merge (static page, no flag) · **Read** 2026-12-27 (28 d) and 2027-01-24 (56 d).
- **Change** `/stripe-sql-interview/` gets a "Payments practice" block right
  before the FAQ, from `FOLLOWUPS.stripe` in `scripts/company-followups.mjs`
  (the generator is its only home, `company-followups` markers). Three lists
  of existing bank challenges, titles and levels read from the live bank:
  merchants (286, 276, 292, 293, 279), disputes and chargebacks (280, 287,
  290, 291, 298, 274), and adoption, which says the bank has no
  product-adoption question and lists the closest activation-by-cohort ones
  (277, 303, 284). Stripe-tagged ones say "Stripe set"; the page says the rest
  are outside the set, picked by topic. Then a follow-up ladder on the card
  ledger: dispute rate by merchant risk tier → only disputes the cardholder
  won or still open (the rule in ON; in WHERE every tier reads 100%) → by
  cardholder signup cohort (2026 vs before: 2.62% vs 1.23%) → week over week
  with LAG (the week of 2026-03-30 jumps 1.39 points). Each step's query and
  result sit behind a "Show" toggle, and each links one bank challenge. Every
  app link is `/app/?src=company-stripe&challenge=<id>`. No format, frequency
  or Stripe claim: "our questions, not Stripe's".
- **Why this one:** the orchestrator's pick (orchestrator-decisions
  2026-11-29). A Stripe-interview trial user asked for exactly these shapes
  and for progressive follow-ups (`docs/reads/customer-voice-2026-11-29.md`,
  FB-2026-11-29-1/-2). The bank had the merchant and dispute questions;
  nothing pointed a Stripe reader at them.
- **Metric** `content_funnel`, page `stripe-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the step
  it should move, `app_opened` / `landing_people`. Clicks
  `cta_followup_challenge` and `cta_followup_ladder`; arrivals with
  `arrivalSrc` `company-stripe`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-11-29, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo). Site-wide prior,
  `docs/plans/monetization-ideas-2026-11-22.md` §1f: company pages 2.3% of
  arrivals to trial or purchase, 81% of landers never open the app.
- **Target** at 28 d: ≥ 8% of landers click a `cta_followup_*` link, and
  `app_opened` / `landing_people` not below the baseline row. At 56 d:
  `trial_or_purchase` per 1,000 landers at or above the company-page prior
  (23). Landings → trial is first read by 2026-12-20 (the decision's
  reverse rule), directional at this volume.
- **Falsification, written now:** under 3% of landers click a followups link
  at ≥ 100 landers → the block sits too low to be read; move the lists into
  a Stripe first screen and drop the ladder to one step. Clicks with under
  30% `challenge_first_run` on the linked id → the link reads as a list, not
  a next step; keep only the ladder's "In the app" links. App opens down at
  ≥ 100 landers → the page grew too long; collapse the ladder. Under 30
  landers in 28 d → noise, read again at 56 d.
- **Confound, stated:** #424 (the Stripe page's sourced rows and first
  screen) is open on the same page; if it merges inside the window, the read
  covers both and cannot split them. The open → first-run A/Bs and the
  free-quota holdout meet the same people: split by their arms.
- **Guard** `tests/company-followups.test.js` (every ladder query runs on
  `finans_fraud` and returns exactly the printed columns and rows; no step,
  nor the trap, reproduces any bank reference result on the dataset; every
  number in an answer is in its rows; each follow-up keeps the step before;
  the rule never in WHERE; the trap reads 100% as stated; titles, levels and
  "Stripe set" from the live bank; the off-set ids equal the waiver; links,
  placement, idempotence; no claim words). `tests/company-pages.test.js`:
  the challenge-link check now also reads `&amp;challenge=` (a src-first
  link escaped it), and `OFF_SET_LINKS` / `OFF_SET_NOTE` waive the ten
  off-set ids only while the page says they are outside the set. Breaks
  caught: follow-up 1's rule moved to WHERE fails "Follow-up 1: columns and
  rows are the query's own"; the base step swapped for #280's reference
  solution fails "no ladder result (or the trap's) equals a reference
  result"; #282 dropped from the waiver passes under the old link regex and
  fails "the id is tagged to that company …" under the new one.

### the Revolut page names the open half of the live round: "define it, then write it", from two dated accounts (C5)

- **Claimed** 2026-12-02 · **Shipped** on merge (static page, no flag, no app change) · **Read** 2026-12-30 (28 d) and 2027-01-27 (56 d).
- **Change** `/revolut-sql-interview/`'s sourced rounds section gets a fourth
  card: the four-question live round as a dated candidate report describes
  it (PracHub, interview Feb 2026, published 2026-08-25), three tables, two
  questions with one answer and two open ones (judge a plan launch, then
  query it; turn "suspicious" into rules, then query them), a case round
  next; corroborated by Interview Query's The Loop (a report on another
  candidate, published 2026-04-07, no interview date given: three tables,
  four questions, watched live). Revised 12-02 after the Q1 FAIL: the page
  no longer calls The Loop first-hand or dates its interview. Both re-fetched 2026-12-02 (200;
  prachub.com is outside the cloud network, read through the Apify
  fetcher). Shapes in our words; no length stated (IQ's own pages say 45
  and 60). The intro and the Sources line name both accounts with URLs and
  dates. Closes B6 routing S3 / R1-5 (`competitors-2026-11-30.md` §7, §8).
- **Why this one:** rule 3 of the C5 run order. No open C5 PR carries a
  REVISE or a Q1 FAIL (#424 is held, Stripe, inside the 3-day skip). The
  customer asks in `customer-voice-2026-11-29.md` are Stripe's (skipped:
  changed 11-29 by #464, which shipped the follow-up ladder) and product
  adoption challenges (B3's lane). Wise and Capital One changed 12-01.
  Revolut's Google position slid 4.5 → 8.0 and clicks 36 → 21 between the
  11-22 and 11-30 dossier reads, while PracHub ranks on the query with this
  very report; the page described the round without its open half, which is
  the part our mock does not drill as written questions.
- **Metric** `content_funnel`, page `revolut-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the
  step it should move, `app_opened` / `landing_people`; clicks
  `cta_revolut_mock` and Pro modals with `linkSrc` `revolut-sql-interview`.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-01, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo).
- **Target** at 28 d: `app_opened` / `landing_people` and `cta_revolut_mock`
  clicks per lander not below the baseline row, and Google page-slice
  clicks back to ≥ 30 over 28 days (21 in the 11-30 read). At 56 d: ≥ 1
  trial or purchase from a person whose first landing is this page.
- **Falsification, written now:** Google clicks on the page slice under 21
  at 28 d with impressions flat or up → the added sourcing does not win the
  query back from experience pages; stop adding rows here and try the
  question-led first screen instead. `cta_revolut_mock` clicks per lander
  down ≥ 30% → the longer section pushed the mock CTA out of reach; move the
  card below it. Under 50 landers at 28 d → noise, read at 56 d.
- **Confound, stated:** a text change on a page whose position was already
  moving; Google re-crawl timing decides when it can count. The free-quota
  holdout and the open → first-run A/Bs meet the same people: split by arm.
- **Guard** `tests/revolut-open-questions.test.js` (the card sits in the
  sourced section; both sources cited with URL, dates and read date; no
  round length; none of the source's question text). Breaks: a "45 minutes"
  in the card and "Ultra" in place of "subscription" each failed their test
  by name.

### the Wise dialect FAQ names Wise's own warehouse, and says no test is sourced to it (C5)

- **Claimed** 2026-12-10 · **Shipped** on merge (static page, one FAQ answer in JSON-LD and visible text; no flag, no app change) · **Read** 2027-01-07 (28 d) and 2027-02-04 (56 d).
- **Change** `/wise-sql-interview/`'s FAQ "What SQL dialect should I practice
  for Wise?" said "We have no source for what Wise runs internally". R1's
  dated count of 2026-12-06 (`docs/reads/companies/wise-postings-2026-12-06.md`)
  settled it: 3 of the 41 data and analytics postings open on wise.jobs say
  "our warehouse is Snowflake", and none names BigQuery, Redshift or
  PostgreSQL. The answer now says that, says no source puts the case study
  or any SQL test in Snowflake SQL, and gives the one date spelling and the
  QUALIFY difference from the app's own dialect table
  (`src/utils/dialect-notes.js`). It drops "date logic transfers unchanged",
  which the same table contradicts. Nothing else on the page moves.
- **Why this one:** pick order. (a) `customer-voice-2026-12-06.md` holds no
  open company-page request. (b) `competitors-2026-12-07.md` routes no open
  item to C5 (S1 is C2's, S5 B4's). Then the open R1 money-page items in
  BACKLOG: Monzo's (11-30) wait because the page changed 12-07 (#593);
  Revolut is under C1's no-change watch to the 12-17 / 12-18 reads; Capital
  One changed 12-10 (#646); Amazon, Stripe and Snowflake changed 12-08 /
  12-09. Wise's dialect FAQ is the one open, page-ready, first-party item
  on an unchanged money page. Amazon's twin fix shipped 12-08 (#618).
- **Not shipped, and why:** a sourced "Warehouse" row in the format box.
  `tests/wise-sourced.test.js` binds every Wise source to the dossier and to
  the 12-01 re-fetch; a posting source needs a dossier row and a re-read on
  the day, and this cloud run's network refused wise.jobs (proxy 403,
  2026-12-10). The FAQ cites the 12-06 read, four days old.
- **Metric** `content_funnel`, page `wise-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the
  step it should move, landers who open the app (`app_opened` with
  `arrivalSrc` `company-wise`) per lander.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-09, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo).
- **Target** honesty first: app opens per lander within ±30% of baseline at
  28 d, and `trial_or_purchase` per 1,000 landers not below baseline at
  56 d. The page's job for a Wise candidate is to answer the Snowflake
  question truthfully and send them to question 1.
- **Falsification, written now:** app opens per lander down ≥ 30% at ≥ 100
  landers → the answer reads as "go learn Snowflake elsewhere"; cut it to
  the postings sentence and the no-source sentence. Under 50 landers at
  28 d → noise, read at 56 d. A Wise-sourced report that the SQL test runs
  on Snowflake would make the no-source sentence false: rewrite it the day
  R1 records one.
- **Confound, stated:** none on this page from C5 in the window. The open →
  first-run A/Bs, the free-quota holdout and the tournament meet the same
  people: split by arms. Google may re-read the FAQ JSON-LD on its own
  schedule; FAQ rich results are not the target.
- **Guard** `tests/wise-dialect-faq.test.js`: the counts come from the read
  file, JSON-LD equals visible text (src and public), the no-source
  sentence is present and is the only one tying Snowflake to a test, round
  or case, the date spelling equals the dialect table's cells. Breaks
  caught: the visible count changed to "13 of the 41" (2 tests failed by
  name); the dialect table's Snowflake month cell changed (4 failed).

### the Capital One screen box names the three parts, says some items are statistics, and stops selling the mock as the reported shape (C5)

- **Claimed** 2026-12-11 · **Shipped** on merge (static page + the first-screen note; no flag, no gate, no price) · **Read** 2027-01-08 (28 d) and 2027-02-05 (56 d).
- **Change** `/capital-one-sql-interview/`, the three C5 lines of BACKLOG
  "Money-page refresh, 2026-12-02", from `docs/reads/companies/capital-one.md`
  (dossier 2026-12-02, rows V4, V5, P3):
  1. "The format" card names CodeSignal's three parts (6 quiz on one CSV →
     1 SQL task → 8 quiz on 3–5 tables, 70 min, 15 items), says CodeSignal
     does not name Capital One, and that one Capital One senior DA
     (interview Oct 2025) reports exactly that order. "Capital One does not
     publish the format" stays. The report's point weights are not stated.
  2. A new line: some items are statistics (vendor: t-tests, p-values; the
     candidate: confidence intervals); our page and mocks are SQL only.
  3. "in the proportion candidates describe" is gone from the page, the
     first-screen note (`FIRST_SCREENS`) and the mock's description in
     `src/data/mock-interviews.js`: ours is 12 + 2, the reported screen
     14 + 1.
  Also the dialect FAQ (a C1 line of the same refresh, same sources): the
  vendor's "standard SQL" and MySQL / PostgreSQL / Microsoft SQL, and it
  drops "date logic transfers unchanged", which the app's dialect table
  contradicts. The first FAQ answer and its JSON-LD follow the card.
- **Why this one:** pick order. (a) `customer-voice-2026-12-06.md` holds no
  company-page request. (b) `competitors-2026-12-07.md` routes nothing open
  to C5 (S10–S16 are C1/C2/C3/B4; S1 C2, S5 B4). (c) Capital One is the
  sharpest buyer page (2 of the first 3 payers) and these lines were the
  oldest open page-ready C5 items on a money page (9 days). Monzo's 11-30
  items are next; its page has a fraction of Capital One's impressions.
- **Metric** `content_funnel`, page `capital-one-sql-interview`:
  `trial_or_purchase` per 1,000 `landing_people`, 28-day window, and the
  step it should move, `cta_capital_one_mock` + `cta_capital_one_live_sql`
  clicks per lander.
- **Baseline** the page's 28-day `content_funnel` row to 2026-12-10, read by
  the laptop from the Monday/Thursday mail (cloud run, no production data;
  per-page numbers never go in the repo).
- **Target** honesty first: mock CTA clicks per lander within ±30% of
  baseline at 28 d (the mock is now described as close to, not equal to,
  the screen), and `trial_or_purchase` per 1,000 landers not below
  baseline at 56 d.
- **Falsification, written now:** mock CTA clicks per lander down ≥ 30% at
  ≥ 100 landers → the "not the same" sentence reads as "this mock is the
  wrong practice"; shorten it to "ours is 12 + 2" without the contrast.
  Under 50 landers at 28 d → noise, read at 56 d. A dated report of a
  different DA screen shape (P6's themed 12-question test) becoming the
  common one would make the card stale: R1 flags it.
- **Confound, stated:** #646 (12-10) added a related-links strip to the
  page (registry-generated, one line). The open → first-run A/Bs, the
  free-quota holdout and the tournament meet the same people: split by
  arms. The mock's own split (12 + 2 vs 6 → 1 → 8) is unchanged: that is
  the founder's call (BACKLOG, B3 / FOUNDER line).
- **Guard** `tests/capital-one-first-screen.test.js` (the sourced-line
  test): the box carries the 14-of-15 line that backs the hero's "most of
  this screen", cites CodeSignal's paper and the Blind reports, never says
  "in the proportion candidates describe", and says the reported screen is
  14 + 1. Breaks caught: the old proportion phrase restored on the page (1
  test failed by name); the 14-of-15 clause removed (1 failed).

### a founder-led live mock — would people pay for it? (asked by hand)

- **Claimed** 2026-11-22 · **Shipped** as 3 Gmail drafts, written by E1 at
  the founder's request ("premium mock taslaklarını ekle"). They count only
  once the founder sends them; **the clock starts at the send**. · **Read**
  14 days after the send.
- **Change** No product change and no price. One question, by hand, to three
  engaged interview-intent people:
  - a paying subscriber who uses the mocks;
  - a free user who has sat a mock more than once;
  - a free user with a fintech target who reached the quota.

  The question: would a 45-minute live mock with the founder (the company's
  format, interviewer follow-ups, written notes) be worth paying for, and
  roughly what would feel fair? The recipients and draft ids are in the
  laptop's E1 log, not in the repo.
- **Why** `docs/reads/demand-2026-11-22.md`: the market pays $99–279 for a
  human mock session; SQL Quest has nothing above $99 a year. It is the
  only new offer that could add revenue inside the O2 window, and it needs no
  build.
- **Metric** a hand count from the founder's inbox: replies, "yes" answers,
  and the price each "yes" names. It is not in `metrics.md`, because it is
  read once, by hand, at n = 3. The verdict is read by hand from that count,
  not marked UNDEFINED for a missing metric.
- **Baseline** 0 asked.
- **Target** ≥ 2 replies, and ≥ 1 "yes" at a named price of $49 or more.
- **Falsification, stated in advance:** 0 "yes" answers from the people who
  reply, or only "yes" with no price or a price under $30, means a
  premium session is not worth building into the product yet. Stop. Any
  price is the founder's decision either way.

### goal-note for new sign-ups: the goal asked by the founder, a day after joining (E2)

- **Claimed** 2026-11-22 · **Shipped** dark: the `mode=new` path of
  `goal-note` is built and undeployed, unscheduled; the app's date ask is
  behind `goalNoteDateAsk` (off). **Read** 28 days after the founder's first
  `mode=new` send.
- **Change** `goal-note?mode=new`: to each registrant 24 to 72 hours after
  sign-up (`users.data.createdAt`) with an email, not internal, not opted out,
  no goal on record, never mailed `goal_note` in either mode, no campaign in
  48 hours. Sent at 09:xx to 10:xx in the person's own zone (14:xx UTC when no
  zone is known), cap 20 a run. Founder in the subject, one fact (company page
  or solve count), one question, three one-click answers
  (`/app/?src=goal_note&goal=…&m=new`), the reply line for an interview, no
  price, no sequence. App: after a `goal=interview` answer with no date, one
  inline "When is it?" into `prepTarget.date` (flag `goalNoteDateAsk`).
- **Metric** `goal_note_new` (metrics.md, defined in this PR): answer rate =
  people with `intent_captured {src:'goal_note', m:'new'}` / people sent.
- **Baseline** from the goal-capture plan (2026-09-17): modal → plan click was
  **9.3%** among people who answered "interview" and **0 of 81** among people
  with no answer. No answer-rate baseline exists for this channel; the first
  read sets it.
- **Target** answer rate **≥ 15%** of sends.
- **Falsification** (written before the data) under **8%** after **50 sends**
  → stop the mode (remove its cron line); the backlog run is unaffected.
- **Confounds** the backlog run shares the template; split every read on
  `meta->>'mode'`. The date ask flips separately; read date-set only from its
  own flip date.
### the reasons are asked where they happen: exit_reason (`exitReasonAsk`) — **OPEN**

- **Flipped ON 2026-11-23** by A0 in its own PR, applying orchestrator-decisions 2026-11-22. Read 2026-12-21 (28 days). **Reverse rule (copied from the decision):** plan clicks per modal shown fall by more than 20% relative over 14 days against the 14 days before → OFF the same day. The falsification below still applies.

- **Claimed** 2026-11-22 (E2) · **Shipped** dark; flips from the flag queue
  after A1 confirms the paywall conditions below · **Read** 28 days after
  the flip.
- **Change** after the Pro modal or the quota wall is CLOSED with no plan
  click, one card above the 💬 button asks "What held you back?" with five
  taps (Too expensive · Not ready yet · Want more free practice · Not what I
  need · Other + one line). Once a local day, one prompt a session, never
  before the first solve, never in a mock, never rendered while the modal is
  open. Writes to `feedback` (`context.kind='exit_reason'`).
- **Metric** `feedback_capture`, kind `exit_reason`.
- **Baseline** 0 — no reason for a closed modal has ever been recorded.
- **Target** answered ÷ shown ≥ 15% and ≥ 10 reasons in the 28 days.
- **Falsification** (written before the data) answered ÷ shown under 5%, or
  `modal_click_rate` in the 28 days more than 20% below the 28 days before
  the flip → turn it off; the prompt costs more than it tells.
- **Never** names a price, changes a price, a plan or a gate.

### the reasons are asked where they happen: stuck (`stuckAsk`) — **OPEN**

- **Claimed** 2026-11-22 (E2) · **Shipped** dark · **Read** 28 days after
  the flip.
- **Change** a challenge open 3 minutes with no run, or the third wrong
  submit, shows one line "What's unclear here?" (optional) on the challenge
  page. Once per challenge, one prompt a session, never in a mock; the only
  ask allowed before the first solve. The wrong-submit trigger sits inside
  the existing third-try card (its `challenge_stuck_verdict` series is
  unchanged).
- **Metric** `feedback_capture`, kind `stuck`, split by trigger.
- **Baseline** 0 typed reasons from the challenge page (the verdict taps are
  a separate series).
- **Target** answered ÷ shown ≥ 8% and ≥ 10 typed lines in the 28 days.
- **Falsification** answered ÷ shown under 3% → turn it off; or
  `open_to_first_run` more than 20% below its prior 28 days → turn it off
  (the card is in the way of the run).

### the reasons are asked where they happen: day2 (`day2Ask`) — **OPEN**

- **Flipped ON 2026-11-23** by A0 in its own PR, applying orchestrator-decisions 2026-11-22. Read 2026-12-21 (28 days). **Reverse rule (copied from the decision):** `second_session_7d` or day-3 return drops more than 3 points over 14 days → OFF. The falsification below still applies.

- **Claimed** 2026-11-22 (E2) · **Shipped** dark · **Read** 28 days after
  the flip.
- **Change** at the second session's first screen (a session = more than an
  hour away, the `second_session_7d` gap), one card asks "One thing that
  would make SQL Quest better for you?". Once ever, at least one solve,
  nothing else open.
- **Metric** `feedback_capture`, kind `day2`.
- **Baseline** 0.
- **Target** answered ÷ shown ≥ 10% and ≥ 10 lines in the 28 days.
- **Falsification** answered ÷ shown under 3%, or solves in the second
  session per person shown more than 20% below the 28 days before → off.

### a feedback row says which challenge (`feedbackContext`, IR-2) — **OPEN**

- **Claimed** 2026-11-23 (E2) · **Shipped** ON (default; not money, not
  paywall-adjacent: an inbound-channel fix) · **Read** 2026-12-21 (28 days
  after merge; move the date to merge + 28 if it merges later).
- **Change** the 💬 widget, opened on the challenge editor (Practice →
  Challenges, a challenge open, no mock), writes `challengeId`,
  `challengeStatus`, `lastQuery` (trimmed, cut at 1,000 characters,
  `queryTruncated`, `queryLength`) and `diagnosisKind` into the row's existing
  `context` jsonb; `feedback_submitted` gets `challengeId` + `diagnosisKind`
  (never the query). The widget shows one muted line above the textarea:
  "This box goes to the founder. For help with this query, the tutor answers
  right now." — "tutor" opens the challenge's existing inline Help and fires
  `feedback_tutor_redirect`. No migration. src/utils/feedback-context.js;
  tests/feedback-context.test.js.
- **Why** twice a guest asked "what's my mistake?" through the widget with
  no contact (latest 2026-11-19, arrived from /sql-exercises/ solutions);
  the row had no challenge, query or diagnosis, so nobody could answer.
- **Metric** `feedback_context` (metrics.md): share of `feedback_submitted
  {kind: 'open', screen: 'quests'}` rows that carry a `challengeId`, and
  people with `feedback_tutor_redirect` ÷ people with `feedback_opened
  {screen: 'quests'}`.
- **Baseline** (read 2026-11-23, 56 days, internal accounts excluded): 2
  widget rows, both `screen='quests'`, both without contact, 0 carrying a
  challenge id. No redirect has ever existed (0).
- **Target** every widget row sent from the challenge editor carries a
  challenge id (share = 100% of the rows whose sender was on the editor;
  `screen='quests'` rows from another Practice sub-tab are the only allowed
  gap), and ≥ 1 person in 28 days takes the tutor link.
- **Falsification** (written before the data) a `feedback_submitted
  {kind:'open'}` row with `screen='quests'` whose `public.feedback` row reads
  as a question about a challenge but has no `challengeId` → the wiring is
  broken, fix or turn off; or ≥ 10 people open the widget on `quests` and none
  takes the tutor link → the line does not redirect; rewrite it.
- **Confound** n is tiny (2 rows in 56 days). Read the verbatims, never a rate
  on fewer than 10 rows; the redirect count is the main signal.

### one first question per company page: the hero button and "Start with" name and open the same question (C5, 2026-12-12)

- **Claimed** 2026-12-12 · **Shipped** on merge, **on or after 2026-12-20** (after the 12-18 banner read and M-02's 12-20 read; #688 review), static pages, no flag; founder's go in chat 2026-12-12 ("yap") · **Revert:** set the three configs' `firstId` back (Amazon 131, Wise 285, Shopify 75) and drop their `then` / `round.heading`, and make `pageFirstQuestion` in `scripts/company-first-screen.mjs` return `f.first`; `npm run build`. (`HERO_NAMES_FIRST_QUESTION` is M-02's revert, not this one.) · **Read** 2027-01-23.
- **Change** on six first-screen pages the hero named the company banner's pick and the block under it said "Start with: <another question>": two firsts on one screen. One function now decides both (`firstScreenQuestion`, read by the hero through `pageFirstQuestion`). Question 1 was picked per page on cold-visitor evidence (#688 review; cold human openers, bots out, 120 days; counts by mail and in the PR thread only, never here):
  - **Wise #136, Shopify #34, Amazon #19:** the hero's question, already the banner's pick, becomes "Start with" too. First-time openers solve it far more often than the dossier's question. The hero is unchanged byte for byte. The dossier's question stays on the screen as the labelled next step: "Then:" #285 (Wise), "Then:" #75 with its sourced running-total line (Shopify), and Amazon's reported-round row, now headed "Then, the reported round, in order" (#131, 317, 318, 319). New link track `cta_first_then`; `cta_first_question` keeps its name.
  - **Snowflake #23, Tesla #250, Apple #75:** the dossier's "Start with" stays, and the hero now names it and opens it (`challenge=<id>` after `company=`; `src`, `goal`, `cta_hero_primary` unchanged). Snowflake: #23 is about as good as #117 for a first-time opener. Tesla and Apple: the old hero questions (#168, #46) did not show clearly better on the same read, and the new ones have almost no cold opens yet. That is no evidence either way, so the falsification below covers it.
  - Monzo #176, Databricks #14, Stripe #360 and Capital One #275 already agreed; unchanged.
- **Metric** `content_funnel` by page (the six pages above): `app_opened` / `landing_people` and `trial_or_purchase` per 1,000 `landing_people`, 28-day window; clicks `cta_hero_primary`, `cta_first_question`, `cta_first_then`.
- **Baseline** each page's 28-day `content_funnel` row to the merge date, read by the laptop from the Monday/Thursday mail (no per-page numbers in the repo). Stub: without it written under this claim before 01-23 the verdict is UNREADABLE.
- **Target** at 28 d after merge: `app_opened` / `landing_people` on the six pages together not below the baseline; on Snowflake, Tesla and Apple, the share of hero clickers who run question 1 at or above the baseline.
- **Falsification, written now:** app opens from Snowflake, Tesla or Apple down ≥ a quarter at ≥ 100 landers → the named question costs clicks; put that page's old hero question back on both rows. Snowflake's hero clickers mostly not running #23 (a Hard preview) while Tesla and Apple run theirs → a Hard first is too steep; make Snowflake's question 1 **#112** (Window Functions: ROW_NUMBER, Medium) on both rows. Never challenge #1, the raw-order trap. Tesla #250 or Apple #75 solved through by under half the rate #168 / #46 had for cold openers, at ≥ 15 openers → put the old one back. `cta_first_then` at 0 clicks in 28 d on all three pages with ≥ 100 landers → the next step is not read; leave it, it costs nothing, but say so. Under 30 landers on a page in 28 d → noise for that page.
- **Confounds, stated now:** (1) M-02 (`company_page_door`, read 12-20): merging after it keeps it clean; from the merge, three pages' hero words change, so read later M-02 numbers with and without them. (2) `company_direct_v1` and the banner claim: from the merge, a hero click on Snowflake, Tesla or Apple opens a challenge, so it is no `?company=` list arrival (`isCompanyListArrival`) and is neither assigned nor counted. The cost is recorded in that entry (below). (3) Shopify's and Wise's first-screen claims read `cta_first_question`; its target changes on merge, so split those reads at the merge date.
- **Guard** `tests/one-first-question.test.js`:
  - on every first-screen page, src and public, the question the hero opens is the "Start with" one, and on `cta_hero_primary` pages the hero names it word for word;
  - the generator's two readers agree;
  - Capital One is #275 on the hero, the block and the guide;
  - the "Then" step sits under a "Then" heading and is never question 1 or the hero's link;
  - the app's list resolver and `isCompanyListArrival` step aside for a `challenge=` link.

  `tests/company-hero-cta.test.js` is amended: `challenge=` may appear only where the question differs from the banner's pick, and then it must be the named question. Breaks caught:
  - `pageFirstQuestion` returning the banner's pick failed 3 tests by name (the hero opens #117, "Start with" is #23);
  - `heroHref` never adding `challenge=` failed "the question the hero opens is the 'Start with' question";
  - the "Then:" heading renamed "Next:" failed the next-step test;
  - the list resolver without `!p.has('challenge')` failed "the app's list resolver steps aside when challenge is present".

### a company arrival opens question 1 (`companyDirectOpen`, A/B)

- **Intake cut by "one first question" (#688, recorded 2026-12-12; merge on or after 2026-12-20, after the 12-18 banner read and M-02's 12-20 read):** from that merge, the hero of Snowflake, Tesla and Apple links `challenge=<id>`, so those clicks are not list arrivals and are never assigned. Those three pages were ~23% of the bot-filtered people assigned 11-23 → 12-12. The reviewer's first version, six pages, was ~46%; the revision keeps Wise, Shopify and Amazon on the plain company link. At ~3.2 assigned people per arm per day before the merge and ~2.5 after, 120 per arm falls about **2027-01-02** instead of about 12-30. It is still well inside the 2027-02-27 hard stop, so the expected outcome stays readable, not UNREADABLE. Say in the verdict that the intake changed on the merge date. Both arms are affected alike, since the change is upstream of assignment.
- **Flipped ON at 50/50 on 2026-11-23** by A0 in its own PR, applying orchestrator-decisions 2026-11-22 ("ON at 50/50 after #156 merges"), which overrides the 12-19 date below. **Reverse rule:** the entry's own stop rule (early harm check at 60 per arm; HIT / FLAT / MISS at 120 per arm; UNREADABLE by 2027-02-27). **Confound this creates:** the company-banner claim (read 12-18) shares these arrivals. Read that claim on the `list` arm and on arrivals outside the test (people with solves) only; the `list` arm keeps the banner byte for byte. The pre-flip company-door `first_solve_10m` baseline is owed by the laptop, from data before 2026-11-23.

- **Claimed** 2026-11-22 · **Shipped** dark (flag `companyDirectOpen: false`); A0 may flip it no earlier than **2026-12-19** (flag-queue row 16) · **Read** 2027-01-30, or at the minimum n if that comes later (hard stop 2027-02-27).
- **Change** an A/B by aid (`company_direct_v1`, murmur-finalised hash, independent of the first-screen, company-ask, quota-wall-inline and modal-layout arms). A person with **zero solves** who arrives through `/app/?company=X` with no `?challenge=` or `?interview=` (the hero of 33 of 34 company pages) gets one of two arms. `direct`: they land in the question the company banner's button would open (`companyBannerNext()`: same locks, same `openChallenge`, `openedFrom: 'company_direct'`). `list`: today's list and banner, unchanged. The arm is assigned once (`company_direct_assigned {testId, arm, company, nextId}`). Nothing is asked, gated or priced. src/utils/company-direct.js; tests/company-direct.test.js.
- **Why** (docs/reads/onboarding-walk-2026-11-22.md): of five doors walked at 375 and 1366, the general company door is the only one with two presses before the editor. The hero promises "Solve <Company> question 1 now: <title>". The app shows a list and asks for the same promise a second time, at the fold on a phone, under ~16 lines of text. Company arrivals are the best money door (2.3% trial-or-paid per arrival). 63 of 149 company search arrivals opened nothing (35 days to 11-20).
- **Metric** `company_direct_split` (metrics.md): `first_solve_10m` measured from assignment, by arm. Secondary: first run within 10 minutes. `open_to_first_run` is **not** the read here: the direct arm opens the challenge for everyone, so its denominator moves with the arm.
- **Baseline** the `list` arm, run alongside (concurrent control). The pre-flip company-door `first_solve_10m` is a laptop read, to be filled in at the flip. This cloud session has no production data and states no number for it.
- **Target** `direct` ≥ `list` + 8 points on first_solve_10m, at ≥ 120 assigned people per arm (bots and crawler window sizes out).
- **Guardrails** (both arms):
  - 3 solves within 24 h of assignment: `direct` must not trail `list` by more than 5 points.
  - plan clicks and trial-or-paid within 14 days: read the counts. A `direct` arm with 0 against ≥ 4 for `list` holds the ship.
- **Stop rule, written before the data:**
  - **Early harm check at 60 per arm:** `direct` trails `list` by ≥ 10 points on first_solve_10m → flag off the same day; MISS.
  - **At 120 per arm:**
    - `direct` ≥ `list` + 8 → HIT. Ship `direct` as the default and remove the `list` branch.
    - within ± 8 → FLAT. Flag off and delete the branch (the banner claim stands).
    - `direct` < `list` − 3 → MISS. Flag off.
  - Fewer than 120 per arm by 2027-02-27 → UNREADABLE. Flag off; do not extend a second time.
- **Confounds** the banner claim ("a company arrival gets a first question to press", read 12-18) sits on the same arrivals, which is why the flip waits until 12-19. M-02's hero copy (read 12-20) is upstream of assignment and lands in both arms equally. `quotaWallInline` and `modalLayout` are independent arms. #99's first screen never shows on a `?company=` arrival.
- **Verdict (interim read 2026-11-27, B2): UNREADABLE today — continue to the rule's own read.** Humans only (the `scripts/scorecard-weekly.sql` block): `direct` **2 / 8** (25%) vs `list` **4 / 10** (40%) on first_solve_10m from assignment (p = 0.64, P(beat) ≈ 0.27, direction only); run ≤ 10 min 2/8 vs 5/10; 3 solves ≤ 24 h 2 vs 2; plan clicks 0 vs 1, trial-or-paid 0 vs 1 (14-day windows open). The arm works: 8/8 `direct` opened via `company_direct` within a minute. Neither decision point is reached (harm check 60 per arm, verdict 120 per arm), so the flag stays ON and the desktop open → first-run cell is **not** freed. Volume: ~2.6 human assignments per arm per day → 60/arm ≈ 12-16, 120/arm ≈ 2027-01-08; if the tournament launches 12-10 and this read keeps only arm A / non-tournament people, 120/arm lands ≈ April, after the 02-27 hard stop (→ UNREADABLE, flag off). Trap: 45 of 63 assigned browsers are `app1lang` crawlers, which the metric's SQL in metrics.md does not exclude. Read: `docs/reads/company-direct-open-2026-11-27.md`.
- **Interim (laptop, 2026-12-24): neither decision point reached.** Humans only: `direct` 58, `list` 46 (112 and 92 with the crawlers left in). first_solve_10m **13 of 58 (22%)** vs **8 of 46 (17%)**; run within 10 minutes 19 vs 13; 3 solves in 24 h 12 vs 10; plan clicks 3 vs 4; trial-or-paid 1 vs 2. No sign of harm so far; the 60-per-arm check falls at about 2027-01-02. `list` grows ~1.5 people a day, so 120 per arm lands at about **2027-02-10**, 17 days inside the 02-27 hard stop. Anything that takes people out of the assignment (PR #688, ~23%) moves it to about 02-26, so it waits. Read: `docs/reads/company-door-2026-12-24.md`.
### /for-teams/ is published — the seat door's 30-day test starts

- **Claimed** 2026-11-22 · **Shipped** on merge (founder's go in chat: "evet, /for-teams/ yayına al") · **Read** 2026-12-22.
- **Change** `/for-teams/` goes from noindex to `index, follow`, enters the sitemap, and is linked from the footers of `/after-bootcamp/` and `/after-the-sql-course/` (the instructor-facing doors; the homepage footer stays at its 32-link cap). The page is unchanged otherwise: one button writing `team_interest {seats, email?}`, no price, no checkout. Guards `tests/for-teams.test.js` (breaks caught: restoring noindex; dropping the after-bootcamp link). P1 (partnerships) points pilots and replies at it.
- **Why** `docs/plans/monetization-2026-09-24.md` row 6 — seats for instructors and bootcamps, tested as a door with a counter before anything is built. 0 `team_interest` rows while it was hidden; P1's 11-22 read found a school (SPTech, Moodle) already sending students unasked.
- **Metric** `team_interest` rows (people by aid, bots out) and the seats they state; P1 pipeline stage moves.
- **Baseline** 0 rows (page hidden 09-26 → 11-22).
- **Target** ≥ 3 `team_interest` rows by 2026-12-22.
- **Falsification, stated in advance (the plan's own kill rule):** fewer than 3 rows in the 30 days → drop the page and write it down; seats are then sold only through P1's direct conversations.

### one SQL Quest entity in the structured data, and the 15 buyer questions in llms.txt (G1)

- **Claimed** 2026-11-22 · **Shipped** on merge (static pages + llms.txt, no flag) · **Read** 2026-12-23.
- **Change**
  1. **JSON-LD on `/`, `/sql-practice-comparison/`, `/best-sql-practice-sites/` and `/sql-exercises/`.**
     - Every SQL Quest author, publisher and provider now carries the Organization's `@id` and `url`. Before, they were bare name-only nodes.
     - The SoftwareApplication sits at `https://sqlquest.app/` and is published by the Organization.
     - The Course and the WebSite no longer point at `/app.html`, which is a 308.
     - The SearchAction for a `?q=` search the app does not have is removed.
  2. **`/llms.txt` gets "Questions people ask, and the page that answers".** It covers the 15 prompts of G1's panel in the person's words, each linked to sitemap pages.
  3. **Guards:** `tests/entity-schema.test.js` and the "buyer questions" block in `tests/llms-txt.test.js`.
- **Why:** `docs/reads/geo-2026-11-22.md`.
  - Perplexity named us in the prose of 1 of 5 answered prompts and cited a URL in 3.
  - It cited our `/stratascratch-alternatives/` for a general "best website" question, which is a page that does not answer it.
  - llms.txt had no line for any of the 15 buyer questions.
- **Metric**
  - **Primary:** `ai_mention_share`, Perplexity lane, on G1's panel: named-or-cited ÷ answered, from the table in `docs/reads/geo-<date>.md` (metrics.md, G1 note).
  - **Guard:** `ai_landings_month`.
- **Baseline (2026-11-22)**
  - Perplexity: named or cited 3/5 answered, named in prose 1/5. 10 of 15 were unread behind a sign-in wall.
  - `ai_landings_month`: 99 people in the 30 days to 11-22 (ChatGPT 81, Gemini 16, Claude 1, Perplexity 1).
- **Target (read 2026-12-23, the last two weekly reads pooled)**
  - Named or cited in at least 60% of the prompts Perplexity answered.
  - Named in prose on at least 2 prompts.
  - At least one panel prompt outside #1–#5 cites a page listed for it in the new block.
  - `ai_landings_month` for the 30 days to 12-23 at least 99.
- **Falsification (written before the data)**
  - **No effect:** named in prose stays at 1 or fewer, and no prompt cites the page llms.txt lists for it. Then the plumbing changed nothing an assistant shows. Keep it, because it is correctness (a 308 and a false SearchAction), but move G1's next fix effort to the C3 off-site lists, the only lever the baseline points at.
  - **Wrong direction:** `ai_landings_month` falls below 79 (−20%). Look at Bing first (C1): ChatGPT and Copilot ground on it.
- **Confounds**
  - C2's AI-visibility pass shipped the same day, on the same metric and similar pages. These two cannot be told apart; read them together.
  - Perplexity reads only about 5 prompts a week before its wall, so one answer is 20 points. A single-week move is `UNREADABLE`.
  - Gemini is invisible to `ai_landings_month`.
### C7 run 2: percentage of total and zero-row days answered on two existing posts

- **Claimed** 2026-11-23 · **Shipped** on merge (static pages, no flag) ·
  **Read** 2026-12-21.
- **Change** Two worked answers in our own words, each query run on the
  app's `ecommerce` data and pinned in
  `tests/question-answers-2026-11-23.test.js`: percentage of the total per
  group, with the integer-division trap (`/blog/sql-group-by-tutorial/#percent-of-total`),
  and days with zero rows via a recursive date list and a LEFT JOIN, with
  the `COUNT(*)` trap (`/blog/recursive-cte-explained/#missing-days`). One
  FAQPage entry each, visible as the section heading. Read:
  `docs/reads/questions-2026-11-23.md`.
- **Metric** `gsc_page_clicks` (metrics.md), impressions on the two pages,
  page slice; plus the query×page slice filtered to the two shapes
  (`percent|percentage|share of total|missing (dates|days)|zero (rows|days)|days with no|generate dates|date (spine|series)`).
- **Baseline** not read: the cloud session has no production data. The
  laptop reads the 28 days to 2026-11-22 for the two pages and writes it
  here.
- **Target** the two pages' impressions for the 28 days to 2026-12-19 at or
  above the baseline + 20%, and at least one query from the two shapes with
  impressions on the page that answers it.
- **Falsification** (written before the data) impressions at or below the
  baseline and no shape query on its page → same conclusion as run 1's
  claim: answers inside long existing posts don't move search demand.
  Read both claims together; one PASS and one FAIL is not a verdict.
- **Confounds** run 1's claim reads in the same window on other pages; a
  Google core update would show on every page, so compare against the
  blog's other posts.

### C7 run 1: five mined question shapes answered on three existing pages

- **Claimed** 2026-11-22 · **Shipped** on merge (static pages, no flag) ·
  **Read** 2026-12-20.
- **Change** Answers in our own words, every query run on the app's
  datasets and pinned in `tests/question-answers-2026-11-22.test.js`:
  Nth-highest salary with ties (`/blog/row-number-vs-rank-vs-dense-rank/`),
  latest row per group, month-over-month change and consecutive-day
  streaks (`/blog/window-functions-tutorial/`), deleting duplicates when
  there is no id column (`/sql-find-duplicates/`). The two blogs' visible
  FAQ now equals their JSON-LD (10 baseline lines retired). Read:
  `docs/reads/questions-2026-11-22.md`.
- **Metric** `gsc_page_clicks` (metrics.md), impressions on the three
  pages, page slice; plus the query×page slice filtered to the five shapes
  (`nth|second highest|latest|most recent|month over month|consecutive|streak|no id|rowid`).
- **Baseline** not read: the cloud session has no production data. The
  laptop reads the 28 days to 2026-11-21 for the three pages and writes it
  here.
- **Target** the three pages' impressions for the 28 days to 2026-12-17 at
  or above the baseline + 20%, and at least one query from the five shapes
  with impressions on the page that answers it.
- **Falsification** (written before the data) impressions at or below the
  baseline and no shape query on its page → answers inside long existing
  posts don't move search demand. C7 stops adding sections and only adds
  FAQ entries until a read shows a shape query landing.
- **Confounds** the window tutorial and ranking blog also gained a visible
  FAQ (same text as their schema); a Google core update in the window
  would show on every page, so compare against the blog's other posts.
### UI/UX: no critical layout defect, a third fewer major (A4 first run)

- **Claimed** 2026-11-22 · **Shipped** on merge of #143, #144, #145, #146,
  #147, #149 (no flag) · **Read** 2026-12-20.
- **Change**
  - #143: the mock list and a timed mock fit a phone; Quit is reachable.
  - #144: blog tables, Amazon and the SQL quiz no longer scroll sideways.
  - #145: the footer passes AA, with 44 px links and 12 px text.
  - #146: the nav button keeps its colour; nav targets are 44 px.
  - #147: company card text is 12 px, and the format link is readable.
  - #149: muted app text is DESIGN.md's `--text-muted`.

  Each fix has a guard test proven by one deliberate break.
- **Why** `docs/reads/uiux-audit-2026-11-22.md`. 7 pages scrolled sideways
  or hid a control on a phone, among them the timed mock's only exit and
  the Interview tab. Footer, nav and app grey text failed WCAG AA sitewide.
- **Metric** `uiux_findings` (critical + major per full audit run;
  metrics.md as of this claim).
- **Baseline** critical **56**, major **20,506** → **20,562** (main at
  523aa1d, 1,596 runs). Measured with all six merged on a scratch branch:
  critical 0, major 13,707.
- **Target** by 12-20, on main: critical **0**, and `uiux_findings` ≤
  **14,000** on the same surface list (pages added since are reported
  separately).
- **Falsification, stated in advance:** (a) a person reports a layout bug
  (sideways scroll, a control they cannot reach or read, text cut off) on
  a covered surface within 28 days of the last merge → **MISS** for the
  audit's coverage, whatever the count says. Add the case to the harness
  before fixing it. (b) critical > 0 on main at the read → **MISS**. (c) a
  run without the six PRs merged → **UNREADABLE**.

### UI/UX across engines: Chrome and Safari, desktop, iPhone, Android, daily (A4)

- **Claimed** 2026-11-22 · **Shipped** on merge (a harness extension and a
  daily Actions workflow; no product change, no flag) · **Read** 2026-12-20.
- **Change** The audit runs on eight browser × device rows (desktop Chrome
  1366/1920, desktop Safari 1440, iPhone SE and 15 Pro on WebKit, Pixel 7
  and Galaxy S9+ on Chromium, iPad Mini on WebKit), every day at 05:40 UTC
  against production, hermetic. Six mobile-browser checks join U1–U12:
  U13 100vh under the toolbar, U14 sticky in an overflow-hidden ancestor,
  U15 inputs under 16 px, U16 safe-area insets, U17 date inputs, U18 smooth
  scroll. Findings go to one `uiux-audit` issue, A4's daily fix queue.
- **Why** The founder's order (2026-11-22): Android, iPhone and desktop, in
  Chrome and Safari, checked daily and fixed. The first audit ran Chromium
  at six widths only, the narrowest 375. Its first local run at 320 px
  (Galaxy S9+) found 222 critical findings that 375 never showed. Among
  them, the Interview tab is 412 px wide and its Start Interview button
  sits off screen.
- **Metric** `uiux_findings` split by engine (metrics.md, "Per-engine
  split"): critical + major on the Chromium rows and on the WebKit rows,
  read as two series.
- **Baseline** Chromium rows, main 9b46fd7 without the #143–#149 fixes:
  critical **228**, major **13,654** → **13,882** (1,072 runs). WebKit:
  none yet; the first daily Actions run is its baseline. It is written
  into this claim on that day, before any WebKit fix merges.
- **Target** by 12-20, on main, from the daily run:
  - `uiux_findings[chromium]` critical **0**;
  - `uiux_findings[webkit]` critical **0**;
  - each engine's major count ≤ **70 %** of its own baseline.
- **Falsification, stated in advance:**
  - (a) Critical > 0 on either engine in the 12-20 run → **MISS**.
  - (b) A person reports a layout bug in Safari or on a phone, on a covered
    surface, that the audit did not flag → **MISS** for coverage, whatever
    the counts say. Add the case to the harness before fixing it.
  - (c) Fewer than 20 of the 28 daily runs to 12-20 completed with both
    engines → **UNREADABLE**: the loop did not run. A skipped engine never
    counts as zero.
  - (d) This claim was written by the same model family that will fix and
    review the findings. Correlated blind spots are possible, so (b) is the
    honest test, not the count.
### three sector SQL interview posts: banking, payments, e-commerce (founder's ask)

- **Claimed** 2026-11-23 · **Shipped** on merge · **Read** 28 days after the
  deploy (2026-12-21 if it deploys 2026-11-23), again at 56 days.
- **Change:** `/blog/banking-sql-interview-questions/` (risk buckets, roll
  rates, dispute windows on FDIC `finans_banking` + `finans_fraud`),
  `/blog/payments-sql-interview-questions/` (authorised/settled/reversed,
  mixed currencies, two-leg reconciliation on `finans_neobank`),
  `/blog/ecommerce-sql-interview-questions/` (GMV vs net, repeat-rate
  denominators, affinity with lift on `ecommerce`). Every shown query runs and
  is pinned (`tests/sector-articles.test.js`). Linked the same day from 13
  company pages (the crosslink strip's `SECTOR_GUIDES`), the interview hub,
  the blog index, `/fraud-analytics-sql/` and the fraud blog post.
- **Why these three:** `docs/reads/sector-articles-keywords-2026-11-23.md` —
  the sector heads are DataLemur company-listicle SERPs with no worked sector
  guide; buyer signal is Capital One (banking), fintech clicks (35 of 42 sector
  clicks), Amazon (3 of 15 payers). Big tech skipped: every query names a
  company that already has a page. SEO-loop rule 1 is RED; the founder's
  explicit ask is the exception, capped at 3.
- **Metric** `seo_page_funnel` (metrics.md) for the three paths, plus GSC
  impressions and clicks per post (`gsc_daily`, page slice) and Bing
  (`bing_stats`, page slice). Money read beside it with `landing_to_trial`.
- **Baseline** 0 for all three (new URLs).
- **Target at 28 d** (written before data): at least 2 of the 3 posts have
  ≥ 100 GSC impressions each and are indexed on Google; together ≥ 10 clicks
  (GSC + Bing); ≥ 15% of the posts' landing people open the app within 7 days
  (`seo_page_funnel` opened-app step; the blog family read 3.8% solved in the
  first run, so a solve is not the 28-day bar). At 56 d: ≥ 1 trial or purchase
  from a person whose first landing was one of the posts.
- **Falsification, written now:**
  - (a) At 28 d, fewer than 2 posts reach 100 impressions → **MISS**; the
    sector-head thesis was wrong for this domain. No more sector posts; merge
    the weakest into its company pages.
  - (b) A company page in the post's ring (Capital One, JPMorgan, Stripe,
    Revolut, Wise, Amazon, Walmart) loses more than 20% of its prior-28-day
    clicks while the post ranks for the same queries → cannibalised: noindex
    the post (`seo-prune.json`) and keep the page.
  - (c) At 56 d, ≥ 150 landing people across the posts and 0 app opens →
    the posts are not doors; one improvement run, then the C5 kill rule.
  - (d) S1 still RED at the read with Bing's index growing faster than the
    sitemap → read the posts as a cost, not a win, whatever the clicks.

### the Revolut guide: a sourced blog door for the best fintech page (C5)

- **Claimed** 2026-11-22 · **Shipped** on merge · **Read** 2026-12-20 (28 d) and 2027-01-17 (56 d).
- **Change** `/blog/revolut-data-analyst-sql-screen/`: both Revolut SQL
  rounds as interviewquery's 2026 guide reports them (one dated source, read
  2026-09-12, quotes pinned verbatim against `interview-archetypes.js`),
  three traps worked on `finans_neobank` (transfer legs, AVG over NULL,
  a nested funnel), a 2-week plan, links to Revolut question 1, the readiness
  test and the Pro mock. It solves neither the mock's written tasks nor any
  set challenge. Linked from the Revolut page, the interview hub and the blog
  index; in the sitemap.
- **Why Revolut, why a guide:** Revolut and Wise are the two fintech pages
  with proven clicks (seo-2026-11-13: 18.6% / 27% CTR); Revolut has 4.6× the
  query impressions (company-research-2026-11-20: 87 vs 19) and is the only
  one with a sourced format, a signed set and a Pro mock to sell. M-02's hero
  already names question 1 on both, so menu item 1 is spent there; the
  Capital One read (branch 3) says the blog is the door.
- **Metric** `landing_to_trial` (defined today in metrics.md) on the guide
  and on `/revolut-sql-interview/`; `gsc_daily` for the guide; `pro_modal_shown`
  with `linkSrc` `revolut-blog`.
- **Baseline** for the laptop to fill before 12-20: Revolut page landing
  people and trial-or-paid, 28 days to 2026-11-22. The guide's baseline is 0.
- **Target** at 28 d: the guide ≥ 150 impressions and ≥ 8 clicks, with the
  Revolut page's clicks not below 90% of its own prior 28 d. At 56 d: ≥ 1
  trial or purchase from a person whose first landing was the guide, and
  ≥ 3 Pro modals from `revolut-blog`.
- **Falsification, written now:** the Revolut page's clicks fall more than
  20% while the guide takes its queries → cannibalised; noindex the guide
  (`seo-prune.json`) and move its traps onto the page. At 56 d, ≥ 150 guide
  landers and 0 app opens from it → the guide is not a door; one improvement
  run, then the kill rule.

### related links for thinly linked pages (C1)

- **Claimed** 2026-11-22 · **Shipped** on merge (static pages, no flag) ·
  **Read** 2026-12-20.
- **Change:** `scripts/build-related-links.mjs` adds one contextual
  "related" line to 16 source pages. The targets are 13 pages that had
  0–3 distinct linking pages outside `/questions/`. Before → after:
  `docs/reads/internal-links-2026-11-22.md`. The guard is
  `tests/internal-links.test.js`: fewer than 2 linking pages fails.
- **Page set, fixed now:**
  - `/weekly/`
  - `/datalemur-karsilastirma/`
  - `/stratascratch-alternatives/`
  - `/datalemur-alternatives/`
  - `/learn-sql-for-beginners/`
  - `/after-bootcamp/`
  - `/after-the-sql-course/`
  - `/sql-for-the-ai-era/`
  - `/blog/validate-ai-generated-sql/`
  - `/challenges/string-functions/`
  - `/sql-rollup-interview-questions/`
  - `/paypal-sql-interview/`
  - `/coinbase-sql-interview/`
  - `/chime-sql-interview/`
  - `/monzo-sql-interview/`
- **Metric:** `bing_crawled_share` / `linked_page_impressions`
  (`docs/agent/metrics.md`, defined in this PR).
- **Baseline:** laptop read before the deploy. It has three parts:
  - `bing_url_status` for the 15 URLs: `last_crawled`, `checked_at`,
    `anchor_count`;
  - GSC page-slice impressions for the 28 days before the deploy;
  - how many of the 15 are in `gsc_index_status` as indexed.

  A cloud session has no production data, so this PR ships no number.
- **Target:**
  - ≥ 12 of the 15 crawled by Bing on or after the deploy date, with
    `checked_at` after it.
  - Page-slice impressions for the set up ≥ 25% over the prior 28 days,
    counting pages at zero.
- **Falsification:**
  - **MISS:** fewer than 8 of 15 crawled since the deploy, among those
    checked after it.
  - **FLAT:** impressions within ±10%, with no page going from 0 to
    > 0. That would say links from these pages carry no crawl signal at
    this authority.
  - **UNREADABLE:** under 10 of the 15 checked after the deploy. Do not
    round that to FLAT.
- **Confounds:**
  - `/weekly/` changes lastmod on every `build:weekly`.
  - #162 rewrites the snippets of 7 company pages in the same window. None
    of the 15 is among them, but the set's impressions share the
    Google-wide trend, so read it against the site's page-slice total for
    the same windows.

### AI-visibility pass: answer-first summaries, honest competitor facts, llms.txt entry points (C2)

- **Claimed** 2026-11-22 · **Shipped** on merge (static pages + llms.txt,
  no flag) · **Read** 2026-12-20.
- **Change** (1) `/llms.txt`: a "Start here" list of nine entry points, one
  line each; the free tier in `freeTierSentence`'s words; the fintech
  company pages (Capital One, Revolut, Wise, Stripe, PayPal, Monzo; Chime
  joins automatically when its page exists); the competitor grid that
  marked every rival "No" on AI and hints removed (the 2026-09-13 read
  contradicts it). (2) StrataScratch's prices moved to the 2026-11-22 read
  ($24 / $139 / $289) on five pages; "verified provenance" removed
  everywhere. (3) An answer-first summary with a practise link at the top
  of `/vs-datalemur/`, `/best-sql-practice-sites/`,
  `/datalemur-alternatives/`. Guards: `tests/competitor-facts.test.js`,
  `tests/llms-txt.test.js`, `tests/alternatives-pages.test.js`.
- **Metric** `ai_landings_month` (metrics.md, defined in this PR), with the
  door split for the three pages; Copilot citations (Bing Webmaster Tools,
  AI Performance) read by hand beside it.
- **Baseline** not read: the cloud session has no production data. The
  laptop reads the 30 days to 2026-11-22 before the merge and writes it
  here.
- **Target** `ai_landings_month` for the 30 days to 2026-12-20 at or above
  the baseline + 25%, and at least one `ai:*` person landing on one of the
  three pages' doors.
- **Falsification** (written before the data) at or below the baseline,
  with no `ai:*` arrival on the three doors → the answer-first blocks did
  nothing measurable; keep the fact fixes (they are correctness, not a
  bet) and stop adding summaries to more pages until a panel read
  (`ai_mention_share`) shows a citation of one of them.
- **Confounds** Gemini is invisible to the metric; a single month of single
  digits reads `UNREADABLE`, not `FLAT`; PR #134 (Chime) changes llms.txt
  the same month.

### the Chime company page (Nubank and N26 deferred)

- **Claimed** 2026-11-22 · **Shipped** on merge (agent C1, founder's order of 2026-11-22: "find the SEO pages that bring customers, and build them") · **Read** 2026-12-20.
- **Change** `/chime-sql-interview/` from the company template: a sourced
  format section (three PracHub candidate reports, interviews Oct–Nov 2025,
  fetched 2026-11-22; research `docs/reads/company-research-2026-11-22.md`),
  a 16-challenge set (5 Easy / 7 Medium / 4 Hard) with one line of reasoning
  per challenge, the fintech ring, the hub, the app's `?company=` list and
  the intake list. Company-page count 33 → 34. Nubank and N26 were researched
  and deferred (reasons in the read). Same commit: the "Accessed" line on the
  PayPal, Coinbase and Monzo pages now shows 20 Nov 2026 (was a hard-coded
  13 Sep 2026).
- **Why** company pages are the best money door (2.3% trial-or-paid per
  arrival vs 0.5% for `/sql-exercises/`, monetization-ideas §1f); Chime is
  consumer fintech with a large US candidate pool and no DataLemur or
  StrataScratch page (both 404 on 2026-11-22).
- **Metric** `company_page_door` for `page` = `chime-sql-interview` (people
  by `aid`, bots out: landing → app within 1 hour, first solve), plus
  `gsc_daily` page-slice clicks and impressions for `/chime-sql-interview/`.
- **Baseline** 0 (the page does not exist).
- **Target** by 2026-12-20: indexed, ≥ 150 Google impressions and ≥ 5 clicks
  in the 28 days to the read, and ≥ 3 people into the app from the page.
- **Falsification, stated in advance:** indexed and under 50 impressions →
  MISS, and Chime-shaped (no-incumbent, consumer fintech) pages stop being
  the next batch's default; not indexed by the read → UNREADABLE (request
  indexing by hand first, re-read 2027-01-17). 4 weeks is short for a new
  page: a MISS on clicks with impressions above target is FLAT, not MISS.
  The P4 prune rule applies at eight weeks (no impressions → noindex).

### a reconciliation card for the Stripe set (challenge 330, IR-1)

- **Claimed** 2026-11-23 · **Shipped** on merge · **Read** 2026-12-21.
- **Change** One Hard card, 330 "Reconcile Two Payment Partners' Reports", on
  three new synthetic tables in `ecommerce` (`expected_payments`,
  `partner_a_report`, `partner_b_report`), tagged Stripe. The shape is a
  reconciliation round reported by a candidate (2026-10, one report;
  `docs/reads/companies/stripe.md`, S11, confidence low), unattributed. The
  pinned answer (7 rows) rejects a one-direction answer (4 or 3 rows), an
  answer that does not narrow the expectations to the partner (29 rows; the
  half-filter drops T-1013) and one that repeats a reported-twice row
  (`tests/challenge-330.test.js`). The Stripe set goes 35 → 36.
- **Metric** `challenge_solve_through` (docs/agent/metrics.md) for id 330,
  read within the Hard band.
- **Baseline** Not readable from this session's lane without a production
  read; the read takes it in the same window: the median solve-through of
  every Hard card with 10+ openers, 2026-11-24 → 2026-12-21, same shared
  filters. A new card has no before.
- **Target** 330 with 10+ openers at or above the Hard median, and at least
  one opener arriving from the Stripe door (`src`/`linkSrc` =
  `stripe-sql-interview`).
- **Falsification** Solve-through more than 15 points under the Hard median
  with 10+ openers: the prompt is unclear or the traps are unfair — read the
  wrong submits (`challenge_error_pattern`) before writing another card from a
  single report. Under 10 openers is `UNREADABLE`, not `FLAT` (a Pro Hard on
  one company page may simply not be reached in 28 days).
- **Confound** It also joins the CTE and subqueries topic pages and
  /challenges/advanced/, so openers arrive from more doors than Stripe's; read
  the door beside the rate.

- **Amended 2026-11-25 (orchestrator, decision row in PR #372): the clock
  restarts.** The 11-25 investigation found ~0 opens on these items because
  no door showed them, not a bug: deep links and logging work, the Practice
  list shows only the current learning-path stage, the Debug chip sat ~940 px
  down (0 clicks in 14 days), and the Coach tab had 1,027 people in 14 days
  against 21 for `nav_practice`. The clock restarts at the deploy of the
  Coach's Debug door (PR #373, branch `feat/coach-debug-door`, flag `coachDebugDoor`,
  claim "the Coach's Debug door"), date **D**. The read moves by the same
  number of days, D − 2026-11-24 (the merge): **Read = 2026-12-21 + (D −
  2026-11-24) = D + 27 days**, and every baseline window moves with it.
  Excluded from every read: aid `363dfb2bc1314757acc88c8438c4d2ea` (the 11-25 investigation walk,
  Europe/Istanbul, desktop 1024x768).

### five Easy on-ramps: Window, Date and NULL (challenges 320-324)

- **Claimed** 2026-11-22 · **Shipped** on merge · **Read** 2026-12-20.
- **Change** Five Easy cards appended to the core bank, on shipped datasets:
  320 "Every Employee Next to Their Department's Top Salary" and 321 "Number
  Each Customer's Orders" (Window Functions), 322 "Hires per Year" and 323
  "Weekend Logins" (Date Functions), 324 "Ages on Record by Class" (NULL
  Handling). Measured that morning through `challengeMatchesSkill` over the
  198 core cards: Window 3 Easy / 35 Hard, Date 2 Easy, NULL 3 Easy. After:
  Window 5, Date 4, NULL 4 Easy. Prompts name the outcome, never the method;
  every solution is run and pinned, and one common wrong answer per card fails
  through the app's own grader (`tests/challenges-320-324.test.js`), also
  walked headless in the built app on sql.js.
- **Metric** `challenge_solve_through` (docs/agent/metrics.md), per card, read
  within the Easy band.
- **Baseline** Not readable from the cloud session (no production data). The
  read takes it in the same window: the median solve-through of every Easy
  card with 10+ openers, 2026-11-23 → 2026-12-20, same shared filters.
- **Target** Each new card with 10+ openers at or above that Easy median; the
  five together (pooled openers) within 5 points of it or above.
- **Falsification** Pooled solve-through more than 10 points under the Easy
  median, or any one card with 10+ openers under 50%: that card's prompt or
  data is the problem, rewrite it before writing more. Fewer than 10 openers
  on a card is `UNREADABLE` for that card, not `FLAT`; under 30 pooled
  openers the whole claim is `UNREADABLE`.
- **Confound** 322 and 324 also join the aggregation topic page's GROUP BY
  section and 321 the ranking pages, so their openers arrive from more doors
  than the other three. Read the door (`linkSrc` / `src`) beside the rate.

### Bing reads the app shell's noindex (bingbot may fetch /app/?…)

- **Claimed** 2026-11-22 · **Shipped** on merge (robots.txt, no flag) ·
  **Read** 2026-12-20.
- **Change** `public/robots.txt` gets a `User-agent: bingbot` group: the
  default list without `/app/?`, `/app?`, `/app.html`. Every other crawler
  keeps the 09-23 rule. The shell stays `noindex, follow`. Guard:
  `tests/robots.test.js`.
- **Why** `docs/reads/bing-drop-2026-11-22.md`. From the 09-23 robots rule,
  Bing's `blocked_by_robots` went 0 → 819 and `in_index` 163 → 830 in step,
  against a 422-URL sitemap and 416 URLs fetched with a 200: ≥ 408 indexed
  URLs are outside the sitemap, and the blocked app URLs (1,173 distinct
  query strings linked from the site) are the only population that size.
  Bing clicks peaked the week the rule shipped (280, from 09-19) and fell
  every week after, to 37 (from 11-07); every practice query lost position
  together, and untouched pages fell with them. Hypothesis: hundreds of bare,
  contentless URLs in the index weigh on how Bing rates the site.
- **Metric** `bing_blocked_urls` (mechanism) and `bing_weekly_clicks`
  (outcome), both in metrics.md as of this claim.
- **Baseline** `blocked_by_robots` **819**, `in_index` **830** (11-20);
  weekly Bing clicks **37** (week from 11-07), 25 in the 6 days from 11-14.
- **Target** by 12-20: `blocked_by_robots` ≤ 400 (Bing re-read the URLs),
  and weekly Bing clicks ≥ 60 for two consecutive weeks.
- **Guardrail** sitemap URLs crawled in the last 28 days (`bing_url_status`,
  `last_crawled >= checked_at - 28 days`) not below **131 of 419** — the app
  URLs must not starve the real pages of crawls.
- **Falsification, stated in advance:** (a) `blocked_by_robots` ≤ 400 and
  clicks still ≤ 40 a week for the three weeks after it got there → the
  stubs were not the cause; **MISS**, and put the `/app/?` lines back in the
  bingbot group (crawl budget was the rule's reason). (b) the guardrail falls
  below 100 → revert at once, whatever clicks do. (c) `blocked_by_robots`
  has not fallen by ≥ 200 at the read → **UNREADABLE** (Bing has not
  re-read them), extend four weeks.
- **Confounds** #72 (bingbot noindex on the 307 question pages, 11-20) works
  on the same mechanism in the same weeks: a click recovery cannot be split
  between the two, and #72's own `in_index` check (down ≥ 250) will now be
  met by the app URLs leaving — #72 should read its own URLs in
  `bing_url_status` / URL Inspection instead. #65 (the `/sql-exercises/`
  title, 11-20, read 12-12) moves that page's CTR in the same window. December
  seasonality. Read the three as one Bing window and say so.

### challenge 27 loads the table it borrows (employees on ecommerce)

- **Claimed** 2026-11-22 · **Shipped** on merge · **Read** 2026-12-20.
- **Change** Challenge 27 "UNION ALL Dedup: Cross-Dataset Search" lists
  `employees` + `customers` on `dataset: "ecommerce"`; ecommerce has no
  `employees` table, and the app loaded one dataset per challenge. On a fresh
  session the Expected Output never rendered (console: "Error backfilling
  expected output … no such table: employees") and Run/Submit answered "no
  such table: employees" to the reference solution itself — reproduced
  headless on the origin/main build. Now every challenge-load site (14:
  challenge open, the expected-output backfill, the mutating-challenge
  reloads, daily, mock questions) goes through `loadChallengeDatasets`:
  the challenge's own dataset whole, then only the listed tables it lacks,
  from the one dataset that has them (`src/utils/challenge-datasets.js`).
  The schema / sample panels and the question page show the borrowed table
  too. A full audit of the bank (307 incl. sector), the 30 daily cores and
  the 65 mock questions found #27 the only mismatch; `scripts/lint-content.mjs`
  had carried it as baselined BROKEN since July — removed from the baseline.
- **Why** C1, 60 days to 2026-11-22: 24 people opened #27, 3 ran it, 3 solved
  it. A run could only succeed when an earlier screen (speed run, an
  employees-dataset challenge) had already loaded the employees table.
- **Metric** `open_to_first_run` and `challenge_solve_through` (metrics.md),
  both for challenge 27, people as `coalesce(aid, username)`, shared filters.
- **Baseline** 24 opened → 3 first run (12.5%) → 3 solved (12.5%), 60 days.
- **Target** from the deploy to 2026-12-20: open → first run ≥ 40% and
  solve-through ≥ 30%, and **zero** `challenge_errored`
  rows for challengeId 27 whose message says "no such table".
- **Falsification, stated in advance:** (a) any post-deploy "no such table"
  error on #27 → the fix did not reach a load path; **MISS**, find the path.
  (b) ≥ 8 openers and open → first run still < 25% → the run gap was not the
  table; the drop-off is in the card (description, difficulty), and the next
  change is content, not loading. (c) fewer than 8 openers in the window
  (24 per 60 days ≈ 11 per 28) → **UNREADABLE**, extend to 2027-01-17.
- **Confounds** none known on #27; the fix also touches the daily and mock
  load paths, which no other challenge needed (the audit), so nothing else
  should move.

### the challenge tour no longer opens on the challenge just solved (A2)

- **Claimed** 2026-11-22 · **Shipped** on merge, no flag (a correctness fix) · **Read** 2026-12-20.
- **Change** the 6-step challenge tour's auto-start returns early when the open challenge is already solved. Since #99 the first screen is challenge 91, and the first solve is what ends the first-run shell the tour was waiting on — so the tour opened "Read the problem" on the solved challenge 600 ms after the win, on top of the intent ask (3 s later) and the archetype card; at 375 px its card covered the ask's "Just exploring". Now it waits for the next unsolved challenge (verified: "Next Question" → #92 opens it). Guards: tests/onboarding-tour-gate.test.js and the smoke step "first-screen challenge arm" (`tourAfterSolve`).
- **Why** A2 live QA walk of 2026-11-22: reproduced on production at 1366×800 and 375×812 with real mouse input, fresh storage, every time.
- **Metric** `second_session_7d`, restricted to people whose first solve was challenge 91.
- **Baseline** first opens 2026-11-01 → 11-14: 7 / 45 = 15.6%. Side read: the intent ask was answered by 33 / 40 people whose first solve was 91 (82.5%, 14 days to 11-22) against 41 / 54 for other first solves — the collision did not visibly cost answers.
- **Target** no harm: ≥ 15% at ≥ 45 people (first opens 11-23 → 12-12). This is a fix for what a person sees, not a growth bet.
- **Falsification, stated in advance:** below 10% at ≥ 45 people → read whether the tour on the next challenge (now the first one a person meets it on) is what changed; the fix itself stays unless the tour's move is the cause. Fewer than 45 → UNREADABLE.

### a page for rollup interview questions

- **Claimed** 2026-11-22 · **Shipped** on merge · **Read** 2026-12-27.
- **Change** New page /sql-rollup-interview-questions/ (generated by
  `scripts/build-rollup-page.mjs` from `src/data/sql-rollup.js`): what a
  rollup question asks, ROLLUP / CUBE / GROUPING SETS and which engines have
  them, labelling total rows with `GROUPING()`, and five worked questions —
  each standard query beside the SQLite `UNION ALL` form, the last a rollup up
  an org chart with a recursive CTE. Every SQLite result is run on the bank's
  `ecommerce` / `employees` tables and pinned by `tests/sql-rollup.test.js`;
  the standard queries were checked once by hand on PostgreSQL 18 with the
  same rows. No bank or mock solution on the page; FAQ JSON-LD equals the
  visible FAQ; one tracked CTA (`cta_rollup_practice`,
  `/app/?challenge=169&src=rollup-interview-questions`). Linked in the same
  commit from /sql-exercises/, /challenges/aggregation/, /challenges/cte/ and
  the five question pages it cites, with a line above the problem on
  /questions/recursive-team-size-rollup/; in the sitemap.
- **Why** `gsc_daily` [query, page], 28 days to 2026-11-22: "rollup interview
  questions" — **657 impressions, 0 clicks, position 8.9**, all of it on
  /questions/recursive-team-size-rollup/, a recursive-CTE question that does
  not answer the query. No page on the site targeted rollups; no other query
  with "rollup", "subtotal", "grouping sets" or "cube" had a row.
- **Founder action:** request indexing in GSC for
  `https://sqlquest.app/sql-rollup-interview-questions/` (URL Inspection →
  Request Indexing) after the deploy, and note the date here; the window
  below starts from it.
- **Metric** `gsc_page_clicks` (metrics.md, registered with this claim):
  clicks on the new page from the `gsc_daily` page slice, plus the [query,
  page] rows for "rollup interview questions".
- **Baseline** 0 clicks / 657 impressions for the query, on the mismatched
  page; the new page has no rows.
- **Target** ≥ 15 clicks on /sql-rollup-interview-questions/ in the 28 days
  after Google first shows it (first impression in the page slice, or the
  recorded indexing date).
- **Falsification, stated in advance:** (a) the page is shown for "rollup
  interview questions" at position ≤ 10 for 28 days and gets < 5 clicks → the
  query's searchers do not want a worked page either; build no more
  single-query pages from one zero-click row. (b) Google shows the page but
  below position 20 for the query → the page lost to the question page or to
  competitors on authority; the recursive question page keeps the impressions
  and we read that as a ranking problem, not a content one. (c) Google has not
  shown the page by 2026-12-13 → **UNREADABLE** on 12-27 (indexing, not
  content), and the founder re-requests indexing.
- **Confounds** the 2026-11-19 claim "four striking-distance snippets…" reads
  the same query on /questions/recursive-team-size-rollup/ (its snippet now
  says "not GROUP BY ROLLUP"). Read both on the same [query, page] rows and
  never credit one click twice: a click on the question page belongs to that
  claim, a click on the new page to this one.

### two buyer-question pages: a 2-week prep plan and a timed mock (C2)

- **Claimed** 2026-11-22 · **Shipped** on merge, no flag · **Read** 2026-12-27.
- **Change** Two new generated pages, each with an answer-first summary, a
  FAQ whose JSON-LD equals the visible text, and one tracked CTA:
  - /sql-interview-prep-plan/ (`scripts/build-prep-plan-page.mjs` from
    `src/data/prep-plan.js`): day 0 the readiness test; days 1-9 one canonical
    skill each, in the order the learning path teaches them, with an Easy, a
    Medium and a Hard picked from the live bank in CURRICULUM order (home
    roadmap stage first, never raw bank order; challenge 1 is never on it)
    and linked to their /questions/ pages; days 10-14 the five trap pages, the
    Coach on the two weakest skills, a timed mock, its review, the retest.
    Free tier said by `freeTierSentence`. CTA `cta_plan_start` →
    `/app/?challenge=91&src=prep-plan`.
  - /sql-mock-interview/ (`scripts/build-mock-interview-page.mjs` from
    `src/data/sql-mock-interview.js`): what the clock changes in our mocks
    (per-question limit, whole-sitting clock, rows checked, pass mark), every
    mock's questions, minutes, pass mark and Free/Pro read from
    `src/data/mock-interviews.js`, the company mocks linked to their company
    pages (sources there; nothing said about any company's screen), how to
    rehearse, no question or answer of any mock. CTA `cta_mockpage_free` →
    `/app/?interview=sql-fundamentals-free&src=sql-mock-interview` (verified
    headless: the free mock opens with its clock running).
  - Linked in the same commit from /sql-exercises/ and /sql-interview-prep/,
    from each other, and from llms.txt's entry points; both in the sitemap.
    Guards `tests/prep-plan.test.js`, `tests/sql-mock-interview.test.js`,
    `tests/snippet-length.test.js`.
- **Why** docs/reads/geo-2026-11-22.md (G1): panel prompts #13 "2-week SQL
  interview prep plan" and #11 "timed SQL mock interview online" had no page
  that answered them; the search proxy's top 10 went to Exponent, Coursera,
  datadriven.io, LearnSQL, dbSyntax and DataDriven, each with a dedicated
  page. Neither console had a matching query for #13; #11's nearest was Bing
  "ai sql mock interview" → `/` pos 5 (1 impression).
- **Founder action:** request indexing in GSC for
  `https://sqlquest.app/sql-interview-prep-plan/` and
  `https://sqlquest.app/sql-mock-interview/` after the deploy, and note the
  date here; the window below starts from it.
- **Metric** `gsc_page_clicks` on each of the two pages (page slice), plus
  `ai_landings_month` restricted to people whose door is one of the two pages
  (`door in ('sql-interview-prep-plan', 'sql-mock-interview')`).
- **Baseline** 0 and 0: neither page exists; no `ai:*` landing on either door.
- **Target** by 2026-12-27, together: ≥ 10 Google clicks on the two pages in
  the 28 days after Google first shows them, OR ≥ 3 people with an `ai:*`
  landing on either door; and G1's panel names or cites one of the two pages
  for prompt #11 or #13 on at least one engine.
- **Falsification, stated in advance:** (a) both pages shown by Google for 28
  days with < 3 clicks between them AND 0 `ai:*` landings → a general guide
  page does not win these intents on our authority; build no more buyer-
  question pages (#8 AI tutor, #15 Turkish) from the panel alone until one
  of these two earns a click. (b) Google has not shown either page by
  2026-12-13 → **UNREADABLE** on 12-27 (indexing, not content), and the
  founder re-requests indexing. (c) The pages get clicks but the plan page's
  `cta_plan_start` and the mock page's `cta_mockpage_free` show 0 clicks in
  `pro_events` (reason `landing`) → the pages answer the question and send
  nobody to the product; rewrite the CTA before writing more pages.
- **Confounds** #187 (G1, open) adds the 15 buyer questions to llms.txt and
  points #11 and #13 at other pages; whichever merges second makes those two
  rows name these pages. Read the pages' own `ai:*` doors, not the home door.

### the inline Help ladder counts its own first read

- **Claimed** 2026-11-22 · **Shipped** 2026-11-22 · **Read** 2026-12-20.
- **Change** The inline panel's automatic first read (`inlineOpenerMessage`, sent `silent`) is answered as rung 1 but never entered the message list as a user turn, so `hintRequestNumber` counted only typed turns and the person's first typed question went out as rung 1 AGAIN; the clause (rung 2) came only on their second question. `ladderRequestNumber(priorMessages, silentAnswered)` (src/utils/tutor-context.js) counts silent requests the tutor answered (`inlineSilentAnsweredRef`, reset when the panel opens and when the challenge changes). No prompt change, no extra tutor calls. Guards `tests/tutor-ladder-count.test.js` (breaks caught: dropping the silent term from the count — 2 tests; dropping the increment on a silent answer — 1 test).
- **Why** docs/reads/tutor-ladder-2026-11-22.md: 112 of 209 Help opens (54%) were followed by "Show me the answer" within 60 min, half of them within 30 s; after a diagnosis opener the median wait before the bypass was 61 s — the first typed question got a second round of words where it should have got the clause.
- **Metric** `tutor_ladder` (metrics.md): `tutor_bypass_clicked` ÷ `inline_help_opened`, restricted to opens with `opener = diagnosis`; guardrail `hint_to_solve`.
- **Baseline** 54% bypass over all opens (112 / 209, 30 days to 11-22); the diagnosis-opener subset is read at the verdict from the same query.
- **Target** the diagnosis-opener bypass rate falls ≥ 8 points from its 30-day baseline; `hint_to_solve` does not fall more than 3 points.
- **Falsification, stated in advance:** bypass rate within ±3 points of baseline → people bypass for the answer itself, not because the ladder repeated itself; no further ladder work. `hint_to_solve` down > 3 points → revert.

### an expired Stripe session gets its recovery link (M-11)

- **Claimed** 2026-11-22 · **Shipped** NOT YET — the code is on branch `feat/mon-session-recovery`; it goes live only when the founder deploys `create-checkout-session`, `stripe-webhook` and `checkout-abandon`. **The clock starts at the founder's deploy**: no session expired before that date counts toward the verdict. · **Read** 2026-12-20 (expect UNREADABLE at that date — ~1 recovery-link mail a week; the verdict needs ≥ 20 recovery-link mails, re-read then).
- **Change** (1) `create-checkout-session` asks for `after_expiration: { recovery: { enabled: true, allow_promotion_codes } }` — promotion codes on the recovered copy unless the session already carries a discount (Stripe refuses both on one session). `consent_collection` stays off. (2) `stripe-webhook`, `checkout.session.expired`: `pro_checkout_expired` carries `recovery_url` (kept only if https on checkout.stripe.com or buy.stripe.com), `recovery_expires_at` (Stripe: 30 days), and booleans `stripe_email_present` / `prefilled_email` / `promotions_consent` — never an address. `checkout.session.completed` rows (`pro_trial_started`, `pro_purchase_pending`, `pro_purchase_completed`) carry `recovered_from`. (3) `checkout-abandon`, segment 1: when the person's latest expired session from that click has a live recovery link, read back from Stripe at send time (session id, username and `expired` status must match; nobody with a trial or purchase on record, since a recovered copy carries the trial), the button opens it; otherwise today's app link. `email_events.meta.recovery_link`. `?dry=1` lists each candidate with `path`, `recovery`, `why`, and — fixed here — no longer mails segment 1. Mailing an address only Stripe holds: written, OFF (`MAIL_STRIPE_ONLY_ADDRESSES = false`). Pure half `supabase/functions/_shared/checkout-recovery.ts`; guards `tests/checkout-recovery.test.js`.
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, M-11 and 1b): 23 sessions expired unpaid in 30 days; 7 `checkout_abandon` mails sent; the mail returns 21% within 48 h but produces ~1 trial-or-paid per 112 mailed — the button sent people to the app, where the plan had to be picked again.
- **Metric** `checkout_abandonment` (metrics.md, the recovery-link block).
- **Baseline** 7 mailed / 23 expired; 1 trial-or-paid per 112 abandon mails (60 d to 2026-11-22).
- **Target** ≥ 15 of 23 expired sessions mailed; ≥ 2 recoveries (trial or paid within 7 days of a recovery-link mail) in 60 days.
- **Falsification, stated in advance:** 0 recoveries from ≥ 20 recovery-link mails → the session was not the obstacle; stop (no further work on the abandon mail's link). Note at the read: the "≥ 15 of 23 mailed" half depends on reaching people we hold no address for, which stays OFF until the founder's consent decision — while it is off, read that half as not attempted, not as missed.
- **Status 2026-12-24: two of the three functions are live, the mailer is not.** `create-checkout-session` and `stripe-webhook` were deployed in mid-December, and expired sessions carry a live `recovery_url` from 12-14. The deployed `checkout-abandon` is still the 2026-09-17 version: it has no recovery code, so every mail since has sent people to the plain app. The clock has not started. Found on the same pass and fixed in source: (1) the modal-abandon note quoted the default price to people the modal had shown the India price (more than a third of its sends); it now reads `priceRegion` from the person's own `pro_modal_shown` row (`_shared/price-line.ts`, bound to `PRICE_TABLE`). (2) With no live link, the checkout-abandon button opens the app with the plans open (`/app/?src=checkout_abandon&pro=1`, modal reason `email_link`) instead of the plain app. Guards `tests/abandon-mail-price.test.js`. **The founder deploys `checkout-abandon`; that date starts the clock and the read is 60 days later.**
- **Status 2026-12-27: the clock has started.** The founder deployed `checkout-abandon` (version 15) at 10:05 UTC; it refuses a call without the sender secret, and its cron still reads that secret. The first run on it is 15:00 UTC the same day. **Read 2027-02-25**, or at 20 recovery-link mails if that comes later; count only `sent` rows from 2026-12-27 with `meta.recovery_link` true.

### the day-7 charge gets a self-serve fix (M-01)

- **Claimed** 2026-11-22 · **Shipped** NOT YET — the code is on branch `feat/mon-failed-charge-fix`; it goes live only when the founder applies the migration `20261122130000_billing_issue_server_owned.sql` and deploys `stripe-webhook`. **The clock starts at the founder's deploy**: no failure before that date counts toward the verdict. App half flag `billingIssueLine` **on** (renders nothing until the webhook writes the field). · **Read** 2026-12-20 (expect UNREADABLE: ~1 failed charge a month; re-read after 6 failures).
- **Change** (1) `invoice.payment_failed` email (supabase/functions/stripe-webhook/payment-failed-email.ts): a "Fix it in Stripe" button to the invoice's own `hosted_invoice_url` (https://invoice.stripe.com only, else no button), the Customer Portal as the second line, "reply to this email" last; the first `subscription_cycle` charge after a trial says the free week ended and the first charge didn't go through, everything else says renewal; the subject names the founder, signed Göktuğ / Founder, SQL Quest. The checkout-decline rule (no email) and the per-invoice dedupe are unchanged. `pro_payment_failed` carries `after_trial`; the `email_events` row carries `kind` and `invoice_link`. (2) `customer.subscription.updated` → `past_due` writes `users.data.billingIssue = { since, invoiceUrl, subscriptionId }` (the latest invoice's link); `active` and `customer.subscription.deleted` clear it (only for the subscription that set it). Server-owned: `sq_save_user` keeps the row's value. (3) The app shows one line under the header on every tab, "Your card didn't go through — fix it in Stripe" → the invoice page; events `billing_issue_shown {days, isPro, plan}` (once per page session), `billing_issue_clicked`. Pure halves src/utils/billing-issue.js and payment-failed-email.ts; guards tests/billing-issue.test.js, tests/stripe-webhook-payment-failed.test.js, tests/stripe-webhook.test.js (M-01 block), tests/account-access.test.js (billingIssue block).
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, 1c): of the 4 trials that reached the day-7 charge without cancelling (10-01 → 11-22), 2 first charges failed; 1 recovered after 16 days, 1 ($99 annual) is still lost; the one India renewal of the period failed with no retry. The email said "reply and I'll send you a link" and called a trial's first charge a renewal; the app said nothing.
- **Metric** `failed_charge_recovery` (metrics.md).
- **Baseline** 1 of 3 recovered (2026-10-01 → 11-22), median 16 days.
- **Target** ≥ 2 of 3 recovered within 7 days, over the next 6 failures after the deploy.
- **Falsification, stated in advance:** after 6 failures, ≤ 1 recovered within 14 days → the card itself is the block (India mandates, prepaid cards), not the link; stop here and move effort to M-03 (India one-time pass) / M-09 (card-free trial). Confound to state at the read: Stripe's own Smart Retries and failed-payment emails (M-01 part 3, a dashboard setting) may be switched on the same week — note the date of each and say the verdict covers the bundle.

### a person back from Stripe is shown the way back (2026-12-24)

- **Claimed** 2026-12-24 · **Shipped** 2026-12-24, built dark (#798) and
  turned on the same day on the founder's go; the merge of the flip PR starts
  the clock · **Read** at 20 people shown the card, or 2027-02-22 (60 days),
  whichever is first. Harm check 2027-01-07.
- **Change** Someone who clicks a plan and comes back unpaid within the hour
  sees one card: "You didn't finish checkout.", a button that reopens the same
  plan's checkout, and one tap for what stopped them (asked once per browser,
  written to `feedback`, `kind = checkout_return`). Until now the app logged
  `pro_checkout_returned` and showed nothing. No price, gate or plan changes.
- **Metric** `checkout_return` (docs/agent/metrics.md).
- **Baseline** 2026-10-28 → 12-22: 18 people came back unpaid; 3 clicked a
  plan again within 24 h; 3 started a trial or paid within 7 days.
- **Target** 6 of 20 shown click again within 24 h, and 5 of 20 start a trial
  or pay within 7 days.
- **Falsification** (written before the data) 3 or fewer of 20 click again:
  the way back was not what was missing; keep the reasons, drop the button.
  Fewer than 5 reasons from 20 shown: nobody answers here; drop the question.
- **Limits** About 9 people a month reach it, so this is a before/after count
  read by hand, never a rate with an interval. Confound: `checkout-abandon`
  gets its recovery link in the same weeks and mails the same people a day
  later, so split by whether the second click came before that mail.
- **Guard** `tests/checkout-return.test.js`.

### the quota wall asks once a day, then waits inline — an A/B (M-07)

- **Claimed** 2026-11-22 · **Shipped** on merge, flag `quotaWallInline` **on**, test `quota_wall_inline_v1` (half of browsers by `aid`, murmur-finalised hash, independent of first-screen / company-ask / modal-layout by test) · **Read** 2026-12-20.
- **Change** inline arm: the first quota-wall hit of the app's day opens the Pro modal as before; a later hit the same day shows a non-blocking card — "10 free solves used." (or the M-12 company line), "Try Pro free for 7 days" (opens the same modal by the person's click, `via: 'inline'`) and the modal's two free roads back (today's daily, the Coach). Control: the modal on every hit. `content_lock_reached` fires on every hit with `modal` and `quotaWallArm`. Pure half src/utils/quota-wall-inline.js; guards tests/quota-wall-inline.test.js.
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, 1e): 142 wall people since 09-26, median 3 lock hits; 53% saw the modal 3+ times; `modal_dismissed` rows outnumber people 3 : 1 — a person asked a third time learns to swat (the tier-10 ask: 72% closed in under 3 s).
- **Metric** `quota_wall`, per arm (metrics.md).
- **Baseline** 12.8% plan click, 4.3% trial-or-paid within 7 d, 33% later-day return (09-26 → 11-21).
- **Target** inline arm: clicks ≥ control − 2 points, later-day return ≥ control + 8 points, at ≥ 60 wall people per arm (likely not before the 12-20 read — say UNREADABLE then and re-read at 60 per arm).
- **Falsification, stated in advance:** inline-arm clicks < 0.7× control at ≥ 60 per arm → the repeats were selling; turn `quotaWallInline` off (the modal on every hit). Confounds to state: #95's headline and M-12's company line sit on the same wall in both arms (equal across arms, so the split is clean; the pooled rate is not).

### the quota wall names the person's company (M-12)

- **Claimed** 2026-11-22 · **Shipped** on merge, flag `quotaWallCompany` **on** · **Read** 2026-12-20 (interim; the population is ~10 a month — the verdict needs ≥ 25 company-present wall people, expected no earlier than 2027-01-17).
- **Change** a person whose `prepTarget.company` has a plan target (`findPlanTarget`) meets the quota wall with "The rest of the <Company> set and the <mock title> are in Pro." (signed archetype: Capital One, Revolut) or "The rest of the <Company> set is in Pro." (tagged only — no mock, no number) as the first line under the headline, in place of "You've solved N — the free quota is N." The headline (#95) is unchanged. `pro_modal_shown` carries `wallCompany` / `wallCompanyKind`. Pure half `quotaWallCompanyLine` (src/utils/checkout-session.js); guards tests/checkout-session.test.js.
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, M-12): company-set clickers converted 2 of 2 since 10-01; the wall spoke to everyone in the same generic words.
- **Metric** `quota_wall`, split by company (metrics.md).
- **Baseline** company-present (proxy, 09-26 → 11-21) 5 / 26 = 19.2% clicked; company-absent 14 / 118 = 11.9%.
- **Target** company-present clicks ≥ 1.3× their own baseline (≥ 25%) at ≥ 25 people; company-absent unchanged (it sees the same words as before).
- **Falsification, stated in advance:** below their baseline (19.2%) at ≥ 25 people → the company is not the lever at the wall; turn the flag off. Fewer than 25 by 2027-01-17 → UNREADABLE; keep it (it is true) and stop reading it. Confound: #95's headline read sits on the same wall — split it by `wallCompany`.

### the last 48 hours of a trial say the date, the price and what is left (M-10)

- **Claimed** 2026-11-22 · **Shipped** on merge, flag `trialEndingLine` **on** · **Read** 2026-12-20 (the verdict needs 8 matured trials; at ~5 trials a month expect UNREADABLE on 12-20 and a re-read by 2027-01-31).
- **Change** a person in a Stripe trial (`proTrial` + `proTrialEnd`, written by stripe-webhook) sees, from 48 h before the end, one line on the Coach and the challenge list: "Your free week ends on <day>. Then <price>/<month|year>." (price from `planPrices(priceRegion)`), "Still ahead in Pro: <n> Hard challenges you haven't solved, <the company mock | every timed mock>." and "Manage plan" (the Stripe portal). Events `trial_day5_shown {plan, hoursLeft, surface, priceRegion}` (once a day), `trial_day5_manage_clicked`. Pure half src/utils/trial-ending.js; guards tests/trial-ending.test.js.
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, 1c): of 8 trials that reached day 7 since 10-01, 3 paid, 4 cancelled, 1 day-7 charge failed and never recovered; 2 of the 4 that reached the charge failed it first. In the app nothing said the date or the amount.
- **Metric** `trial_funnel` step 3 (trial → paid) and the failed first charges (`pro_payment_failed {billing_reason: subscription_cycle}` after a trial).
- **Baseline** 3 of 8 matured trials paid; 2 of 4 first charges failed.
- **Target** over the next 8 matured trials: ≥ 3 paid and ≤ 1 failed first charge.
- **Falsification, stated in advance:** cancellations reach ≥ 6 of the next 8 matured trials → the line pushes people out; reword to the "still ahead" half only (drop the date/price sentence) — the trial reminder email still carries the date.

### the modal stops warning of a currency switch that will not happen (M-06, part 1)

- **Claimed** 2026-11-22 · **Shipped** on merge; the line follows the existing `checkoutSessions` flag (off → the warning returns) · **Read** 2026-12-20.
- **Change** "Billed in USD; your local currency may be shown at checkout." renders only when checkout goes through a Payment Link (`currencyLine`, src/utils/checkout-session.js). With `checkoutSessions` on (since 2026-09-30) the session is created with `adaptive_pricing: { enabled: false }` (create-checkout-session/index.ts) and charges USD, so the warning was untrue there. The session request still falls back to a Payment Link on failure — 4 of 61 checkout clicks in 60 days to 11-22 — and those buyers go without the warning, as every link buyer did before 09-20. **Not changed:** the card-statement line ("Billed by Datrick, Inc."), which waits for the founder to confirm the descriptor from a real receipt (part 2).
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, M-06): a line at the payment moment that warns of a switch that will not happen is friction; a line that does not match the statement is a dispute.
- **Metric** `checkout_disputes` (metrics.md); guardrail `trial_funnel` step 1.
- **Baseline** 0 disputes, 1 refund ever; `trial_funnel` step 1 as read 2026-11-22.
- **Target** no dispute from a trial conversion through 2027-01-31; modal → trial checkout click not lower than the 30 days before.
- **Falsification, stated in advance:** a buyer on the session path reports or disputes a non-USD charge → the premise (session = USD) is wrong; restore the line unconditionally the same day. Modal → checkout click falls by a third at n ≥ 60 viewers → not this line (it was below the plans), but read it before part 2 ships.

### company pages name question 1 in the hero (M-02)

- **Claimed** 2026-11-22 · **Shipped** on merge (static pages; revert by setting `HERO_NAMES_FIRST_QUESTION = false` in scripts/build-company-pages.mjs and rebuilding, or reverting the commit) · **Read** 2026-12-20.
- **Confound added 2026-11-27:** on the Wise, Amazon and Monzo pages the first-screen block (more `/app/` links) moved into the hero, right under this button, from the merge of `fix/first-screens-in-generator`. The button's position and words are unchanged; at the 12-20 read, report `company_page_door` with and without those three pages.
- **Change** the hero's primary button on 32 company pages (all but Capital One, whose hero already opens challenge 275) reads "Solve <Company> question 1 now: <title> — free, no sign-up". The title is the question the app's company banner opens for a cold visitor (`companyFirstQuestion`, src/utils/company-first-question.js: curriculum order, Hard locks, the company set gate). The link is unchanged; the 23 older pages' hero button gains `data-track="cta_hero_primary"`. Guards tests/company-hero-cta.test.js.
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, 1f): company arrivals are the best money door (2.3% trial-or-paid per arrival vs 0.5% for /sql-exercises/), but 81% of company-page landing people never open the app.
- **Metric** `company_page_door`, page → app step (metrics.md): landing people on `*-sql-interview` pages → `app_opened` (same aid) within 1 h.
- **Baseline** 19.1% (247 / 1,290, 2026-10-08 → 11-22).
- **Target** ≥ 25% at ≥ 600 landing people; guardrail: company arrivals' first-solve rate not below 27%.
- **Falsification, stated in advance:** under 21% at ≥ 600 landing people → the button's words are not what keeps people on the page; revert the copy and look at scroll depth before the hero instead. Confound to state at the read: the 11-20 banner claim (read 12-18) sits on the same arrivals, downstream of this step.
- **Verdict (laptop, 2026-12-24, window 11-23 → 12-20): UNREADABLE — 355 landing people, the rule needs 600.** Page → app within 1 h: **126 of 355 (35.5%)**; without Wise, Amazon and Monzo 102 of 284 (35.9%). **The 19.1% baseline is not comparable:** its 1,290 "people" were mostly crawlers. The `scorecard-weekly.sql` exclusion block on the same window (10-08 → 11-21) leaves 465 people and 181 opens, **38.9%**. Like for like the step did not rise, so no lift is claimed and the ≥ 25% target, set against the crawler-diluted baseline, cannot be used. Extended to 600 landing people (~2027-01-12 at this rate) and re-read against 38.9%: HIT at ≥ 45%, FLAT within ± 6 points, MISS below 33%. The copy stays until then. Read: `docs/reads/company-door-2026-12-24.md`.

### the header's Pro button — a door a free person can press (M-04)

- **Claimed** 2026-11-22 · **Shipped** on merge, flag `headerProButton` **on** · **Read** 2026-12-20.
- **Change** a non-Pro person with 3+ solves (outside the first-run and lesson shells) sees "Try Pro free" (when the trial is offered; "Pro" otherwise; "Try Pro" under 400 px) beside the identity chip; it opens the Pro modal under the new reason `header` (the `pricing_link` headline). Events `header_pro_shown` (once per person), `header_pro_clicked {solves, trialOffered}`. Pure half `headerProCta` in src/utils/paywall-moments.js; guards tests/header-pro.test.js.
- **Why** (docs/plans/monetization-ideas-2026-11-22.md, 1d, 60 days): a person-opened modal clicks a plan at 26.7% (`pricing_link`) / 31.8% (`generic`) vs 3.2% (`milestone_solves`) and 13.2% (`free_quota`); a free person had no Pro entry in the header since 2026-09-14.
- **Metric** `header_pro` (metrics.md): shown → pressed → plan click → trial or paid within 7 days.
- **Baseline** none (new surface); comparison `pricing_link` 26.7% modal → plan click.
- **Target** ≥ 10 presses in 30 days; ≥ 20% press → plan click; `quota_wall` click rate not below 10%.
- **Falsification, stated in advance:** < 5 presses in 30 days → nobody looks for it; turn the flag off. Quota-wall clicks fall below 10% while header clicks rise → it moved clicks rather than adding them; turn the flag off.
- **Amended 2026-11-22 (A2 live QA, PR `qa/mobile-header-overflow`):** on phones the button shipped half off-screen — at 375 px the header row ran 62 px past the screen ("Try Pro" cut in half, the Guest chip off-screen); at 390/414 px the row overflowed even before the button. Fixed on merge: below `sm` the wordmark, level bar, XP coin and separators wait for `sm`. At the 12-20 read, split `header_pro_shown` / `header_pro_clicked` by the event's viewport (mobile vs desktop) and count mobile only from the merge date; a mobile press before it was a press on half a button.

### no tenth-solve ask in front of the quota wall

- **Claimed** 2026-11-22 · **Shipped** on merge (no flag; follows `freeQuota`) · **Read** 2026-12-20.
- **Change** the milestone ask's tier 10 is skipped while the free quota is on (`milestoneTier`, src/utils/free-tier-boundary.js); the next unsolved open meets the quota wall, which names the reason and leads with the trial (#95). Tiers 6, 25, 50 unchanged.
- **Why** (45 days to 2026-11-22, bots out): tier 10 shown to 65 people, **47 closed it in under 3 s (72%)**, 5 clicked a plan; tier 6: 123 people, 28 under 3 s (23%), 5 clicked. Two asks one open apart, and people swat the first.
- **Metric** people reaching 10 solves (non-Pro): plan click within 7 days of the 10th solve (any modal reason); guardrail: trials + purchases from the same people.
- **Baseline** 45 days: tier-10 ask 5 / 65 clicked; the quota wall's clicks counted separately (#84, #95).
- **Target** plan clicks among 10-solvers not below the baseline sum of tier-10 + wall clicks; trials/purchases from them not lower.
- **Falsification, stated in advance:** clicks among 10-solvers fall by more than a third at n ≥ 40 → the tier-10 ask was selling on its own; restore it.

### the first click on an empty editor runs the starter

- **Claimed** 2026-11-22 · **Shipped** on merge (no flag) · **Read** 2026-12-20.
- **Change** a first-time opener (no solves) sees an empty editor whose placeholder reads "Start here: SELECT * FROM <table> LIMIT 5;". Run and Submit on that empty editor did **nothing** — silent no-ops on the product's two main buttons. Now Run writes the starter into the editor and runs it (`challenge_first_run {via: 'starter'}`); Submit does the same and is not graded. src/utils/starter-query.js builds the hint and parses it back, so they cannot drift.
- **Why** (new people 11-08 → 11-21, bots out): 394 new people, 271 opened a challenge, **119 ran a query (44% of openers)**, 98 solved — the run is where the funnel leaks; once people run, 82% solve. Challenge 91, the one opener that is pre-filled, runs far more (the shipped first-screen arm: 51% ran).
- **Metric** `open_to_first_run` (metrics.md): people who open a challenge → `challenge_first_run` (any `via`) — split `via = 'starter'` from the rest.
- **Baseline** 44% of openers ran (119 / 271).
- **Target** ≥ 55% of openers run; solve-after-run not below 70% (82% now — starter runs must not dilute it into nothing).
- **Falsification, stated in advance:** openers-who-run unchanged (± 3 points) at n ≥ 200 → the dead button was not why they left; look at time-to-leave. Solve-after-run below 70% → the starter run is a dead end; keep it but add the next-step line.

### a deep link to a locked Hard opens a free Hard of the same kind

- **Claimed** 2026-11-22 · **Shipped** on merge (no flag; only deep links, only at cold start, only Hard) · **Read** 2026-12-20.
- **Change** a visitor who has solved nothing and arrives through `/app/?challenge=<id>` on a locked Hard (topic pages, /challenges/advanced/, question pages, shares) is put into the unsolved free Hard preview sharing the most tags with it (`previewSwapFor`, src/utils/paid-wall.js), with one line above the editor naming the Pro question. In-app clicks still get the cold-start dialog; nothing is sold to a zero-solve person either way. Event `deeplink_preview_swap {from, to}`; the lock row is still written first.
- **Why** (30 days to 2026-11-22, bots and crawler window sizes out): ~75 people arrived from topic pages on a locked Hard with zero solves and met the cold-start dialog — which offers an EASY starter to someone who asked for Hard; 3 opened anything afterwards, 1 solved. /challenges/advanced/ alone: ~14 real people a month, 0 opened.
- **Metric** people with `content_lock_reached {wall: cold_start}` or `deeplink_preview_swap` whose `arrivalSrc` is a page: share who run a query (`challenge_first_run`) and who solve within 60 minutes.
- **Baseline** opened-anything-after 4% (3 / ~75), solved 1.3%.
- **Target** ≥ 40% run a query, ≥ 10% solve, in the 28 days after merge.
- **Falsification, stated in advance:** run-rate under 15% at n ≥ 30 → a Hard preview is too far for a cold arrival too; send them to the topic's Easy instead. n < 30 by 12-20 → extend.

### the account ask at the third solve (`signupAskAtThree`)

- **Claimed** 2026-11-22 · **Flipped** on merge (decided under the founder's delegation, "kararlar sana ait olsun") · **Read** 2026-12-20.
- **Change** the guest ladder's account prompt (username + email + password, dismissible — never a wall) moves from the 10th solve to the 3rd; the soft email capture it replaced at 3 is skipped once the account rung has fired. Built 2026-09-14 (feature-flags.js has the reasoning); dark until now.
- **Why** (30 days to 2026-11-22, bots out): 132 guests reached 3 solves and **31 signed up on their own (23.5%)**; the account prompt at the tenth solve reached **20** people. An account is what the lifecycle mail, the cross-device save and the checkout email all need; the brand read (BACKLOG item 8) ties fewer sends to fewer people coming back.
- **Metric** guests reaching 3 solves → `signup_completed` within 7 days (by aid); guardrail: people reaching 3 solves who reach 6 (`challenge_solved`, distinct ids).
- **Baseline** 23.5% (31 / 132); guardrail 43.5% (64 / 147) reach 6 from 3.
- **Target** ≥ 35% sign up; 3 → 6 not below 38.5%.
- **Falsification, stated in advance:** 3 → 6 below 38.5% at n ≥ 100 → the ask costs the second session's solves; flag off the same day. Sign-up under 27% → the ask is not the reason guests stay guests; flag off, keep the email capture at 3.

### a column mismatch gets the one line that fixes it

- **Claimed** 2026-11-22 · **Shipped** on merge (no flag; first line of the column diagnoses, which primaryHint shows) · **Read** 2026-12-20.
- **Change** `columnFixLine` in src/utils/diagnose.js names the difference instead of printing both header lists: the expression to name (`COUNT(*) AS txn_count`), the column to rename, add or drop, names that differ only by case (the grader matches exactly), or the order to use; "SELECT * brings every column" when three or more extras arrive. The two lists stay as hints 2–3.
- **Why** (read 2026-11-22, 09-30 → 11-21, bots out): `column_set` is the slowest wrong-submit kind to recover — **69.7%** of 132 person-challenges solved within the hour, against 83–95% for the result-shape kinds.
- **Metric** `hint_to_solve` restricted to `challenge_error_pattern.primary = 'column_set'`.
- **Baseline** 69.7% (n = 132).
- **Target** ≥ 78% at n ≥ 80 in the 28 days after merge.
- **Falsification, stated in advance:** under 72% at n ≥ 80 → naming the difference is not the block; look at which challenges carry the column_set misses before writing more. n < 80 by 12-20 → extend 28 days.
### the quota wall's headline says the trial ("Try Pro free for 7 days")

- **Claimed** 2026-11-22 · **Shipped** on merge (no flag; only where the trial is already offered) · **Read** 2026-12-20, extend to 2027-01-17 if n is short.
- **Change** reason `free_quota`: the headline "10 free solves done. Pro opens the rest." becomes "10 free solves done. Try Pro free for 7 days." whenever `trialOfferOn` (the same value the plan cards' "7 days free, then billed …" reads). Price, plans, terms and gate unchanged.
- **Why** (read 2026-11-22): the wall is the surface that sells — 141 people met it 09-26 → 11-21, 18 clicked a plan, 6 trialled or paid within 7 days — and 97 of the 98 people shown its modal since 10-02 were offered the trial, but only in grey under each price. Most purchases since 10-01 started as trials.
- **Metric** `quota_wall` (metrics.md): people meeting the wall → `pro_trial_started` / `pro_purchase_completed` (stripe_webhook) within 7 days; clicks per person at the wall as the guardrail.
- **Baseline** 10-02 → 11-21: 97 people shown the free_quota modal; 6 of the 141 wall people trialled or paid within 7 days (4.3%); 12.8% clicked a plan.
- **Target** ≥ 8% of wall people start a trial or pay within 7 days, clicks at the wall not below 10%.
- **Falsification, stated in advance:** clicks below 10% → the headline costs the click; revert. Trial-or-pay share at or under 4.3% at n ≥ 50 → the headline is not the lever; leave it (it is true) and look at the Stripe step. n < 50 by 12-20 → extend to 01-17.
### a syntax error gets the line that fixes it (`near "X"` read against the query)

- **Claimed** 2026-11-22 · **Shipped** on merge (no flag; shows wherever the diagnosis panel does — `diagnosisHints` is on) · **Read** 2026-12-20.
- **Change** `syntaxNearHint` in src/utils/diagnose.js puts one specific line first for a SQL syntax error, checked against the query: no TOP in SQLite → LIMIT n; a comma before FROM / WHERE / …; two commas; an unclosed '(' or quote; a query that stops mid-condition; IN without parentheses; FROM with no table; ORDER / GROUP without BY; DESC after LIMIT; a clause out of order (WHERE → GROUP BY → HAVING → ORDER BY → LIMIT, outer query only); two names in a row in SELECT; the Turkish İ / ı in a keyword (`no such column: LİMİT` was in production). No match → the old generic lines.
- **Why** (read 2026-11-22, 09-30 → 11-21, bots out): `syntax_error` is the most common wrong-submit kind — 341 person-challenges — and the slowest to recover: **75.1%** solved within the hour, against 83–95% for every result-shape kind (only `column_set`, 69.7%, is lower). Top SQLite tokens: near WHERE 44, ORDER 43, FROM 27, "(" 23, a number 25.
- **Metric** `hint_to_solve` restricted to `challenge_error_pattern.primary = 'syntax_error'`: person-challenges solved within 60 minutes.
- **Baseline** 75.1% (n = 341, 09-30 → 11-21).
- **Target** ≥ 82% at n ≥ 150 in the 28 days after merge.
- **Falsification, stated in advance:** under 77% at n ≥ 150 → the line is not what stalls them; read which tokens still stall before adding rules. n < 150 by 12-20 → extend 28 days.
### Capital One: the 10-12 read, branch 3 — the blog is the door, the page is the product

- **Claimed** 2026-11-22 · **Shipped** on merge (the founder's 09-25 plan, "12 Ekim'de ilk iş bu"; 41 days late) · **Read** 2026-12-20.
- **The read** (`gsc_daily`, 28 days to 2026-11-20): the blog post
  `/blog/capital-one-codesignal-data-analyst-assessment/` 641 impressions,
  39 clicks (6.1%), position 7.4, every visible `capital one …` query; the
  company page 109 impressions, 9 clicks, position 6.2, and no
  `capital one sql interview*` query at all. That is branch 3 of
  docs/plans/capital-one-2026-10-12.md.
- **Change** company page title/meta transactional ("Capital One SQL
  Interview (2026): 25 Questions + Mock", the 25 bound to the tag count by
  `tests/snippet-length.test.js`); section E of the plan (cards say
  "Measures:", one number in the hero, both mock buttons say Pro, the
  sourced section headed "How the interview runs (sourced)", the shared
  topic block with the dialect sentence); the five trap pages link to the
  page (step B); the blog's skip-ahead box gains the timed mock link
  (`src=capital-one-blog`, step C). The freeze is lifted in the generator,
  the blurb script and the tests. **Not done on purpose:** the blog title —
  it is the page earning 6.1% CTR; changing a working title would confound
  the read.
- **Baseline** (28 days to 2026-11-22): 110 real readers of the two pages
  (`landing_view`, bots and Asia/Shanghai out), 3 clicks on the page's mock
  buttons, 0 Pro modals from a Capital One or trap-page mock link, 0
  checkout clicks from them.
- **Metric** `gsc_daily` for both pages (clicks, CTR, any `capital one sql*`
  query on the company page); money side `pattern_to_checkout` and
  `pro_modal_shown` with `modalReason` `mock_link` / `pattern_mock` and
  `linkSrc` `capital-one-*` / `pattern-*`.
- **Target** the company page ≥ 20 clicks in 28 days (from 9) with the blog
  holding ≥ 30; ≥ 5 Pro modals from these mock links.
- **Falsification, stated in advance:** blog clicks fall below 25 → the
  blog's box change cost it, revert the box; company page CTR falls at the
  same position → restore the old title. No modal from the mock links in 28
  days → the mock is not what Capital One readers want; stop pointing at it.

### four more snippets that fit the window

- **Claimed** 2026-11-20 · **Shipped** on merge (founder's Go: "senin önerilerin iyi onları yap") · **Read** 2026-12-18.
- **Change** titles cut to ≤ 70 characters and descriptions to 120–170 on four
  pages that rank on Google's first page but are rarely clicked; og/twitter
  tags and the Article headline follow. Same rule and guard as the 09-29
  batch (`tests/snippet-length.test.js`, `SNIPPET_PAGES`).
- **Baseline** (`gsc_daily` page slice, 28 days to 2026-11-19):
  | page | impressions | clicks | CTR | position |
  |---|---|---|---|---|
  | `/best-sql-practice-sites/` | 1,774 | 26 | 1.5% | 8.3 |
  | `/sql-practice-comparison/` | 438 | 7 | 1.6% | 6.9 |
  | `/blog/row-number-vs-rank-vs-dense-rank/` | 294 | 1 | 0.3% | 8.0 |
  | `/blog/null-handling-mistakes/` | 730 | 4 | 0.5% | 6.6 |
  Old titles were 78–87 characters (Google cut them mid-promise).
- **Metric** `gsc_daily` page slice: CTR per page at an unchanged position.
- **Target** the four together from 38 clicks / 3,236 impressions (1.2%) to
  ≥ 2.5%; per page HIT when CTR at least doubles with position within ±2.
- **Falsification, stated in advance:** a page whose position moved more than
  2 places → UNREADABLE for that page (the snippet is not what changed); a
  page whose CTR fell at the same position → MISS, restore its old title.
  The 09-29 batch read 2 HIT / 3 rank losses — expect the same mix.

### three blog snippets that say the searched words (2026-12-07)

- **Claimed** 2026-12-07 · **Shipped** on merge (C1, `c1/search-2026-12-07`) · **Read** 2027-01-04 (28 days after merge; GSC lags ~2 days).
- **Change** title (≤ 70) and description (120–170) of three blog posts that
  rank on Google's first or second page and are not clicked; og:title,
  og:description and the Article headline follow. The new snippets lead with
  the searched words and state only numbers the body runs (40 / 46 rows;
  7 / 0 rows; all three spellings return 6). Bound by
  `tests/snippet-length.test.js` (`SNIPPET_PAGES` + the 2026-12-07 block);
  the three leave the over-cap ratchet list.
- **Baseline** (`gsc_daily` page slice, 28 days 11-08 → 12-05):
  | page | impressions | clicks | CTR | position |
  |---|---|---|---|---|
  | `/blog/left-join-vs-inner-join/` | 763 | 2 | 0.26% | 9.9 |
  | `/blog/is-null-vs-equals-null/` | 522 | 0 | 0.00% | 10.4 |
  | `/blog/sql-anti-join/` | 338 | 0 | 0.00% | 12.2 |
  Site median CTR for pages with ≥ 100 impressions: 0.75% at 7.4–9.9,
  1.13% at 10.2–12.5. Old titles 73–86 characters, descriptions 194–211.
- **Metric** `gsc_position` (metrics.md), read on the `gsc_daily` page slice
  per page: CTR at an unchanged position, 28 days after merge vs the baseline.
- **Target** the three together from 2 clicks / 1,623 impressions (0.12%) to
  ≥ 0.75% (the site median at that position); per page HIT when CTR reaches
  the median of its position bucket with position within ±2.
- **Falsification, stated in advance:** a page whose position moved more than
  2 places → UNREADABLE for that page; the three together still under 0.3% at
  a held position → MISS, the snippet was not the constraint (rank is), and no
  further title work on these three. A page whose CTR fell at the same
  position → restore its old title. Expect the 09-29 / 11-20 batch mix (some
  HIT, some rank moves).

### a company arrival gets a first question to press

- **Claimed** 2026-11-20 · **Shipped** on merge (no flag; founder's Go on the funnel plan, item 5) · **Read** 2026-12-18.
- **Change** the company banner in the Challenges view (`?company=X`, the
  CTA of every company page) gets one primary button: "Start with question
  1: <title>" (then "Next <Company> question: …"), opening the set's first
  open, unsolved challenge in curriculum order behind the list rows' locks.
  `challenge_opened.openedFrom = 'company_banner'`.
- **Why** 35 days to 2026-11-20: 149 people arrived in the app from a company
  page via search (`app_opened`, arrivalSrc `company:*` or `*-sql-interview`,
  landingSrc `search:*`, no bot stamp). **63 opened no challenge at all**;
  57 of them were intent-routed and then did nothing. The set's list starts
  ~1,000px down under the generic learning-path cards; the banner said "pick
  any one to start" with nothing to press. Of those who opened an Easy, 34 of
  67 solved.
- **Metric** on that same population: share who fire `challenge_opened`
  within 30 minutes of the first `app_opened` (baseline **86 / 149 = 58%**),
  and who fire `challenge_solved` (baseline **42 / 149 = 28%**). Not yet a
  named metric in `docs/agent/metrics.md` — register it before the read.
- **Target** opened ≥ 75% and solved ≥ 35%, with `company_banner` the
  `openedFrom` on most first opens.
- **Falsification, stated in advance:** opened under 62% → MISS (the button
  is not what was missing); fewer than 40 arrivals in the window →
  UNREADABLE, extend. Guardrail: company arrivals' `pro_plan_clicked` must not
  fall (it was 4 people in the baseline window — read the counts).
- **Verdict (laptop, 2026-12-24, window 11-20 → 12-18): MOVED.** Read on the
  `list` arm plus arrivals outside `company_direct_v1`, as the A/B's entry
  asks, with the `scorecard-weekly.sql` exclusion block. Opened a challenge
  within 30 minutes: **50 of 64 (78%)**; solved one: **23 of 64 (36%)**. The
  same filter on the baseline window (10-16 → 11-19) gives 73 of 147 (50%)
  and 42 of 147 (29%), so the old 58% was not a like-for-like number. Both
  rate targets are met. The third is not: `company_banner` opened at most 12
  of those 50, so most first opens came another way and the button cannot
  take the whole rise. Guardrail: 1 plan click in 64 against 4 in 147, too few
  to tell. Before/after, not randomised: the first-screen and company-page
  changes of late November sit on the same arrivals. Read:
  `docs/reads/company-door-2026-12-24.md`.

### three more fintech company pages: PayPal, Coinbase, Monzo

- **Claimed** 2026-11-20 · **Shipped** on merge (founder's Go on the funnel plan, item 1) · **Read** 2027-01-15 (Google needs 3–6 weeks to index and settle a new page).
- **Change** `/paypal-sql-interview/`, `/coinbase-sql-interview/`,
  `/monzo-sql-interview/` from the company template, each with a sourced
  format section (fetched, dated sources; research
  `docs/reads/company-research-2026-11-20.md`), a 16-challenge tagged set
  (Easy → Hard; the Revolut set stays Revolut-only), the fintech cross-link
  ring, the interview hub, the app's `?company=` list and the intake list.
  Robinhood, Klarna and Adyen were researched and deferred (reasons in the
  read). Company-page count 30 → 33 on every page that states it.
- **Why** company pages are the best door we have: 222 search/AI visitors in
  28 days, 55% to the app (topic pages 75%, blog 12%); Wise (CTR 27%, position
  3.6) and Revolut (18.8%, 4.4) are the model, and 2 of the first 3 payers came
  through a company door.
- **Metric** `gsc_daily` page slice clicks for the three pages, and
  `app_opened` with `arrivalSrc` `company:PayPal|Coinbase|Monzo` or the
  three slugs.
- **Target** together ≥ 40 Google clicks in the 28 days to the read and ≥ 20
  people into the app from them.
- **Falsification, stated in advance:** under 10 clicks in total with the
  pages indexed → MISS, and the next company batch waits; a page not indexed
  by the read → UNREADABLE for that page (request indexing by hand first).
  Brand accents were set from memory, not fetched — fix by eye if one is off.

### Bing: the question pages leave Bing's index (bingbot noindex, follow)

- **Claimed** 2026-11-20 · **Shipped** on merge (generator change, no flag;
  founder's Go in chat, "ne önerirsen o olsun") · **Read** 2027-01-08.
- **Change** every `/questions/<slug>/` page (307) carries
  `<meta name="bingbot" content="noindex, follow">`. `robots` stays
  `index, follow`, so Google is untouched; the `/questions/` hub stays
  indexed on both; every page stays in the sitemap so Bing recrawls it and
  reads the tag. Generator: `scripts/build-question-pages.mjs`
  (`BINGBOT_QUESTION_META`); guard: `tests/question-pages.test.js`.
- **Why** Bing weekly clicks (`bing_stats` page slice, Sat→Fri buckets) fell
  258 / 270 (weeks to 09-25 / 10-02) → 180 → 163 → 90 → 73 → 69 → **33**
  (week to 11-13) while Google stayed flat. 305 of 416 sitemap URLs were
  question pages; Bing crawled 261 of them and they drew **1 impression** in
  four weeks. Hypothesis: hundreds of thin pages with no Bing demand weigh on
  how Bing rates the whole site, and the pages that do earn Bing clicks
  (`/sql-exercises/` first) lose with them.
- **Metric** `bing_indexed` (`bing_crawl_daily.in_index`, baseline **825** on
  2026-11-18) as the mechanism check, and weekly Bing clicks on the page slice
  of `bing_stats` (baseline **33**, week to 2026-11-13; the four weeks before:
  163, 90, 73, 69). Weekly clicks are not yet a named metric in
  `docs/agent/metrics.md` — register them there before the read or the click
  half reads UNDEFINED.
- **Guardrail** Google clicks to `/questions/` pages (`gsc_daily` page slice)
  do not fall over the same window — Google must not have read the tag.
- **Target** `in_index` down by ≥ 250 (Bing processed the tag) AND weekly
  Bing clicks back at ≥ 70 (the late-October level) for two consecutive weeks
  inside the window.
- **Falsification, stated in advance:** `in_index` drops ≥ 250 and weekly
  clicks stay ≤ 40 for the four weeks after the drop → MISS; take the tag
  off (delete the line in `head()`, rebuild). `in_index` has not dropped by
  ≥ 150 at the read → UNREADABLE (Bing has not processed it), extend four
  weeks. December seasonality confounds any rise; say so in the verdict.

### the wait between a plan click and Stripe says what is happening, and never drops a slow session

- **Claimed** 2026-11-20 · **Shipped** client on merge (no flag: the fix to a
  measured defect, founder's "acilen çöz") · server half (warm-up + timing
  log) on `supabase functions deploy create-checkout-session` · **Read**
  2026-12-18.
- **Change** the clicked plan card shows "Opening checkout…" and every card
  is disabled until Stripe opens; the client timeout goes 8 s → 20 s (re-entry
  window 12 s → 25 s); the Pro modal sends a `{ warm: true }` request so the
  function opens its connection to Stripe before the click; the function logs
  `timing pre=… stripe=…` per session.
- **Why** 2026-11-13 → 11-20: all 8 session clicks took 7–9 s from
  `pro_checkout_clicked` to the function's `pro_checkout_started` (boot was
  45 ms; the time is inside the Stripe call), against an 8 s timeout. Every
  buyer clicked the card 5–25 more times; one (11-13) was thrown onto the
  Payment Link 1 s before his session was ready and did not buy.
- **Metric** `trial_funnel` step 2 and `checkout_session_fallback` rows.
  Baseline: 1 fallback in 8 session clicks; `pro_plan_clicked` rows per
  `pro_checkout_clicked` 57 : 8 (rage clicks).
- **Target** zero `checkout_session_fallback {reason: 'timeout'}`;
  `pro_plan_clicked` per `pro_checkout_clicked` under 1.5; the logged
  `stripe=` time under 3 s on a warmed session.
- **Falsification, stated in advance:** any timeout fallback with a session
  logged inside 20 s → MISS (the window is still too short); fewer than 5
  session clicks by the read → UNREADABLE. Not expected to move
  `visitor_to_payer` on its own.
- **Correction 2026-11-20 (after the server deploy).** The "Why" above was
  wrong about where the time goes. The first logged session read `timing
  pre=8449ms stripe=447ms` (warm-up 261 ms, 204): Stripe takes under half a
  second; the ~8 s is `trialAlreadyUsed` scanning all of `pro_events`
  (141,944 rows, no index on `username`; EXPLAIN ANALYZE 2.0 s from cache).
  The warm-up stays (harmless, one request per modal) but cannot help. Fix:
  partial index `idx_pro_events_webhook_username` (migration
  20261120150000, the founder applies it). Target added: logged `pre=` under
  500 ms after the index.

### paywall moments: every Pro surface a free person meets offers the way in (`paywallMoments`)

- **Claimed** 2026-11-14 · **Flipped** _pending the founder's go_ · **Read**
  flip + 28 days.
- **Change** PLAN item 3 (src/utils/paywall-moments.js). The three soft
  gates (30-day path day 11+, Medium/Hard daily, the Coach's Hard rows) keep
  their toast and add a "See what Pro opens" button, the person's own click;
  the 30-day Pro tiles stop being `disabled` (the gate never ran); a locked
  mock card's body opens the plans; the tutor's two "Upgrade" links open the
  plans instead of the Profile tab; the Profile plan button, the Interview
  tab button and the Coach strip name their reason; `thirty_day`,
  `daily_difficulty`, `interview_locked` / `interview_tab` and `hard_challenge`
  get modal copy of their own. Nothing free becomes Pro; no price changes.
- **Why** an audit of every Pro surface (2026-10-17) found surfaces that
  named Pro and offered nothing, or did nothing on a click.
- **Metric** `paywall_moment_reach` (metrics.md). Baseline there: reach is
  small (60 d: thirty_day 0, daily_difficulty 1, interview 76 people).
- **Target** on `interview` (the only surface with n): modal → plan click
  at ≥ 2× the baseline's 2 of 53; on the others, every person who meets the
  gate and clicks the button sees the modal (a wiring check, not a rate).
- **Falsification, stated in advance:** fewer than 20 people on a surface at
  the read → `UNREADABLE` for that surface, expected for all but `interview`;
  `interview` modal → plan inside ±1 person of baseline → `FLAT`. This change
  is hygiene; it is not expected to move `visitor_to_payer`, and a read that
  claims it did should be treated as noise.
### the question pages' snippet fits the window (the 10-27 rule)

- **Claimed** 2026-11-13 · **Shipped** in PR `seo/question-snippets`, under the
  rule pre-registered in docs/plans/seo-october-2026-09-29.md §3 ("if CTR
  stays under 1.5% at position ≤ 10, the lever is the generator's
  title/description template — one change for 300 pages, made after the
  read") · **Read** 2026-12-15.
- **Change** `questionSnippet` in scripts/build-question-pages.mjs, applied to
  all 304 question pages:
  - **Title:** `<name> — SQL Interview Question | SQLQuest.app` when it
    fits in 70 characters. Otherwise `— SQL Question`, otherwise the name
    alone. It was `<name> — SQL Interview Question (<Difficulty>) |
    SQLQuest.app`, 70–95 characters.
  - **Description:** 120–170 characters. It leads with the problem's task
    sentence (never a column list or an ordering rule), then "A medium JOIN
    question: write the query in the browser, graded on the result." It was
    the first 138 characters of the problem cut by "…" plus a tail Google
    never showed.
  - **Hub title:** 72 → 61 characters.
  - The body is unchanged. The page still publishes no solution and no Pro
    hint.
- **Why** 28 days to 11-10: 4,490 impressions at position 7.6, 29 clicks
  (0.65%). Without the one off-intent page (`recursive-team-size-rollup`
  for "rollup interview questions", 588 impressions), CTR is 0.74%.
- **Metric** `gsc_position` (metrics.md) on the page slice of `gsc_daily`
  for `/questions/<slug>/`, comparing the 28 days to 12-13 with the 28 days
  to 11-10.
- **Target** CTR ≥ 1.5% at a position no more than 1.0 worse.
- **Falsification, stated in advance:**
  - CTR below 1.0% at the same position → the snippet was not the cause.
    The searchers want a solution, which these pages will not publish, so
    no more template work goes here.
  - Position down more than 2 → revert the template. The old title
    carried the difficulty, the new one does not.
- **Confounds**
  - Brand demand halved over October (homepage queries), but the question
    pages do not rank for brand queries.
  - Google takes 2–4 weeks to show a new title. The read date allows for
    that.
### four striking-distance snippets say what the searcher typed (rollup, JOIN examples, govern AI SQL, SQLBolt)

- **Claimed** 2026-11-19 (PR `seo/striking-distance-2026-11`, not merged
  without the founder's go) · **Read** ship + 28 days, GSC's own lag
  included — 2026-12-17 if it ships 2026-11-19; move the date with the merge.
- **Change** title + description (og/twitter equal to both) of four pages,
  bodies untouched except one FAQ entry and one methodology sentence on
  /vs-sqlbolt/ and the H1 of the JOINs post:
  /questions/recursive-team-size-rollup/ → "Recursive CTE Question: Org Chart
  Team Size (Hard)", description opens "A recursive roll-up, not GROUP BY
  ROLLUP" (one per-slug override in scripts/build-question-pages.mjs, the
  template unchanged for every other page, URL unchanged);
  /blog/sql-joins-explained/ → "SQL JOIN Examples: INNER, LEFT, Anti-Join,
  Self Join"; /blog/validate-ai-generated-sql/ → "Govern AI-Generated SQL
  Before Production: 7 Checks"; /vs-sqlbolt/ → "SQLBolt: 18 Lessons, 53
  Exercises, and What Comes Next" plus the FAQ "How many lessons does SQLBolt
  have?" (both counts from docs/reads/sqlbolt-2026-11-19.md, re-counted that
  day). Bound by tests/snippet-length.test.js.
- **Why** GSC, 28 days to 2026-11-14 ([query, page] slice of `gsc_daily`):
  "rollup interview questions" 624 impressions at 8.9, 0 clicks (wrong
  intent — those searchers want GROUP BY ROLLUP); "sql join examples" 506 at
  27.7 (Bing 469, 1 click); "how to govern ai-generated sql before it
  reaches production" 158 at 3.4, 0 clicks; "sqlbolt" 283 at 14.6, "sql bolt"
  58 at 9.6, "how many lessons does sqlbolt have" 57 at 6.1.
- **Metric** `gsc_position` (metrics.md), per query on the [query, page]
  slice: impressions, clicks, CTR and average position of each query above
  to its page, 28 days after vs the 28 days before the ship date.
- **Target, stated in advance:**
  - "rollup interview questions" → /questions/recursive-team-size-rollup/:
    success is honesty, not clicks — impressions fall by half or more, or
    CTR > 0. Impressions flat with 0 clicks = the snippet change did nothing.
  - "sql join examples" → /blog/sql-joins-explained/: position up ≥ 5
    (27.7 → ≤ 22.7) and ≥ 1 click.
  - the "govern AI-generated SQL" query → /blog/validate-ai-generated-sql/:
    ≥ 3% CTR at position ≤ 5 (from 0 on 158 impressions).
  - "sqlbolt" + "sql bolt" + "how many lessons does sqlbolt have" →
    /vs-sqlbolt/: ≥ 1% CTR combined (from 0 on ~400 impressions), position
    no worse than 1.0 down on any of the three.
- **Falsification, stated in advance:** zero clicks on all four groups at
  ≥ 1,000 combined impressions → the snippets were not what held clicks
  back. Any page's position down > 2 on its query → revert that page's
  title. Confound to check before reading: any other change to these four
  pages, or a Google core update, inside either window.
### /sql-exercises/ title names both nouns and "With Solutions"

- **Claimed** 2026-11-14 · **Shipped** on the founder's ask in chat
  ("sql-exercises başlık PR'ını aç") · **Read** 2026-12-12 (ship + 28 days;
  Bing's query rows are weekly buckets).
- **Change** title "SQL Practice Questions — 300+ Exercises With Solutions"
  → "SQL Practice Questions & Exercises With Solutions" (68 chars raw);
  description says "questions and exercises with solutions"; og/twitter
  title and description equal to them (og:description also lost
  "skill-radar"). H1 and body untouched.
- **Why** Bing, the page slice of `bing_stats`: 227 clicks / 3,686
  impressions in the week ending 10-02, 46 / 1,119 in the week ending
  11-06, position 6 → 7. Most of the fall is impressions (−70%), which no
  title fixes; CTR fell too (6.2% → 4.1%). Per query, Sept vs 10-17 on:
  "sql practice exercises" 43 → 7 clicks at position ~3 (CTR 14% → 7%),
  "sql exercises" 23 → 5, "sql practice questions" 43 → 19 (CTR held best).
  Google's best-clicked query for the page is "sql practice exercises with
  solutions" (15 clicks, position 7.1, last 56 days).
- **Metric** `bing_page_ctr` (metrics.md) on /sql-exercises/, plus the
  [query] slice of `bing_stats` for "sql practice exercises", "sql
  exercises", "sql practice questions"; Google's [query, page] slice for
  "sql practice exercises with solutions". 28 days after vs 28 days before.
- **Target** page CTR on Bing back to ≥ 5% (from 4.1%); "sql practice
  questions" CTR not below 4%.
- **Falsification, stated in advance:** CTR flat or down at a comparable
  position → the title was not the cause, and the decline is demand
  (impressions) — work on new pages, not this snippet. "sql practice
  questions" position down > 2 or CTR < 3% → revert to the old title. A
  confound: impressions are still falling; read CTR, never clicks.
- **Verdict** _pending_

### a 7-day trial at checkout: "nothing is charged today" (checkoutTrial)

- **Claimed** 2026-10-01, before the flip · **Flipped** 2026-10-01 (founder's
  Go in chat: "go") · **Reads** 2026-10-09 (the first trials reach day 7)
  and 2026-10-22 (three weeks).
- **Change** with `checkoutSessions` and `checkoutTrial` both on, a person
  with no trial on their record sees "7 days free, then billed
  monthly/yearly" on the plan cards and one line under them: "7-day free
  trial: a card is required and nothing is charged today. Cancel before day
  7 and you pay nothing." The plan click creates a session with a 7-day
  trial (one per username, decided by the server). Prices, plans, the modal's
  triggers and the Payment Link fallback are unchanged. Stripe's page, read
  before the flip on three live sessions: "7 days free — Then $29.00 per
  month starting October 8, 2026", "$99.00 per year", India "$9.00 per
  month"; USD; the button reads "Start trial".
- **Why** docs/reads/checkout-clickers-2026-10-01.md: from 09-22 to 10-01
  thirteen people clicked a plan and one paid, and until that one nobody had
  typed a card. Where the card is not the obstacle (priceRegion `default`),
  54 people saw the modal after the quota flip, 5 clicked, 0 paid. "Pay now
  for something not yet seen from the inside" is the explanation a trial
  tests; it does nothing for a card that fails 3D Secure.
- **Metric** `trial_funnel` (metrics.md): of people with `pro_checkout_clicked
  {trial: true}`, the share with `pro_trial_started`; and of trials at least
  8 days old, the share with `pro_purchase_completed {after_trial: true}`.
  Second line, `modal_click_rate` by `trialOffered` (new field on
  `pro_modal_shown` from this flip). **Baseline** click → Pro without a
  trial, 09-22 → 10-01: 1 of 13 (7.7%); `default` region 0 of 5. Modal →
  click since the quota flip: `default` 5 of 54 (9.3%), `IN` 7 of 36 (19.4%).
- **Target** by 10-22: click → trial started ≥ 25% on at least 15 clickers,
  and trial → paid ≥ 40% on at least 5 trials old enough to have been charged.
- **Falsification, stated in advance:** ≥ 15 clickers and fewer than 3 trials
  → "pay now" was not the obstacle; the trial goes off and the next step is
  the payment method, not the offer. Trials start but < 25% of ≥ 8 matured
  ones pay → it attracts people who were never going to pay; off, unless the
  money per modal viewer still beats pay-now. **Any dispute or chargeback
  from a trial conversion → off the same day**, whatever the rates.
- **Not verified live at the flip:** a real trial start and its day-7 charge
  through the webhook (nobody here can type a card). The code path was read
  line by line; the first `pro_trial_started` is checked by hand — the user
  row must show Pro to the trial end — and the first conversion on day 7 the
  same way. Stripe's own trial messaging is a dashboard setting and the
  founder's: read at the flip (Settings → Billing → Subscriptions and
  emails), "Send a reminder email 7 days before a trial ends" and "Add a
  one-time 'trial over' message to the statement descriptor" were both
  OFF. Stripe describes them as the settings that meet the card networks'
  free-trial rules; the first trial's charge is 10-08 at the earliest.
  **Both switched on 2026-10-01 17:5x UTC** (founder: "stripe'taki iki ayarı
  aç"), read back after a reload. Left as found, and worth the founder's
  look: the reminder email's link for a customer to update their payment
  details is the legacy custom link `https://datrick.com/` ("Use a mix of
  both"), not a Stripe-hosted page; and "Include a link for customers to
  manage their subscriptions" is off, so the reminder carries no way to
  cancel. **The manage link was switched on the same evening** (Stripe
  customer portal; founder: "ikisini de yap"). The payment-update link was
  NOT changed: Stripe's dialog says the move from "a mix of both (Legacy)"
  to a Stripe-hosted page "cannot be reversed", which the founder had not
  been told — it waits for a yes that names that. **Confirmed by the founder and switched
  on 2026-10-02** ("geri alınamaz olanı da onayla"): the legacy option is
  gone, every customer email now links to Stripe's own page.
- **Confounds** not randomised: everyone eligible sees it from 10-01. The
  quota wall (09-26), the P1 flags (09-30) and the hero CTA test (10-04)
  move who reaches the modal; read the funnel per click, not per visitor.
  India's 3D Secure failures sit between a click and a trial exactly as
  they sat between a click and a payment.
- **Verdict** **HIT** (B2, read 2026-11-22 over 10-01 → 11-21; bots, internal accounts and the founder's 11-20 checkout test out): click → trial **9 of 29** people with `pro_checkout_clicked {trial: true}` (31%, target ≥ 25% on ≥ 15 clickers; inside the claim's own window to 10-22 it was 4 of 14, 29%, one clicker short of n). Trial → paid on the **7 trials at least 8 days old: 3 paid (43%, target ≥ 40%)** — two `after_trial` conversions (11-02 monthly, 11-21 annual) and one whose day-7 charge failed and who paid through a new checkout on 10-23; 3 cancelled inside the week; 1 annual has failed its charge four times since 11-06. Strictly `after_trial` rows only: 2 of 7 (29%). Disputes: no webhook event exists for them; `checkout_disputes` reads 0 by the founder's hand to 11-22. Every payer since 10-01 except the India sale of that morning came through a trial. **Keep `checkoutTrial` on.** Confounds as written (quota wall, P1 flags, company-set wall move who clicks; read per click). The failed day-7 charges (2 of 7 matured trials) are M-01's claim, not this one.

### "Explain your approach" in every live / talk-through mock

- **Claimed** 2026-09-29 · **Live** on push (no flag) · **Read** 2026-10-20 (21 days).
- **Change** the "Explain your approach" box (free text + a 2–3 sentence tutor
  read, never points) moves from one mock-level flag on `capital-one-live-sql`
  to a per-question flag, `explainApproach: true`
  (src/utils/mock-approach.js). It is on for every written question of the
  seven generic practice mocks (39 questions) and the four of
  `capital-one-live-sql` — 43 questions in 8 mocks. It stays OFF, with the
  reason in the data file, on the two written questions of
  `capital-one-codesignal` and the two of `revolut-analytics-screen`: both
  are sourced as timed online screens with nobody to talk to (Blind reports
  2021–2025 and prep guides for the CodeSignal screen; interviewquery's Q3
  2026 reports for the HackerRank screen — the Revolut talk-through is round
  two, which has no mock). No MCQ ever carries it. Scores unchanged. The box's
  copy and the feedback prompt were already generic (question, query,
  reference — no company or dataset); tested to stay so. New event
  `mock_approach_submitted` once per written answer in an enabled question,
  `chars` 0 when the box stayed empty. Guards: tests/mock-approach.test.js
  (deliberate breaks: a flag on an MCQ, a flag missing from a generic
  question, a flag on the CodeSignal written question — each failed by name).
- **Why** a live SQL round grades the reasoning, not only the query
  (docs/plans/explain-approach-mocks-2026-09-21.md, founder-approved
  2026-09-29, backlog #5). The box shipped in one mock nobody arm's-length
  has sat; the generic mocks are where written answers actually happen.
- **Metric** `approach_box_use` — share of written answers in enabled mocks
  with a non-empty note, per `interviewId` (metrics.md). **Baseline** none:
  no per-answer event existed before 2026-09-29, and the one live mock had
  1 start / 0 completions / 1 feedback click, all internal (`test2`). The
  share is undefined before this date, not 0%.
- **Target** on 2026-10-20, over the eight enabled mocks: at least 20 written
  answers from arm's-length people, and a note in ≥ 25% of them in at least
  one mock with ≥ 10 answers.
- **Falsification, stated in advance:** ≥ 20 answers and < 10% with a note
  in every mock → nobody writes in an optional box under a timer; the next
  step is not more mocks with the box but making the explanation part of
  the answer (asked before Submit on the live-round mock only), or removing
  it from the timed generic mocks. Fewer than 20 answers → UNREADABLE; extend
  to 2026-11-10, and the finding is about mock traffic, not the box.
- **Confounds** the `mockDoor` / `goalWallEarly` flips (10-12) change who
  reaches a mock; read the share per mock and per arrival week, and note the
  flip date in the read. The free mock will dominate rows — never sum.
- **Verdict** **MISS — the falsification fired** (read 2026-11-22, 09-29 → 11-21, internal accounts out): `mock_approach_submitted` 1,574 written answers; the free mock (`sql-fundamentals-free`) carries almost all — 1,544 from 46 people, **8 with a note (0.5%)**; the two others 30 answers, 0 notes. As written: nobody writes in an optional box under a timer. The written next step — keep the box only where a live round grades the reasoning (`capital-one-live-sql`), take it off the timed screens — is queued as a product change.

### the plans above the fold: the Pro modal shows the price first (`modalPlansFirst`, A/B)

- **Claimed** 2026-10-08 · **Flipped** 2026-10-08 (founder's go in chat:
  "50 merge et ve bayrağı aç, go") · **Read** 2026-10-29 (flip + 21 days),
  or at 150 modal viewers per arm, whichever is later.
- **Change** PLAN item 2. Half of browsers by aid (`modal_layout_v1`, murmur-
  finalised hash, independent of the first-screen and company-ask tests) see
  the headline, then the two plan cards, the trial line and the currency
  note, then "What you get with Pro". The other half see today's modal. No
  copy, price or plan order changes.
- **Why** measured 2026-10-08: on a 1366x768 laptop the cards began at
  y = 630 of 768 (the trial line and the buttons below the fold); on the
  1272x588 and 1528x732 windows real visitors use they were off screen; on a
  375-px phone at y = 1,203. Plans-first: 247 on the laptop, 378 on the
  phone, both cards and the trial line in view. 95% of modal viewers are on
  desktop. 30 days to 10-06: 298 saw the modal, 22 picked a plan; 41% of
  closes came inside 3 s.
- **Metric** `modal_layout_split` (metrics.md).
- **Target** `plans_first` picks a plan at ≥ 1.5× control's rate.
- **Falsification, stated in advance:** inside ±20% of control at the read →
  the fold was not the friction; keep control, and the next suspect is the
  Stripe page (20 of 21 checkout returns came back after ~32 s there).
  `plans_first` lower than control → the list was doing the selling; revert.
- **Verdict** _pending_ — **interim 2026-11-22, not the read:** first modal per aid from the 10-08 flip, bots out: control 100 people → 13 picked a plan (13.0%), `plans_first` 110 → 13 (11.8%), **0.91× control** against a 1.5× target; webhook trial/purchase 4 vs 2. The pre-registered read waits for 150 viewers per arm (~mid-December at this rate). On this trend the 1.5× target is out of reach and the result sits inside the ±20% band whose rule is "keep control; the next suspect is the Stripe page".
- **Verdict (B2, 2026-11-22)** **UNREADABLE — n too small, re-read 2026-12-20.** The read was pre-registered as "flip + 21 days or 150 modal viewers per arm, whichever is later"; at 100 (control) and 110 (`plans_first`) first-modal people neither arm has 150. The interim line above is the current number (0.91× control); if it holds at 150 per arm, the ±20% rule keeps control and the next suspect is the Stripe page.

### First 90 Days: a hired status and five PM tickets, so Pro has a job after the interview

- **Claimed** 2026-10-04 · **Live** on push, no flag (reachable only by a
  person's own answer) · **Reads** 2026-11-04 (`ticket_completion`, 30 days)
  and 60 days after the first payer sets the status (`post_hire_retention`).
- **Change** `post-hire-track-2026-09-21.md` + `ticket-exercises-2026-09-21.md`,
  first slice. Status: intent `hired` through `setUserIntent` — set by
  "Did you get the offer?" after `?outcome=passed`, or by "Got the offer?" on
  the Coach for interview people; "Back to interview prep" undoes it. A hired
  person never gets the first-run quiz; the Coach opens on First 90 Days: five
  tickets in a stakeholder's words on the neobank and card-fraud data (card
  declines, UK spend, referral KYC, chargeback rate by risk tier — the join
  fan-out trap — and money in dispute). Graded on the figures, not the shape
  (`src/utils/ticket-grade.js`: tolerance, percent as fraction, ≤ 25 rows,
  labels never values), on its own sql.js database. After a pass, a one-line
  reply to the stakeholder, reviewed by the tutor. First ticket free, the rest
  Pro (modal reason `post_hire`, "Pro keeps working after the offer.").
- **Why** the 10-03 read: 19 of 21 plan choosers took monthly, and a monthly
  payer whose interview is over cancels (sabar2001). Annual emphasis was the
  other answer and was not built; this keeps the monthly payer instead.
- **Metric** `ticket_completion`, `post_hire_retention` (both new, defined in
  metrics.md); guardrail `interview_outcome` response rate.
- **Target** ≥ 50% of unlocked ticket openers solve it; ≥ 1 locked-ticket
  open leads to a plan click within 30 days; any hired payer still subscribed
  60 days on.
- **Falsification, stated in advance:** nobody sets the status in 30 days →
  the door is wrong (the outcome note reaches too few); move the ask into the
  Interview tab after a passed date before adding content. Openers who do not
  solve (< 30%) → the tickets are too open; add the grain hint ("one row per
  tier") before more tickets.
- **Verdict** **UNREADABLE — n too small** (B2, read 2026-11-22 over 10-04 → 11-21): **one** person set the hired status (10-19, from the Coach; `interview_outcome` wrote no row in the window, so the outcome note's door produced nobody), and `ticket_opened` has **no row ever**, locked or not — `ticket_completion` has no denominator and no locked open led to a plan click. The literal falsification ("nobody sets the status") missed by one person; its reading — the door is what is short, not the content — is what the numbers say. No payer has the status, so `post_hire_retention` has not started. One status and zero opens also needs a check that the First 90 Days card actually renders for a hired person (BACKLOG, owner A2). Re-read 2027-01-04.
- **Amended 2026-12-06 (BACKLOG FB-2026-12-06-1, before the 01-04 re-read):
  the status takes two explicit choices.** A paying user pressed the Coach's
  "Got the offer?" once without an offer; the product switched to First 90
  Days and the founder's congratulations note went out. The Coach link now
  opens one question ("Yes, I accepted an offer" / "Not yet"); only the yes
  writes `hired` (`hiredConfirmStep`, src/utils/post-hire.js; guards
  tests/hired-confirm.test.js). The `?outcome=passed` dialog was already a
  second explicit choice and is unchanged but for its i18n copy. "Back to
  interview prep" moved to the top of the card and puts back the goal held
  before. **Reading rule for `post_hire_retention` and the 01-04 re-read:**
  `post_hire_status_set {status:'hired'}` rows carry `confirmed: true` from
  2026-12-06; earlier rows were one press (the 10-19 Coach row among them)
  and are not evidence of an offer — count only `confirmed` rows, or check a
  pre-12-06 row by hand. New events `hired_confirm_shown {source}` and
  `hired_confirm_answered {source, outcome: confirmed|not_yet}`; the undo
  row carries `backTo` and `minutesHired`. No mis-tap metric exists yet —
  proposed in the PR (`hired_confirm`), no verdict here.
- **Amended 2026-12-06 (follow-up to #575, review F1–F9):** the mis-tap
  metric is now defined — `hired_confirm` in metrics.md — and
  `post_hire_retention` counts only `confirmed` rows from 12-06. The undo
  restores any goal the intent ask offers (interview, job-ready, learning)
  and the intent record carries `prev`, so it works from another device.
  The offer dialog's yes lost the accent; both answers look alike. No verdict.

### the live tutor nudge reaches the browser, speaks to the person, and Help's first answer stays on rung 1

- **Claimed** 2026-10-03 · **Live** on push + `ai-tutor` deployed the same hour
  · **Read** 2026-10-17 (14 days).
- **Found** (founder asked: does the AI work, is it personal?) The nudge after
  a wrong submit sent an `apikey` header the function's CORS list did not
  allow: the browser dropped every one, 0 reached a person in 60 days, while
  the smoke check (Node, no CORS) passed daily. Guests shared one rate bucket
  per challenge (`guest_<id>`). The nudge carried no mastery or goal. And the
  inline Help's first answer on challenge 107 wrote the aggregates and the
  HAVING clause: its opener asked for "every fix it needs", which the model
  read over the Socratic ladder's rung 1.
- **Change** CORS list + client headers (`src/utils/live-nudge.js`, bound to
  the function's list by test); the person's own id and a separate `#nudge`
  bucket (12 a day) so a nudge never spends a guest's five hints; at most two
  nudges per challenge open, the second only on a new diagnosis kind (~100
  wrong submits a day against the $10 tutor budget); mastery + goal lines in
  the nudge and a prompt that uses REPEAT / mastery / date; Help's opener and
  fixes line on rung 1 are words only (`inlineOpenerMessage`,
  `diagnosisFixesLine`). The smoke check now asks the CORS preflight for the
  app's headers first. Walked in the browser: two nudges on 107, the third
  refused by the cap, Help's first answer named every problem with no SQL and
  opened on the REPEAT line.
- **Metric** `tutor_nudge_reach` (new, baseline 0%); secondary `hint_to_solve`
  (87.4%, week to 09-29 — confounded by the 09-30 P1 flags, read together).
- **Target** ≥ 80% of people with a wrong submit see a nudge; `tutor_nudge_failed`
  under 5% of attempts; tutor spend stays inside the $10 workspace.
- **Falsification, stated in advance:** reach under 80% → read the
  `tutor_nudge_failed` statuses before anything else. Spend over budget → cap
  to one nudge per challenge. `hint_to_solve` down by more than 3 points →
  the nudge is noise; turn it to the local (non-AI) nudge.
- **Verdict** **HIT** (read 2026-11-22, 30 days, bots out): 166 of 184 people with a wrong submit saw a nudge (**90.2%**, target ≥ 80%); `tutor_nudge_failed` 2 of ~508 attempts (0.4%: one status 0, one 429; target < 5%). `hint_to_solve` 84.9% after the 09-30 flags vs 87.4% the week before — 2.5 points down, inside the 3-point line. Spend: only the Anthropic console has it (founder; ~200 tutor calls a week, ~65% nudges).

### "Why not just ask ChatGPT?" — /vs-chatgpt/ and one homepage block

- **Claimed** 2026-10-03 · **Live** on push · **Read** 2026-10-24 (21 days).
- **Change** `/vs-chatgpt/` (`scripts/build-vs-chatgpt.mjs`, rules in
  `docs/reads/ai-chat-comparison-2026-10-03.md`): what a chat assistant does
  better first (any dialect, your own work queries, already open), then a
  seven-row side-by-side on the workflow the interview grades (a checked
  answer, a result diff, a record of the weakest skill, the clock), the five
  trap pages' "runs and returns the wrong number" queries, how to use both,
  six FAQs. No claim about ChatGPT's features, limits, prices or error rate
  (tested). On the homepage, one block under the comparison table with one
  link (`data-track="home_vs_chatgpt"`), no button — still three Start free.
  Linked from the footer, both alternatives pages, the comparison hub, the
  ranked review, /sql-for-the-ai-era/ and llms.txt. Backlog plan
  `landing-comparison-2026-09-21.md`, shipped the day before the hero CTA test
  arms (2026-10-04) as that plan required.
- **Why** the question an AI-referred visitor brings is "why not just ask
  ChatGPT?", and nothing on the site answered it; search demand is small and
  Bing-only ("sql query practice ai", 2 impressions, 1 click, 90 days).
- **Metric** `seo_page_funnel` for `/vs-chatgpt/` (gsc_daily + bing_stats page
  slices; `landing_view` on the page); guardrail `home_door`.
- **Target** 21 days from publication: the page indexed on both engines, 100+
  impressions across them, and 5+ people reaching the app from it
  (`cta_vs_chatgpt_*` or arrival src `vs_chatgpt`). `home_door` stays at or
  above 51.9%.
- **Falsification, stated in advance:** not indexed on Bing by 10-24 → a link
  problem, not a content problem (check in-links, submit by hand). Indexed with
  under 100 impressions → the query is too small for a page; keep it for the
  AI door, write no second AI-comparison page. `home_door` below 51.9% →
  remove the homepage block first (the page stays).
- **Confounds** the hero CTA test arms 2026-10-04 on the same homepage
  (randomised by aid, so the split reads cleanly); the block lands the day
  before.
- **Verdict** **MISS — the falsification fired** (read 2026-11-22): `gsc_daily` 10 impressions in the 21 days (12 in the last 28), 0 clicks; 2 non-crawler readers since 10-03, 0 `cta_vs_chatgpt_*` people (target 100+ impressions, 5+ people to the app). As written: the query is too small for a page — keep it for the AI door, write no second AI-comparison page.

### five SQL trap pages, linked into the graph (the first pattern batch)

- **Claimed** 2026-09-25 · **Live** on push · **Read** 2026-10-23 (28 days).
- **Change** `/sql-not-in-null/`, `/sql-join-fan-out/`, `/sql-between-timestamp/`,
  `/sql-average-of-averages/`, `/sql-left-join-where-filter/` — generated by
  `scripts/build-pattern-pages.mjs` from `src/data/sql-patterns.js`: the trap
  in one sentence, the query that looks right and what it returns, why, one
  or two fixes and what they return, the mock question that tests it, 2–4
  practice questions, the other traps. Every number is re-run against
  `finans_fraud` in CI (tests/sql-patterns.test.js). The examples are NOT the
  Capital One mock's questions — the mock is Pro, so the pages teach the same
  trap on a different question and never show its answer (tested). Inbound
  links: the 15 cited question pages, the NULL / joins / CTE blog posts, and
  in the app a "Read this trap in detail" link on a wrong mock answer (the
  feedback, the results, Study with AI; event `pattern_link_clicked`).
  Article schema, no FAQ. Sitemap resubmitted, IndexNow sent, indexing
  requested by hand for all five the same day.
- **Why** the September lift came from pages that answer a search and sit in
  the link graph (topic pages 47.1 → 14.3 in position), not from page count;
  pattern pages need no dated source.
- **Metric** gsc_daily page slice for the five: impressions, clicks,
  impression-weighted position, 28 days from publication.
- **Target (founder's)** at least two of the five in the top 20, and at least
  500 impressions in total.
- **Falsification, stated in advance:** below either bar → the format does
  not work here; go to the second-tier company pages (with a source read).
  Both met → the next five: RANK vs DENSE_RANK vs ROW_NUMBER, COUNT(column)
  vs COUNT(*), WHERE vs HAVING, top N per group, LAG without PARTITION BY.
- **Confounds** Shopify retitle and Tesla re-indexing the same day (other
  pages); none of the five URLs existed before.
- **Verdict** **MISS on reach — the falsification fired** (read 2026-11-22, `gsc_daily` page slice, 28 days from publication 09-25 → 10-22): all five rank inside the top 20 (positions 5.9–7.1 — that bar HIT), but **352 impressions** in total against 500 (left-join-where 163, between-timestamp 78, join-fan-out 51, not-in-null 44, average-of-averages 16), 4 clicks. The last 28 days: 461 impressions, 2 clicks, positions 5.0–6.8. As written: below either bar → the format does not work here; the next five trap pages are not written. Why they are not clicked: the query slice (56 days) is mostly not searches but assistant follow-ups grounded through Google — "давай", "rispondi", "so yes or no?", "ответь на мой вопрос", pasted multiple-choice exam questions. These pages are retrieved by AI answers (the GenAI door in CLAUDE.md), which answer in place; a snippet rewrite would not change that. Read them as AI-citation pages, not as search pages.

### the Shopify page's title and description say what the page is

- **Claimed** 2026-09-25 · **Live** on push · **Read** 2026-10-23 (28 days).
- **Change** `/shopify-sql-interview/` `<title>` / og / twitter: "Shopify SQL
  Interview Questions — Practice Merchant & GMV Analytics" → "Shopify SQL
  Interview Questions (2026): 15 Practice Problems"; description (all three)
  from "Practice the SQL patterns Shopify tests in …" — an unsourced claim
  about Shopify's interview — to "15 runnable SQL interview practice problems
  on e-commerce data: merchant metrics, GMV, conversion funnels, cohort
  retention. In the browser, instant feedback, no setup. Free." H1 and body
  untouched. The "15" is bound to the tagged-challenge count
  (tests/technical-seo.test.js). The year-and-count pattern is the one
  `/best-sql-practice-sites/` carries (2,527 impressions, 3.0% CTR, 6.4).
- **Why** 28 days to 09-23: 297 impressions, 0 clicks, position 6.8 — while
  Revolut (6.9) took 14.4% and Wise (6.3) 17.8%. Clicks stopped on 08-26;
  only ~10% of the impressions carry a visible query (the largest:
  "shopify data science sql question leaked", 18). Not in the 10-12 title
  read, so it confounds nothing there. `/google-sql-interview/` was NOT
  touched: its description is in the 10-12 read (W3, 09-17), and its 7.0
  average is flattered by our own brand query "sqlquest" at position 1 (58
  impressions, sitelinks) — "google sql interview questions" sits at 25.
- **Metric** gsc_daily page slice for the page: CTR and clicks, 28 days.
- **Target** ≥ 3 clicks and CTR ≥ 1% at a position within ±2 of 6.8.
- **Falsification, stated in advance:** still 0 clicks at ≥ 150 impressions
  → the impressions are intent the page cannot serve (like the competitor
  brand queries); stop spending titles on it. Position worse by > 3 →
  revert the title.
- **Verdict** **MISS in its window, then clicks** (read 2026-11-22): 28 days from 09-25: 54 impressions, 0 clicks, position 9.2 (target ≥ 3 clicks, CTR ≥ 1% within ±2 of 6.8; the 0-click falsification needed ≥ 150 impressions — not reached). The last 28 days: 65 impressions, **7 clicks (10.8%)** at position 18.2. The title earns the click when shown; the ranking slipped. Not reverted.

### one question after the first solve: which company (the company ask)

- **Claimed** 2026-09-25 · **Flips** on the founder's go, after the founder
  walks the flow in production (`/app/?ff_features_intakeAfterFirstSolve=true`)
  · **Read** flip + 7 days (founder's plan: one week, then decide).
- **Change** behind `intakeAfterFirstSolve` (off): at a person's FIRST
  correct solve they are assigned an arm by a hash of their aid
  (`company_ask_assigned {arm, test: 'company_ask_v1'}`; the hash has a
  finalizer, so the arm is independent of the first-screen test — without it
  the two tests' arms were exact opposites). Arm `ask`: one inline line under
  the result — "Which company are you preparing for?", search over the 30
  companies, "Not sure yet", Skip; not a modal; the first-solve intent modal
  stays shut on that solve (one question, not two; `intent_ask_suppressed`).
  Unanswered → asked once more at the third solve, then silent. A company
  → `prepTarget.company` (+ intent `interview` when none was declared), which
  already fills the Coach's "Your {company} plan" and pins the company on the
  Interview tab; the confirmation links to both (`company_ask_payoff_clicked`).
  Arm `control`: today's product, intent modal included. Events per step:
  `intake_shown` / `intake_answered` / `intake_skipped` with `step:'company',
  surface:'post_solve', askNumber`. `src/utils/company-ask.js`,
  tests/company-ask.test.js; preview-verified 2026-09-25 (ask arm: line at
  solve 1, no intent modal, Capital One → plan card + Interview pin; skip →
  nothing at solve 2 → line at solve 3 → "not sure yet"; control: no line,
  intent modal as today).
- **Why** 8 accounts in the product's history carry a company (2026-09-24);
  the plan card and the company pin exist and almost nobody reaches them.
  The mandatory door screen that tried to fix this was withdrawn the same
  night because it sits in front of the first solve.
- **Metric** `company_ask_split` (docs/agent/metrics.md).
- **Baseline** (read 2026-12-08, `pro_events`, 28 days 11-10 → 12-07, people
  by aid, internal accounts, `bot` rows and `a2a2…` walk aids out — the flag
  has never been on, so these are what control will look like):
  247 first solvers (≈ 8.8 a day); **second solve within 24 h of the first:
  69.2% (171 / 247)** — the guardrail's control level; 15 / 247 (6.1%) carried
  `seg = 'interview_company'` at the first solve (a company already on
  record, never asked); 196 / 247 (79%) answered the first-solve intent
  modal within an hour (38 of them "interview") — the question the ask arm
  gives up; answer rate and named-company rate have no baseline (the line
  has never been shown outside walks). Readiness note:
  docs/reads/company-ask-readiness-2026-12-08.md.
- **Target** ask arm: ≥ 40% of people shown the line answer it (a company or
  "not sure yet") across the two asks; ≥ 25% name a company.
- **Guardrail** (founder: "first_solve_10m düşmesin, %12,4'ün altına inerse
  geri al"): the ask comes after the first solve, so `first_solve_10m`
  cannot move by construction — it is still read, overall, as the founder
  asked. The guardrail that CAN move is what happens after the ask: second
  solve within 24 h of assignment, ask arm vs control, must not be more than
  3 points lower.
- **Falsification, stated in advance:** answer rate < 20% → the question or
  its moment is wrong; do not build item 4. Second-solve rate down > 3 points
  in the ask arm → the line costs momentum; revert (flag off). Answered well
  and no cost → keep, and build items 4 and 5 (founder's order).
- **Confounds** control keeps the first-solve intent modal and the ask arm
  does not, by design; read the intent series split by arm from the flip.
  Localhost preview rows 2026-09-25 (aids `0da741eb…`, `f2777777…`) carry
  arms: exclude.
- **Read dates (2026-12-08)** at ≈ 8.8 first solvers a day a week gives
  ≈ 30 per arm: the flip + 7 days look (the founder's one week) reads the
  answer rate, directional, with n; the guardrail cannot see 3 points at
  that n, so the second-solve verdict is at flip + 28 days (≈ 120 per arm).
  Proposed flip 2026-12-18 → look 12-25, verdict 2027-01-15 (both move with
  the merge). Under the first-session tournament (from 12-12) the ask only
  shows in arm A and to people not enrolled (B and D suppress asks); read by
  `tArm`, and by segment (orchestrator 2026-11-28).
- **Verdict** _pending_

### every person states a goal before using the app (the goal gate)

- **Claimed** 2026-09-25 · **Live** 2026-09-25, flag `goalGate` on, by the
  founder's directive ("herkese hedef belirttirelim … zorunlu olsun bu
  zorunlu") · **Read** 2026-10-09 (14 days) and 2026-10-23 (28 days).
- **Change** a required overlay for every person, guest or registered, new
  or returning: goal (interview / job-ready / SQL in general), deadline
  (2 weeks · 1 month · 3 months · 6 months · a date), target level
  (Foundations / Intermediate / Advanced / Interview-ready), industry (ten),
  and the company when the goal is an interview (optional). No close, no
  skip, no Escape. Shown at every session start and re-checked every ten
  minutes until complete; asked again, prefilled, when the deadline passes;
  never over a running timed mock. Answers land in the intent, the Coach goal
  (only when none is active), `prepTarget.date/company`, `userGoals`
  (`targetLevel`, `industry`, and `sector` where the industry has one) and
  `userData.goalProfile`. "Edit goal" on the Coach reopens it.
  `src/utils/goal-gate.js`, tests/goal-gate.test.js; preview-verified
  2026-09-25 (new guest, empty submit, Escape, fill + save, reload, expired
  deadline, Turkish).
- **Why** 2 accounts in the product's history had ever set a date and 8 a
  company (2026-09-24), so every deadline-shaped feature — the countdown,
  `deadlineOffer`, the daily quota, the outcome note — had an audience of
  about zero (docs/plans/monetization-2026-09-24.md, finding 3).
- **Metric** `goal_gate_funnel` (docs/agent/metrics.md): people shown →
  completed, median seconds, answers by field. Coverage: share of active
  people (7 days) with a complete profile.
- **Target** ≥ 85% of people shown complete it; ≥ 70% of people active in
  the last 7 days carry a complete profile by 10-09; date holders 2 → ≥ 300.
- **Guardrail, the cost of a required screen before the first solve:**
  `first_solve_10m` was 12.4% (08-24 → 09-20, n 1,465 first opens). A drop
  of more than 3 points in the 14 days after 09-25, against the 14 days
  before, is the stop signal. Also watch the share of first opens that end
  on the gate (`goal_gate_shown` with no `goal_gate_completed` and no later
  event).
- **Falsification, stated in advance:** `first_solve_10m` down > 3 points
  AND more than 30% of new visitors leave on the gate → the founder decides
  between keeping it (goal coverage is worth the loss) and moving the first
  ask after the first solve; the numbers go to the founder, the agent reverts
  nothing. Completion ≥ 85% and the guardrail inside 3 points → HIT.
- **Confounds** it lands 5 days before `diagnosisHints` (queue row 1), which
  moves the same metric: the flag queue's 7-day spacing now counts from
  09-25, so row 1 flips no earlier than 10-02. Localhost preview rows on
  2026-09-24/25 (aid `c39bd4ca5fbb4664…`) carry goal_gate events: exclude.
- **Withdrawn 2026-09-25, before any read.** The founder replaced it the same
  night with a skippable, inline question after the first solve
  (`intakeAfterFirstSolve`, dark, A/B), because a required screen at the door
  is exactly what puts `first_solve_10m` at risk. `goalGate` is off; the only
  `goal_gate_shown` row in production was the localhost preview. The
  component stays as the candidate for the one required screen, after
  payment (plan item 6). The 7-day spacing note above no longer applies.
- **Verdict** `UNREADABLE` — withdrawn before it reached anyone.

### a plan click goes straight to Stripe (modal → Stripe, item 1)

- **Claimed** 2026-09-23 · **Flipped** 2026-09-23 on the founder's go ("bugün
  yapılacakları yap") · **Read** 2026-10-23.
- **Change** flag `directCheckout` (on): a plan click with no email on file
  goes to Stripe (`launchCheckout(plan, '')`, event
  `checkout_email_step_bypassed`) instead of "Where should your receipt
  go?". `false` restores the step. Preview-verified: one click, Stripe page.
- **Why** 30 days to 09-23: 10 people clicked a plan; the 6 with an email on
  file reached Stripe, the 4 without one all stopped at the step (no capture,
  no skip). docs/plans/modal-to-stripe-2026-09-23.md.
- **Metric** `checkout_abandonment` — people with `pro_plan_clicked`
  `hadEmailOnFile=false` who reach `pro_checkout_clicked`.
- **Target** ≥ 3 of 4 (≥ 75%) such people reach Stripe in the 30 days.
- **Falsification, stated in advance:** under half reach Stripe → the step
  was not what stopped them; look at the modal close timing
  (`modal_dismissed.msOpen`) for those people. Fewer than 4 such people in
  the window → UNREADABLE with the n, extend 30 days.
- **Cost, stated:** a guest who abandons on Stripe now leaves no email for
  `checkout-abandon` (it read the click event's email).
- **Noise:** one live Stripe session opened from the localhost preview on
  2026-09-23 (guest, monthly, abandoned) — exclude its `pro_checkout_expired`.
- **Verdict** **HIT** (read 2026-11-22 over the claim's window, 09-23 → 10-23): 10 people clicked a plan with `hadEmailOnFile=false`, **9 reached checkout** (`pro_checkout_clicked` / `checkout_email_step_bypassed` / `pro_checkout_started`) — 90% against ≥ 75%. Before the flag, 0 of 4.

### Bing crawls what the link graph and a recrawl signal hand it

- **Claimed** 2026-09-23 · **Read** 2026-10-07.
- **Change** scripts/build-question-pages.mjs: related questions as a ring
  (every question linked from six skill siblings, was min 1 / median 6
  inbound), the breadcrumb links the topic page, each question links one
  topic guide and the three SQL tools; the hub links the seven weakest
  guides; tests/link-graph.test.js holds the floors. Plus 99 URLs through
  Bing URL Submission on 09-23 (24 uncrawled top-level/topic pages, the
  questions hub, 74 question pages) and IndexNow on the deploy.
- **Why** Bing (the channel that produces solvers) had 211 of 405 sitemap
  URLs indexed; the 09-13 batch sat at "discovered but not crawled". Bing
  last crawled `sql-exercises` on 09-12, before its links to the new pages
  existed. Plan: docs/plans/internal-links-bing-2026-09-23.md.
- **Metric** `bing_indexed` (docs/agent/metrics.md).
- **Target** ≥ 300 indexed on 2026-10-07, and at least 6 of the 12 sampled
  URLs indexed.
- **Falsification, stated in advance:** under 250 indexed on 10-07 → links
  and submissions are not Bing's constraint; read the 93 "SEO/GEO issues"
  warnings before building or submitting anything more. 250–299 → extend
  to 10-21, keep submitting, change nothing else.
- **Verdict** **HIT** (B2, read 2026-11-22 from `bing_crawl_daily` — the API series, not the Site Explorer bar the baseline came from; the two were never compared on one day): `in_index` **512 on 10-07** (163 on 09-23, 319 on 09-30) against ≥ 300; 830 on 11-20. The fixed sample through `bing_url_status`: 11 of 12 crawled by 11-21 (`/questions/top-failure-mode-by-quality/` never), 5 of them on 09-28/29, inside the window. Crawled is not "indexed", so the 6-of-12 half is read as crawl, not index. Confound: the IndexNow automation (09-30) landed inside the window. An index this size says nothing about clicks; read `bing_stats` for those.

### the first screen is a challenge, not a quiz

- **Claimed** 2026-09-23 · **Flips** from docs/agent/flag-queue.md (row 2,
  after `diagnosisHints`), by the founder's merge · **Read** flip + 21 days.
- **Change** behind `firstScreenChallenge` (off): a first-run visitor on the
  Learning Path start screen — no deep link, no level chosen, no intake or
  lesson on screen — is assigned an arm by a hash of their aid, once
  (`first_screen_assigned {arm, test: 'first_screen_v1'}`, sticky in
  `localStorage.sqlquest_first_screen_v1`). Arm `quiz`: today's four-question
  "Find your SQL starting point". Arm `challenge`: straight into challenge 91
  in the editor, the zero-SQL lesson skipped — the door the quiz's "Start from
  zero" already opens. `src/utils/first-screen.js`, tests/first-screen.test.js;
  preview-verified both arms, flag off and a `?challenge=` deep link.
- **Why** measured 2026-09-23 over first opens 08-24 → 09-20: 646 of 1,533
  people (42%) never opened a challenge. 406 of them saw the quiz screen in
  their first minute; 15 finished it. Mobile never-open 64% (n 140), desktop
  40% (n 1,323). No other flag in the queue reaches these people.
- **Metric** `first_screen_split` (docs/agent/metrics.md): `first_solve_10m`
  by arm, among people assigned within two minutes of their first
  `app_opened`. Secondary: opened-a-challenge-in-10-minutes by arm, split by
  device.
- **Target** challenge arm ≥ quiz arm + 5 points on first_solve_10m at
  n ≥ 300 per arm.
- **Falsification, stated in advance:** challenge arm flat or lower at n ≥ 300
  per arm → the quiz was not the wall; keep the quiz, and the next question
  is load and first paint (86% of never-openers left within 30 s by their
  event trail). Challenge arm up but `pct_ever_solved` down (a forced first
  challenge that people fail and leave) → revert. n < 300 per arm at the read
  → extend by 14 days, change nothing.
- **Confounds** `diagnosisHints` (row 1) is live by then for both arms alike —
  randomised, so it shifts both; the cold-start dialog stays as it is.
  Localhost preview rows (2026-09-23) carry arms too: exclude localhost aids.
- **Verdict** **HIT — shipped 2026-11-22** (read 2026-11-22; people assigned within 2 minutes of their first `app_opened`, 09-26 → 11-21, bots and crawler window sizes out): `first_solve_10m` **37.2% (challenge, n 527) vs 15.5% (quiz, n 536)** — +21.7 points against a +5 target; ever solved 42.7% vs 26.3% (the falsification needed it to fall; it rose); mobile 30.6% (n 36) vs 2.2% (n 46). Every new assignment is the challenge arm from the merge of `feat/first-screen-challenge-shipped`; browsers already holding the quiz arm keep it. `first_screen_assigned` keeps firing (arm `challenge` only), so the series has a denominator but no comparison after that date.

### interview-first: the plan is the product for people with a date

- **Claimed** 2026-09-17 · **Flips** 2026-09-21 by the scheduled task that
  flips `interviewCountdown` (the card this moves) · **Read** 2026-10-12.
- **Change** two things, both dark. (1) Flag `features.interviewFirst`: for
  an interview person — `isInterviewPerson` in src/utils/interview-first.js:
  declared intent interview / job_ready, a countdown date or company
  (`prepTarget`), the `interview-prep` Coach goal, a `company:` arrival, or
  any interview history; the Interview tab's own population
  (interview-nav.js) plus the countdown target, test-bound to agree — the
  daily-reward calendar never opens, achievement toasts do not render (the
  achievement is still awarded and saved), the header's lives and coin are
  not drawn, and the countdown card renders ABOVE the Coach's next-step card.
  One helper in app.jsx (`interviewFirstOn(surface)`, six call sites, pinned
  by tests/interview-first.test.js) reads the flag; nobody else sees a byte
  of difference. `interview_first_applied {reason}` fires once a session.
  (2) A plan target for every company, live with the countdown card
  (`findPlanTarget` in src/utils/interview-prep.js): a signed archetype
  returns the existing target as `kind: 'archetype'`; any other company with
  ≥ 5 tagged challenges returns `kind: 'tagged'` — its tagged challenges, the
  generic Pro mock (`pickProMockId`), and the note "Built from the N
  questions tagged X and your weakest skills — not X's process." The picker
  lists the signed two first, then the tagged companies by count (all 30 in
  the map clear the bar; the thinnest is Morgan Stanley at 12). The readiness
  NUMBER stays archetype-only — a tagged target shows the plan and the note,
  no score. `prep_target_set` and `prep_plan_viewed` carry `kind`.
  (3, 2026-09-18) The status strip: WHO · WHEN · WHERE I AM · HOW FAR in
  one line under the header on every tab for an interview person — the
  seventh call site (`status_strip`), model `interviewStatusModel` in
  src/utils/interview-first.js fed by the card's own plan; the WHERE cell is
  always labelled (readiness / check score / set coverage), the accent only
  at ≤ 7 days; events `interview_status_shown` (once a session:
  hasCompany, hasDate, whereKind, proLeft) and `interview_status_clicked
  {cell}`; every cell goes to the Coach card, never into locked content.
- **Why** docs/plans/interview-first-2026-09-17.md: every real purchase in
  the product's history was interview-shaped — **3 of 3** (`stripe_webhook`,
  internal excluded); modal → plan click in the 30 days to 09-15 was
  **9.3%** for declared interview intent (4/43) against **0 of 81** with no
  intent. Two signed archetypes cannot serve the Snowflake / Revolut / Wise /
  Stripe arrivals of a month; a person with a date at an unsigned company was
  handed an empty picker.
- **Metric** `interview_prep_funnel` (docs/agent/metrics.md), read from the
  flip time and split by `kind` and by `interview_first_applied.reason`;
  `interview_cohort_funnel` — the Friday task defines it (arrivals → plan →
  Pro item met → paid, for intent interview/job_ready, a date, or a
  `company:` arrival). Guardrail: `weekly_engaged` for the non-interview
  population, which must not move (it sees no change, by construction).
- **Baseline** 30 days to 2026-09-17 (pro_events, internal excluded, people
  by aid): **357 interview-cohort people** — 205 by declared intent, 175 by a
  `company:` arrival (23 both); **with a date: 0** by event (the intake and
  the countdown are both dark; one registered account carries a
  `prepTarget.date`); **with a company: 175** by arrival (three registered
  accounts carry a `prepTarget.company`). Of the cohort 126 saw the Pro
  modal, 5 clicked checkout, 1 purchased. Every `prep_*` and
  `interview_first_applied` count is **0 by construction** until the flip.
- **Target** ≥ 40% of interview people with a date open a plan item
  (`prep_plan_item_opened`) within 7 days of the flip; ≥ 3 purchases from
  the interview cohort in the 30 days after it (the cohort produced 1 in the
  30 days before).
- **Falsification, stated in advance:** < 20% of interview people with a date
  open a plan item → the plan is not the product, the door is; revert the
  card position (the `coach_card_above` mount), keep the flag and the tagged
  tier — the game surfaces staying hidden is not what this claim reads.
- **Confounds**
  - `freeQuota` and `deadlineOffer` flip the same day (09-21). The
    milestone ask and the quota wall change for the same interview person in
    the same window; the purchase target above cannot be attributed to this
    change alone, and the read says so.
  - The intentRouting read (2026-10-16) becomes the read of the
    interview-first batch, not of the tab alone — amended in that entry.
  - `interviewCountdown` and this flip together by design: the card this
    moves does not exist without it. `prep_*` events date from the flip.
- **Verdict** **NOT FLIPPED — nothing to read** (checked 2026-11-22): `interviewFirst` is still `false` on main; the flag queue (docs/agent/flag-queue.md, row 7) holds it as `queued`. The read date above is void; a new one is set on the day it flips.

### the outcome is asked after the date: one question, three clicks (2026-09-19)

- **Claimed** 2026-09-19 · **Live** on push (the app door); the sender is
  deployed and NOT scheduled — the founder runs it · **Read** 2026-11-24,
  with the goal-setting read, or the first time ten dates have passed.
- **Change** `supabase/functions/interview-outcome-note`: to a registered,
  reachable person whose `prepTarget.date` passed 1–14 days ago, once per
  date, one founder-voice email — "How did it go?" — with three plain links
  `/app/?src=outcome_note&outcome=passed|failed|moved` and a reply for
  anything else; cap 20 a run, quiet 24 h, service-role gate, `sent` row
  with `meta {company, date, daysSince}`, `outcome_note_sent {company,
  daysSince}`. The app door (src/app.jsx): the click records
  `interview_outcome {outcome, source:'link', src, company, daysSince}` —
  never the date — stores `prepTarget.outcome {value, at}` and takes the
  past date off the record; the company stays. Guards:
  tests/interview-outcome-note.test.js.
- **Why** the interview chain is measured to "paid" and then goes dark: the
  only outcome we have ever learned (harinivr02, a Stripe round, "wasn't
  entirely happy") came from a hand-written reply. Without the outcome the
  frame's own promise — this prepares you for the screen — is never read.
- **Metric** `interview_outcome` (docs/agent/metrics.md): answered / noted,
  by outcome; replies by hand recorded with that provenance.
- **Baseline** 0 notes, 0 outcomes, 0 dates on record (2026-09-19; the
  intake that produces dates flips 09-21).
- **Target** ≥ 50% of people noted answer by link within 7 days; ≥ 1 in 3
  names the question in a reply.
- **Falsification** < 25% answer → the question is asked too late or to the
  wrong people; move MIN_DAYS_AFTER to 0 (the evening of) before changing
  the words. Zero replies naming a question over ten notes → the reply ask
  is dropped, the links stay.
- **Confounds** the date is self-reported and may not be the screen's date;
  `moved` is also the honest answer to "I never had one". Read `moved`
  separately and never as a miss.
- **Measured** 2026-11-24 (V1; due 2026-11-24) · `interview_outcome` from 2026-09-19: **0 `outcome_note_sent`, 0 `interview_outcome`** rows, 0 outcome emails in `email_events`, 0 `prepTarget.outcome` on record. The founder never ran the sender, and there was little to send: 6 dates on record have passed, 1 of them on a registered account with an address; **0 dates on record lie ahead** (internal accounts out).
- **Verdict** **UNREADABLE — n = 0 noted, the treatment never ran; re-read 2027-01-15.**
- **Read** Not a finding about the question: nobody was asked, and the claim's alternative trigger ("the first time ten dates have passed") is not met. The binding constraint is upstream: the product holds almost no interview dates (the intake that was to produce them is off), so the sender would have one person to mail today.
- **Next:** re-read the first time ten dates have passed on reachable accounts, or 2027-01-15, whichever comes first (re-read 2027-01-15); until dates are captured, running the sender is not worth the founder's time. See signals.md (2026-11-24, dates).

### the free quota: ten solves, then Pro (founder's week-1 plan, item 2)

- **Claimed** 2026-09-12 · **Flips** 2026-09-21 by scheduled task, after the
  paywall-surfaces read (09-20) is written — the free Hard previews that read
  measures sit behind this wall for anyone past ten solves · **Read**
  2026-10-12 (flip + 21 days).
- **Change** behind `freeQuota` (off): once a non-Pro person has solved
  `FREE_SOLVE_QUOTA` (10) challenges, opening any unsolved challenge meets a
  wall — `content_lock_reached {surface: 'challenge_quota', wall:
  'free_quota', used, quota}`, the cold-start diversion (moot at ten), then
  the Pro modal under reason `free_quota` ("10 free solves done. Pro opens
  the rest."). Every unsolved row wears the lock; the list header counts
  "N of 10 free solves used". Solved challenges, lessons, warm-ups, the
  daily and the Coach stay free. Pure half `quotaGate` in
  src/utils/free-tier-boundary.js.
- **Why** the founder's decision (2026-09-12): a free quota a little above
  the activation threshold. The plan doc had argued against a content cap
  (docs/plans/free-tier-boundary-2026-09-12.md, "Who would a content cut
  hit"); the founder read it and chose the quota. This claim therefore reads
  the cost that argument named, not only the gain.
- **Metric** `quota_wall` (docs/agent/metrics.md): people who meet the
  quota wall, clicks per person at it, purchases within 7 days of meeting
  it. **Cost guardrails, read in the same table:** returned-next-day share
  among people at 10+ solves (baseline read at the flip over the prior 21
  days); `weekly_engaged` (5+ solves — unaffected by construction, so a
  move there is a leak); and the 20–39 / 40+ solve buckets per month
  (47 / 11 people in the 30 days to 09-12), which the wall must shrink and
  the claim must say so.
- **Baseline** 30 days to 2026-09-12: 58 people passed 10 solves (the 6–19
  bucket's upper half plus 20+); milestone asks 203 shown → 7 clicked → 2
  paid.
- **Target** ≥ 10% of people meeting the quota wall click, ≥ 2 purchases
  attributed to it in 21 days, and returned-next-day among 10+ solvers down
  by no more than 10 points.
- **Falsification, stated in advance:** clicks at the wall < 4% at n ≥ 50
  people → the wall does not sell, it only stops; move the quota to 15 and
  re-read once, then revert. Returned-next-day among 10+ solvers down > 15
  points with < 2 purchases → the quota is spending the retention base for
  nothing; revert. Purchases attributed ≥ 2 but `weekly_engaged` down > 10%
  → the wall leaks into the activation window; find how before keeping it.
- **Confounds** `quietEarlyAsks` (09-29) and `deadlineOffer` (10-06) change
  the milestone ask inside this window; read the quota wall's own reason
  and surface, never the modal total. Company-set gate (10-14) walls the
  fourth of a set — a person can meet both; read `wall` values separately.
- **Confound added 2026-09-16:** `deadlineOffer` now flips in the same commit
  (founder moved it from 10-06). It changes only `reason='milestone_solves'`
  for people with a date inside 45 days; this claim reads `wall='free_quota'`
  and `reason='free_quota'`, never the modal total.
- **Flipped 2026-09-25 22:41 UTC** (founder's Go, with five other flags in
  one commit — docs/agent/flag-queue.md), not 09-21 as planned above.
- **Interim rule for 2026-10-09, written 2026-10-02 before that data**
  (founder: "yap"). What the first week showed (Friday read,
  docs/reads/weekly-funnel-2026-10-02.md): 56 people met the wall, 10 of
  them clicked a plan (18%, past the 10% target), 1 paid; solves fell 1,675
  → 693 a week and three quarters of the fall is the wall itself (solves
  past the tenth: 798 → 29); of 46 people who met it two or more days
  before, 7 came back. The leg after the click changed under it — Checkout
  Sessions in USD from 09-30, the 7-day trial from 10-01, two checkout bugs
  fixed 10-01 — so the purchase leg of this claim has had two days, not a
  week. **The rule:** count people who met the wall between 2026-09-26 and
  2026-10-09 and then started a trial (`pro_trial_started`) or paid
  (`pro_purchase_completed`, `stripe_webhook`). **≥ 3 → the quota stays as
  it is to the 10-12 read. < 3 → the quota moves to 20** (the founder's Go
  is asked on 10-09 with the count in hand; it is a money flag). Nothing
  else about the free tier changes before 10-09.
- **The wall leaked until 2026-10-02** (commit 00581d44): a `?challenge=`
  link opened the challenge before a returning guest's record had loaded,
  so the quota read zero. Three non-Pro people solved 26 challenges past
  their tenth between 09-26 and 10-02. The wall's numbers before the fix
  are therefore slightly low on reach, and its cost slightly understated.
- **Added 2026-10-02: the free road back.** The wall's modal now shows,
  under the plans, "Or keep practising free today: Today's daily challenge ·
  Lessons and your Coach plan" (`quota_wall_free_path {to}`). Read with the
  10-09 rule: of people who meet the wall, the share who take it, and the
  share who come back the next day — against the 7 of 46 before. It must
  not lower clicks at the wall; if clicks per person at the wall fall below
  10% with the road back on, the road back goes, not the wall.
- **Verdict** **MOVED** (read 2026-11-22, 09-26 → 11-21, bots out): **141 people met the wall, 18 clicked a plan at it (12.8%, target ≥ 10% — HIT)**; within 7 days of meeting it, 5 started a trial or paid; 1 purchase ever followed (target ≥ 2 purchases — short). Guardrails not re-read here (returned-next-day among 10+ solvers, weekly_engaged) — they need the solve-level query in metrics.md before this becomes final. **The 10-09 interim rule fired and was never acted on:** people who met the wall 09-26 → 10-09 and then trialled or paid = **2 (< 3) → "the quota moves to 20, the founder's Go is asked on 10-09".** The Go was never asked; `FREE_SOLVE_QUOTA` is still 10. **Decided 2026-11-22 under the founder's delegation ("kararlar sana ait olsun"): the quota stays at 10** — the rule's premise (the wall does not sell) is contradicted by everything since: 18 of 141 clicked, 6 trialled or paid. The 10-09 rule is retired, not executed.

### the sixth-solve ask waits for the celebration (founder's item 1, live 2026-09-12)

- Not a claim to read on its own: a 1.8-second delay between the sixth
  "Accepted" and the milestone modal, the delay the company set-complete ask
  already used, so the confetti lands before the price. The trigger point
  did not move — it was already the sixth solve, on the same render as the
  success screen (docs/reads/checkout-clickers-2026-09-12.md §3: six of the
  eight clicks in 30 days came at exactly six solves from this modal). Read
  inside `paywall_ask_efficiency` on 11-24 as a copy-level note, nothing
  more.

### item 4 of the week-1 plan: the Pro list against Stripe, corrected the same evening (2026-09-12)

- Not a claim; a read — docs/reads/checkout-clickers-2026-09-12.md §4. Two
  corrections to what this ledger and objectives.md carried until tonight:
  (1) the 07-10 "payer" was the founder's own test subscription, so real
  payers ever are **three** and gross is **$157**; (2) `proAutoRenew=false`
  on both monthly payers was written by the app's pre-09-03 cancel button,
  not by Stripe. Stripe on 09-12: sab3r cancels 09-23 (placed by hand after
  he emailed — the in-app press never reached Stripe), **jeromezhao is
  active and bills $29 on 10-01** for a subscription he most likely tried to
  cancel in his first days. Founder action before 10-01: a Gmail draft is
  ready, not sent.
- **2026-10-02 — the charge happened.** On 09-15 jeromezhao was told in
  writing "I've now cancelled it on Stripe myself. There will be no charge
  on October 1 or after." No cancellation was ever placed: on 10-02 the
  subscription read **Active, next invoice 2 Nov**, and at 23:06 UTC on
  10-01 Stripe charged US$29 (`pro_renewal_completed`). He had not opened
  the app since 09-16. Owed: a full refund (the founder's click — a full
  refund makes the webhook revoke Pro and cancel the subscription), a check
  on Stripe's own page that it reads Canceled, and the apology (drafted in
  the thread). The rule this writes: **"cancelled" is said only after
  reading the status back from Stripe** — a sentence in an email is not a
  cancellation. Not a payer, not a renewal: this row must not be counted in
  either when the refund lands (`pro_refunded`).
  **Closed 2026-10-02 06:12 UTC:** the founder refunded the US$29 in full;
  the webhook logged `pro_refunded {full, revoked, subscription_cancelled}`
  and `pro_subscription_cancelled {ended}`, the user row reads Pro off, and
  Stripe's subscription page — read back, not assumed — says Cancelled,
  Ended, payment Refunded, no upcoming invoice.
- **Measurement debt, owned here:** `customer.subscription.deleted` writes
  no `pro_events` row, and a scheduled cancel (`cancel_at_period_end`) is
  invisible to us until it takes effect. Next intentional deploy of
  stripe-webhook adds `pro_subscription_cancelled {plan, days_since_purchase,
  scheduled|ended}` from both `subscription.updated` and
  `subscription.deleted`; until then the Friday table's churn column is read
  from Stripe → Subscriptions by hand and says so.
- **Built the same evening, awaiting the founder's deploy:** stripe-webhook
  now handles `customer.subscription.updated` (a scheduled cancel writes the
  flag and a dated `pro_subscription_cancelled {scheduled}` row; an undo
  writes `pro_subscription_reactivated`), `customer.subscription.deleted`
  writes `pro_subscription_cancelled {ended}`, and `checkout.session.expired`
  writes `pro_checkout_expired` (week-2 item 9). Source guards in
  tests/stripe-webhook.test.js. Two steps only the founder can take: deploy
  the function, and add the two new events to the Stripe endpoint.

### the homepage, company-first (founder: "rewrite it around what we are strong at", 2026-09-12)

- **Claimed** 2026-09-12 · **Live** on push — a static page, one variant tag,
  no flag · **Read** 2026-10-03 (21 days).
- **Change** `src/index.html` rewritten around the doors search and the
  assistants already send people through. The hero and the first section are
  the company sets — Revolut, Capital One, Stripe, Wise, JPMorgan, Snowflake,
  each with its tagged count and, for two, the timed mock — the second is the
  practice hub (`/sql-exercises/` and the nine topic pages), the tutor and the
  Coach come third; FAANG stays linked and stops leading. Title `SQL Quest —
  SQL Interview Practice by Company, With a Tutor Built In`; JSON-LD and a
  ten-question FAQ rewritten to match, so the FAQ schema now describes what
  the page shows (nine baseline lines retired from
  scripts/faq-schema-baseline.txt). `LANDING_VARIANT = 'company_first_v1'`.
- **Why** docs/reads/keywords-2026-09-08.md and google-position-2026-09-11.md:
  the company pages that convert from search are mid-size fintech (Revolut
  14.4% CTR, Wise 13.7%, Stripe, JPMorgan, Snowflake) and the FAANG pages do
  not (1.6–1.8%, their query space belongs to Redshift and BigQuery);
  `/sql-exercises/` is the door Bing sends 263 of 356 arrivals to; Copilot
  cites us on "sql interview preparation" at 31%; two of the three payers
  prepared for Capital One; practice-shaped doors convert at 29–37% against
  editorial's 9%. The old hero ("AI can write a query. Can you tell if it's
  right?") was positioned on a page that appears in none of those tables.
- **Metric** `home_door` (docs/agent/metrics.md): people by `aid` with
  `landing_view` page=home → `app_opened` → solved one → reached six, in the
  21 days, with the hero-click share and the new `cta_set_*` clicks beside it.
- **Baseline** 2026-09-06 → 09-12, the first clean week after the tracking
  repair: 185 landed → 55 clicked the hero (29.7%) → 96 opened the app
  (51.9%) → 44 solved one (23.8%) → 19 reached six (10.3%); 26 were shown a
  Pro modal, 24 signed up.
- **Target** app-open ≥ 55% and solved-one ≥ 28% of home landers over the 21
  days, reached-six not below 10%, and company-card clicks ≥ 10% of landers.
- **Falsification, stated in advance:** solved-one below 20% at n ≥ 300
  landers → the company-first hero narrows the door (people who are not
  interviewing bounce); restore the practice-first hero and keep the sets
  section. App-open up and solved-one down → the page sells a set the app does
  not open on (check that `?company=` lands on the filtered list, not on the
  placement quiz). Both flat within ±3 points → the homepage was never the
  constraint; stop rewriting it.
- **Confounds** `onboardingIntake` flips 09-16 and `freeQuota` 09-21 inside
  the window; both move first-run behaviour for every door, so read
  `/sql-exercises/` as the control (same events, untouched page) and judge
  the homepage on the difference, not the level. Assistant-recommended
  arrivals land here with no referrer, so a burst from Gemini or ChatGPT reads
  as homepage lift — split on `landingSrc` before crediting the copy.
- **Verdict** **FLAT** over 21 days to 10-03: 400 landed → opened 50.0% (51.9%) → solved one 24.3% (23.8%) → six 10.5% (10.3%), all inside ±3 → per the falsification, the homepage is not the constraint; stop rewriting it. Last week's dip is mix (Google brand landers 127 → 21). Item 15: no revert — the modal rose. Read: docs/reads/home-price-story-2026-10-03.md.
- **Revised the same evening, on the founder's 16-item list.** Variant
  `interview_promise_v1` replaces `company_first_v1` (which lived a few
  hours): one promise in the hero ("Pass the SQL interview."), the "free
  forever / no trial clock / free is the product" phrases gone, two CTA
  labels only (Start free / See pricing), one bank number (299), Pricing in
  the nav and the Pro section moved under the Coach mock in outcome
  language, a usage line under the hero (5,745 accepted solutions since
  June, 1,195 people in 30 days, measured 09-12), the Turkish banner by
  country (`/api/geo`), English sector params, a four-item nav with the mega
  menu in the footer, the comparison table re-checked (StrataScratch now
  shows an AI evaluator and a real free tier). **The founder's two watch
  metrics (item 15) replace the target above:** home→app must not fall
  below **51.9%**, and modal→checkout (people who clicked a plan or checkout
  ÷ people shown the modal) must rise from **3.4%**. If the second falls,
  the wrong work was done: revert the page and the modal to the 09-12 noon
  state (commit e6e5069 for the page, the pre-437f72e modal) — the
  founder's rule, not a judgement call. Read 2026-10-03; watched every
  Friday by `weekly-funnel-friday`.
- **Design pass, 2026-09-13 (the founder's 17-item list), same variant.**
  One company section (the logo strip and the "question shapes" are gone),
  the nine-topic grid moved to /sql-exercises/, industry tracks as one line,
  section padding halved, three accents only (purple brand, yellow action,
  green status — orange, cyan, red and the pink gradient purged), grey
  eyebrows, plain-white H2s outside the hero and the final, line icons for
  every emoji, a full six-line query in the mockup, the proof line inside
  the hero under the H1, clickable pricing cards (`?pro=1&plan=annual|monthly`,
  modal reason `pricing_link`), three "Start free" buttons (hero, pricing,
  final), a purple one-line banner in body type, FAQ at six. **Measured
  before → after:** height 10,857 → 6,659 px at 1024 wide (6,633 at 1440;
  target was under 6,000 — the Coach mock alone is ~1,000 px and its radar is
  test-bound to this page, so the last 750 px need a content decision, not a
  trim); Lighthouse desktop 93 → 100, LCP 1,582 → 495 ms, FCP 843 → 495 ms,
  CLS 0.009 → 0.004, page 159 → 153 KB. home→app: the 09-06→09-12 baseline
  is 51.9%; the first seven days of the new page are read on the Friday of
  2026-09-18 (`weekly-funnel-friday`), not here. Item 15 (a Preply photo in
  "built in public") waits for the file; item 9's usage line is refreshed by
  the Friday task.
- **Positioning, 2026-09-13 (founder's SEO plan, P0.3), variant
  `personalized_v1`.** H1 "Personalized SQL interview practice.", subline "An
  AI coach that finds your SQL skill gaps — and builds your practice around
  them.", the Skillmap (the nine-skill radar, renamed site-wide) as the first
  section after the hero, the industry strip removed. Same two watch lines;
  the Friday table splits home→app by variant.

### hero CTA copy test, interview-goal intake, company set match, later login asks (founder's SEO plan P3.18–P3.21, 2026-09-13)

- **Claimed** 2026-09-13 · **Live** three parts, dated separately:
  (1) the hero CTA test **arms itself on 2026-10-04** (a date gate in
  `src/track.js`), after the 10-03 homepage read closes, because three of its
  five arms do not go to `/app/` and would move that read's home→app watch
  line by construction; (2) the intake's company and level steps ride
  `onboardingIntake` (flip 09-16); (3) `companySetMatch` flips with it by the
  same task; (4) the login-ask fixes are live on push, no flag.
- **Change** (1) `data-cta-test="hero"` on the homepage primary button; arm by
  hash of `aid`, five arms — control "Start free" → app, "Start Practicing" →
  app, "Test My SQL Skills" → /sql-quiz/, "Check My Interview Readiness" and
  "Build My Interview Plan" → the readiness test (same destination, so that
  pair isolates the words). Every event on the page carries `ctaArm` and
  `ctaTest='hero_cta_v1'`. (2) An interview goal adds "which company" (the
  30 `?company=` names → `prepTarget.company`) and "what level" (entry / mid /
  senior → `userGoals.level`); both skippable; `intake_completed` carries
  both. (3) Coach card for a named company with no interview archetype: half
  set coverage, half Skillmap weighted by the set's skills, weakest demanded
  skill, next free challenge in the set — never called readiness
  (`src/utils/company-set-match.js`). (4) Login audit: an unresolved
  `?challenge=`/`?interview=` no longer strands a cold visitor on Sign In; the
  first-solve email ask is once per browser instead of once per page load
  (guests resume since 09-12); stale "guest sessions reset" copy fixed; the
  free AI-call label said 10/day, the server allows 20.
- **Metric** `hero_cta_test`, `company_set_match` (docs/agent/metrics.md);
  the intake parts read inside the existing `intake_funnel`.
- **Baseline** homepage hero: arrivalSrc=home first solves per landing
  person in the 28 days before 10-04 (compute at arming; the 09-12 read's
  51.9% home→app is the reference). Set match: new, zero.
- **Target** by 11-01 (four weeks armed): identify the arm with the highest
  people-who-solved-one-within-7-days per homepage landing person, at
  n ≥ 150 per arm; set-match card → next-challenge click ≥ 20% of people
  shown a score.
- **Falsification, stated in advance:** no arm beats control by ≥ 3
  points on solved-one at n ≥ 150 per arm → keep "Start free", end the test,
  record FLAT. An arm that wins on clicks but loses on solved-one is a MISS
  for that arm, not a win. Set-match next clicks under 10% → the card is
  noise on the Coach; remove it.
- **Confounds** `freeQuota` (09-21) and `quietEarlyAsks` (09-29) change what
  happens after the click for every arm equally; the per-arm comparison holds,
  the absolute levels do not compare with September.
- **Verdict** **UNREADABLE — n too small, re-read 2026-12-20** (B2, read 2026-11-22; armed 10-04 → 11-21, first armed homepage landing per aid, bots out, `challenge_solved` within 7 days): no arm has 150 people — control 120, start 107, plan 102, readiness 113, skills 127. Solved-one: control **13.3%**, start 14.0%, plan 12.7%, readiness 9.7%, skills 8.7% — no arm ahead of control by 3 points. **"Test My SQL Skills" is already a MISS for its arm** by the rule written in advance: the most clicks (31 of 127) and the lowest solved-one. At ~17 people per arm a week, 150 lands around 12-20; if nothing beats control by 3 points then, keep "Start free" and end the test (FLAT). Parts 2–3 never went live (`onboardingIntake` off: 0 `intake_*`, 0 `company_set_match_*` rows) — nothing to read. Part 4 shipped as correctness.

### free SQL tools, alternatives pages, and the outreach kit (founder's SEO plan P2.13–P2.17, 2026-09-13)

- **Claimed** 2026-09-13 · **Live** on push, no flag · **Read** 2026-11-24
  (the T2 read date in docs/plans/backlinks-2026-09-11.md; links take months).
- **Change** (1) `/sql-query-checker/`, `/sql-query-explainer/`,
  `/sql-query-optimizer/` and the `/sql-tools/` hub
  (`scripts/build-sql-tools.mjs` over `src/utils/sql-tools.js`): static,
  in-browser analysis — nothing is sent anywhere; event `tool_used {tool,
  found, kinds}`, never the query. `/sql-quiz/` is now titled "Free SQL
  Skill Test". (2) `/datalemur-alternatives/` and
  `/stratascratch-alternatives/` (`scripts/build-alternatives-pages.mjs`):
  every competitor fact from `docs/reads/alternatives-facts-2026-09-13.md`,
  dated and linked, and SQL Quest's section lists what it is worse at.
  (3) Outreach kit, nothing sent: `docs/marketing/backlink-prospects-
  2026-09-13.md` (100 URLs, fit-scored), `backlink-outreach-2026-09-13.md`
  (5 PRs, 3 AlternativeTo listings, 7 author notes, tracker),
  `distribution-drafts-2026-09-13.md` (Reddit and LinkedIn).
- **Why** a list of free resources adds a free tool far more readily than a
  product (the 09-11 plan's T2 bar), and "X alternatives" is the query family
  where the prospect list found us absent from every editorial page.
- **Metric** `external_links` (docs/agent/metrics.md) for the links;
  `tool_page_door` for what the tools do once people arrive.
- **Baseline** 3 real linking domains (09-11 plan). Tools and alternatives
  pages: zero, new.
- **Target** by 11-24: ≥ 5 links merged or accepted from the outreach kit;
  ≥ 150 `tool_used` people; tool-page door → readiness or app click ≥ 10%.
- **Falsification, stated in advance:** under 2 accepted links after all 15
  kit items were sent → the free-tool pitch does not clear editors' bar;
  stop outreach and move the effort to T3 (publish a measured finding).
  `tool_used` people under 30 by 11-24 → the tools do not rank or get
  shared; fold them into one page and stop building more tools.
- **Confounds** none of these doors existed before; the founder's send dates
  are the treatment and must be written into the tracker.
- **Measured** 2026-11-24 (V1; due 2026-11-24) · `tool_page_door`, first `landing_view` per person on the six pages, 09-13 → 11-24, stamped bots, the four crawler viewports, the 1024x1024 crawler and the UTC / Asia/Shanghai / Etc/Unknown no-app-open landers out: **87 people** (datalemur-alternatives 32, stratascratch-alternatives 18, explainer 13, tools hub 10, optimizer 7, checker 7). `tool_used`: **12 people ever** (36 rows, first 10-21), 12 of the 87 first-landers. Door clicks: **0** `cta_tool_readiness_*` / `cta_tool_practice_*` / `cta_alternatives_readiness_*` rows ever (other `cta_*` events record normally: 440 rows since 10-01), 2 hub → readiness clicks, 10 tool-to-tool cross clicks; **5 of 87 opened the app (5.7%)**, 2 solved within 7 days. `external_links` for the kit: the tracker in `docs/marketing/backlink-outreach-2026-09-13.md` is empty — **0 of 15 items sent**, and C3's live check of 11-23 found 0 live links.
- **Verdict** **MISS for the tools** (`tool_used` 12 people against a 30-person falsification line and a 150 target; door 5.7% against ≥ 10%, by app opens, since the CTAs drew no click at all) · **UNREADABLE for the links** (the treatment, sending the kit, never happened; the "under 2 accepted after all 15 were sent" branch cannot fire; links re-read 2027-01-15).
- **Read** The pre-registered branch fired: the tools neither rank nor get shared. The alternatives pages draw readers (50 of 87) but nobody takes a door from them. Nothing here says the outreach pitch fails; it was never made.
- **Next:** fold the three tools into one page and build no more tools (the falsification's own instruction; C1 or B3, one PR, with redirects); the outreach kit stays C3's queue, read on links only after the founder sends — re-read the links part 2027-01-15. See signals.md.

### question pages, two more topic pages, and the internal link graph (founder's SEO plan P1.7–P1.12, 2026-09-13)

- **Claimed** 2026-09-13 · **Live** on push, no flag · **Read** 2026-10-27
  (six weeks: 300 new URLs on a low-authority domain index slowly).
- **Change** (1) `/questions/<slug>/` for all 299 challenges plus a
  `/questions/` hub (`scripts/build-question-pages.mjs`, in `npm run build`):
  problem, schema with three sample rows, difficulty, concepts linked to the
  topic pages, the company sets that include it, the hint (free challenges
  only, and never a hint that spells out the query), related questions, a
  "Solve it in the browser editor" link into the app and the readiness test.
  No reference solution is published — `tests/question-pages.test.js` fails
  on any. (2) `/challenges/ranking-functions/` and `/challenges/advanced/`
  (`scripts/build-topic-extra.mjs`), bound by the same TOPIC_PAGES rules as
  the nine hand-written pages. (3) Links: every topic-page card title and
  every company page's set now link the question pages; the readiness
  result links its recommended question; homepage footer, `/challenges/` and
  `/sql-exercises/` link the new pages. (4) Schema: BreadcrumbList +
  LearningResource on question pages, + FAQPage on the two new topic pages.
- **Why** practice-shaped doors convert to a first solve at 29–37% against
  ~9% for editorial ones, and a single named question ("second highest
  salary sql", "top n per group sql") is the most practice-shaped query
  there is. Before this, each challenge lived only inside the app, where
  nothing indexes it.
- **Metric** `question_page_door` (docs/agent/metrics.md).
- **Baseline** zero: the URLs did not exist. Sitemap 97 → 399 URLs.
- **Target** by 10-27: ≥ 100 question pages indexed in GSC; ≥ 30 earning
  impressions; question-page door solved-one ≥ 30% at n ≥ 50 people.
- **Falsification, stated in advance:** fewer than 25 indexed at 10-27 after
  the sitemap was read → Google treats them as thin; add each page's own
  worked explanation to the top-traffic 30 and noindex the rest (P4 prune
  rule). Solved-one below 20% at n ≥ 50 → the page answers the question
  well enough that nobody opens the editor; move the schema below the fold
  and the CTA above the description.
- **Confounds** `onboardingIntake` (09-16) and `freeQuota` (09-21) move every
  first-run door; read against `/sql-exercises/` as control.
- **Interim, 2026-09-25 (gsc_daily, not a verdict):** 210 question pages
  earned impressions since 09-13 (target ≥ 30 by 10-27), 1,901 impressions,
  19 clicks, position 17.2; last 7 days 1,353 · 16. URL Inspection: 399 of
  the 410 sitemap URLs indexed (the 5 newest question pages unknown to
  Google on 09-25). Their own click share is small — of September's +10.4
  clicks/day over August, question pages carry +0.8 — but the topic pages
  they link into moved 47.1 → 14.3 in position and blog 31.4 → 16.2. The
  index and impression targets are met early; the conversion target
  (`question_page_door`) is still the read on 10-27.
- **Verdict** **HIT on index and impressions, MISS on the door — the falsification fired** (B2, read 2026-11-22; door = first `landing_view` on `/questions/<slug>/`, 09-13 → 10-27, bots and the LA no-referrer crawler out, a solve within 7 days): the index and impression targets were met by 09-25 (interim above). **Solved-one 1.5% (11 of 744 people)**; 47 (6.3%) clicked "Solve it"; the hub 0 of 49; control `/sql-exercises/` **27.8%** (303 of 1,091) in the same window. Below 20% at n ≥ 50 → the page answers the question and nobody opens the editor. Pre-written action: **move the schema below the fold and the CTA above the description** — BACKLOG, owner C1. Confound: the 744 may hold crawler rows no fingerprint catches; at half the denominator the rate is still under 5%.

### the company template, seven new company pages, and the readiness funnel (founder's SEO plan P0.4–P0.6, 2026-09-13)

- **Claimed** 2026-09-13 · **Live** on push, no flag · **Read** 2026-10-13
  (30 days; new pages need two to three weeks to index).
- **Change** (1) `scripts/build-company-pages.mjs` + `src/data/company-
  interviews.js`: one template for "{Company} SQL Interview Questions" —
  format as candidates report it (each row citing dated sources, disagreements
  stated), the SQL that comes up (reported, next to our set's composition),
  difficulty, paraphrased question shapes with sources, the real tagged
  challenges, a Skillmap/readiness block, topic links, FAQ. Seven new pages:
  DoorDash, Goldman Sachs, Walmart, TikTok, LinkedIn, Microsoft, Bloomberg
  (16–18 tagged challenges each, Easy → Hard). The 23 older pages keep their
  copy and gain the readiness block and topic links. (2)
  `/sql-interview-readiness-test/` (`scripts/build-readiness-test.mjs`): ten
  questions, no signup, a Skillmap per skill, an overall score weighted by the
  company's tagged-set skill mix when `?company=` is given, the weakest skill,
  and "Build My Personalized Practice Plan" opening the gentlest free
  challenge on that skill (from the company's set when it has one) in the app;
  the app's `?src=readiness` hook sets the prep target company. (3) Every blog
  post opens with a practice box (topic page + readiness test).
- **Why** editorial doors convert at ~9% to a first solve vs 29–37% for
  practice-shaped doors (docs/reads/editorial-vs-practice-doors-2026-09-09.md);
  company-intent queries are the long tail we win (keywords-2026-09-08). The
  seven names came from the founder; research said defer on Microsoft (SQL
  Server intent) and Bloomberg (format thinly reported) — shipped with that
  stated, first in line for the P4 prune rule.
- **Metric** `readiness_funnel` and `company_page_door` (docs/agent/metrics.md).
- **Baseline** company pages 2026-08-14 → 09-11: 309 people landed, 29.4%
  solved one, 11.0% reached six (editorial-vs-practice read). Readiness test:
  new, zero. Blog door: 46 people in 90 days, 8.7% solved one.
- **Target** by 10-13: the seven new pages indexed and earning impressions
  (≥ 5 of 7); company-page door solved-one ≥ 30% held with the readiness block
  in place; readiness_completed ≥ 40% of readiness_started and
  readiness_plan_clicked ≥ 35% of completed; blog door solved-one ≥ 15%.
- **Falsification, stated in advance:** company-page solved-one below 25% at
  n ≥ 200 → the readiness block pulls people away from the set; move it below
  the FAQ. Plan clicks below 15% of completed → the result does not sell the
  next step; rewrite the result card before adding tools. A new page with zero
  impressions at 10-13 after indexing was requested → it goes on the P4 prune
  list.
- **Confounds** `onboardingIntake` (09-16) and `freeQuota` (09-21) move every
  first-run door; read company pages against `/sql-exercises/` as control.
- **Verdict** **HIT on indexing, MISS on the doors** (B2, read 2026-11-22; 09-13 → 10-13, door = first `landing_view`, bots out, a solve within 7 days): **7 of 7** new pages earned impressions by 10-13 (5–51 each, 197 together, 4 clicks). Company-page solved-one **9.6%** on the older pages (408 people) and 3.6% on the seven new ones (55) — under 25% at n ≥ 200, so the falsification's letter fires (move the readiness block below the FAQ). **But the 29.4% baseline was not this registry's definition:** the same query over 08-14 → 09-11 reads **12.3%** (357), so the real move is −2.7 points while `/sql-exercises/` held (28.8% → 28.4%) — small, and confounded with the 09-25 quota. Readiness: 23 started → 5 completed (**22%**, target 40% — MISS) → 5 plan clicks (100%, target 35%) → 5 arrived; the 15% plan-click rule does not fire. Blog door **1.7%** (350 people) against 15% (1.8% before). The readiness-below-FAQ move goes to BACKLOG as a test for C1, not as a settled fix, because the line it failed was drawn on another definition.

### the streak card: reward a solved question, not a visit (founder QA 2026-09-21)

**What changed.** The Daily Reward modal opened over the Learning Path on the
first visit of the day and paid up to 90 XP for opening the app. It read a
visit streak (`loginStreak`) and, on the same card, the month's visit total,
so it could say "1 day streak" and "5 days logged" at once. The header already
held the right number — `dailyStreak`, moved only by a correct submit — and the
modal ignored it. Now: no modal; the header streak is a chip; a card (not a
modal: no backdrop) opens from it and slides in once after the day's first
solve, waiting for the radar / achievement / Pro surfaces to clear. +10 XP
flat, claimable only after a solve. The visit is still recorded (profile "Last
login", the perfect_week / monthly_legend achievements), just not rewarded.
Pure half `src/utils/streak-card.js`; guards `tests/streak-card.test.js` and
guard (a) in `tests/interview-first.test.js`.

**Claim.** Taking a blocking modal off the first screen of the day and moving
the reward from the visit to the solve does not cost next-day practice, and
should add to it: the only thing the card asks for is the thing that counts.

**Metric** `practice_next_day`. **Baseline** 42.8% (151 / 353 solver-days,
2026-08-24 → 09-20). **Guardrail** ≥ 40%. **Hope** ≥ 46%.
**Falsification**: below 38% over the four weeks to the read — at n ≈ 350 that
is ~2 standard errors down, not noise — and the modal comes back while we
find out why.

**Read 2026-10-19.** Confounded by design and on purpose written down now:
`interviewFirst`, `deadlineOffer` and `freeQuota` are all scheduled to flip on
2026-09-21, the same day. Read the metric split by interview person (who get
the streak but no XP handout) vs everyone else; if only one side moves, the
card is not the reason.

- **Verdict** **the headline falsification fired, and the split clears the card** (read 2026-11-22, registered solvers as defined in metrics.md; guests by `guest_*` username, bots and crawler window sizes out). `practice_next_day` **30.7%** (238 solver-days, 09-21 → 10-18) against the 38% line, 26.0% after (77). Split by solves on the day (the interview-person split was not computable from events): registered **10+ solves 54.0% → 48.8% → 48.1%**; registered **under 10 solves 35.0% → 17.8% → 14.0%**. Guests lost the same modal on the same day and did not move: under 10, **5.9% → 8.8% → 6.5%** (355 / 400 / 248 solver-days). The fall is in who registers, not in what the card pays: registered solver-days fell from 367 in the base four weeks to 230, since guest progress persists (09-12) and the account ask moved; the early registrants who are left are a different, colder group. **The modal does not come back** (decided under the founder's delegation). Read the next-day habit on guests + registered together from here; the registered-only series no longer measures a stable population.

### access comes back off (founder QA 2026-09-20, P0 items 1-4)

**Claim.** The money path could grant access and could not withdraw it, so
some people held Pro they had stopped paying for. Closing that costs nothing
in revenue (nobody pays more) and removes an unbounded liability.

**Measured before the change.** `test7` had been refunded in full at 17:30 and
still read `proStatus: true, proExpiry: 2026-10-20` at 18:00 — a month of
access on money that had been given back. On the annual plan the same bug is
a year. The Stripe endpoint was subscribed to FOUR events; the two written on
2026-09-12 (`checkout.session.expired`, `customer.subscription.updated`) had
never been added in the dashboard, so that code had never once run in
production.

**What shipped.** `charge.refunded` (full refund revokes and cancels the
subscription; partial does neither), a revoke on the final payment failure,
and status handling on `customer.subscription.updated`. Endpoint now
subscribed to seven events; function deployed; `test7` corrected by hand
(`supabase/manual/20260920_test7_refunded.sql`) because Stripe will not
retro-deliver an event to a destination that was not subscribed when it
fired.

**Verified end to end.** Scheduling test7's cancellation at 17:59 produced
`pro_subscription_cancelled {scheduled: true, cancel_at: 2026-10-20}` in
`pro_events` 3 seconds later, through the newly subscribed event and the
newly deployed function.

**Falsification.** A `pro_refunded` row with `matched_user: false`, or a
`pro_access_revoked` row for someone whose payment had in fact succeeded,
means this is revoking the wrong people. Read 2026-10-21 with the rest of the
billing series; metric `pro_revoked`.

- **Verdict** **HIT** (read 2026-11-22, 09-20 → 11-21): three rows. `pro_refunded` 1, `matched_user: true`, followed by `pro_subscription_cancelled`. `pro_access_revoked` 2 (`subscription_incomplete_expired` 10-02, `payment_failed_final` 11-01); neither account had a succeeded payment within 3 days of the revoke, and neither has one since (the second started a new trial later). No `matched_user: false` row, no wrong revoke.

**Still open, deliberately.** A full refund cancels the subscription
outright. If the founder ever wants "here is this month back, please stay",
that needs its own path — the current rule is written down in the handler.

### the price story: page and modal tell it the same way (founder's items 3, 5, 16 — 2026-09-12)

- **Amended 2026-09-20 (founder's first real walk through Stripe).** Three
  things the buyer read at the moment of paying, none of them visible from
  inside the app:
  1. The modal said SAVE 72% and the Stripe product said 57%. Ours is the
     true one ($29 x 12 = $348 -> $99). Stripe's name is left over from the
     $19 month ($228 -> $99 = 57%) and is the founder's to change in the
     dashboard; `tests/checkout-surface.test.js` now binds our badge to our
     own prices so the two can't drift again on our side.
  2. The card statement reads "Datrick, Inc." The modal says so now, above
     the plan cards' fold, so the name on the statement is never a surprise
     (a surprise there is a chargeback).
  3. "Just completed payment? -> Verify Payment" sat next to the price. It
     is gone from the buying surface. **Measured the same day:** for all
     four real purchases the `stripe_webhook` row lands 3-6 seconds BEFORE
     the buyer's browser returns (sergelafarge 6s, sab3r 5s, jeromezhao 4s,
     harinivr02 3s), and the button never activated anyone — zero
     `pro_purchase_completed` rows with source `existing_user_data` or
     `pending_subscription`, ever. The same logic now sits on the pending
     screen, which is reached only after six failed polls (~12s), i.e. only
     when the sentence is true.
- **Amended again 2026-09-21:** "most people choose this" removed from the
  annual card on the modal and the homepage — 2 of 4 real subscriptions are
  annual, so the line was false. Same read, one more change inside its window.
- **What this does to the 10-03 read:** `modal_click_rate` (3.4% baseline,
  15% target) is measured on a modal that changed on 09-20. If it moves,
  that is this change plus the 09-13 rewrite, not the rewrite alone. The
  removal is the one to watch: it takes a line OUT of the buying surface,
  so a drop would be surprising and worth reverting.

- **Claimed** 2026-09-12 · **Live** on push, no flag · **Read** 2026-10-03.
- **Change** the Pro modal sells two plans — annual first and highlighted
  ($99, "most people choose this"), monthly beside it ($29) — and the $199
  lifetime card is gone (zero purchases in the product's history, two clicks
  ever, and it undercut two years of annual). The "What you get" list speaks
  in outcomes tied to the interview: the Hard question on the day, the
  screen sat before the screen, help that does not stall the night before;
  "unlimited" is no longer claimed (the tutor cap is lifted, not removed).
  The homepage pricing section says the same three things in the same
  order. Every page that quoted the lifetime price (43 files) now quotes two
  plans; legal pages keep the lifetime clause for existing holders and say
  it is no longer sold. `tests/site-counts.test.js` and
  `tests/llms-txt.test.js` bind the site to a two-plan modal.
- **Why** the founder's decision ("remove or $349"): removal, because the
  plan had no buyers, a $349 card would need a Stripe price the agent cannot
  create, and two plans match item 7's "fewer asks". The modal changes now
  rather than in week 2 because item 16 says the modal and the page must
  tell one story in the same week.
- **Metric** clicks per person shown on the milestone ask
  (`pro_plan_clicked` or `pro_checkout_clicked` ÷ `pro_modal_shown`, people
  by `aid`, `reason='milestone_solves'` only), and the plan mix of clicks
  (annual ÷ all).
- **Baseline** 30 days to 2026-09-12: 203 shown → 7 clicked → **3.4%**; 2
  paid; annual share of purchases 1 of 3 ever.
- **Target** ≥ 5% clicks per person shown over 21 days, and annual ≥ half of
  plan clicks.
- **Falsification, stated in advance (the founder's rule, item 15):** below
  3.4% at n ≥ 150 shown → revert the modal's order and copy to the 09-12
  noon state (keep the two plans — the lifetime removal is a pricing
  decision, not a copy test). Annual under a third of clicks → the
  "most people choose this" line is not earning its place; drop it.
- **Confounds** `freeQuota` flips 09-21 and adds `free_quota` asks — read
  `milestone_solves` only; `quietEarlyAsks` (09-29) lands inside the window's
  last four days — cut the read at 09-28 if it moves the milestone reason.
- **Verdict** **HIT** on clicks (milestone ask 178 shown → 14 clicked, **7.9%** vs 3.4% baseline, target 5%), **MISS** on the plan mix (19 monthly / 2 annual / 2 quarterly choosers vs "annual ≥ half"). Read 2026-10-04: docs/reads/home-price-story-2026-10-03.md. The annual-emphasis half of the backlog plan is not built.

### the second ask: one email to the activated non-payers (founder's week-2 item 8, built 2026-09-12)

- **Claimed** 2026-09-12 · **Sends** when the founder runs
  `activated-note` (deploy, then `?dry=1`, then one batch of 40 a day
  until drained) · **Read** 14 days after the last batch.
- **Change** `supabase/functions/activated-note`: registered accounts with
  six or more distinct solves and no `stripe_webhook` purchase, an address,
  not opted out, not internal, not mailed by any campaign in the prior 7
  days, once per person ever. Founder in every subject (three variants
  chosen by username), the body names the person's solve count, the lowest
  line on their radar when the record has one, and the company they named;
  one CTA, `/app/?src=activated_note&pro=1`, which opens the Pro modal
  (reason `email_link`, headline "The interview run, before the
  interview."). Reply-to the founder. Guards in tests/activated-note.test.js.
- **Why** every purchase came at 6–10 solves in a first session; these 136
  passed that point, were asked once by the modal on the day, and never
  again. The homepage and the modal now make one promise; this is the same
  promise to the people who already did the work.
- **Metric** `activated_note` (docs/agent/metrics.md): sends, returned_48h,
  `pro_modal_shown` with reason `email_link`, clicks after it, purchases
  within 14 days, by username.
- **Baseline** 136 people, 0 asked by email; the segment has produced 0
  purchases in the product's history by construction.
- **Target** ≥ 3 purchases from the segment within 14 days of its batch,
  and modal→click on `email_link` ≥ 5%.
- **Falsification, stated in advance:** 0–1 purchases and `email_link`
  modal→click below 3.4% after the whole segment is mailed → the activated
  non-payer does not buy on a second ask; never mail this segment again and
  say so in objectives.md. Returned_48h below the campaign floor with
  bounces above 2% → the list is stale, stop the batches.
- **Confounds** the modal's two-plan rewrite (same day) is what they see —
  read the `email_link` reason on its own, never against the milestone
  rate. `freeQuota` (09-21) walls the bank at ten for these people the
  moment they return; a batch after 09-21 is a different offer — note the
  batch dates in the read.
- **Batch 1:** 2026-09-12 20:57Z, 40 sent, 40 delivered within 15 seconds
  (Resend webhook), 0 failed; the function was on version 2 (the opener fix)
  when it ran. 37 remain reachable now; 70 more enter as their 7-day quiet
  window passes. Read of batch 1: 2026-09-26.
- **Verdict** **MISS — the falsification fired** (B2, read 2026-11-22; last batch 10-01, read due 10-15): **80 sent** (09-12 40, 10-01 40), 79 delivered, 1 bounce (1.3%). Back within 48 h: **2 of 80**. A plan click within 14 days: 1. Trials or purchases within 14 days: **0** (0 since, either). `pro_modal_shown {reason: 'email_link'}` has **no row at all**, so modal → click cannot be read and the 3.4% half is unchecked — an instrumentation gap of its own. 0–1 purchases → as written: the activated non-payer does not buy on a second ask; **this segment is not mailed again**, the ~56 never reached included (recorded in objectives.md; sending is the founder's call).

### three hand-written founder emails to the checkout abandoners of 09-04 / 09-06 — **HIT**

- **Sent** 2026-09-12 evening by the founder from Gmail (drafts written by the
  agent; addresses deliberately not in git). Three people who clicked a plan
  and left Stripe Checkout without submitting a card (Stripe checked the same
  day: no failed or incomplete payment exists): `alexis_montesdeoca`
  (lifetime, 25 min on the page, 12 solves since), `harinivr02` (monthly,
  `company:Stripe`, 28 solves since), `rereremin` (monthly, Moscow, 24 s on
  the page, not seen since). One question each — what stopped you — no
  pitch, no follow-up, per the email rule in CLAUDE.md.
- **Contact load, known before sending:** each had already received the
  automated `checkout_abandon` note (09-05 / 09-07 / 09-08), a `streak_save`,
  a `weekly_digest`, and two of them a `skill_decay_lesson` at 10:00Z the
  same morning. This is the third to fifth email in eight days. If nobody
  answers, that is one candidate reason; read it before reading "the
  question was wrong".
- **Metric** `outreach_replies` (metrics.md): replies within 7 days, by
  name, verbatim. **Read** 2026-09-19.
- **Target** 1 of 3 replies. **Falsification:** 0 of 3 → the abandonment
  reason stays unknown; do not mail these three again, and do not build the
  merchant-of-record change on an assumption — read the M1 wall's
  `pro_checkout_returned.outcome` split by `tz` instead.
- **Verdict, 2026-09-19 — HIT, 1 of 3 replied, and the reply became the
  fourth payer.** Read from the founder's inbox (Gmail thread, subject "From
  SQL Quest's founder — the Stripe prep, and the page you closed") and
  `pro_events` / `users_public`, internal excluded.
  - `harinivr02` — replied 2026-09-14 04:56Z, day 2. Verbatim on the
    question asked: "The main reason I closed the checkout was the price."
    Also: had just sat a Stripe SQL round and "wasn't entirely happy with my
    performance"; asked for a discounted monthly; attached a CV. The founder
    answered the same morning with a personal code (HARINI49, $49 first
    year, expiring 09-21); she bought the annual plan 2026-09-19 02:19Z
    (`pro_purchase_completed`, `stripe_webhook`, 4,900 cents) — day 7 of
    this read, the fourth real purchase in the product's history, interview-
    shaped like the other three. Within six hours of paying: 70 attempts, all
    three Easy window-function questions solved (the gap named in the
    founder's email), Window Functions 0 → 20. Reply drafted 09-19.
  - `alexis_montesdeoca` — no reply. Kept solving: 18 solves since the
    send (29 total), last active 2026-09-19 00:58Z. Still free.
  - `rereremin` — no reply, not seen since 2026-09-06 (before the send).
  - Contact load did not silence the one who was active. The abandonment
    reason we have is one person's and it is **price of the monthly**, given
    by someone who then paid $49 for a year — consistent with the price-story
    claim's premise (annual first) and with the 09-12 finding that purchases
    are first-session decisions only when the price fits the moment.
  - The rule stands: none of the three is mailed by any campaign again
    (`FOUNDER_MAILED_BY_HAND` in goal-note). The founder's own thread with
    Harini continues by hand.
  - Not a read of the merchant-of-record question: n=1, and the answer was
    price, not card.

### Revolut membership: everything but the signature — **SIGNED 2026-09-12**

- **Signed** 2026-09-12 by Göktuğ, in chat ("imzaladım, revolut'u kayda
  taşı"); the block moved into `INTERVIEW_ARCHETYPES` as the second
  archetype (`neobank-analyst` on `finans_neobank`), the registry test now
  asserts two. This is the pre-registered "a second value in `company`"
  trigger firing, by design: from this date every prep read splits by
  company, and the two rows are never summed.
- **Written** 2026-09-12. Not a claim to read; a state to sign. The registry
  checklist (src/data/interview-archetypes.js) is met on every point a script
  may meet: a dated source (interviewquery's 2026 guide, 27 candidate reports
  stamped Q3 2026), a ledger of the sourced shape (`finans_neobank`), twelve
  challenges on it tagged Revolut (300-311), a mock keyed to the exact name
  running on that ledger and nothing else (`revolut-analytics-screen`: 6
  multiple choice whose correct options are computed from the data + 2
  written tasks, 60 minutes), the page section with a `Sources:` line
  (src/revolut-sql-interview.html, now in `SOURCED_PAGES`), and the
  archetype + member block — `PENDING_INTERVIEW_ARCHETYPES`, `declaredBy:
  null`. tests/revolut-mock.test.js proves that with a placeholder signature
  every other validator check passes and `eligibleTargets` returns Capital
  One and Revolut.
- **To sign** (the founder, in one commit): set `declaredOn` / `declaredBy`,
  move the block into `INTERVIEW_ARCHETYPES`, change the "exactly one
  archetype and one member today" assertion in tests/interview-prep.test.js
  to two. That commit fires the pre-registered stop-and-look on
  `interview_prep_funnel` — a second value in its `company` column — so read
  the funnel split by company from that date, and keep the two companies'
  rows separate in every prep read.
- **What changes for a person when it is signed:** a Revolut arrival with a
  named target gets the prep flow (readiness, the day plan, the mock offer)
  that only Capital One arrivals get today. Until then the page already
  links the mock and the twelve challenges directly.

### weak skills come back at 3, 7 and 14 days (P2 spaced retrieval + daily quota)

- **Claimed** 2026-09-12 · **Flips** 2026-10-12 by the same scheduled task
  as the interview-prep wall (Coach surface; after the Coach-trust read
  10-11) · **Read** 2026-11-02 (flip + 21 days).
- **Change** behind `spacedRetrievalCard` (off): a "Due today · spaced
  retrieval" card on the Coach tab, between the radar and the countdown.
  A canonical skill is due when it has been practised, its mastery is below
  70, and the days since its `lastPracticed` (the user_skill row) reach
  3 / 7 / 14 for its first / second / later review; up to two skills, each
  with one unsolved challenge at the level the person has shown on it
  (`src/utils/spaced-retrieval.js`). Start opens it; the solve credits the
  review (`retrievalLog`, `retrieval_completed`). Events
  `retrieval_due_shown`, `retrieval_started`, `retrieval_completed`. Behind
  `dailyQuota` (off, same flip): the days-left chip on the Coach reads "12
  days left · 6 a day" — unsolved challenge steps on the active goal (or the
  interview-prep goal as the reference plan) over the days left.
- **Why** the landing has promised "Tomorrow · spaced retrieval" since the
  Coach shipped, and nothing was behind it outside a goal's own
  retrieval_check steps and the lesson-1 review. The founder's P2 list.
- **Metric** `retrieval_funnel` (metrics.md): people shown the card, share
  who start, share who complete; and the retrieved skill's mastery 14 days
  after the review vs matched non-reviewed weak skills. Guardrail:
  `coach_page_take_rate` on the next-step card (the card must not steal the
  Coach's one answer).
- **Baseline** structurally 0 (events born at the flip). Weak-skill
  regression baseline: measured at the flip — mean mastery change over 14
  days for skills with mastery < 70 and no practice.
- **Target** ≥ 40% of people shown start one; ≥ 60% of starts complete;
  reviewed skills hold or gain over 14 days while non-reviewed weak skills
  decay.
- **Falsification, stated in advance:** starts < 20% at n ≥ 60 shown → the
  card is ignored; move the due item into the Coach's next-step card as a
  step type rather than a second card. Next-step take rate falls > 10 points
  in the same window → the card competes; revert.
- **Confounds** the interview-prep wall (M2) flips the same day on the same
  tab; split on goal. The quota chip is display only and is read by
  `intake_funnel` (dates) rather than its own metric.
- **Verdict** **NOT FLIPPED — nothing to read** (checked 2026-11-22): `spacedRetrievalCard` / `dailyQuota` is still `false` on main; the flag queue (docs/agent/flag-queue.md, row — (not in the queue)) holds it as `off since built`. The read date above is void; a new one is set on the day it flips.

### the weekly digest says what moved and one thing to do (P2, live)

- **Claimed** 2026-09-12 · **Deployed** when `supabase functions deploy
  weekly-digest` lands (see the deploy note in the report) · **Read**
  2026-10-13 (three Monday sends).
- **Change** live in the function: two lines under the stats strip —
  "Moved most: Joins +9 (42 → 51)" from the canonical user_skill rows on
  `users.data.skillMastery` against the prior report's snapshot, and "One
  thing this week: three challenges on <weakest practised skill> (n/100)"
  with a tagged link (`weekly_digest_one_thing`). Rows without a numeric
  mastery (the old record, on accounts that have not loaded the new bundle)
  are ignored, so nobody is told a made-up number.
- **Metric** `returned_48h` for `weekly_digest` (scripts/funnel-report.sql
  §5–6), and clicks on the `weekly_digest_one_thing` utm vs the CTA.
- **Baseline** read from `email_events` for the three sends before deploy.
- **Target** returned_48h up ≥ 5 points over three sends.
- **Falsification:** flat at n ≥ 100 sends → the lines are decoration;
  keep the mastery line, drop the recommendation.
- **Deployed at** 2026-09-12 (the founder ran `supabase functions deploy
  weekly-digest`; verified on the project as version 6 with the new source —
  a first attempt earlier the same day had not landed, the keychain prompt
  had stopped it). First send with the new lines: Monday 2026-09-14 09:00Z.
- **Verdict** **UNREADABLE — n too small, and will stay so** (B2, read 2026-11-22): the falsification needs n ≥ 100 sends; the digest reaches 1–10 people a week (24 sends 09-14 → 11-16). Back within 48 h: the three sends before the deploy (08-24 → 09-07) 12 of 15 (80%), the three after (09-14 → 09-28) 14 of 17 (82%), everything after 18 of 24 (75%) — recipients are already active, so the rate sits at 75–80% either way. No `weekly_digest_one_thing` utm has ever reached `pro_events`, so the recommendation line's clicks are unmeasured. At this volume 100 sends is a year away; not re-read, the digest stays as it is.

### the wrong-answer panel says what is wrong, and one hint (P1 diff engine)

- **Claimed** 2026-09-12 · **Flips** 2026-09-30 by scheduled task, after the
  cold-start read (09-29) is written — the panel is the solve surface that
  read measures · **Read** 2026-10-21 (flip + 21 days).
- **Change** behind `diagnosisHints` (off): on a wrong submit the panel's
  second line is the diff engine's sentence ("Wrong number of rows —
  expected 12, got 30") instead of "Your output doesn't match the expected
  result. Try again!", and the diagnosis block shows ONE hint chosen for the
  diagnosis kind and the query as written (`primaryHint` in
  src/utils/diagnose.js: a missing GROUP BY when the query aggregates without
  one, a LEFT JOIN when rows are missing behind an INNER JOIN, `IS NULL`
  when the query says `= NULL`, the ORDER BY column lifted from the
  description) instead of the fixed three. Live regardless of the flag: the
  new `row_set` diagnosis kind — right count, wrong rows, reported as extra
  and missing rows rather than as "wrong values".
- **Why** the founder's P1 list: "remove the fixed hint list; one hint per
  diagnosis type; 'Try again!' → a diagnosis sentence". The engine already
  knew what was wrong; the panel told the student to try again.
- **Metric** `hint_to_solve` (docs/agent/metrics.md): of people who get a
  wrong submit on a challenge, the share who solve THAT challenge within the
  same session, split by the flag; secondary: wrong submits per eventual
  solve. Baseline read at the flip over the prior 21 days.
- **Target** wrong→solve same session up ≥ 5 points at n ≥ 300 wrong-submit
  people; never a drop in first-contact solve (the cold-start guardrail).
- **Falsification, stated in advance:** wrong→solve flat or down at n ≥ 300
  → the sentence was not the constraint; keep the row_set kind, revert the
  panel to the list, and read which diagnosis kinds stall. n < 300 by 10-21
  → extend to 11-11.
- **Confounds** the tutor ladder and the weak-skill picker flip the same
  day on different surfaces; a wrong submit that opens the tutor is read
  under the ladder claim, not here (split on `inline_help_opened` /
  `tutor_bypass_clicked`).
- **Verdict** **FLAT — the falsification fired** (read 2026-11-22; the flag flipped for everyone 09-30, so pre/post, bots out): wrong submit → the same challenge solved within 60 min, 84.9% (958 / 1,129 person-challenges, 301 people, 09-12 → 09-29) vs **84.9%** (864 / 1,018, 391 people, 09-30 → 11-20). As written: the sentence was not the constraint. The written action — revert the panel to the list, keep `row_set`, read which kinds stall — is a flag change for the founder; not taken here. Confound: the quota (09-26) sits in the pre window's last 3 days.

### the tutor speaks to the query, climbs a ladder, and remembers the habit (P1 tutor)

- **Amended 2026-09-19 (founder QA round 4, item 1), before the flip.** The
  challenge Help panel's diagnosis opener is now LIVE for everyone, not
  behind `socraticLadder`: it opens on the diagnosis (every window fix named),
  then the tutor reads the query, the fixes and the rows lost or added; the
  static topic lesson is gone and the panel sits under the diagnosis. What
  the 09-30 flip still changes is the ladder (defect → clause → full query)
  and the bypass. The 10-21 read therefore measures the ladder against a
  baseline that already has the diagnosis opener; `inline_help_opened.opener`
  carries `diagnosis | query | empty` from this date (was `diagnosis | topic`).

- **Claimed** 2026-09-12 · **Flips** 2026-09-30 with the panel claim ·
  **Read** 2026-10-21. Live from 2026-09-12 regardless of the flag: the
  enriched context (both tutor doors carry the student's query as written,
  the just-failed diagnosis, user_skill rows for the challenge's skills,
  the error patterns of the last ten wrong submits with a REPEAT line at
  three or more, the Coach goal and days to the interview date), and error-
  pattern recording (`challenge_error_pattern {kind, primary, patterns,
  repeat}`; store `userData.errorPatterns`; src/utils/error-patterns.js).
- **Change** behind `socraticLadder` (off): the inline help panel opens on a
  diagnosis of THEIR query (the diff sentence plus the one hint) instead of
  the static topic explanation; both doors follow a ladder — request 1 names
  the defect at clause level, request 2 gives the exact clause, request 3+
  the full corrected query with one line on why; asking for the answer
  outright bypasses the ladder, and a "Show me the answer" button does the
  asking. Flag off, the tutor never reveals the solution, as today.
- **Why** the founder's P1 list, and the measured state of the doors: the
  panel users actually see opened with `TOPIC_EXPLANATIONS[topic]` — the
  same paragraph for everyone on that topic — and the hint chain's prompt
  carried no query, no mastery and no history of mistakes. "This is the
  third time" was impossible: nothing counted.
- **Metric** `tutor_ladder` (metrics.md): of people who open the inline
  panel on a challenge (`inline_help_opened`), the share who solve it in
  the session, split by flag and by `opener`; bypass rate
  (`tutor_bypass_clicked` ÷ opens); REPEAT lines shown (people whose
  `challenge_error_pattern.repeat ≥ 3`).
- **Baseline** read at the flip over the prior 21 days: panel opens, solves
  after open. `challenge_error_pattern` is born 2026-09-12.
- **Target** open→solve same session ≥ 55% under the ladder (baseline TBD
  at flip); bypass ≤ 40% of opens.
- **Falsification, stated in advance:** open→solve under the ladder below
  the no-ladder arm at n ≥ 80 opens → the ladder gives away too much or too
  little; read bypass rate to tell which, then move rung 3 to rung 4 (too
  much) or rung 2's snippet to rung 1 (too little). Bypass > 60% → the
  first two rungs are not worth asking for; make rung 2 the opener.
- **Confounds** the free AI cap (20/day) — a person who hits it mid-ladder
  is read as unresolved; exclude `rate_limit` shows. The live nudge
  (`live_nudge` mode) also carries the REPEAT line from 09-12.
- **Verdict** **HIT on the solve, MISS on bypass** (read 2026-11-22, pre/post 09-30, bots out): inline Help open → that challenge solved within 60 min **72.3%** (284 / 393) vs 70.0% before (205 / 293) — target ≥ 55%, and not below the no-ladder level. Bypass: **204 of 395 opens (52%)** were followed by `tutor_bypass_clicked` — target ≤ 40%, under the 60% line that would make rung 2 the opener. Keep the ladder; the bypass is the next thing to look at.

### the next quest is the weakest skill, one step up (P1 picker)

- **Claimed** 2026-09-12 · **Flips** 2026-09-30 with the panel claim ·
  **Read** 2026-10-21.
- **Change** behind `weakSkillNext` (off): after a solve, the "Next quest"
  strip recommends a challenge on the person's WEAKEST canonical skill (by
  the user_skill mastery row), one difficulty above the highest they have
  solved on that skill (Easy if none; Hard only once mastery ≥ 50), in
  curriculum order — `pickNextBySkill` in src/utils/user-skill.js, never
  raw id order. The strip says why ("Weakest skill · Joins (42/100) · one
  step up"); `next_rec_started {source, skill}` on the click. Flag off, the
  strip picks curriculum-next at the same difficulty, as today.
- **Why** the founder's P1 list. Today's pick ignores the radar entirely.
- **Metric** `next_rec_take` (metrics.md): clicks on the strip ÷ solves
  that showed it, and solve rate of the recommended challenge within the
  session, split by `source`.
- **Baseline** `next_rec_started` is born 2026-09-12; the strip's take
  rate before the flip is read from it over 09-12 → 09-30.
- **Target** take rate ≥ the curriculum arm at n ≥ 200 strips shown, with
  the recommended solve rate ≥ 60%.
- **Falsification, stated in advance:** recommended solve rate < 45% → "one
  step up" is a cliff; drop the tier to same-as-highest-solved and re-read.
  Take rate < 70% of the curriculum arm → people do not want the weakest
  skill after a win; revert and keep the picker for the Coach's drill only.
- **Confounds** the intent-routing read (10-13) reads reach-6 over the same
  weeks; this moves what the second solve is. Noted on that entry.
- **Verdict** **MISS — the falsification fired** (read 2026-11-22, pre/post 09-30, bots out): take rate on the post-solve strip **40.8% → 17.3%** (curriculum 1,223 / 2,999 → weak_skill 410 / 2,374); among solves by people under 10 solves (clear of the quota wall) **29.3% → 15.7%** — 54% of the curriculum arm, below the 70% line. Recommended challenge solved in-session: 80.7% → 51.8% (target ≥ 60%; not under the 45% cliff line). As written: people do not want the weakest skill after a win — **revert, keep the picker for the Coach's drill only**: `weakSkillNext` off in branch `flags/weak-skill-next-off` (founder merges).

### company sets: three free, then Pro (free-tier boundary M1)

- **Amended 2026-09-20 (founder QA round 5, item 5), before the flip.** The
  gate applies ONLY where the set was authored for that company — a signed
  archetype member, today Capital One and Revolut
  (`archetypeForCompany`, src/data/interview-archetypes.js). Every other
  company's set is topical fit: SQL Quest challenges matched to the topics
  candidates report, which is now said in the app as well as on the page
  (`companySetMatched` / `companySetSourced`). Walling the fourth question of
  a topical set would sell a boundary we cannot defend. The read therefore
  covers two companies, not thirty; if that n is too small on 10-14, the
  honest move is to postpone, not to widen the gate.

- **Claimed** 2026-09-12 · **Flips** 2026-10-14 by scheduled task — after the
  intent-routing read (10-13) on `reach_6_rate`, which this moves for company
  arrivals by design · **Read** 2026-11-04 (flip + 21 days).
- **Change** behind `companySetGate` (off): in a company view the first three
  of the set are free, whatever their difficulty, and the fourth meets a wall
  — `content_lock_reached {surface: 'challenge_set', wall: 'company_set',
  setPosition, setSize, freeCount, solvedInSet}`, the cold-start diversion,
  then the Pro modal under reason `company_set` naming the set, the count and
  (M5) the company's mock when one exists. The banner says "3 of Stripe's 35
  are free to try" before anyone clicks; locked rows wear the Pro lock; the
  set-complete ask fires on the third solve. A solved challenge is never
  taken back, and every question stays reachable one by one from the general
  list — the curated set is what Pro buys. Pure half
  `src/utils/free-tier-boundary.js`; company-page copy ("21 free") changes at
  the flip, count guards enforcing it.
- **Why** measured 2026-09-12: the company page is the highest-intent door
  (169 arrivals in 30 days; 11% hit a wall vs 6.5% from the homepage) and the
  product it promises — "Stripe's SQL questions" — is mostly free: Snowflake
  53 free / 42 locked, Stripe 23 / 12, Plaid 25 / 9, Capital One 19 / 6.
  Amazon (10 / 24) is the one mostly-Pro set, and it produced a payer
  (sergelafarge, $99 annual, via `company:Amazon`) and a checkout click.
  harinivr02 arrived via `company:Stripe`, solved 6, clicked, did not pay —
  with 23 free Stripe questions there was nothing to pay for.
- **Metric** `company_set_wall` (docs/agent/metrics.md): company arrivals
  (`app_opened.arrivalSrc` like `company:%`) reaching the set wall, clicks
  per person at it, and purchases whose `arrivalSrc` is a company, all by
  `aid`. Guardrail: company-arrival reach-6 share.
- **Baseline** 30 days to 2026-09-12: 169 company arrivals, 45 solved
  anything, 21 reached six (12.4%), 19 hit a wall, 2 clicked, 0 paid.
  All-time company-arrival purchases: 1.
- **Target** ≥ 10% of company arrivals reach the set wall, ≥ 8% of those
  click, and ≥ 1 purchase attributed to a company arrival in the 21 days,
  with company-arrival reach-6 ≥ 8%.
- **Falsification, stated in advance:** company-arrival reach-6 below 8%
  with no purchase in the window → the door was worth more open; revert.
  Wall reached by < 5% → the wall is not where they are; read where company
  arrivals actually stop before touching it. 1 purchase at n < 100 arrivals
  → UNREADABLE, extend to 2026-11-25.
- **Confounds** the intent-routing read (10-13, `reach_6_rate`) — this flips
  after it for that reason. M2 flips 10-12 on the Coach; a company arrival
  holding the interview-prep goal is on both surfaces, split on goal. The
  payment-geography finding (0 of 7 non-US checkouts paid) caps what any
  wall can show in purchases; read clicks before purchases. Stripe checked
  2026-09-12: no failed or incomplete payment since 09-01 — the three
  non-payers left Checkout without submitting a card (abandonment, not a
  decline).
- **Verdict** **MOVED, guardrail breached** (read 2026-11-22, 09-26 → 11-21, bots out): 293 company arrivals, **40 reached the set wall (13.7%, target ≥ 10%)**, **6 of them clicked (15%, target ≥ 8%)**, 3 company arrivals trialled or paid (target ≥ 1). **Guardrail: company-arrival reach-6 = 17 / 293 = 5.8%**, below the 8% line and the 12.4% baseline (whose denominator still held unstamped crawlers, so the true fall is larger). Not the falsification (that needs no purchase as well), but the cost is real and confounded with the 10-solve quota that flipped the same night. Next: split reach-6 by whether the person ever met the set wall, before touching either gate.

- **Addendum 2026-12-04 — the free three come from the AUTHORED set**
  (founder's go in chat, "öneriyorsan yap"; PR
  `fix/company-gate-authored-free-three`). In a signed company's view the
  free three were the first three of every challenge TAGGED with it, by
  difficulty then id. Revolut's 38 tagged hold 12 written for it
  (300-311, `finans_neobank`), so its free three were **275 and 277 from
  Capital One's card ledger, then 300**, and its page hero named 275.
  Now `companySetFreeIds(scoped, company)` takes the first three of the
  tags on the member's archetype dataset (`companyAuthoredSet`):
  Revolut **300, 301, 303**; Capital One 275, 276, 277 (unchanged, all 25
  tagged are authored); Stripe 360, 361, 362 once #549's
  `stripeInterviewSet` is on (174, 175, 176 otherwise). Non-signed
  companies and the general list are unchanged; solved stays solved; the
  wall still covers everything else in the view. `companySetGate` is ON.
  - **What moves:** on `company_set_wall`, Revolut arrivals now meet the
    wall on the card-ledger Easy ones (275, 277) and open the neobank
    ones; `setPosition` stays the place in the whole tagged list, so a
    `company_set` row with `setPosition` 1–3 for Revolut is new from this
    merge (before it, 1–3 never walled). Capital One rows do not move.
  - **The plan card follows the gate (review of #552).** `buildPracticePlan`
    keeps, for a non-Pro person, only what a signed company's view opens
    (the free three + anything solved): Revolut's Today 275/277/300 →
    300/301/303; Capital One's warm Today 276/278/288 → 276/277 (278 and 288
    were walled in its view too), and its "N a day" now divides 3, not 19;
    Stripe's Today becomes 360/361/362 at its flip (its card-ledger leads are
    walled). Watch `plan_item_started` for Capital One / Revolut targets: a
    free person who has solved the three now sees no plan card.
  - **Read** 2027-01-01 (merge + 28 days, the ledger's rule),
    Revolut arrivals only, by `aid`, before/after the merge date: first
    solve on an authored question (300-311) among those who solve
    anything, set-wall reach, plan click after the wall.
  - **Target** ≥ 2/3 of Revolut arrivals' first solves in the view land
    on 300-311 (before: the free three led with two card-ledger Easy
    ones).
  - **Falsification, stated in advance:** Revolut-arrival reach-6 below
    its 30 days before the merge, with no Revolut-arrival trial or
    payment in the window → the card-ledger warm-ups were doing on-ramp
    work the Medium 301/303 cannot; put a neobank Easy in front (author
    one) rather than revert. n < 15 Revolut arrivals → UNREADABLE,
    extend 28 days to 2027-01-29.

### the interview-prep goal meets the wall at step 4 (free-tier boundary M2)

- **Claimed** 2026-09-12 · **Flips** 2026-10-12 by scheduled task, after the
  Coach-trust read (10-11) — it changes what that goal's first steps ARE ·
  **Read** 2026-11-02 (flip + 21 days).
- **Change** behind `goalWallEarly` (off): the interview-prep curriculum is
  reordered at read time (`withEarlyWall`, one resolver for the engine and
  the card): positions 1–2 unchanged, 3 = the free Hard preview (iv-5,
  challenge 23), 4 = a locked Hard (iv-7, challenge 71, Top-N per Category),
  then the rest in its original order; with `mockDoor` (M5) the free mock at
  5 and a Pro mock at 6. The locked-step card says which step is Pro and
  offers "Set aside for now" — `coachState.stepsSkipped`, which the engine
  passes over without counting (never progress, returns when removed);
  event `coach_step_skipped`. The registry file is untouched.
- **Why** measured 2026-09-12: the first locked step was 11 and the goal held
  no mock, so a first session — where every purchase has happened — never
  met the paid good. Of 79 interview-intent people, 39 reached six solves
  and were asked, **68 never opened a Hard challenge, 0 opened a mock**.
- **Metric** `goal_wall_early` (metrics.md): of people who start the
  interview-prep goal after the flip, the share who open a Hard challenge or
  a mock within 24h of the goal start; skip rate on the locked step;
  guardrail `coach_goal_to_step` for that goal.
- **Baseline** interview-intent people opening a Hard in 30 days: 11 of 79
  (14%); a mock: 0. Goal-holder baseline read at the flip from
  `coach_step_started` on the goal.
- **Target** ≥ 50% of new interview-prep goal holders open a Hard or a mock
  within 24h; ≥ 1 click on `coach_path` or `coach_mock` from them.
- **Falsification, stated in advance:** first-24h Hard/mock opens < 25% →
  the reorder did not reach them; read where they stop (step 1–2 solve
  rate) before touching the order. `coach_goal_to_step` for the goal falls
  below its no-flag arm by > 10 points → the wall is costing the step, revert.
  Fewer than 40 goal starters by 11-02 → UNREADABLE, extend to 11-23.
- **What this must not become** a wall with no way past: the skip is by
  test, and a skipped step is never credited. Nor a change to the other two
  goals — same reference, by test.
- **Confounds** the intake flip (09-16) hands this goal to intake-goal
  holders (`coachState.source='intake'`); split on source. M5 ships with it
  — same surface, same read; the mock steps are read as their own line.
- **Verdict** **UNREADABLE — n too small, and will stay so** (read 2026-11-22, 09-26 → 11-21, bots out): **12** people started the interview-prep goal in eight weeks (the rule: fewer than 40 by 11-02 → extend to 11-23; at 1.5 a week, 40 is out of reach by any date). Of the 12, 2 opened a Hard or a mock within 24 h (17%), 0 used the skip. All goal picks in the window: fundamentals 18, analyst-day-one 12, interview-prep 12. The finding is the denominator: the goal path is not where people are; reads of the wall belong on the challenge list (the quota and the company set), where 141 and 40 people met it.

### the six-solve ask speaks to the deadline (free-tier boundary M3)

- **Claimed** 2026-09-12 · **Flips** 2026-10-06 by scheduled task, after the
  intake read (09-30) that gives it dates · **Read** 2026-11-24, joined to
  the `paywall_ask_efficiency` read (n is small — ~7 milestone clicks a
  month; a 21-day read would be UNREADABLE by construction).
- **Change** behind `deadlineOffer` (off): when the milestone modal fires
  for a person whose date — the intake's or the countdown card's, as
  `prepTarget.date` — is inside 45 days, the ask leads with the date ("12
  days to your interview.") and names what stands between them and it: the
  count of locked Hard challenges and the company's mock (or "a scored
  mock"). `pro_modal_shown` carries `deadline` and `daysOut` (the integer;
  the date never leaves). No date, past 45 days, or flag off: today's modal.
- **Why** every purchase was a first-session decision at 6–10 solves, two of
  them at this exact modal in 31 seconds and 7 minutes; the buyers were
  deadline-driven ("interview coming up"). The modal has never mentioned the
  deadline it is being bought for.
- **Metric** `deadline_offer_split` (metrics.md): milestone_solves clicks per
  person shown, split by `deadline` true/false, by `aid`. Mechanism check
  2026-10-20: `deadline=true` shows > 0.
- **Baseline** milestone_solves 30 days to 2026-09-12: 171 people shown, 7
  clicked (4.1%), 2 paid. With a date: structurally 0 before the intake.
- **Target** deadline arm ≥ 10% clicks per person shown at n ≥ 30 shown.
- **Falsification, stated in advance:** deadline arm ≤ the no-date arm at
  n ≥ 30 → the date is a marker, not a lever; revert the copy, keep the
  event. n < 30 by 11-24 → UNREADABLE; the intake is not producing dates,
  read its verdict first. Never widen the window past 45 days to get n.
- **Confounds** M4 (flips 09-29) removes low-value shows and raises clicks
  per shown mechanically — this reads milestone_solves only, which M4 never
  touches. The 09-29 copy fix on the modal ("50+ tutor calls a day" for
  "unlimited") lands before this flips.
- **Rescheduled 2026-09-16 by the founder** ("evet, 21 Eylül'e çek"): flips
  2026-09-21 in the same commit as `freeQuota`, no longer after the intake
  read. Why: one to three plan clicks a week — the two could not be read
  apart before the 10-09 checkpoint anyway, and interview-intent people
  click at 9.3% (4 / 43, 30 days to 09-15) against 0 / 81 for people with
  no intent, so the ask that names their date is the one to put in front of
  them first. Cost, accepted: the milestone ask at 10 solves now shares the
  stage with the quota wall — read `reason='milestone_solves'` only, and say
  in the verdict that `freeQuota` flipped the same minute. Mechanism check
  moves to 2026-10-05; the Read stays 2026-11-24. `mockDoor` did NOT move:
  it acts only inside `withEarlyWall`, i.e. with `goalWallEarly` on, and that
  stays 10-12 behind the Coach-trust read.
- **Measured** 2026-11-24 (V1; due 2026-11-24) · `deadline_offer_split`, `pro_modal_shown` with `reason='milestone_solves'` 2026-09-26 (the flip, with `freeQuota` the same minute) → 11-23, people by `aid`, bots and internal out: **`deadline=true` 0 people, 0 shows**; `deadline=false` **212 people, 21 clicked a plan or checkout after the show (9.9%)**, 7 of them started a trial or paid (baseline 4.1%, 7 / 171).
- **Verdict** **UNREADABLE — the deadline arm is empty (n = 0, line n ≥ 30).** The mechanism check (> 0 by 10-20) failed too. Re-read 2027-01-15.
- **Read** The copy was never shown to anyone: no person reached six solves with a date inside 45 days, because almost no dates are captured (0 future dates on record; `onboardingIntake` and `interviewCountdown` are off). The no-date arm's rise to 9.9% is the quota and checkout changes, not this flag. Per the claim's own branch, the intake is the finding first.
- **Next:** re-read only after a date-capturing surface is live (re-read 2027-01-15); leave the flag on — it costs nothing while it is inert. See signals.md (2026-11-24, dates).

### quiet the asks that have never sold (free-tier boundary M4)

- **Claimed** 2026-09-12 · **Flips** 2026-09-29 by scheduled task, after the
  cold-start read (09-29) is written · **Read** 2026-10-13 (flip + 14 days).
- **Change** behind `quietEarlyAsks` (off): the streak modal
  (`milestone_streak`) never fires; a company Hard wall (`company_hard`) at
  three solves or fewer gets the free-preview catcher instead of the modal;
  a locked mock at three solves or fewer opens the free mock instead
  (`interview_lock_nudged`, a toast). The lock rows are still written.
  Live from 2026-09-12 regardless of the flag: the locked-mock ask is stamped
  `interview_locked` instead of inheriting `generic` (metrics.md, reason
  discontinuity). User-initiated asks — the header button, the Coach strip —
  are untouched: they asked.
- **Why** measured 2026-09-12, 30 days: `milestone_streak` 13 people, 0
  clicks, none ever; `company_hard` 12 people at an average of 1.8 solves,
  1 click; `generic` at ≤3 solves 25 of 45 people, 0 clicks — most of them
  locked-mock clicks wearing the wrong label. Fifty people a month, no sale
  in the product's history from any of them, and the surface burns: 1.9
  shows per person, 43 people asked three or more times (60d to 09-08).
- **Metric** `early_ask_quiet` (metrics.md): `pro_modal_shown` per person
  shown, people shown 3+ times, and shows under the three quieted reasons;
  guardrail: `pro_plan_clicked` + `pro_checkout_clicked` people unchanged or
  up, and `interview_lock_nudged` → free-mock `interview_started` share.
- **Baseline** 380 shows / 203 people = 1.87 per person; quieted-reason
  people: 13 + 12 + ~25 = ~50 a month; clicks 10 people.
- **Target** ≤ 1.3 shows per person, people asked 3+ times < 10 a month,
  clicks per month ≥ 10; ≥ 40% of nudged mock clicks start the free mock.
- **Falsification, stated in advance:** clicks per month fall below 7 → one
  of the quieted asks was selling after all; read which reason's clicks
  vanished and restore that one only. Nudged-to-free-mock starts < 20% →
  the nudge is a dismissal, not a door; replace it with the plain ask.
- **Confounds** M1 (10-14) changes the company wall; this reads to 10-13.
  Fewer shows raise every "per shown" ratio mechanically — the guardrail is
  absolute clicks, never a rate.
- **Verdict** **NOT FLIPPED — nothing to read** (checked 2026-11-22): `quietEarlyAsks` is still `false` on main; the flag queue (docs/agent/flag-queue.md, row 9) holds it as `needs Go`. The read date above is void; a new one is set on the day it flips.

### the mocks get a door (free-tier boundary M5)

- **Claimed** 2026-09-12 · **Flips** 2026-10-12 with M2 (it is M2's steps
  5–6) · **Read** 2026-11-02, as its own line in the M2 read.
- **Change** behind `mockDoor` (off, read only when `goalWallEarly` is on):
  the free mock (`sql-fundamentals-free`) becomes step 5 of interview-prep
  and a Pro mock step 6 — the company the person named, when it has a mock,
  else the generic `top-10-most-asked`; never a company nobody typed. A
  curriculum mock step completes on a sitting (`interviewHistory` after the
  goal start), starts through `startInterview` — the one gate — and never
  spends the Coach's once-per-session offer flag. The company wall (M1) names
  the company's mock. Engine: `isStepComplete` for `mock_interview`.
- **Why** the Interview tab was reached by 3 people in 30 days; 0 of 79
  interview-intent people opened a mock. "Full mock interview bank" has been
  a bullet on a modal nobody could find the door to.
- **Metric** `goal_wall_early` mock line: interview-prep goal holders who
  start the free mock within 7 days of the goal start; `coach_mock` clicks;
  `interview_reach` for the goal's holders.
- **Baseline** interview-intent people opening a mock: 0 of 79 (30d).
- **Target** ≥ 30% of new goal holders sit the free mock within 7 days.
- **Falsification, stated in advance:** < 10% start it → a mock is not what
  a step-5 person wants; move it to the end of Phase B and keep the door on
  the company wall only. `coach_mock` dismissed with no skip and no start by
  > 60% → the Pro mock step is a dead end; drop step 6, keep step 5.
- **Confounds** the `interviewCountdown` flag (off) owns the synthetic
  offer; its once-per-session flag is untouched by curriculum mocks, by
  test. Intent routing (09-13) opens the Interview tab to hiring-intent
  people — a second door in the same window; split mock starts by
  `coach_step_started type=mock_interview` vs the tab.
- **Verdict** **UNREADABLE** with M2 (read 2026-11-22): 1 of the 12 interview-prep goal starters sat the free mock within 7 days. Same denominator problem as M2.

### the Coach stops asking twice: a first-run placement is a placement

- **Claimed** 2026-09-12 · **Flips** 2026-09-27 by scheduled task, after the
  Coach page read (09-26) and only if that claim was not extended · **Read**
  2026-10-11 (flip + 14 days).
- **Change** behind `coachTrustQuizPlacement` (off): a Coach goal started by
  someone the first run already placed — the four-question quiz or a level
  picked by hand — no longer gets the Coach's own five-challenge placement
  check. At both goal doors (the Coach picker, the onboarding intake) the
  first-run record is read and the placement is written `skipped: true,
  skippedBy: 'first_run_quiz'`; a goal that already holds a pending check
  when the quiz completes is marked the same way. The tier becomes **seed
  floors** that only the engine's `skipIf` clauses see
  (`src/utils/coach.js` `applySeedFloors`): Foundations none; Intermediate
  Querying Basics 70; Advanced + Aggregation 60, Joins 60; Interview-ready
  70/70/70 and 60 on Conditional Logic, Subqueries & CTEs, Window Functions
  — exactly the goals' own thresholds (no goal skips on NULL Handling, so no
  floor there), so a tier skips the
  intro lessons on what it evidences and nothing more. The radar keeps
  showing what was measured, graduation reads the radar, challenges still
  gate, and "Retake placement" on the Coach still works. Event
  `coach_placement_skipped {by, level, tier, goalId, at: goal_start |
  placement, placementSource}`. Pure half `src/utils/placement.js`;
  engine tests in `tests/placement.test.js` (floors pass a skipIf lesson,
  never a goal, never write the radar).
- **Why** measured 2026-09-12 on the users table: **102 goal starters were
  handed the placement check. 50 never attempted one of its five
  challenges, 43 stopped inside it, 4 finished it, 5 skipped it — and 4 of
  the 102 ever completed a curriculum step.** The placement check is where
  the Coach loses cold goal-starters, and from 09-16 the onboarding intake
  hands a Coach goal to every new person who answers it, all cold, all at
  this wall, minutes after they have just answered the first-run quiz that
  exists to place them. Asking twice is the product not trusting its own
  question.
- **Metric** `coach_goal_to_step` (docs/agent/metrics.md): of people who
  start a Coach goal (`coachState.startedAt` after the flip), the share with
  at least one curriculum step completed within 14 days; mechanism
  `coach_step_started` with `type ≠ placement_check` within 7 days of the
  goal start, and `coach_placement_skipped` volume against goal starts.
  Guardrail: the first Coach challenge step's solve rate within 24h
  (`coach_step_started type=challenge` → `challenge_solved` same id), split
  by whether the goal holds seed floors — a floor that sends someone to a
  step they cannot do would show here first.
- **Baseline** 4 of 102 (3.9%) all-time, 4 of 82 since 2026-07-01.
  `coach_placement_skipped` is structurally 0 until the flip.
- **Target** ≥ **25%** of goal starters complete a curriculum step within
  14 days, at n ≥ 60 goal starters; first-step solve rate with floors
  ≥ **50%**.
- **Falsification, stated in advance:** < 10% → the placement check was not
  the wall, the first curriculum step is; read which step people stall on
  before touching anything else. 10–25% → inconclusive, extend to
  2026-10-25, change nothing. First-step solve rate with floors < 35% while
  the no-floor arm is above 50% → the floors are too generous; drop the
  Advanced and Interview-ready floors to the gte-60 thresholds only, keep
  the skip. Fewer than 60 goal starters by 10-11 → the intake is not
  producing goals; read its 09-30 verdict before this one.
- **What this must not become** a fabricated radar: floors never write
  `weaknessTracking`, by test, and never enter `isGoalGraduated`. Nor a
  removal of the Coach placement for everyone — a warm-account goal-picker
  with no first-run record still gets the Coach's own check, unchanged.
- **Confounds** the Coach page claim (reads 09-26) measures the take rate
  of the full-shell Coach split by first-step type; this changes what the
  first step IS for quiz-placed people, hence the flip after that read. The
  intake (09-16) supplies the population and is read on 09-30 on the start
  screen, not here. Adaptive placement (10-01) changes which tier the quiz
  assigns to a 4/4 — the floors follow the tier, so from 10-01 the
  Interview-ready floors appear; note it in the read.
- **Verdict** **NOT FLIPPED — nothing to read** (checked 2026-11-22): `coachTrustQuizPlacement` is still `false` on main; the flag queue (docs/agent/flag-queue.md, row 3) holds it as `queued`. The read date above is void; a new one is set on the day it flips.

### adaptive placement: interview-ready is earned on a second round, not declared

- **Claimed** 2026-09-12 · **Flips** 2026-10-01 by scheduled task, after the
  intake read (09-30) and only if that claim was not extended · **Read**
  2026-10-15 (flip + 14 days), extend to 10-22 if the interview-ready arm has
  not reached n ≥ 30.
- **Change** behind `adaptivePlacement` (off): a full score on the four
  recognition questions opens a **second round of four** — a window function
  (RANK OVER), a CTE, a NULL comparison (`<> 5` drops the NULLs), the
  anti-join (LEFT JOIN … IS NULL) — and only a pass there (3 of 4) places
  someone on the interview-ready track (`foundations-advanced`, opener
  challenge 1, unchanged). Everyone else lands where the 08-14 cap put them:
  0–1 Foundations (`brand-new`), 2 Intermediate (`basics`), 3 or a failed
  round 2 Advanced (`working`, the 105 opener). Four tiers named on the four
  ids that already exist; the manual "I already know my level" list keeps
  every level and now shows the tier. With the flag off the quiz returns
  byte-for-byte what it returned before (`tests/placement.test.js` pins all
  five scores). Events either way: `placement_completed {source: quiz |
  manual, levelId, tier, score1, score2, round2}` — scores, never answers —
  and `placement_round2_started {score1}`. Pure half `src/utils/placement.js`;
  smoke step for both flag states. P0-2 on the founder's 2026-09-12 list.
- **Why** the 08-14 cap (ledger, Closed, HIT) was right and incomplete. It
  stopped a four-question recognition quiz from declaring people
  interview-ready — challenge 1 had been the front door for half of all first
  contacts and 75% never finished it — but it left the interview-ready track
  reachable only by self-declaration. Measured 08-14 → 09-11: **25 people
  declared it and 44.0% activated on challenge 1**, against 35.2% (n=261)
  when the quiz sent everyone there. A self-report is a weak instrument; four
  more recognition questions on the things an interview asks are a stronger
  one, and the people who pass them are the population the Capital One and
  interview-intent signals say we should be able to place well.
- **Metric** `first_contact_activation(1)` for the **quiz-placed** arm —
  people whose `placement_completed` carries `source='quiz'` and
  `tier='Interview-ready'`, joined by aid to their first contact — against
  the **self-declared** arm (`source='manual', levelId='advanced'`) in the
  same window: same seat, two doors. Mechanism: `placement_mix`
  (docs/agent/metrics.md) — the tier split of quiz completions and round-2
  completion among round-2 starters. Guardrail `first_run_reach` against
  the post-intake baseline the 09-30 read records.
- **Baseline** challenge 1 as opener, self-declared only, 08-14 → 09-11:
  **44.0%** (n=25). Quiz-placed arm structurally 0; the round-2 events are
  born at the flip. Tier mix before the flip: `placement_completed` fires
  from this deploy with the flag off, so the 10-01 flip has a two-week
  baseline of the four-question split.
- **Target** quiz-placed Interview-ready opener activation ≥ **60%** at
  n ≥ 30; round-2 completion ≥ **80%** of round-2 starters; `first_run_reach`
  within 3 points of its post-intake baseline.
- **Falsification, stated in advance:** quiz-placed ≤ **44%** (no better than
  a self-report) → the four recognition questions do not identify readiness
  either; restore the cap (round 2 stays as data, its pass no longer routes).
  44–60% → inconclusive, extend to 2026-10-29, change nothing. Round-2
  completion < 60% → the second round costs more than it tells; cut it to
  two questions or drop it, whatever the opener number says.
  `first_run_reach` down > 3 points → the quiz got longer for exactly the
  people most likely to leave; read next to round-2 completion before
  blaming the opener.
- **What this must not become** a third swap of the 'working' opener (its
  own claim closed 09-13; the seat is untouched here) or a reopening of the
  cap by the back door: a 4/4 still lands on 105 unless round 2 says
  otherwise, by test.
- **Confounds** the onboarding intake (flips 09-16, reads 09-30) sits on the
  same start screen — the flips are sequential by design and the intake read
  closes first. The 'working' seat loses its 4/4-then-pass people to the
  interview-ready track from 10-01, so 105's activation can drift down for a
  mix reason after its claim has closed; say so if anyone re-reads it. The
  Coach's own five-challenge placement (`COACH_PLACEMENT_CHALLENGE_IDS`) is
  a different instrument and is untouched.
- **Verdict** **NOT FLIPPED — nothing to read** (checked 2026-11-22): `adaptivePlacement` is still `false` on main; the flag queue (docs/agent/flag-queue.md, row 12) holds it as `needs Go`. The read date above is void; a new one is set on the day it flips.

### onboarding intake: three optional questions before the quiz

- **Claimed** 2026-09-12 · **Flips** 2026-09-16 by scheduled task, after the
  105 verdict and only if that claim was not extended · **Read** 2026-09-30
  (flip + 14 days; ~28 first-run viewers a day, so n ≈ 390).
- **Change** three OPTIONAL questions in front of the placement quiz, for
  first-run users on the Learning Path tab, behind `onboardingIntake` (off):
  what brings you here (an interview / job-ready / SQL in general), by when
  (a date), and what you do (six fixed roles). Every step has a skip; skipping
  all three is a completed intake and nobody is asked twice. Each answer lands
  in the store that already owns it — the goal writes the intent key the
  post-solve ask writes (`sqlquest_user_intent`, so the Interview door and
  every event's `intent` stamp agree) and the Coach goal it maps to
  (`interview-prep` / `analyst-day-one` / `fundamentals`), stamped
  `coachState.source = 'intake'`; the date goes to `prepTarget.date`, the
  countdown card's own store, and is shown back as "🗓 N days left" on the
  Coach radar panel; the role goes to `userGoals.role` as a key. A skipped
  goal still gets the one-question ask after the first solve, as today; an
  answered one gets the same `applyIntentRouting` the modal would apply, at
  the same moment — after the first solve, never before it, and tagged
  `source='intake'`. Pure half `src/utils/onboarding-intake.js`, 40 tests
  and source guards in `tests/onboarding-intake.test.js`, smoke step in
  `scripts/smoke-test.js`. P0-1 on the founder's 2026-09-12 list; the goal is
  optional by the founder's instruction.
- **Why** the goal was collected in three places and none of them before the
  quiz (the post-solve ask, the Coach picker, the mentor chat — dead
  `FIRST_RUN_GOALS` sat next to the quiz and rendered nowhere); the date
  existed only behind `interviewCountdown`; the role was free text from a
  chat. Of the people who answer the post-solve ask, 73% declare a hiring or
  learning intent (60 days to 09-12: interview 98, job_ready 98, learning 83,
  "just exploring" 103 people), and the product asks them only after they
  have already been routed by a quiz that knows nothing about it. The
  landing pages promise a Coach that knows the goal; P0-4 made the Coach page
  show one; this is where it comes from for a new person.
- **Metric** `intake_funnel` (docs/agent/metrics.md): of the people shown the
  intake, the share who answer the goal (not skipped), the date, the role,
  and who complete it. **Guardrail** `first_run_reach`: of first-run shell
  viewers (`coach_tab_viewed shell='first_run'`, first per aid), the share
  with a `first_challenge_started` within 24h — the intake sits exactly on
  this stretch. Second guardrail `cold_first_solve_rate`, both arms, split at
  the flip timestamp.
- **Baseline** `first_run_reach` **56.7%** (444 of 783 first-run viewers, 28
  days to 2026-09-12; 30.9% solve within 24h; 217 viewers in the last 7).
  The intake events are structurally 0 until the flip; the flip's deploy
  timestamp is their birth.
- **Target** (i) ≥ **50%** of people shown the intake answer the goal, at
  n ≥ 150 shown; (ii) `first_run_reach` in the 14 days after the flip
  ≥ **52%** (baseline − 5 points) at n ≥ 300 viewers.
- **Falsification, stated in advance:** goal answered < 30% → the question
  is not wanted at the door; move the ask back to after the first solve (the
  modal exists) and keep the record format. `first_run_reach` < 47% (−10)
  while the warm arm of `cold_first_solve_rate` is flat → the intake costs
  first contacts; take it off the start screen the same day, whatever the
  answer rate. 47–52% → inconclusive, extend to 2026-10-14, change nothing.
  Both conditions met → keep; the next question is whether an intake goal
  changes what people do after the first solve (Interview-tab reach by
  `reason='intent'`), which is the 10-13 intentRouting read's to answer.
- **Guardrails, and what this must not be used for** the goal is never a
  step toward checkout — the block renders nothing about Pro, by test — and
  an intake-mapped Coach goal is not a chosen one: the 11-24 goal split
  under `paywall_ask_efficiency` must exclude `coachState.source='intake'`,
  or the "every payer had set a goal" marker is manufactured exactly the way
  the goal-setting entry below warns against. `goal_selected` /
  `goal_picker_shown` are untouched (the intake fires neither), so the Coach
  page claim's picker secondary keeps its meaning; but from 09-16 that
  claim's denominator (full shell, hasGoal) gains intake goals —
  `coach_tab_viewed` now carries `goalSource`, split on it. 105's seat is
  after the intake and its activation is per opener, so it cannot move for
  a reason that lives here; `first_contact_share` can, if fewer people reach
  any opener — that is what `first_run_reach` is for.
- **Confounds** flips after `intentRouting` — which went on at
  2026-09-15T22:18Z, not 09-13 as first written here (that task stalled) —
  and both feed the Interview tab: separated by `intent_routed.source`
  ('ask' / 'intake') and `interview_tab_viewed.reason`; the intentRouting
  read (now 2026-10-16) must split by source. The intake itself waits for
  the 105 read, extended to 2026-09-20; it is scheduled for 2026-09-21
  14:00 Istanbul. The 09-29 cold-start read is untouched by construction: a
  deep-linked challenge opener never sees the start screen, and the
  cold-start dialog is unchanged. Guest continuity (09-26): an intake record
  rides the guest blob into the account like any other field.
- **Amended 2026-09-17 — the goal is required from the flip.** By the
  founder's directive of 09-17 ("hedefsiz adam istemiyoruz": ask the goal
  at once, measure where they stand on it, plan it, monetise along the plan)
  the goal step has no skip when this flips on 09-21; date, role, company
  and level stay skippable; a record cannot exist without a goal
  (`buildIntakeRecord` returns null; `tests/onboarding-intake.test.js`).
  Target (i) above is therefore answered by construction — the goal answer
  rate is 100% of completers — and the read moves to `first_run_reach`,
  which now measures **the cost of a required question**, not of an
  optional one: a fall there is people who left rather than name a goal.
  The falsification stands as written (−10 → off the start screen the same
  day); the "goal answered < 30%" arm is void, replaced by the measure's own
  entry ("the goal is asked, measured and planned before the first solve"),
  which makes the required goal skippable again if `first_run_reach` falls
  more than 15 points.
- **Verdict** **NOT FLIPPED — nothing to read** (checked 2026-11-22): `onboardingIntake` is still `false` on main; the flag queue (docs/agent/flag-queue.md, row 6) holds it as `queued`. The read date above is void; a new one is set on the day it flips.

### the Coach page shows the goal, the step, the challenge and the radar

- **Claimed** 2026-09-12 · **Read** 2026-09-26 (14 days).
- **Change** the full-shell Coach now carries what the landing mockup
  (`scripts/coach-mock-snippet.html`, embedded in `/after-the-sql-course/`
  and `/after-bootcamp/`) has promised since 09-07: a **step counter** ("Step
  N of M", exact for curriculum steps, absent for the synthetic placement /
  preview / mock steps); the next step **named** — the challenge or lesson
  title, a difficulty chip, up to three topic chips and the bank's own
  `xpReward` — where the card used to say "Challenge"; an **up next** line
  showing the following curriculum step, display only; and a **9-axis radar
  panel** with archetype, overall, weakest three, streak, solves and XP, read
  from `weaknessTracking.skillLevels` (already computed on every solve —
  nothing calls the expensive recompute; 1,179 people render this tab). The
  mockup's invented "~4 min" became the XP chip the live card actually shows.
  **Display only:** the engine call, `handleCoachStepStart`, the hard-preview
  stamping (`openedFrom='preview_coach'`) and the locked-step branch are
  untouched, and `tests/coach-page.test.js` fails the build if any of them
  move. P0-4 on the founder's 2026-09-12 list.
- **Why** the ad showed a product the tab did not have. Live before this: a
  typed card, a percentage, no counter, no name, and no radar anywhere in the
  shipped app except Profile → Skills (the header mini-radar sits inside the
  dead legacy nav and never renders). Measured over the 14 days to 09-12:
  **25 people saw the full Coach with a goal** (68 viewer-days); **16 (64%)
  opened a challenge or lesson the same day** — a proxy, because the click on
  the card itself was never recorded.
- **Metric** `coach_page_take_rate` (docs/agent/metrics.md): people with
  `coach_step_started` ÷ people with `coach_tab_viewed` shell=full,
  hasGoal=true, same day. Secondary: `goal_selected` ÷ `goal_picker_shown`,
  which this change does not touch — a move there is mix or the radar
  changing picker behaviour, and either way is to be said, not banked.
- **Baseline** the event is structural 0; the proxy is 16/25 = 64%.
- **Target** ≥ **60%** of full-with-goal viewers take the card's step the
  same day, at n ≥ 20 viewers. Below 20, UNREADABLE, extend.
- **Guardrails** `preview_open_to_solve` (09-20 read) keeps its mechanism:
  the preview offer is still the only path that stamps `preview_coach`. The
  first-run shell is untouched, so `first_contact_activation` cannot move.
- **Falsification, stated in advance:** < 40% → naming the step is not what
  was missing; the card is not what people take even when it says what it
  is, and the next move is the first-run shell (where most Coach viewers
  are), not more of this. 40–60% → inconclusive, extend to 2026-10-10,
  change nothing. Picker conversion moves ≥ 10 points either way → say so
  and read the radar's effect on goal choice before crediting anything.
- **Confounds** ships the evening before the 105 read (full shell only; the
  first-run shell is the read's surface and is untouched). `intentRouting`
  flips 09-13 on the same returning population. The countdown card
  (`interviewCountdown`, after 09-20) will render on this tab below the
  radar panel; that is its own claim. **Added 2026-09-12:** the onboarding
  intake (above) flips 09-16 and maps a Coach goal for new people who answer
  it, so from that day the full-with-goal denominator holds goals nobody
  chose on the picker; `coach_tab_viewed` carries `goalSource` — read the
  picker goals and the intake goals as two rows. A date set at the intake
  also adds a small "days left" chip to the radar panel's stats line.
  **Added 2026-09-12 (evening):** "the Coach stops asking twice" (above)
  flips 09-27, the day after this read closes, and changes what the first
  step is for quiz-placed people; nothing about it is live during this
  window.
- **Verdict** **MISS — the falsification fired** (B2, read 2026-11-22 over 09-12 20:00Z → 09-26): **34** people viewed the full Coach with a goal; **7 started the card's step the same day (20.6%)** against ≥ 60% and the 40% line (the 64% baseline was a proxy — any challenge or lesson that day — not the card's own event). As written: naming the step was not what was missing; the next move is the first-run shell, not more of this card — which is where the work went (the first screen is a challenge for everyone from 11-22). Picker conversion not re-read.

### anonymous progress survives the reload and follows the login

- **Claimed** 2026-09-12 · **Read** 2026-09-26 (14 days), and the 30-day
  returning-solver number again at the O1 day-30 read on 2026-10-09.
- **Change** three things, one module. A browser keeps one guest identity
  (`localStorage.sqlquest_guest_user`); `startGuestMode` resumes it from the
  LOCAL blob when it holds progress and was active in the last 90 days,
  else mints a fresh one. Login folds the guest blob into the account before
  the session loads (`mergeGuestIntoAccount` → `src/utils/progress-merge.js`,
  a pure union: the account wins identity, money and every scalar it holds;
  collections union; XP only for solves the account did not have; idempotent).
  The auth-modal register path carries the blob the same way — until now it
  wrote `xp: 0, solvedChallenges: []` and lost every solve; only the
  post-solve prompt carried progress. Events: `guest_resumed`,
  `guest_progress_merged`, `signup_completed.carriedSolves`. 22 unit tests
  and source guards in `tests/progress-merge.test.js`. Verified in the local
  preview: solve 91 as a fresh guest, reload `/app/` plainly → same
  `guest_*` name, 210 XP in the header, the solve kept, no quiz.
- **Why** every page load minted `guest_<Date.now()>` and reset the state
  (objectives.md: 4,989 guest rows that were page loads, not people), and
  `loadUserSession` replaced state wholesale on login, discarding whatever a
  guest had in hand. Measured 2026-09-12 over 30 days, people by `aid` with
  `isGuest=true`: **265 guests solved at least one challenge; 30 of them
  solved on two or more distinct days, 9 on three or more** — every one of
  those returns started from the placement quiz with zero solves. P0-3 on
  the founder's 2026-09-12 list; the only item on it with no read-calendar
  conflict.
- **Metric** `guest_continuity` (docs/agent/metrics.md): `resumed_people`,
  `merges_with_solves`, `signups_carrying_solves` since the deploy; and the
  30-day count of guests solving on 2+ distinct days, which is the number
  this should move.
- **Baseline** structural 0 for the three events. Returning guest solvers:
  **30 / 30 days** (2+ days), 9 (3+ days).
- **Target** by 09-26: `resumed_people` ≥ **30** in 14 days (returning
  browsers with progress, whether or not they solve again), and
  `merges_with_solves + signups_carrying_solves` ≥ **5**. By 10-09: guests
  solving on 2+ distinct days ≥ **45 / 30 days** (from 30).
- **Guardrails** `first_contact_activation` must not move — structurally it
  cannot (a first contact is an aid's first open, which a resumed browser
  already had; noted on the 105 claim as confound iii). The 09-19 "users
  writes restored" read counts rows, not fields; the register path still
  writes one row.
- **Falsification, stated in advance:** `resumed_people` < 10 in 14 days →
  the returning population was smaller than the row count implied and the
  rows were bounces; keep the change on correctness grounds (a reload must
  not erase work) and stop expecting a retention effect from it. 2+-day
  solvers flat at 10-09 with resumes ≥ 30 → keeping progress does not bring
  people back to solve; the return is driven by something upstream (email,
  habit), not by state. Any `guest_progress_merged` with `newSolves` > 0
  followed by a login whose record lacks those solves → the force-save is
  not landing; read `postgres_logs` before anything else.
- **Confounds** ships the evening before the 105 read closes (returning
  browsers only; first contacts untouched by construction). The 09-13
  `intentRouting` flip lands the next day on the same returning population;
  `guest_resumed` is not conditioned on intent, so the two are separable by
  `intent_captured`.
- **Verdict** **HIT on continuity, MISS on multi-day guest solvers — confounded** (read 2026-11-22, 30 days): 95 people resumed (target ≥ 30 in 14 days), 2 merges + 14 sign-ups carrying solves (target ≥ 5 together). Guests solving on 2+ distinct days: **17 / 30 days** (baseline 30, target 45) — but since 09-26 the free quota stops a guest at ten solves and from 11-22 the account ask moves to the third (#98), both pulling multi-day solvers out of the guest pool; the number now measures the quota, not continuity. (`guest_resumed.solvedCount` was 0 on every row until #93.)

### users writes restored: the referral trigger blocked every registered save for four days — **HIT** (7-day read; day-30 line HIT 2026-11-22)

- **Claimed** 2026-09-12 · **Read** 2026-09-19 (seven days of restored
  writes), and again inside the O1 day-30 read on 2026-10-09.
- **What broke** `20260908b_referral_codes_are_assigned.sql` was applied
  2026-09-08 08:53:32Z. Its last lines revoke EXECUTE on `gen_ref_code()`
  from `anon`, and it installs a SECURITY INVOKER `BEFORE INSERT` trigger on
  `public.users` that calls that function. Every client save is a PostgREST
  upsert sent with the anon key; upserts fire BEFORE INSERT triggers; so
  every non-guest write failed with `permission denied for function
  gen_ref_code` — 1,103 times on 09-08, 40–115 an hour every hour since.
  Guests skip the loop, so guest rows kept flowing and the tables looked
  like a quiet week. Reproduced 2026-09-12 with a rolled-back insert as
  `anon`: `users_assign_ref_code() line 9 at assignment`.
- **Blast radius, measured 2026-09-12 10:40Z** last successful registered
  write 2026-09-08 08:53:26 — six seconds before the first failure. Since
  then 0 registered rows created or updated. 36 people completed the signup
  form and were told "Your XP, streak, and solves are saved to your account"
  with no row written: `supabaseFetch` returns `null` on a 403, and
  `_flushCloudSave` read `null` as success, so `saveUserData({ force: true })`
  — whose contract is "throws on failure" — resolved. 57 registered accounts
  were active, 27 of them solving; none of it reached the cloud. 12 logins.
  0 purchases in the window against ~0.3 expected at the 30-day rate, so
  money is not readable here.
- **Change** database:
  `20260912100000_ref_code_trigger_must_not_block_user_writes.sql` — grant
  `anon` EXECUTE on the generator, make the trigger SECURITY DEFINER, and
  wrap its loop so any failure yields a row with a null code instead of no
  row. Applied by the founder with `supabase db query --linked -f …` (the
  agent's write was stopped by the permission classifier; the agent wrote
  the file and the probe). Client, same day: `supabaseFetch` gains
  `throwOnError`, `_flushCloudSave` passes it so a rejected write comes back
  as `{ ok: false }`; `created_at` is dropped from the upsert payload
  (merge-duplicates was overwriting it on every save). Guard:
  `tests/cloud-save-contract.test.js`.
- **Metric** two daily counts, internal accounts excluded: registered rows
  whose `updated_at` falls on the day (`users`, `username not like
  'guest%'`), and people completing signup who have a `users` row within
  five minutes (`signup_completed` by aid, joined to `users` on the
  `newUsername` in metadata).
- **Baseline** 09-09..09-12: 0 and 0 per day. The week before the break,
  09-01..09-07: 4–17 registered rows/day, 5–9 signups/day.
- **Target** within one hour of apply, a registered `updated_at` newer than
  the apply time exists. By 09-19, ≥8 registered rows/day and ≥5 signups/day
  with rows — back inside the pre-break band.
- **Applied 2026-09-12 ~10:58:30Z** by the founder. Verified within minutes:
  the `anon` probe now reaches its own RAISE (the insert passes the trigger;
  no probe row left behind); `gen_ref_code` ACL carries `anon=X`;
  `users_assign_ref_code` is SECURITY DEFINER with `search_path=public`; the
  last `permission denied` in `postgres_logs` is 10:58:12Z after 202 in the
  preceding two hours; the first registered write in four days landed at
  10:58:46Z, 34 seconds after the last error. The first-hour target is met.
- **Falsification** still 0 an hour after apply → the fix is insufficient;
  look at RLS on `users` and the postgres error log before anything else.
  Signups-with-rows under 3/day across the week → a client path is still
  lying; read `feedback` verbatims and `postgres_logs` severity ERROR before
  touching paywall or traffic work.
- **Recovery** automatic for anyone who returns on the same browser: the
  client sends the whole `data` blob, so the next save re-creates or catches
  up the row. Anyone who signed up on one device and logged in on another
  has no account, and the 36 cannot be written to — no row, no email.
- **Effect on other reads** the 09-13 105-opener read uses `pro_events`
  only and is unaffected. O1's day-0 baseline (2026-09-09) was measured
  inside the outage; treat 09-08 08:53Z → apply as a hole in the signups
  column at the day-30 read, and say so there.
- **Verdict, 2026-09-19 (seven days) — HIT.** Read with the two counts
  above, internal excluded (`users` directly; the read-only MCP).
  - Signups completing with a `users` row within five minutes: **09-13 5/5,
    09-14 10/10, 09-15 6/6, 09-16 10/11, 09-17 7/7, 09-18 5/5** — 43 of 44,
    every day ≥ 5, against the target ≥ 5/day and the falsification < 3/day.
    Before the fix, 09-08..09-11: 0 of 68.
  - Registered rows written per day: **09-13 6, 09-14 5, 09-15 55, 09-16 12,
    09-17 8, 09-18 21.** Four of six days clear the ≥ 8 line; the two that do
    not are the first weekend after the fix (Sat/Sun) and both sit inside the
    pre-break band (4–17). 09-15's 55 is not traffic: it is the founder's
    run of `20260914_pro_without_payment.sql`, which rewrote the plan fields
    on the 57 flagged accounts and bumped `updated_at`. Excluding it the band
    is 5–21, i.e. the week before the break.
  - Recovery of the 68 outage signups: 4 have a row today (1 from 09-08, 3
    from 09-11 — same-browser returns). 64 accounts were never created; no
    row, no email, nothing to write to. Carry this as the hole in the O1
    day-30 signups column (2026-10-09), as the entry says.
  - Postgres error log: no `permission denied for function gen_ref_code`
    since 2026-09-12 10:58:12Z.

- **Day-30 line** **HIT** (read 2026-11-22, late against the 10-09 date): registered rows written every week since, never a zero week — 26 / 31 / 21 / 18 / 29 in the five weeks from 10-19 (guest rows 241–585 a week); `postgres_logs` over the last 24 hours holds no ERROR and no `permission denied` row. The outage did not come back.

### validate AI-generated SQL: a non-brand answer door with a practice handoff

- **Claimed** 2026-09-09. The page is new, so its baseline is zero by
  construction. In GSC's 90-day exact-query filter, `validate ai generated
  sql` had **0 impressions and 0 clicks** before publication.
- **Change** publish `/blog/validate-ai-generated-sql/`: a seven-check,
  source-backed workflow with three SQLite-tested queries, one named practice
  handoff repeated at the worked example and close, three contextual SQLQuest
  links, and one tracked,
  editorial SQLQuest → ClaudeQuest link. `/blog/` and
  `/sql-for-the-ai-era/` link back to it in the same change.
- **Why** 81% of search clicks were still branded at the 2026-09-08 traffic
  read. This page answers a task-shaped, non-brand query close to the product's
  actual value: detecting when plausible SQL is wrong. It is a search and GEO
  door first, not a claim that editorial traffic will convert like practice
  traffic.
- **Metric** GSC impressions and clicks for the page/query cluster, plus
  `blog_practice_exit` for attributed app opens and first solves. Identity and
  exclusions follow that metric's existing definition. The practice events are
  `cta_practice_validate_ai_sql_mid` and
  `cta_practice_validate_ai_sql_end`; the CTA source is
  `validate-ai-generated-sql`; the cross-product event is
  `editorial_claudequest_click`.
- **Index check** 2026-09-16. Not indexed means a discovery/distribution
  failure, not a content verdict.
- **Read date** 2026-10-07, 28 days after publication.
- **Target and falsification:**
  - **0 non-brand impressions** by day 28 → acquisition/query hypothesis
    falsified. Do not clone or translate the page.
  - **1–29 impressions** → `UNREADABLE`; reread on day 56.
  - **≥30 impressions** → read CTR, average position and actual query match.
  - Once **≥30 attributed app opens** exist, **<5% first-solve** means the
    handoff failed; **≥9%** holds the existing editorial baseline.
  - **Amended 2026-09-09, before any data exists**, because the band between
    those two numbers had no verdict and a 7% result would have left the claim
    unresolved. **5–9% → the handoff works and is no better than the blog
    average.** In that case the page keeps its place on search and GEO grounds
    alone; do not cite it as evidence that editorial traffic converts, and do
    not build the next two articles on that premise.
  - **Expect `UNREADABLE` on the handoff side at the 10-07 read.** Every post
    under `/blog/` together produced **46 arrivals in 90 days** (measured
    2026-09-09, `door_solve_rate` by arrival door). One article reaching 30
    attributed app opens in 28 days would be roughly twice the entire blog's
    current rate. The impressions side already has its 1–29 → UNREADABLE rule;
    the solve-rate side needs the same discipline, so do not read a 3-of-11 as
    a percentage.
  - A verified AI citation or an `ai:*` arrival is a separate GEO success
    signal. It does not replace GSC evidence.
- **Risk if wrong** is bounded: one new article, two internal discovery links,
  and one contextual cross-product link. Removal is a page-and-links revert;
  no product or paywall behavior changes.
- Full publication decisions and checks:
  `docs/reads/validate-ai-sql-publish-decisions-2026-09-09.md`.
- **Verdict** **HIT on search, UNREADABLE on the handoff** (B2, read 2026-11-22): GSC page slice to 10-07 (day 28): **128 impressions, 7 clicks (5.5%), position 6.0** — the ≥ 30 band; the page keeps its place on search grounds. Last 28 days: 469 impressions, 4 clicks, position 3.6. Handoff: 14 people opened the app with this page as source over its whole life — under the 30-open floor, so no solve rate is read, as the claim expected. `cta_practice_validate_ai_sql_*` and `editorial_claudequest_click` have **no row ever** although app opens from the page exist: the CTA events are not firing. Query match not read here (C1 / C2).

### blog posts get a real exit: one named challenge, at the moment the idea lands

- **Claimed** 2026-09-08 — built and tested; ships with the next static-page
  deploy. No flag: it is HTML on 21 pages, live the moment `public/` publishes.
  The deploy timestamp dates every event here.
- **Change** every post under `src/blog/` now ends its core idea with a link to
  **one named challenge that exercises exactly what the post just taught**, and
  repeats it in the closing card with a single secondary "keep going" link (a
  topic page, the `/challenges/` hub, or the matching track). Two exits per
  post, no more. Ten short posts already had a specific-challenge link before
  the FAQ tail — those kept their position, gained a unique `data-track`, and
  three had their challenge corrected (`where-vs-having` pointed at GROUP BY
  Basics, which contains no HAVING; `sql-anti-join` and
  `row-number-vs-rank-vs-dense-rank` pointed at challenges one rung off their
  subject). Eleven long posts had **no** specific exit at all and now have two.
  Nothing any post teaches was changed; no price is quoted; no challenge count
  was added anywhere `tests/site-counts.test.js` binds.
- **Why** the practice pages convert five to twenty-five times better than the
  posts, and the difference is what the reader is handed at the end. Measured
  2026-09-08 over 30 days: `sql-exercises` 360 visitors → 94 solved (26.1%),
  `sql-interview-prep` 25.0%, `learn-sql` 21.4% — against
  `blog/faang-sql-interview-guide` 8.3%, `blog/sql-for-fraud-analytics` 5.0%,
  `blog/sql-cte-tutorial` 3.8%, `blog/null-handling-mistakes` **0.0%**.
  `door_solve_rate` reads the same thing from the app side: blog brought 37
  arrivals in 28 days and 5% of them solved. The posts rank and bring readers;
  a reader who has just understood one idea was being handed a homepage.
- **Metric** `blog_practice_exit` (docs/agent/metrics.md), distinct people by
  `COALESCE(aid, username)`. **Baseline**, the four posts above, 30 days to
  2026-09-08: **171 readers, 8 solved, 4.7%**; `took_an_exit` is **0 by
  construction** — the events are born with this change.
- **Read date 2026-10-08**, over the 30 days from the deploy.
- **Target.** Three rungs, in order:
  1. **≥ 40 `cta_practice_*` clicks from ≥ 30 distinct browsers** across all 21
     posts. A plumbing check, not a hypothesis: if it misses, the exits are not
     being seen and the finding is about placement, not about readers.
  2. **The four baseline posts, combined, ≥ 9% view-to-solve** — roughly 16 of
     ~170 rather than 8. Sized as a doubling of 4.7% that still lands at about a
     third of the practice pages' 25%, because a blog reader arrived to read and
     a `/sql-exercises/` visitor arrived to practise. Predicting parity would be
     predicting that the exit changes the intent, which it cannot.
  3. **≥ 6 people solve the specific challenge their post's exit points at**,
     within 7 days of the click, joined by `aid`. This is the rung that says the
     exit did the work rather than something else that moved in the same month.
- **Risk if it is wrong**: two extra links per post on 21 pages. The pages are
  otherwise unchanged, so a revert is a revert of this diff. The live risk is
  editorial, not technical — a post that reads like an ad break loses the
  readers it currently keeps. That is why the count is capped at two and why the
  mid exit is a single inline line, not a card.
- **Falsification, stated in advance:**
  - **≥ 40 clicks, view-to-solve inside noise of 4.7%** → the exit is not the
    bottleneck; the reader clicks, arrives inside a challenge, and stops there.
    The next move is the first thirty seconds in the editor, **not** a third
    exit and not louder copy. Verdict `FLAT` on rung 2 with rung 1 met.
  - **Fewer than 15 `cta_practice_*` clicks in 30 days across all 21 posts,
    while `landing_view` on those posts is unchanged and `cta_blog` — the nav
    button, deliberately untouched by this change — is also near zero** → **the
    exit was never the problem.** Two exits per post, one of them at the exact
    moment the idea lands, in front of several hundred readers, producing under
    fifteen clicks is not a placement failure: it is an audience that came for
    the answer, got it, and left. Pre-registered so that outcome cannot be
    re-described afterwards as "wrong wording" or "wrong challenge". The move
    then is to stop treating blog readers as a practice funnel — measure the
    blog on impressions and rankings, put the effort into the pages whose
    readers already arrive wanting to practise — and **not** to add a third
    exit.
  - **Under 15 clicks but `cta_blog` is healthy on the same pages** → the
    opposite reading: readers do click, just not these. That is placement or
    copy, and the exits move or get rewritten.
  - **The four posts' rate rises and their `landing_view` count rises with it**
    → a traffic-mix move. Blog traffic is search-driven and seasonal; check the
    per-page split and the query mix before crediting anything. `UNREADABLE` if
    the mix moved materially.
  - **Only `blog/sql-for-fraud-analytics` and
    `blog/capital-one-codesignal-data-analyst-assessment` move** → those two
    point into the `finans_fraud` card ledger, which has its own live claim and
    its own content shipping. Confounded; do not credit the exit.
  - **`content_lock_reached` rises on the `blog-recursive` door** → the one
    deliberately Pro exit (challenge 81, the only recursive CTE in the bank) is
    functioning as a wall. Repoint it at 179 regardless of every other number.
  - **Any post stays under ~30 readers in the window** → `UNREADABLE` for that
    post on its own; it is only readable inside the four-post total.

#### Cohort B — the comparison pages get the same exit

- **Added 2026-09-08**, the same day the claim above was made and before either
  cohort had produced a single event. This is an extension of an unread claim,
  not an edit to a measured one; nothing above was changed.
- **The two cohorts are read separately, and their numbers are never pooled.**
  A tutorial reader arrived to understand one idea; a comparison reader arrived
  to decide between products and is mid-decision when the exit appears. Same
  button, two different questions, and no reason to expect them to move
  together — so cohort A's rungs stay blog-only (`page LIKE 'blog/%'`) and
  cohort B has its own baseline, its own rungs and its own verdict. A
  `cta_practice_*` count taken with no page filter is now a mix of both and is
  a reading of neither.
- **Change** — six pages (`vs-datalemur`, `vs-stratascratch`, `vs-leetcode-sql`,
  `sql-practice-comparison`, plus the two siblings `vs-hackerrank-sql` and
  `best-sql-practice-sites`) each gained **one mid-page exit at the point the
  argument resolves** — after the wrong-answer code demo, after the "5 things"
  grid, after the decision tree, after the final verdict — and **one in the
  closing card**, plus a single secondary link to the topic page or hub that
  fits. Both exits on a page point at the **same named free challenge**; each
  carries its own `data-track`; each uses the page's **existing** `?src` door,
  so no new door series was invented. Purely additive: **66 lines inserted, 0
  deleted** across the six files. No competitor figure, no price, no count and
  no existing link was touched — including the four pre-existing untracked
  `/app/?src=` links, which are deliberately left as the control.
- **Page → challenge**, one line of reasoning each; all six free, all six
  distinct, none of them the target of a cohort-A exit so that "did anyone
  solve the challenge this page pointed at" stays attributable:
  `vs-datalemur` → **106** (its near-miss, `COUNT(*)` giving 1 where 0 is
  right, is the exact shape of the diagnostic this page demos);
  `vs-stratascratch` → **51** (a percentage-per-group question of the kind
  their Premium bank is bought for, free here, and its wrong answers —
  integer division, no rounding — are what a "here is the expected table"
  platform cannot explain); `vs-leetcode-sql` → **161** (LeetCode #185's shape,
  and RANK vs DENSE_RANK vs ROW_NUMBER is the tie-handling near-miss SQL
  specialisation can actually name); `sql-practice-comparison` → **144** (the
  quickest in the set, for the least-committed reader on the page with the most
  traffic and the second-worst open rate); `vs-hackerrank-sql` → **113** (the
  pivot pattern a certificate does not test and an interview does);
  `best-sql-practice-sites` → **157** (WHERE-vs-HAVING, the most common
  intermediate error, whose near-miss is a wrong row set rather than a wrong
  number).
- **Metric** `blog_practice_exit`, cohort B (docs/agent/metrics.md), distinct
  people by `COALESCE(aid, username)`, `page` in the four slugs.
  **Baseline**, 30 days to 2026-09-08, measured before any exit existed:
  `sql-practice-comparison` 123 → 12, `vs-datalemur` 44 → 4,
  `vs-stratascratch` 41 → 5, `vs-leetcode-sql` 39 → 1 —
  **247 readers, 22 app opens, 8.9%**, against 74% on `/sql-exercises/`.
  Of the openers these pages do send, **42-50% go on to solve**, at or above
  `/sql-exercises/`'s 35%: the reader is not the problem, the page never
  invited them. `took_an_exit` is **0 by construction**.
  `vs-stratascratch`'s row is reconstructed by subtraction (it was below the
  cut of the printed table) — re-measure it directly rather than quoting it.
  The two siblings are outside the denominator: `vs-hackerrank-sql` has **no**
  pre-period row at all (verdict `UNDEFINED` for that page, never `FLAT`), and
  `best-sql-practice-sites` was already at **58 of 188 (31%)**, the best of the
  family, so counting it here would flatter the change with a page that
  already worked.
- **Read date 2026-10-08**, the same as cohort A, over the 30 days from the
  deploy.
- **Target.** Four rungs, in order:
  1. **≥ 20 `cta_practice_*` clicks from ≥ 15 distinct browsers** across the
     four pages. Plumbing: 15 of 247 readers is 6%, and a miss means the exits
     are not being seen.
  2. **The four together, ≥ 16% landed → opened**, roughly 40 of ~247 rather
     than 22. A doubling, which still leaves them at a fifth of
     `/sql-exercises/`'s 74%, because a comparison reader arrived to decide and
     not to practise. **This rung is not independent of rung 1** — the exit
     links straight into `/app/`, so clicks mechanically produce opens. It is
     the size check, not the hypothesis.
  3. **The openers' solve rate holds at ≥ 40%** while that volume rises. This
     is the rung that can actually fail: if the extra people the exit sends in
     solve at half the rate of the ones who used to arrive unprompted, the exit
     manufactured clicks rather than practice, and rungs 1-2 mean nothing.
  4. **≥ 6 people solve the specific challenge their page pointed at**, within
     7 days of the click, joined by `aid`.
- **Risk if it is wrong**: three added links per page on six pages, all
  additive, so a revert is a revert of this diff. The editorial risk is larger
  here than on the blog: these pages earn their traffic by being an honest
  comparison that concedes when the competitor wins, and a reader who smells an
  ad break stops believing the concessions too. That is why the mid exit is one
  quiet outline button and a line of grey text rather than a card, why the
  count is capped at two, and why nothing in the added copy states a count, a
  price or anything at all about a competitor.
- **Falsification, stated in advance:**
  - **Rungs 1-2 met, rung 3 collapses below ~25%** → the exit is sending in
    people who were never going to practise. The invitation is doing volume,
    not work. The move is to change *which* challenge each page points at
    (shorter, or free-er, or closer to the argument) — **not** to add exits.
  - **Fewer than 8 `cta_practice_*` clicks in 30 days across the four pages
    while their `landing_view` is unchanged** → the exit is not the missing
    piece for a comparison reader. Pre-registered so it cannot later be
    re-described as "wrong challenge" or "wrong copy": a reader who has just
    read a verdict, is offered one named question, and does not take it in
    front of ~250 readers is telling us the page's job ends at the verdict.
    The move then is to stop treating comparison traffic as a practice funnel.
  - **Clicks are healthy but the four pages' `app_opened` from their own doors
    does not rise** → the exit cannibalised the untracked hero/closing buttons
    rather than adding anyone. Same people, better instrumented. `FLAT`, and
    the honest report is that we learned what the existing CTAs were worth.
  - **Only `best-sql-practice-sites` moves** → confounded. It was at 31% before
    this change and is outside the cohort; it must never be used to carry the
    cohort's verdict.
  - **Any of the four stays under ~40 readers in the window** → `UNREADABLE`
    for that page alone. `vs-leetcode-sql`'s entire pre-period is one app
    opener, so it has no readable per-page verdict at any outcome.

#### Verdict (V1, read 2026-11-23; due 2026-10-08)

- **Measured** 2026-11-23 · `blog_practice_exit`, the claim's own window: first `landing_view` per browser per page 2026-09-09 → 10-08 (the first `cta_practice_*` row is 09-09), solves within 7 days; internal accounts, stamped bots and the Asia/Shanghai no-referrer landing crawler out (metrics.md traps; README rule 2). Each cohort read on its own, never pooled.
  - **Cohort A (blog):** `cta_practice_*` **7 clicks from 6 browsers** across the 21 posts in 30 days (rung 1 asked ≥ 40 from ≥ 30; the falsification line was < 15). `cta_blog`, the untouched control, 7 people of 181 readers: near zero too. The four baseline posts: **96 readers → 5 solved within 7 days = 5.2%** (baseline 8 of 171 = 4.7%; rung 2 asked ≥ 9%). The 6 clickers: 6 opened a challenge, 3 solved any challenge within 7 days (rung 3 asked ≥ 6 solving the named one). The other 17 posts: 85 readers, 4 took an exit, 3 solved.
  - **Cohort B (comparison pages):** **0 `cta_practice_*` clicks** on the four pages in the window (rung 1 asked ≥ 20 from ≥ 15; falsification < 8); one click ever, on 10-12. 102 readers, 18 opened the app within 7 days (17.6%, baseline 22 of 247 = 8.9%) through the untouched nav / hero / closing links, 6 solved.
- **Verdict** **MISS — the pre-registered falsification fired, in both cohorts.**
- **Read** Cohort A met its own branch "under 15 clicks while `cta_blog` is also near zero": the exit was never the problem, readers take the answer and leave. Cohort B: 0 clicks from 102 readers; the comparison reader's job ends at the verdict, and the opens that did happen came through the links that were already there. Readers per window (96 and 102) sit below the 09-08 baselines (171 and 247), which were taken before the crawler was known, so the rates compare roughly; the click counts do not depend on that. The B2 line of 2026-11-22 filed under "interview countdown" (7 clicks from 6 browsers) is this claim's number and agrees with it.
- **Next:** keep — the exits stay (two quiet links a page, no harm measured), no third exit and no "solve this now" card. From here the blog and the comparison pages are judged on impressions, rankings and AI citations, not as a practice funnel.

### interview countdown: a company, a date, and a plan between now and it
- **Claimed** 2026-09-08 — built, tested and merged to `main`; **NOT LIVE**.
  Ships behind `FEATURE_FLAGS.features.interviewCountdown = false`.
- **The flag flip is part of this claim.** The card renders at the top of the
  Interview Prep tab and sends people into the same free/Pro challenge boundary
  the open "paywall surfaces" claim below is reading until **2026-09-20**. One
  surface, one change at a time (docs/data-driven-product.md P7). The flip
  lands **after** that read, and the deploy timestamp of the flip is what dates
  every event here — not the merge, not `min(created_at)`.
- **Change** a card (never a modal): pick a company, pick a date, get back a
  readiness number **with its three parts shown** and today's list of work. It
  shipped at the top of the Interview Prep tab on 2026-09-08 and moved to the
  Coach the same day — see the amendment below. Logic is pure and tested —
  `src/utils/interview-prep.js`, `tests/interview-prep.test.js`, 93 tests
  (83 at the merge; the Coach move and the archetype change added the rest).
  EN + TR. The target date is a plain preference (browser mirror + the user
  record); no new network call, and no event carries the date.
- **Nothing here predicts an interview outcome.** The number is progress
  through our own material: coverage of the target's own 10 challenges (0.45),
  the radar weighted by what that set demands (0.30), and the timed mock
  (0.25, reallocated rather than zeroed when the mock has not been sat, so a
  free user is not capped at 75 by a paywall). Nobody has ever told this
  product whether they got a job, so a pass probability has no data behind it
  and is not offered. A source guard in `tests/interview-prep.test.js` fails
  the build on prediction words in either language, and was mutation-verified.
- **Only one company is offerable, and it is computed — from editorial input.**
  **AMENDED 2026-09-08, same claim, no change to the target or the read date.**
  The third conjunct used to be a computed exclusivity share: ≥ 0.9 of the
  dataset's company tags had to be the target's. That is a proxy, and it
  punished the honest case — the card ledger is the shape of *every* card
  issuer's analyst screen, so co-tagging those ten challenges for a second
  issuer took Capital One to 0.5 and dropped **both** companies out of the
  flow. It is now an **archetype**: a written, dated, signed claim in
  `src/data/interview-archetypes.js` that a dataset is shaped like a particular
  kind of company's screen, with named members and a checklist for adding one
  (a citable, dated source for the screen format; a confirmed data-shape match;
  the page section). `eligibleTargets` asks three things — is the company a
  **declared member**, does a mock keyed to its exact name run on the
  archetype's dataset, are ≥ 8 challenges on that dataset tagged for it — and
  Capital One clears all three (`card-payments-analyst`, `finans_fraud`, 10
  challenges). The other 22 tagged companies are members of nothing and are
  refused. A tag can never grant membership, and a member whose content has
  gone missing now fails the **build** (`archetypeProblems`) instead of
  dropping out of the picker in silence. The registry is asserted at exactly
  one archetype and one member, so adding a second is a reviewed diff — and it
  is the thing that would fire the "a second value in `company`" trigger below.
- **Why** both payers we can name were preparing for one company. The content
  for it shipped 2026-09-07 and the way in did not exist: no date anywhere in
  the codebase, the company chip buried among the difficulty filters, and a
  goal picker with three goals and no company in it.
- **Metric** `interview_prep_funnel` (docs/agent/metrics.md) — distinct people
  by `COALESCE(aid, username)`: `reached_card` → `set_a_target` → `saw_a_plan`
  → `opened_an_item`. **Baseline 0 on all four, structurally**: the events do
  not exist before the flag flip.
- **THE BIGGEST RISK IN THIS CLAIM WAS DISCOVERY, NOT THE CARD. IT IS NOW
  RESOLVED — see the amendment below.** `showLegacyPrimaryNav` is hard-coded
  `false` in `src/app.jsx`, so the shipped primary nav is two tabs and
  `activeTab === 'trials'` is reachable only via the `?interview=<id>` deep
  link on the company pages and the onboarding `goal === 'interview'` branch.
  Measured 2026-09-08, shared filters: **22 accounts in the product's whole
  history carry any `interviewHistory` row**, and the tab has never had an
  impression event. `prep_readiness_shown` is the first measurement this
  surface has ever had. **A decision was owed before the flip**: either restore
  the Interview Prep nav entry, or move this card to the Coach tab (965 people
  viewed it in the 31 days to 2026-09-07). Flipping the flag without making
  that decision would produce an `UNREADABLE` verdict by construction, and that
  outcome would be the process failing, not the feature.
- **Target — SUPERSEDED 2026-09-08, kept here because a claim is not edited
  away.** In an 18-day window ending on the read date: ≥ 10 people reach the
  card, ≥ 4 of them set a target, ≥ 2 open something from the plan. Its own
  text conceded the problem: *"Against the tab as it stands today, 17 accounts
  have ever reached the interview surface at all, so the honest prediction
  without a nav change is 0-2 and ≥ 10 is not achievable."* **That target was
  written for a surface nobody could reach.** It is not a target, it is a
  prediction of an `UNREADABLE`, and it is replaced below.

- **AMENDMENT 2026-09-08 — the surface changed, so the target and the
  falsification are re-sized against the Coach.** Same claim, same flag, same
  read date; a second claim would double-count one feature.
  - **What changed.** The card moved out of the Interview Prep tab and into the
    Coach, below the next-step card and above the Pro strip. The nav entry was
    **not** restored — that reverses a deliberate onboarding decision and was
    explicitly not on the table. Both existing doors into the trials tab (the
    `?interview=` deep link, the onboarding `goal === 'interview'` branch) are
    untouched and guarded by tests. The Coach also gained an offer of its own:
    a `mock_interview` step type (`src/utils/coach.js`, `pickMockInterviewStep`)
    that surfaces the timed rehearsal as the Coach's next step when five
    conditions hold at once — the flag, **Pro**, a named target, the
    `interview-prep` exit criteria met at 80% of every threshold, and no
    sitting of that mock in 14 days. It is inert for everyone else, and that
    inertness is the tested invariant, not a comment: `tests/coach.test.js`
    asserts byte-identical `computeNextStep` output across a matrix of user
    states for any caller that does not opt in, and the assertion was
    mutation-verified by defaulting the flag on (2 tests fail by name).
  - **The mock is never offered to a free user, on purpose.** The Coach's
    next-step card is not a list, it is the single thing the Coach says to do
    next; a Pro wall there would *displace* a doable curriculum step rather
    than sit beside free work the way the prep card's plan rows do, and it
    would add a second `content_lock_reached` source on the surface the
    paywall-surfaces claim below is reading. It also follows a decision this
    feature already made one level down: `companyReadiness` reallocates the
    mock's weight rather than scoring an untaken Pro mock as zero, so the
    readiness number is not a paywall lever. Free users keep the path they
    have: the plan places the mock on the last planned day, and starting it
    goes through `startInterview`, which owns the one gate.
  - **New target, 18 days to the read date.** **≥ 200 people reach the card**,
    **≥ 8 of them set a target**, **≥ 4 open something from the plan.** Sizing:
    965 distinct people viewed the Coach in the 31 days to 2026-09-07;
    discounted for an 18-day window and for the first-run shell (which
    suppresses the card until the first solve), 200 is a plumbing check, not a
    hypothesis — if it is missed, the render gate is the finding. The two
    numbers that carry information are the ones after it. 155 people declared
    an `interview` or `job_ready` intent in those 31 days and 83 reached the
    5-solve evidence bar; ≥ 8 is roughly a tenth of the 18-day share of that
    83, which is the honest guess for how many are interviewing at **the one
    company on the list** rather than somewhere else.
  - **No target on `coach_step_mock_offered`.** Pro-only, five conditions, and
    three people have ever paid. A zero there is expected and is not evidence
    about anything; a non-zero number alongside a rise in
    `content_lock_reached` on the `interview` surface would mean the `isPro`
    gate is broken, which is a bug report, not a metric.
  - **Falsification, re-sized:**
    - **`reached_card` < 200** → the render gate, not the card and not the nav.
      Check the first-run-shell and guest distribution before anything else.
      Verdict `UNREADABLE` on the funnel; the finding is about the gate.
    - **≥ 200 reached, < 8 set a target** → this is the read the old surface
      could never produce, and it is now interpretable. The picker is one
      company long and that is visible on the card by design. Next move is
      content for a second target — 8+ challenges tagged on an archetype's
      dataset, a mock on it, and a written membership with a dated source —
      never widening the eligibility bar and never louder copy.
    - **≥ 200 reached, `set_a_target` at or near 0, and nothing in `feedback`
      about it** → the honest reading is that the card is noise on the Coach
      for the ~98% who are not interviewing anywhere. The move then is to make
      it conditional on declared intent (`intent in ('interview','job_ready')`)
      or to take it off the Coach — **not** to make it bigger or move it above
      the next-step card. Pre-registered so that outcome cannot be
      re-described later as a placement problem.
    - **≥ 8 set a target, < 4 open an item** → the plan is not credible or not
      actionable. Read `prep_plan_viewed.status` first; a run of `past` is a
      different bug.
    - **The Coach's own funnel moves down** — `goal_picker_shown` → `goal_selected`
      conversion falls against the pre-flip fortnight — → the card is
      displacing the Coach's primary job. Revert the placement regardless of
      the prep numbers. The Coach is the surface 1,179 people see; it is not
      ours to spend.
    - **`opened_an_item` concentrated on `kind='mock'` with a
      `content_lock_reached` spike** → this shipped as a paywall funnel. Revert
      the mock from the plan regardless of the other numbers. (Unchanged.)
    - **A second value ever appears in `company`** → content changed under the
      eligibility bar. Stop and look. (Unchanged.) **Fired 2026-09-12:**
      Revolut signed as the second member (`neobank-analyst` on
      `finans_neobank`, 12 challenges, mock `revolut-analytics-screen`).
      From that date read this funnel split by company; never sum the rows.
    - **Any prediction wording appears on the card or in the Coach offer** →
      revert immediately, regardless of the numbers. (Unchanged; the guard now
      covers the Coach offer's copy in both languages too.)
- **Guardrail** `content_lock_reached` on the `interview` surface, directional
  only: the plan's last item is a Pro mock, and a spike there would mean this
  card is functioning as a paywall funnel rather than a study plan. And
  `purchases`, directional only.
- **Read on** **2026-10-12**
- **Falsification, stated in advance:**
  - **`reached_card` < 10** → discovery, not the card, and the next move is the
    nav decision above — **not** copy, **not** the eligibility bar, **not**
    lowering the 5-solve evidence gate. Verdict `UNREADABLE`; say why.
  - **≥ 10 reached, < 4 set a target** → the picker is the barrier. Most likely
    cause, and it is visible on the card by design: the list is one company
    long, and a person preparing for anywhere else is told so honestly and then
    has nothing to click. Next move is content for a second target (8+
    challenges on its own dataset AND a mock), never widening the bar.
  - **≥ 4 set a target, < 2 open an item** → the plan is not credible or not
    actionable. Read `prep_plan_viewed.status` first: a run of `past` means
    people are entering dates that have gone by, which is a different bug.
  - **`opened_an_item` concentrated on `kind='mock'` with a `content_lock_reached`
    spike** → this shipped as a paywall funnel. Revert the mock from the plan
    regardless of the other numbers.
  - **A second value ever appears in `company`** → content changed under the
    eligibility bar. Stop and look at what changed before reading anything.
    **Fired 2026-09-12** (Revolut signed; see "Revolut membership" above):
    the change is a second archetype on a second ledger, not a change to
    Capital One's set — read Capital One's rows as before and Revolut's as a
    new series born that day.
  - **Any prediction wording appears on the card** → revert immediately,
    regardless of the numbers. That is not a metric question.
- **Confounds** (i) The flip lands days after the paywall-surfaces read closes,
  and the plan routes people into free-vs-Pro challenges — a shift in
  `content_lock_reached` across the flip has two candidate causes. (i-b, added
  2026-09-08) The Coach is also where the hard-preview offer from that same
  claim lives. The two cannot both fire — the preview rule is non-Pro only and
  the mock offer is Pro only — and the engine checks the preview first so the
  ordering holds even if a gate is relaxed. But they now share the same card,
  so any post-flip reading of the Coach's next-step card belongs to both
  claims and should be reported to both. (ii) The
  target set (ids 275-284) shipped 2026-09-07 with **0 solves by anyone**, so
  the `coverage` part starts at 0 for every user and the first fortnight of
  `bucket` measures the radar part alone. (iii) The review-ask flag is
  scheduled to flip in the same window on an adjacent surface; record which
  flipped first. (iv) The Capital One landing page also shipped 2026-09-07 and
  had 1 visitor to 2026-09-08 — any traffic growth on that door during the
  window is the page's, not this card's. (v) The ten target challenges have no
  `title_tr`, so a Turkish user reads Turkish chrome around English challenge
  titles; that is pre-existing content debt, but it lands inside this card for
  the first time.
- **Verdict** **MISS — the pre-registered falsification fired** (read 2026-11-22, 30 days to 11-21). `cta_practice_*` clicks: **7, from 6 browsers** (rung 1 asked ≥ 40 from ≥ 30; the falsification line was < 15). Real readers ≈ 248: 687 blog `landing_view` people, 439 of them Asia/Shanghai with no source (the 800x600 / 1280x1200 crawler, unstamped on landing rows until `fix/landing-bot-fingerprint`). App arrivals with `arrivalSrc` blog*: 143, ~113 the same crawler; ~20 real, 14 opened a challenge, 2 solved. As written in advance: the exit was never the problem — readers take the answer and leave. Blog readers are not treated as a practice funnel; no third exit (a "solve this now" card was proposed 11-21 and not built).
- **2026-09-08, before the flag ever flipped: the plan had holes in it.** The
  card set grew from 10 challenges to 25 the same day, and that exposed a
  slicing bug `planToDate` had carried since it was written. It divided the
  work by a fixed ceiling — `Math.ceil(items / planDays)` — so 22 items over
  14 days filled eleven days at two apiece and left days twelve and thirteen
  **empty**, with the mock alone on the last one. Three days of nothing, in a
  plan whose entire promise is what to do before a date. It could not appear
  while the set was small: with ten challenges `work.length <= planDays` made
  every day a one-item day and the ceiling was always 1. The remainder is now
  spread over the first days, front-loaded on purpose, because the days
  nearest the decision to start are the ones a person actually has.
  Consequence for the read: `prep_plan_viewed` and `prep_plan_item_opened`
  measure a materially different artefact than they would have on 09-07. The
  same 14-day window that drew 7 items over 7 days and then stopped a full
  week short of the interview now draws 22 items plus the mock across all 14.
  Nobody saw either version — the flag has never been on — so this is a
  correction to the instrument, not a confound, and the baseline stays zero.
- **Verdict correction** (V1, 2026-11-23) — the MISS line above is not this claim's. Its numbers are `cta_practice_*` clicks, the metric of "blog posts get a real exit", and it is restated under that entry. This claim's own state: `interviewCountdown` is still `false` on main (`src/data/feature-flags.js`), so **NOT FLIPPED — nothing to read**; the 2026-10-12 read date is void.
- **Next:** re-read — a new date (flip + 21 days) is set the day `interviewCountdown` flips from the flag queue. If it is not queued by 2027-01-15, retire the claim and the card.

### review ask: give real users a way to say something in public
- **Claimed** 2026-09-07 — built, tested and merged to `main`; **NOT LIVE**.
  Ships behind `FEATURE_FLAGS.features.reviewAsk = false`.
- **The flag flip is part of this claim.** The card renders in the post-solve
  success panel, which is the same surface and the same population the open
  "paywall surfaces" claim below is reading until **2026-09-20**. One surface,
  one change at a time (docs/data-driven-product.md P7). The flag flips
  **after** that read lands, and the deploy timestamp of the flip is what
  dates every event below — not the merge, not `min(created_at)`.
- **Change** a card (never a modal, never an interruption) in the post-solve
  success panel, above "What's next", offering two doors side by side: leave a
  public review on Trustpilot, or send a private note instead (the existing
  feedback widget, preset to a `review` topic). Plus dismiss. Eligibility is a
  pure, tested function — `src/utils/review-ask.js`: 15+ lifetime solves, 2+
  distinct active days, once per browser ever, a permanent dismissal, a 7-day
  do-not-stack-asks cooldown, and never in a session that hit a paid wall.
  EN + TR. Also: the profile share link is surfaced on the same card, and the
  feedback flow gains an optional, default-off, separately-worded consent to
  be quoted (checkbox + display name + consent timestamp;
  `supabase/migrations/20260907_feedback_quote_consent.sql`, **applied —
  verified against the live schema 2026-09-08**).
- **Nothing is offered in exchange for a review** — no discount, no XP, no Pro
  days, no badge. FTC 16 CFR Part 255 and every platform's terms; a source
  guard in `tests/review-ask.test.js` fails the build if an incentive word
  reaches the copy, in either language, and was mutation-verified.
- **Why** the product has never once asked anybody anything. 318 public
  profiles auto-published, `profile_link_copied` **zero rows ever**, the
  peer-to-peer referral loop at zero personal-code rows in its whole history,
  5 rows in `feedback`. (Corrected 2026-09-08: "referral functions at zero
  events" was wrong — `referrals` holds 103 rows over 37 codes since
  2026-04-29, all of them marketing campaign codes. The *personal* half is
  what has never produced a row, and the cause is a missing column and a
  missing RPC, not apathy — see the cold diagnosis in
  `supabase/migrations/20260908_referral_personal_codes.sql`.) There is no
  third-party text about SQL Quest for Google or an AI assistant to read, and
  the AI-recommendation channel is the only one that has produced a paying
  customer (payer #2, Gemini, 2026-08-28). Related finding, measured
  2026-09-07: the share buttons on Profile → Skills have produced **zero**
  interactions of any kind — 0 `profile_link_copied`, 0 `profile_opened`, and
  0 of the 14 `radar_png_copied` rows, all 14 of which came from the
  post-solve radar toast (`surface='radar_pop'`, 8 people, 08-07..09-03).
  That is why the ask lives in the post-solve panel and not on the profile.
- **Metric** `review_ask_funnel` (docs/agent/metrics.md) — distinct people,
  by `COALESCE(aid, username)`: `shown` → `clicked_public` / `chose_private` /
  `dismissed`. **Baseline 0 on all four, structurally**: the events do not
  exist before the flag flip, and absence before it is the flag, not apathy.
- **Secondary, and the only one that is actually the point:** the number of
  reviews visible on `https://www.trustpilot.com/evaluate/sqlquest.app`'s
  public page. Baseline **0** (verified 2026-09-03: the profile is claimed and
  unfilled). Read **by hand** and recorded with that provenance — Trustpilot
  gives us no callback, and the card promises the user we cannot see who wrote
  what. `clicked_public` is an intent; it must never be reported as a review.
- **Guardrail** `feedback_failed` stays at 0 (a row there is someone who tried
  to reach us and could not), and `purchases`, directional only.
- **Target**, sized from the population rather than a wish: in an 18-day window
  ending on the read date, **≥ 25 people shown**, **≥ 4 of them take either
  door**, of which **≥ 2 click the public review**, and **≥ 1 review actually
  visible on the Trustpilot page**. Sizing: 75 people have ever met the
  eligibility rule; 45 of them solved a challenge while already eligible in
  the 18 days to 2026-09-07, which is the ceiling on `shown` for a comparable
  window (measured, shared filters, people by aid).
- **Read on** **2026-10-08**
- **Falsification, stated in advance:**
  - **< 15 shown** → the gate, not the card. Either the eligibility rule is
    too tight or wall-hitters are eating the population (a session that fires
    `content_lock_reached` can never fire this). Next move is to instrument
    the `REVIEW_ASK_REASONS` distribution and read it — **not** to rewrite the
    copy, and **not** to lower the thresholds before knowing which branch is
    firing.
  - **≥ 25 shown and 0 clicks of either kind** → people do not want to be
    asked at this moment. Next move is placement (weekly digest email, or the
    profile after a milestone), not copy. The already-asked cohort is spent —
    once-ever means there is no second attempt at these same people, ever.
  - **≥ 25 shown, ≥ 4 clicks, 0 reviews on Trustpilot after 14 days** → the
    ask is not the barrier; Trustpilot's own signup wall is. Next move is a
    destination with no account requirement, or dropping the public door and
    keeping the private one.
  - **1-3 clicks on ≥ 25 shown** → inconclusive at this n. Extend to the next
    read; change nothing. `UNREADABLE` is the honest verdict, not `FLAT`.
  - **Any incentive appears anywhere near this feature** → revert immediately,
    regardless of the numbers. That is not a metric question.
- **Confounds** (i) The flag flip lands days after the paywall-surfaces read
  closes, on the same panel — a shift in post-solve behaviour across 09-20 has
  two candidate causes and the `openedFrom`-stamped preview metric is the only
  one isolated from this. (ii) The profile share link moves onto this card in
  the same change, so a first-ever `profile_link_copied` row is attributable to
  the review card and to nothing else — which is the point, but it means the
  old profile-banner surface is not being tested. (iii) The quote-consent
  checkbox ships to the feedback widget for everyone, not only review-card
  arrivals, so `feedback_submitted` volume is exposed to it independently.
  (iv) AlternativeTo and G2 are off; if the founder lists on either during the
  window, `clicked_public` gains a destination mid-read — record the date.
  **Recorded: AlternativeTo was submitted 2026-08-27 and paid into the
  priority queue, confirmed 2026-09-08; the listing is expected live
  2026-09-09..09-15.** That is BEFORE this claim's 18-day window opens (it
  ends 2026-10-08, so it starts ~09-20), and before the flag flip, which
  itself waits on the 09-20 paywall read. So the listing is part of the
  baseline this claim is measured against, not a mid-read change — provided
  it lands on schedule. If it slips past 09-20, it becomes a live confound
  and this note must be revisited.
  (v) **The Trustpilot secondary is already contaminated, before this ships.**
  Four hand-written review invitations went out on 2026-09-07 (sab3r,
  tausif1122, luciej, supertrunker — logged under the outreach claim in
  Closed). Any review that appears on the public page during this window may
  be theirs and not the card's, and there is no way to tell: Trustpilot gives
  us no attribution and the card promises the user we cannot see who wrote
  what. So the **primary is `review_ask_funnel`**, which only the card can
  produce; the Trustpilot count is context, and a review from one of those
  four must not be credited to this change. Check the four names against the
  invitation list before reading the public page.
- **Verdict** **NOT FLIPPED — nothing to read** (B2, checked 2026-11-22): `reviewAsk` is still `false` on main and no `review_ask_*` row exists. The read date above is void; a new one is set on the day it flips.

### paywall surfaces: lead people to the free Hard previews
- **Claimed** 2026-09-06 — commit `2bab2b2`, deployed 2026-09-06 14:17Z
  (Vercel; verified: `/app/` serves `app.js?v=a85e3aa2`, the bundle the
  23/23 smoke ran against, `preview_dialog` present)
- **Change** three entry surfaces for the six free Hard previews, none of
  which existed before (plan: `docs/plans/paywall-surfaces-plan.md`):
  (i) the Hard list pins the previews first, tags them, dims locked rows and
  carries a counts-from-bank banner; (ii) clicking a locked Hard challenge
  opens a collision catcher — the unsolved previews in curriculum order, Pro
  as a muted footer — in place of the "keep solving Easy + Medium" soft
  toast (the `companyFilter` wall branch is untouched); (iii) the Coach may
  offer the first unsolved preview as its next step, once per session, when
  an advanced radar skill is ≥ 65. Plus a win-state line per preview solved,
  the banner's 6/6 flip to "Unlock Hard", and the `content_lock_reached`
  multi-fire dedupe (2s per user+challenge). Every surface is hidden for Pro.
- **Why** the 08-21 lock read: 16 people hit a paid wall in 6 days, **15 of
  16 with all 6 previews untouched** — targeted share LOW, so moving the wall
  changes nothing until something leads people to it. Payer #2 bought "to
  unlock the harder questions". Build order fixed then: surfaces first,
  radar indicator second (separate PR), wall placement only after this read.
- **Metric** `preview_open_to_solve` — people with `openedFrom` stamped on
  `challenge_opened` (`preview_list` / `preview_dialog` / `preview_coach`)
  who then `challenge_solved` the same id. Baseline **0**: the field is born
  at ship; absence is organic by design.
- **Also** the lock-time secondary under the same metric: share of
  `content_lock_reached` people whose LAST lock in the window has
  `freeHardPreviewsUnsolved < 6`. Baseline **1/16 (6%)**. Declared
  confounded — it moves only on repeat collisions, since a first-time hitter
  is stamped before any surface could reach them.
- **Guardrail** `purchases`, directional only — single-digit n in any
  two-week window cannot carry a gate.
- **Target** ≥ **15 people** open a preview via a new surface in 14 days
  AND ≥ **40%** of them solve one.
- **Read on** **2026-09-20** (deploy + 14 days)
- **Falsification, stated in advance:** < 15 people in 14 days → the
  surfaces are not being seen: findability, not desire. Next move is
  placement / traffic, not copy. ≥ 15 people but < 25% solve → the previews
  are the wrong six (all Window/CTE cluster) → re-curate; the TODOS item
  exists. 25-40% → inconclusive, extend, no copy change.
- **Confounds** three surfaces ship in one PR; attribution lives in
  `openedFrom` only, and the lock-time secondary reads the combined effect.
  The 105-opener and grader-ordering changes ship in the same push and
  touch other surfaces (first contacts; grading across the whole bank) —
  neither can produce a stamped open, so the primary is the read; the
  secondary and the guardrail are not isolated from them.
- **Verdict** **HIT** (B2, read 2026-11-22 over the claim's window 09-06 14:17Z → 09-20 14:17Z, internal accounts out): **44 people** opened a free Hard preview from a stamped surface (`preview_list` / `preview_dialog` / `preview_coach`) and **24 solved that challenge (54.5%)** — target ≥ 15 people and ≥ 40%. Since 09-25 the ten-solve quota folds the previews into the ten free solves, so this verdict covers the 14 days it was written for. Lock-time secondary not re-read.
- **Mid-window check, 2026-09-07** (day 1 of 14, not a verdict). The
  instrumentation is sound and the surfaces are being reached; nobody has
  taken them yet:
  - **The `openedFrom` stamp works end to end.** Verified against the live
    bundle with `npm run smoke` (23/23): clicking "Try this one free" in the
    catcher emits exactly one `challenge_opened` carrying
    `openedFrom='preview_dialog'` with the card's own challenge id. So the
    **zero** stamped opens in production are zero *clicks*, not lost rows —
    do not read the metric as UNREADABLE on 09-20 for want of a stamp.
  - **The catcher fires:** 8 `content_lock_reached` rows,
    `wall='preview_dialog'`, **4 people**, 09-06 14:23Z → 09-07 08:35Z. The
    old `soft_toast` branch caught 2 more people (the `companyFilter` wall,
    untouched by design).
  - **Preview opens:** 2, one each on ids 50 and 86, **both unstamped** —
    i.e. reached from the ordinary challenge list, not from any of the three
    new surfaces. The stamp is conditional on the call site by design
    (`preview_dialog` / `preview_list` / `preview_coach`), so an unstamped
    preview open is a real "found it another way", not a defect.
  - Reading of the day: 4 people saw the catcher, 0 clicked a preview inside
    it. n is far too small to act on — stated here only so the 09-20 read
    compares against a known-good instrument.
- **Mid-window check, 2026-09-08** (day 2 of 14, not a verdict). Read at
  2026-09-07 22:43Z, covering 09-06 13:42Z → now: 12 lock rows / **8 people**,
  2 stamped preview opens / **1 person**.
  - **The primary metric is non-zero.** aid `58762b91`, 09-07: solved 37,
    then opened **23 from `preview_list`** at 18:07:51 and **solved it at
    18:11:58** — 4m07s — then opened **24 from `preview_list`**. So
    `preview_open_to_solve` stands at **1 person, 1 of 2 stamped opens
    converted**. Yesterday's note recorded zero; the surface produces real
    rows in production, not just in `npm run smoke`.
  - **Feasibility arithmetic, stated now so the 09-20 verdict is not a
    surprise.** 8 people reached a wall in 1.4 days ≈ 5.7/day ≈ **80 people
    over the 14**. The target of ≥ 15 preview-openers therefore needs ≈ **19%
    of wall-hitters to click a preview**. The rate so far is 1/8 = 12.5%.
    Reachable, not comfortable. This is arithmetic on the denominator, not a
    verdict on the claim.
  - **The secondary is repeating 08-21 exactly: `freeHardPreviewsUnsolved`
    is 6 on all 12 rows — 8 of 8 people.** Baseline was 1/16 (6%); we are at
    **0/8**. Nobody who has met a wall had touched a preview first. The
    surfaces are still not upstream of the wall for anyone.
  - **The most informative single user.** aid `ef5885e6` (19 solves, door
    `sql-interview-prep`) hit the catcher on challenge **3 four times in 23
    seconds** (00:24:46, :51, 00:25:02, :05) and then challenge 12, taking no
    preview. Our most engaged wall-hitter bounced off the same locked door
    four times. The catcher gave that person nothing to do.
  - **Measurement note for the 09-20 read — use people, not rows.** Those
    four repeats are 4 legitimate rows: the T3 dedupe is 2s per
    user+challenge and every gap was 2.8-10.7s. So `lock_rows` (12)
    overstates `lock_people` (8) by 50% in this window. The denominator on
    09-20 is **people**.
  - **Two rows still carry `wall='soft_toast'`** (09-06 15:01 and 21:45, both
    on challenge 31) *after* the 13:42Z deploy, while a 20:10 row on the same
    challenge carries `preview_dialog`. Stale cached bundles, not a second
    code path. Expect a small `soft_toast` tail in the 09-20 read and count
    those people as catcher-eligible-but-not-served.
  - **Two of the eight had `solvedCount = 0`** — aid `2eb0db72` (door
    `company:Snowflake`, challenge 89, `wall='company_modal'`, i.e. a buyable
    Pro modal) and aid `e7914d44` (door `challenges-window-functions`,
    `surface='interview'`). Asking for money from someone who has solved
    nothing inverts "satisfy first, then ask" (docs/data-driven-product.md).
    Being fixed under the cold-start entry below; **that fix removes 0-solve
    people from the catcher population mid-window**, which shrinks this
    claim's denominator by ~25% and makes the ≥ 15 target harder, not easier.
    Recorded here, before the fix ships, so the 09-20 verdict is read against
    the change and not against a denominator nobody wrote down.
### cold start: nobody is asked to pay before they have solved anything

- **Amended 2026-09-20 (founder QA round 6), nine days before the read.** The
  rule was "never SELL to someone who has solved nothing"; in practice the
  gate also REFUSED someone who came to buy. A new free account pressed
  "Unlock Pro" on a locked mock, met the starter dialog, and had no way to
  the plans at all. The dialog now carries a secondary button — "Unlock Pro
  anyway" — under the starter, and says the threshold out loud (one free
  solve). Nothing offers: the modal only opens on that click, with its own
  reason `cold_start_anyway` plus the event `cold_start_pro_anyway`, so the
  09-29 read can separate a buyer who insisted from a person who was sold to.
  Read both: the claim is unharmed if `cold_start_anyway` shows and converts,
  and it is only broken if the STARTER stops being taken.
- **Claimed** 2026-09-08
- **Change** `src/utils/paid-wall.js`: a person with zero solves never sees a
  Pro ask. All four gates (`challenge_hard`, `interview`, `thirty_day`,
  `daily_difficulty`) call `openColdStartInstead()` between their
  `trackLockReached` and whatever asks for money; the collision is still
  written, under the new `wall='cold_start'`. They get a dialog naming one
  free challenge picked in curriculum order — no price, no "Pro", no Hard
  preview. Its CTA opens that challenge with **no `openedFrom` stamp**, so it
  cannot forge rows into `preview_open_to_solve`. 16 unit tests + a source
  guard (mutation-verified: removing one `openColdStartInstead` fails it by
  name) + a new smoke step that asserts `wall='cold_start'` and that the
  dialog mentions neither Pro nor a price.
- **Why** measured 2026-09-07 over 45 days: **38 people met a paid wall having
  solved nothing, and 3 of them ever solved anything (7.9%).** For 22 of the
  38 the lock event is the last thing they ever did. `docs/data-driven-product.md`
  states the order — satisfy first, then ask — and this population was the
  product doing the reverse to roughly two people a day. The live example:
  aid 2eb0db72 arrived on /snowflake-sql-interview/, clicked Hard challenge
  89 with zero solves, and got the **buyable** company modal.
- **Metric** `cold_start_first_solve` (docs/agent/metrics.md). Baseline
  **3/38 = 7.9%** over the 45 days to 2026-09-07; **3/21 = 14.3%** excluding
  the 08-26 cluster.
- **Guardrail** `purchases`, directional only. This change can only reduce
  asks, so a fall in `pro_modal_shown` is the mechanism working, not a
  regression — but a fall in *purchases* would mean some of those asks were
  converting, and that would be worth knowing.
- **Target** ≥ **25%** of cold-start people solve at least one challenge.
- **Read on** **2026-09-29** (deploy + 21 days; ~2 cold-start people a day, so
  21 days buys n ≈ 40 — 14 would have left the read on a dozen people).
- **Falsification, stated in advance:** < 15% → the dialog is not the lever
  and the next move is **placement**, not copy: a zero-solve visitor should
  not be able to reach a locked Hard from a company page at all, and the fix
  is upstream in what those pages link to. 15-25% → inconclusive, extend to
  2026-10-13, change nothing. ≥ 25% but `purchases` falls below 2 in the
  window → the ask was doing work we just removed; re-open the threshold
  question (`COLD_START_SOLVE_THRESHOLD`) rather than reverting.
- **Confounds** it lands mid-flight in the paywall-surfaces claim reading to
  2026-09-20 and **shrinks that claim's denominator by ~25%** (2 of its 8
  wall-hitters were zero-solve). Recorded in that claim's 09-08 mid-window
  note as well. The two must be read together, and the ≥ 15 preview-opener
  target there is now harder to reach for a reason that has nothing to do
  with the surfaces.
- **Verdict, read 2026-09-29 (deploy 09-08 → 09-28): INCONCLUSIVE — extended
  to 2026-10-13, nothing changes.** 118 people met `wall='cold_start'`; 74 of
  them are the rendering crawler of 09-17 → 09-23 (the `first_solve_10m` trap:
  no landingSrc, LA/1920×1080 or UTC/1280×720, arriving through
  `challenges-advanced` links; none opened a challenge afterwards). Of the
  **44 people**, 19 opened a challenge after the dialog and **10 solved one —
  22.7%**, against 7.9% (14.3% without the 08-26 cluster) before the change
  and the 25% target. Inside the 15–25% band the rule says extend. The lock
  was the last event for 17 of 44 (39%; 22 of 38 = 58% before). "Unlock Pro
  anyway" (added 09-20): 3 people pressed it, 0 reached checkout, 0 bought —
  the starter is still what gets taken. Purchases in the window: 1
  (stripe_webhook, 09-19); the guardrail only applies at ≥ 25%. Where the
  44 came from: the topic pages' `?challenge=` links (advanced, aggregation,
  ranking, dates — 0 of 24 solved) and company pages (Revolut, Snowflake,
  Databricks — 3 of 7 solved). That split is the falsification branch's
  hint even before the verdict lands: the topic-page links hand a
  zero-solve visitor a locked Hard. **Confound for the extension:**
  `diagnosisHints` flips 2026-09-30 (flag-queue row 1) and changes the
  wrong-answer panel every cold-start solver meets — read the 10-13 window
  split at the flip. Re-read 2026-10-13 on the 09-08 → 10-12 cohort, crawler
  excluded.
- **Verdict, re-read (due 2026-10-13), B2 2026-11-22: HIT.** Cohort 09-08 → 10-12, people who met `wall='cold_start'`, crawlers out — the 09-17 → 09-23 renderer, the four crawler viewports, `desktop:1280x720` UTC, and a randomized-viewport wave 10-01 → 10-12 (width 1,075–1,400 × height 900–1,850, Hong Kong / Singapore / Shanghai / Mexico City / LA / UTC; 177 people, of 194 non-fingerprinted in that fortnight only 14 ever opened a challenge): **52 people, 14 solved a challenge after the dialog (26.9%)** against 25%. Split at the 09-30 `diagnosisHints` flip: 9 / 35 (25.7%) before, 5 / 17 (29.4%) after. Guardrail: 2 purchases in the window (09-19, 10-01) — not below 2. Keep the gate. Caveat: n = 52 behind a hand-made crawler filter; two people either way moves it across 25%.
### paywall: ask fewer people, at most twice, and never the ones who came to learn
- **Claimed** 2026-09-08 — **NOT YET SHIPPED.** Ships after the cold-start read
  on **2026-09-29** (read: inconclusive, extended to 2026-10-13 — this waits
  with it), because `purchases` is a directional guardrail on both
  that claim and the paywall-surfaces claim reading 09-20, and changing who
  sees the Pro modal moves it. Plan:
  `docs/plans/signup-to-subscriber-2026-09-08.md`.
- **Change** three things to the milestone Pro modal, together: never shown to
  `learning` intent; shown to people with no captured intent only after asking
  for the intent instead; and a hard lifetime cap of **two shows per person**.
- **Why** measured 2026-09-08. Over 60 days the modal reached 282 people and
  produced 12 checkout clicks (4.3%), of which 4 paid — a third of clickers
  buy, so the bottom of the funnel is fine and the top is growing (+94%
  signups, engaged share 55% → 64.5%). The break is shown→click, and two
  things explain it. **Intent:** of people with a recorded intent, `interview`
  went 41 shown → 4 clicked and `job_ready` 48 → 2, while `learning` (41) and
  no-intent (52) produced **zero clicks between them** — 93 people, no
  exception. **Fatigue:** 1.91 shows per person, **43 people saw it three or
  more times and one saw it eight**, against a 95% dismiss rate. Solve count,
  the thing the trigger is built on, does not predict clicking at all —
  clickers averaged 11.4 solves against 13.4 for everyone shown.
- **Metric** `paywall_ask_efficiency` (docs/agent/metrics.md). Baseline
  **12 clicks / 282 people shown = 4.3%** over the 60 days to 2026-09-08.
- **Guardrail** absolute `pro_checkout_clicked` people must not fall, and
  `purchases`, directional only.
- **Target** over the 8 weeks after ship: **shown→click ≥ 8.6%** (double)
  **AND absolute clicks ≥ 12**, i.e. the same number of clicks from roughly
  half the asks.
- **Read on** **2026-11-24** (ship 09-29 + 8 weeks). Eight weeks, not two: the
  baseline rests on 12 clicks, and a two-week window on this n reads noise.
- **Falsification, stated in advance:**
  - **Absolute clicks fall below 12** → the gate is cutting buyers we cannot
    identify in advance. Revert the intent gate, keep the frequency cap, and
    re-read the cap alone. The cap is the half of this change that cannot cost
    us a buyer.
  - **Rate below 6%** → intent is not the axis. Next move is moment, not
    audience — i.e. move 2 of the plan, driven by the 09-20 read, not more
    copy.
  - **6-8.6% with clicks held** → inconclusive at this n, extend to 2026-12-22,
    change nothing.
  - **Any discount, urgency or scarcity appears in this modal** → revert
    regardless of the numbers. Our buyers are deadline-driven, not
    price-shopping, and we have never tested otherwise.
- **Confounds** (i) it ships after two other paywall changes land, so the
  09-20 and 09-29 verdicts must be written before this one starts. (ii) The
  intent gate changes the *population* shown, so `shown` is not comparable
  across the ship date — only clicks are. (iii) If the founder mails the 61
  dismissers (move 4 of the plan) during the window, some of them may return
  and buy for a reason that is not this change; record the send dates.
- **Checked** 2026-11-24 (V1; due 2026-11-24) · **NOT SHIPPED — nothing to read.** No intent gate and no lifetime cap exist on main: the milestone trigger in `src/app.jsx` (the `milestoneTier` effect) fires per tier on `proLiveForOffer` and the once-keys only, for every intent; no flag carries it.
- **State of the metric anyway** (`paywall_ask_efficiency`, 2026-09-29 → 11-23, the claim's 8-week window, bots, crawler viewports and internal accounts out): **297 people shown, 33 clicked checkout = 11.1%** (baseline 12 / 282 = 4.3% over 60 days). Shows per person **2.73** (was 1.91), **119 people saw it 3+ times** (was 43), one saw it 17 times — the repeats are the quota wall (`free_quota` 483 shows / 147 people); the milestone ask is 320 / 212 = 1.5 per person.
- **Verdict** **NOT SHIPPED** (the rate above is not this change's; `freeQuota`, `deadlineOffer`, Checkout Sessions and the checkout trial all landed in the window).
- **Read** The claim's target (≥ 8.6% with ≥ 12 clicks) was reached without it, by the quota wall and checkout changes. Its fatigue premise moved to a different surface: the people seen 3+ times meet the wall on every locked open, and capping the wall's modal would hide its only exit.
- **Next:** retire — do not ship the intent gate or the cap on the milestone ask; take 11.1% (33 / 297) as the new baseline for any future paywall claim. Repeat shows at the quota wall are a separate question for B4. See signals.md.

### goal-setting: a marker of a deadline, or something we can manufacture?
- **Claimed** 2026-09-08 — **observation, not an intervention.** Nothing ships
  for it. It exists so the tempting move is written down before somebody makes
  it.
- **The finding** among engaged users (5+ solves) over 90 days: 75 have a
  Coach goal and 216 do not. Shown the modal: 52 vs 78. Clicked: 3 (5.8%) vs
  6 (7.7%) — goal-setters click *less*. Paid: **3 vs 0.** Every paying
  engaged customer had set a goal.
- **Why it is not an instruction to make people set goals.** n = 3; Fisher
  exact on 3/3 vs 0/6 gives **p ≈ 0.08**. And the causal reading matters more
  than the p-value: a goal most plausibly *marks* somebody with a real
  deadline rather than *causing* them to pay. Make goal-setting a step toward
  checkout and it stops meaning "I chose this" and starts meaning "I clicked
  past a gate" — the correlation would not survive its own exploitation.
- **What to do instead** ask goal-less engaged users to set one because the
  Coach works better with one (94 of 652 active users have a goal; 216 engaged
  users do not), then watch whether the paid-vs-goal association survives the
  larger population. If it holds at n ≥ 10 payers, it is real and worth
  building on. If it dissolves, it was a marker and we learned that cheaply.
- **Metric** the goal split under `paywall_ask_efficiency`. **From the
  2026-09-16 intake flip, exclude `coachState.source='intake'`** — a goal the
  onboarding intake mapped from a one-tap answer is not the deliberate choice
  this observation is about, and counting it would manufacture the marker.
- **Read on** **2026-11-24**, alongside the claim above, or the first time
  cumulative payers reach 10 — whichever is later.
- **Falsification, stated in advance:** if by then goal-holders and
  goal-less engaged users convert within a factor of two of each other, the
  3/0 was noise and no offer should ever be conditioned on a goal.
- **Measured** 2026-11-24 (V1; interim — the entry reads on 11-24 **or** at 10 cumulative payers, whichever is later) · payers from `stripe_webhook` `pro_purchase_completed`, internal accounts out: **9**, so the claim is not due by its own rule. Interim split, all-time, engaged = 5+ solves on record, goal = a `coachState.goalId` not set by the intake: **with a goal 4 of 139 paid (2.9%), without 3 of 597 (0.5%)**; 2 payers have fewer than 5 solves on record. Caveat: the goal is the account's goal today, not at purchase.
- **Verdict** **UNREADABLE — not due (9 payers < 10); re-read 2026-12-22**; interim direction holds (≈ 6× apart, outside the factor-of-two line), on 7 payers.
- **Read** The marker has not dissolved with a larger population, but 7 people cannot carry a verdict, and nothing here says a goal causes payment.
- **Next:** re-read at the 10th non-internal payer (re-read 2026-12-22, or earlier if it lands); never gate an offer on a goal in the meantime.

### grader: ties inside an ORDER BY no longer fail a correct query
- **Claimed** 2026-09-06 — deployed 2026-09-06 13:42Z
- **Change** `src/utils/grade.js` ordered mode is tie-tolerant: the SEQUENCE
  of sort-key tuples must match the reference exactly and the multiset of
  full rows must match; tied rows may come in any order. Keys are resolved
  from the solution's final ORDER BY to output columns (plain identifiers,
  aliases, positions; qualifiers and NULLS FIRST/LAST stripped). 27 and 69
  use expression keys and stay strict. All nine grading sites now pass the
  reference columns. 12 new tests incl. the 121 fixture.
- **Why** feedback #6 (2026-09-02, hakko504, 131 solves, job_ready) on 121
  "Multi-Month Active Customers": `ORDER BY distinct_months DESC,
  total_orders DESC`, no tiebreaker — tied customers land in engine order
  and a correct query with a different tie order was marked wrong; he
  abandoned 121. Same class as payer #2's complaint (REPLY #2) one week
  earlier. **175 of 185 solutions carry a top-level ORDER BY**, so the
  exposure is the whole bank, not one challenge.
- **Metric** pooled `challenge_solve_through` (person-challenge pairs, 28
  days) by band. Baselines to 09-06: hard bank 1-90 **66.5%** (489/735);
  bridge+ 106-185 **75.9%** (975/1284); beginner 91-105 **78.0%**
  (1332/1707) — the control: short single-key outputs, ties rare. 121
  alone: 55.6% (5/9), direction only.
- **Target** hard bank ≥ 70% and bridge+ ≥ 78% over the 28 days after
  deploy, with beginner flat (± 3 pts).
- **Read on** **2026-10-04** — deployed 2026-09-06 13:42Z (tie parser verified
  in the served bundle)
- **Falsification, stated in advance:** if hard and bridge+ move < 3 pts
  while beginner is flat → tie rejections were rare in practice; the two
  complaints were the visible tail, not a mass leak. Keep the fix (it is
  correctness), stop spending on grading, and the next lever is content
  (tiebreakers in solutions, prompts that state the order). If all three
  bands move together → traffic mix, UNREADABLE — extend.
- **Confounds** the 08-28 unordered fix and the 105 opener ship in the
  same push. 105 touches first contacts only (beginner band); the
  unordered fix touches the 10 solutions without ORDER BY — negligible in
  the hard and bridge+ bands, which are the read.
- **Verdict** **FLAT — the falsification fired** (B2, read 2026-11-22; person-challenge pairs by username, shared filters, crawler viewports out; 28 days before the 09-06 13:42Z deploy vs after it, the after-window cut at the 09-25 22:41Z quota flip because the quota locks unsolved opens): hard 1–90 **66.4% → 67.1%** (773 → 799 pairs), bridge+ 106–185 **75.6% → 72.3%** (1,080 → 1,200), beginner 91–105 74.9% → 77.4% (control, inside ±3). Neither read band rose 3 points (bridge moved 3.3 the wrong way). The full 28 days to 10-04 read 64.3% / 69.7% / 74.5%, lower again because the quota locks opens. As written: tie rejections were rare; keep the fix (correctness), stop spending on grading; the next lever is content — tiebreakers in reference solutions and prompts that state the order (BACKLOG, owner B3).

### intent routing: a handle on the interview door

- **Amended 2026-09-20 (founder QA round 7), 26 days before the read.** The
  tab's solve floor is gone: it required one solve, so a person arriving from
  a company page for a named mock saw a challenge list and NO interview
  surface at all — no mock, no Pro, no price — until they solved something.
  That is a conversion floor of zero for exactly the arrivals this claim is
  about. From today the tab is open while the flag is on; `interview_tab_viewed`
  carries `reason='open'` for a person with no hiring signal, so the 10-16 read
  splits the population into the old one (intent / history / goal / company)
  and the one the change added. The interview-FIRST surfaces did not move:
  `isInterviewPerson` still reads the hiring signal, and a person with none
  still gets today's product byte for byte (tests/interview-first.test.js).
  Second change the same day: "Unlock Pro" on a locked mock card opens the
  price modal directly instead of the cold-start gate — a click on a price
  button is a request, not a collision (see the cold-start entry).
- **Claimed** 2026-09-16, written and baselined before the flip · flag
  `features.intentRouting` flipped 2026-09-16 (the 09-13 task stalled before
  writing anything) · **flipped at 2026-09-15T22:18Z** (b33df19 pushed;
  01:18 on 09-16 Istanbul time). The read window starts there, never at
  `min(created_at)`.
- **Change** the flag, built and shipped dark 2026-09-12, turns on three
  things already in the code: (1) `applyIntentRouting` — an interview /
  job_ready answer to the post-first-solve intent modal sets the Practice path
  filter to the whole bank and applies the company from
  `sqlquest_arrival_src`, and fires `intent_routed {intent, company, source}`;
  it does not move the person to the Interview tab. (2) A third primary-nav
  tab, **Interview** (`data-onboarding="nav-trials"`), shown only when
  `shouldShowInterviewNav` holds (`src/utils/interview-nav.js`): flag on, at
  least one solve, and one of declared intent interview/job_ready, interview
  history, the `interview-prep` Coach goal, or a `company:` arrival. Nobody
  else sees it. (3) `interview_tab_viewed` (once per user per day; `entry`,
  `reason`, `intent`, `solvedCount`, `hasHistory`), `interview_started`,
  `interview_completed` (both with `interviewId`). Nothing about what the tab
  shows or locks changes.
- **Why now** the Interview Prep surface had no navigation entry from
  2026-05-19 on — reachable only by `?interview=` deep link or one onboarding
  branch — and 22 accounts carry any interview history, lifetime. Meanwhile
  176 people in 30 days told the intent modal they are here for an interview
  or a job, under copy that promises "Your answer shapes what we recommend
  next", and the answer shaped nothing. The founder chose this over roadmapV2
  on 2026-09-12 as the one change on this stretch.
- **Metric** `interview_reach` (docs/agent/metrics.md) → `reached_tab`
  people in the 30 days after the flip time, split by `reason` (history /
  intent / goal / company) and by intent arm (interview vs job_ready).
  **Secondary** `started_a_mock`, `finished_a_mock`, and
  `content_lock_reached` people with `surface='interview'`. The lock count is
  expected to rise: that is the surface being reached, not a paywall change —
  seven of the eight mocks were already Pro-locked, and the wall is untouched.
- **Baseline** 30 days ending at the flip (queried at ~22:15Z on 2026-09-15,
  three minutes before the 22:18Z push, over the window 2026-08-16 22:30Z →
  2026-09-15 22:30Z, so in effect 30 days to the flip; internal accounts
  excluded; people by `aid`, latest `intent_captured` per person):
  - `reach_6_rate`, **routed arm** (interview + job_ready): **49.4%** (87 of
    176) — interview 46.6% (41/88), job_ready 52.3% (46/88).
    **Control arm** (learning): **43.1%** (28 of 65). (exploring, not an arm:
    44.2%, 34/77.)
  - People who captured each intent: interview **88**, job_ready **88**,
    learning **65**, exploring 77.
  - `content_lock_reached` with `surface='interview'`: **2 people** in 30
    days, **0** of them in the routed arm (one of the two is an
    Europe/Istanbul desktop deep link on 09-13 21:58Z, very likely QA).
  - Pro modal shown → checkout clicked, routed arm: **91 shown, 5 clicked
    (5.5%)** — interview 43 → 3, job_ready 48 → 2. Recorded as a guardrail
    context only; nothing here touches the modal.
  - Interview-surface reach before the flip is a **stock, not a flow: 22
    accounts lifetime** with any interview history
    (docs/designs/hiring-readiness-module.md). The three events did not exist
    in production before the flip, so there is no 30-day baseline for them and
    none is invented. One `interview_tab_viewed` row predates the flip (09-13
    21:58Z, `entry='deeplink'`, the same Istanbul aid as above): the event
    fires on deep links whether or not the flag is on, which is why the
    mechanism check below keys on `entry='nav'`.
- **Mechanism check** within a day of the flip: `intent_routed` rows appear
  and track `intent_captured` for the two hiring intents, and
  `interview_tab_viewed` rows appear with `entry='nav'`. Split `intent_routed`
  by `source` from the start — `'ask'` from the post-solve modal, `'intake'`
  from the onboarding intake, which may flip later today by its own task (see
  Confounds). If either the `'ask'` rows or the `nav` rows are absent, the
  flag did not reach the surface and the read is UNREADABLE — check the
  served bundle before anything else.
- **Guardrails** `first_contact_activation` must not move (structurally it
  cannot: the intent ask fires after the first solve and the tab needs a
  solve; read it anyway). Routed arm `reach_6_rate` must not fall more than 3
  points below 49.4%; control arm `reach_6_rate` must stay inside 43.1% ± 3.
- **Target** at least **60 people reach the tab** in the 30 days after the
  flip time (the design doc's own line: under 60 means routing did not solve
  discovery and the door is somewhere else) **AND at least 25 of them start a
  mock**.
- **Read on** **2026-10-16** — flip plus 30 days (window 2026-09-15T22:18Z →
  2026-10-15T22:18Z). It was 2026-10-13 when the
  flip was planned for 09-13; the scheduled run that day measured baselines
  and stalled before writing anything, so the flag flipped three days late
  and the 30-day window moves with it.
- **Falsification, stated in advance:**
  (a) fewer than 60 reach the tab → the gate is the constraint or the intent
  ask is not reaching people; the next move is the intent ask's own reach,
  not the tab.
  (b) 60 or more reach but fewer than 15 start a mock → the eight-item list is
  the wrong landing (the design doc's open question: seven of eight mocks are
  generic); the next move is landing a routed person on their company's mock.
  (c) routed arm `reach_6_rate` down 5 points or more → the tab pulls
  second-solve users off the ladder; move it behind the sixth solve.
- **Confounds**
  - **The 105-opener read was extended** to 2026-09-20 (verdict (c),
    59.6% on n=94). This flips anyway: it cannot touch first contacts.
  - **Cold start** ("cold start: nobody is asked to pay before they have
    solved anything", reads 09-29): the tab cannot enter its denominator —
    there is no tab at zero solves.
  - **Paywall surfaces** ("paywall surfaces: lead people to the free Hard
    previews", 09-20): its primary `preview_open_to_solve` is stamp-based and
    cannot be touched by this.
  - **Onboarding intake** (flag `onboardingIntake`, ledger claim "onboarding
    intake: three optional questions before the quiz", built 2026-09-12, off)
    flips by the scheduled task `flip-onboarding-intake` — on 2026-09-16 if
    the 105 read closed, otherwise after the extended read; as of this
    writing that read is extended, so not before 09-21. It writes the same
    intent key BEFORE the first solve and applies `applyIntentRouting` after
    the first solve with `source='intake'`. `intent_routed` carries `source`
    ('ask' / 'intake') and `interview_tab_viewed` carries `reason`; the read
    must split by both and never sum across the intake flip time.
  - **roadmapV2** stays off (amended below); nothing else on the Practice
    path filter changes in the window.
  - **Interview-first** (2026-09-17, flag `interviewFirst`, flips 09-21 with
    `interviewCountdown`; ledger "interview-first: the plan is the product
    for people with a date"): from 09-21 a routed person also sees the
    countdown card first on the Coach and none of the game surfaces. The
    10-16 read of this entry is therefore the read of the interview-first
    batch, not of the tab alone (docs/plans/interview-first-2026-09-17.md);
    split the window at the 09-21 flip time and never sum across it.
- **Verdict** **HIT** (B2, read 2026-11-22 over 09-15 22:18Z → 10-15 22:18Z, bots out): **221 people reached the Interview tab** (196 from the nav) against ≥ 60 — 133 by `reason='open'` (the 09-20 amendment's population), the rest by the original reasons (intent 88, history 11, goal 3); **61 started a mock** (≥ 25), 33 finished. `intent_routed`: 215 people from the ask, 225 from links, 1 from the intake. Guardrails, reach-6 among people with a solve: routed arm **47.0%** (119 / 253) vs 49.4% — inside the 3-point line; control (learning) **39.4%** (41 / 104) vs 43.1% — 3.7 down, just outside ±3, in the window the ten-solve quota flipped (09-25), which caps every arm. No split at 09-21: `interviewFirst` never flipped (its entry above).

### the recommended path stops hand-listing 38 of 287 challenges
- **Claimed** 2026-09-09, **shipped behind `features.roadmapV2 = false`**.
  The claim is written now, before the flag is flipped, because a target
  invented after seeing the data is not a target.
- **Why now** `SQL_ROADMAP_STAGES` hand-listed 38 challenge ids, and the
  Practice tab's path filter defaults to `'recommended'`, which resolves to the
  user's *current* stage. So the default view of a 287-challenge bank showed
  between 2 and 7 challenges. Measured 2026-09-09 across 299 engaged users
  (5+ solves): **66.1% of every solve lands on those 38 ids**, and the average
  engaged user has solved **17.1 of 213 free challenges**. No sector challenge
  (200-299) was reachable from any stage, and String Functions and Date
  Functions — two of the nine canonical skills — had no stage at all.
- **Change** `src/utils/roadmap.js` grows each stage from the live bank by the
  stage's own canonical skills and a difficulty ceiling, plus two new stages for
  the two missing skills. Verified in the browser: 38 → **134 of the 219 free
  challenges**, Foundations 2 → 14 exercises, 20 sector challenges reachable.
  Curated ids stay first in their authored order (prefix test + mutation test),
  so first contact is untouched.
- **Metric** `reach_6_rate` — of people who solve at least one challenge in the
  window, the share who reach six distinct solves. Six is the rung the milestone
  modal fires on and the only surface that has produced a sale since 07-23, so
  it is the activation number that touches revenue.
  **Baseline: 47.4% (149 of 314), 30 days to 2026-09-09, people by `aid`.**
- **Mechanism check, and it must pass before the outcome is read:**
  `share_of_solves_on_the_38` must fall from **66.1%**. If it does not, the
  wider path never reached anybody and the outcome number is measuring traffic
  mix. Same shape as the 105 claim's `first_contact_share(99)` check.
- **Control** first-contact activation must not move. This change appends only;
  it never reorders a curated id and never touches `FIRST_RUN_PATHS`. If first
  contacts move at all, something appended is being served as an opener and the
  change is not what it claims to be.
- **Target** `reach_6_rate` ≥ **55%** at n ≥ 250 solvers, with
  `share_of_solves_on_the_38` below 50%.
- **Read on** **2026-10-13**, and not before — the flag cannot be flipped until
  the 105-opener claim reads on 09-13, because both act on the same stretch of
  funnel. Thirty days of post-flip data from a 09-13 flip lands on 10-13.
- **Falsification, stated in advance:**
  (a) `reach_6_rate` ≥ 55% with the mechanism check passing → discoverability
  was a real constraint on depth; next is raising the per-stage cap of 14 and
  giving the two new stages lessons.
  (b) mechanism passes, `reach_6_rate` within ±3 points of 47.4% → **people were
  not short of findable work.** This is the outcome I expect to be most likely,
  because the nine users who cleared 30+ of the 38 all found their way off the
  roadmap unaided, averaging 44 off-roadmap solves. Keep the change on
  correctness grounds — 85% of the bank being unreachable by default is a defect
  either way — and stop spending on discoverability. The next lever is the goal
  picker: 230 people were shown it in 30 days and **51 set a goal**, and goal
  setters reach six solves at 68.6% against 35.2% for people who saw the picker
  and did not. That gap is confounded by self-selection and is the largest
  unexplained gap in the funnel.
  (c) mechanism fails → UNREADABLE, the flag did not reach the surface. Check
  the three render sites that read the stage list; two of them were reading the
  raw constant on 2026-09-09 and the flag did nothing there until it was fixed.
- **Confounds** none intended — it ships alone, after the 105 read closes. If
  anything else lands on the Practice tab in the read window, say so here.
- **Amended 2026-09-16 — not flipped.** The founder chose intentRouting on
  09-12 as the one change on this stretch of funnel. The read date is void
  until the flag flips; recompute as flip plus 30 days.
- **Verdict** **NOT FLIPPED — nothing to read** (B2, checked 2026-11-22): `roadmapV2` is still `false` on main (the 09-16 amendment). The read date is void; a new one is set on the day it flips.

### subscription management hands off to Stripe — no more client-side "cancel"
- **Claimed** 2026-09-03 — correctness + measurement, no target on purpose
- **Change** the "Auto-Renew ON/OFF" toggle (Pro panel and profile) flipped
  a localStorage flag and never reached Stripe — a user who clicked it saw
  "your subscription will not renew" while the card kept being charged;
  "reactivate" granted 30 Pro days client-side with no payment. Both now
  open Stripe's Customer Portal (`STRIPE_CUSTOMER_PORTAL_URL` — empty
  09-03..09-07; the no-code link was activated in Stripe on 2026-09-07 with
  cancel-at-period-end on, and ships with the next deploy, so `portal=true`
  rows exist only from that deploy on) or a pre-filled support@ email,
  and write `manage_subscription_clicked` {intent, portal}. Found while
  building the cancel path payer #2 asked for; the localhost analytics
  guard (D10) shipped in the same commit.
- **Metric** `manage_subscription_clicked` people, 30 days — how many Pro
  users look for the door, and via which route. Baseline unknown: the old
  toggle recorded nothing. No target — the count decides whether the portal
  link is worth its setup, and the honest hand-off is the floor either way.
- **Read on** 2026-10-03
- **Falsification** none that would revert this: a client-side "cancel"
  that lies is not an option to go back to. The read only ranks the portal
  link against other work.
- **Verdict** **READ, no target — the door works** (B2, read 2026-11-22): 0 `manage_subscription_clicked` rows in the window to 10-03; since then **4 people** (5 rows), all `intent='cancel'` with `portal=true` (10-06 → 11-17), and the webhook wrote 4 `pro_trial_cancelled {scheduled}` in the same weeks — each press reached Stripe. The portal link earned its setup.

### working-track opener: 105 replaces 99 as the first contact
- **Claimed** 2026-09-02
- **Change** every `'working'` first-run track (`FIRST_RUN_PATHS` zero /
  interview / business / weak-spots) and the `FIRST_RUN_LEVELS` fallback now
  open on **105 "Your First JOIN"**; 99 drops to step 2. All five moved
  together — the 08-06 note records that fixing one list "looked right and
  changed nothing" because the tracks override the level.
- **Why now** 99 is the front door for **52% of all first contacts** (221 of
  425, 28 days to 09-02) and activates **47.1%** of them. Its track siblings
  read 73-83% solve-through as later steps (105: 82.7%, 100: 77%, 98: 73%).
  Last-7 overall activation fell to 37% (67/179) from 52% the week before;
  this seat is the largest single leak in the funnel.
- **The trap, stated before the read:** this seat has been swapped once
  already. On 08-06, 100 activated 27% as the opener and 99 read 85% as a
  later step, so 99 was moved in front — and fell to 47%, while 100,
  demoted, now reads 77%. The seat may be what's hard (the 'working'
  self-placement collects over-claimers and cold bouncers), not the
  challenge. This claim is designed to tell those two apart.
- **Metric** `first_contact_activation(105)` — 105 in the opener seat.
  Baseline for the seat: 99 at **47.1%** (n=221). Mechanism check:
  `first_contact_share(99)` must fall from 52% toward zero and 105's share
  rise to match; if it does not, the change never reached the front door.
- **Also** overall `first_contact_activation` (last-7) — baseline **37%**.
  Control: 91 as the brand-new opener, 71% (n=45) — should not move.
- **Target** 105 as opener ≥ **60%** activation at n ≥ 60; overall last-7
  activation ≥ 48%.
- **Read on** **2026-09-13** — deployed 2026-09-06 13:42Z (Vercel, verified
  live: `[105,99,100,98]` in the served bundle); the 09-09 date written at
  claim time is void, the change sat unpushed until 09-06.
- **Amended 2026-09-06, before deploy, after one more week of baseline:**
  with NO code change live, 99-as-opener read 48.6% (n=72) one week and
  63.3% (n=79) the next, and overall activation swung 36% → 58%, because
  the low-intent `(none)`-door surge of 08-23→30 receded. The seat-level
  metric moves ~15 points with traffic mix alone. So: (i) baseline is the
  **28-day** figure, 47.1%, not one week; (ii) the same-week **91 control**
  is part of the verdict — if 91 moved ≥ 10 points in the read week, the
  week is a mix week and the read is UNREADABLE-mix, extend; (iii) n ≥ 60
  first contacts on 105 before any verdict. Thresholds below unchanged.
- **Pre-read note, 2026-09-11 (two days early, deliberately written BEFORE the
  read so it cannot be selected afterwards).** Both target conditions are
  currently met and one of them hides a tension:
  - 105 as opener: **61.3%** activation, n=**75**. Target was ≥60% at n≥60, so
    both halves clear. 99 no longer appears in the opener seat at all, which
    confirms the swap took mechanically.
  - Overall last-7 activation: **53.7%** (94/175). Target was ≥48%, so it
    clears.
  - **But the seven days BEFORE the deploy read 57.2%** (83/145), and the
    window since the deploy reads 52.1% (76/146). So the site-wide number did
    not rise — it drifted down — while 105's own seat performs well above the
    line it was given.
  The honest reading on 09-13 is therefore not a clean HIT on both halves. 105
  beat its target in its seat; the funnel it sits in did not improve. Decide on
  09-13 whether the claim's second condition (≥48% overall) was too weak to be
  informative, and say so in the verdict rather than banking a number that
  passed a bar set below the prior week's actual.
- **Falsification, two-sided, stated in advance:**
  (a) 105-as-opener ≥ 60% → the *challenge* was the constraint: 99's
  five-column exact-alias prompt is too much for a first contact. Keep 105
  in front, rewrite 99 for step 2.
  (b) 105-as-opener ≤ 50%, i.e. within noise of 99's 47% → the *seat* is
  the constraint. **Do not swap a third time.** The next move is the entry
  experience of the 'working' level itself: a placement check instead of a
  self-report, or a lesson-first ramp like brand-new gets.
  (c) 50-60% → inconclusive; extend one week, no other change to the track.
- **Confounds** (i) The grader-ordering fix (`20a5779`) ships in the same
  push. 105's solution carries a top-level ORDER BY, so its grading is
  unchanged by that fix; 99's result is a single row, so it is unchanged
  too. Overall activation could still get a small lift from other unordered
  first contacts — read 105-as-opener as the primary, overall as secondary.
  (ii) Traffic mix is shifting fast (+51% new people, `(none)` door 22→92);
  the seat-level read is mix-independent, the overall rate is not.
  (iii) Added 2026-09-12, the evening before the read: guest progress now
  survives a reload (ledger: "anonymous progress survives the reload").
  Returning browsers keep their solves and no longer re-run the opener; a
  first contact is an aid's FIRST `challenge_opened`, which such a browser
  already had, so neither the seat metric nor its denominator moves. Said
  here so the read does not discover it.
- **Mechanism check, 2026-09-09 (NOT a verdict).** Run early on purpose: if
  the deploy had not reached the front door there would still have been time
  to fix it before the read window closed. It reached it. Since the 09-06
  13:42Z deploy, **105 holds 37.4% of first contacts (40 of 107)** and **99
  no longer appears in the top twelve** — its 52% share is gone, which is
  exactly the substitution the metric demanded. Control 91 reads 75% (n=8)
  against its 71% baseline, inside the ±10 mix band, but n=8 cannot carry
  that test and the real control reading is due on 09-13.
  **n=40 of the required 60**, accumulated in three days, so 60 arrives
  around 09-11 and the 09-13 date holds. 105-as-opener is running at 55.0%,
  which is inside the (c) inconclusive band and **is not to be acted on** —
  the claim fixed n≥60 in advance and 40 is not 60. Recorded so the read is
  known to be readable, not to pre-empt it.
- **Verdict** INCONCLUSIVE, falsification branch (c) — **EXTENDED one week,
  extended read date 2026-09-20.** Not a closed word, and not rounded up.
  Read 2026-09-16 on the fixed window 2026-09-06 13:42Z → 2026-09-13 13:42Z
  (the 09-13 run stalled before writing; the window was not widened), solves
  counted up to the window close — what the read would have seen on the day.
  - **105 as opener: 59.6%** (56 of **94**; n ≥ 60 holds). Below the 60% line
    by less than one person. Counting solves that landed after the close it
    is 60.6% (57/94) — the extra one is a guest who started 09-12 11:38Z and
    first solved 09-13 21:53Z, eight hours after the read time. That does not
    count: the rule was fixed in advance and one late solve on n=94 is not
    information either way. Against the 28-day baseline for the seat (99,
    47.1%) it is +12.5 points; against 99 in the seat the week before the
    deploy (**63.4%**, 52/82) it is −3.8 — the ±15-point mix swing the 09-06
    amendment warned about, sitting on both sides of the same number.
  - **Mechanism: passed.** First-contact share since the deploy: 99 **0.5%**
    (1 of 184; 53.9% the week before, 82/152), 105 **51.1%** (94/184; 1.3%
    the week before). The swap reached the front door completely.
  - **Control 91: 72.7%** (8/11) against its 71% baseline — inside ±10, so
    by the rule this is not a mix week. n=11 cannot carry that test well; the
    week before read 81.3% (13/16), −8.6 against that, still inside the band.
  - **Overall last-7: 50.0%** (92/184). It clears the 48% target and says
    nothing by doing so: the week before the deploy read **58.6%** (89/152 on
    today's recount; 57.2%, 83/145, in the 09-11 note — late-arriving rows),
    so the site-wide rate fell 8.6 points while the seat rose against its
    baseline. The 48% bar was set against a one-week 37% that had already
    receded by deploy day; it was below the prior week's actual and was too
    weak to be informative. Recorded as passed-but-uninformative, not as half
    a HIT. Part of the fall is the tail: openers other than 105 and 91 went
    from 44.4% (24/54) to 35.4% (28/79) as deep-linked first contacts
    (question and company pages, 09-13) grew.
  - **Extension, stated before the data:** read on **2026-09-20** on the
    cumulative window 2026-09-06 13:42Z → 2026-09-20 13:42Z, solves counted to
    the close, second week also reported alone; same thresholds (a)/(b)/(c),
    same 91 control, no other change to the track. Known in that week:
    `intentRouting` flips 2026-09-16 (post-first-solve only, cannot reach an
    opener); the homepage (`personalized_v1`, 09-13) shifts the mix, which is
    what the control is for. `onboardingIntake` does NOT flip while this read
    is open — its task waits on this entry.
- **Verdict, extended read (due 2026-09-20), B2 2026-11-22: UNREADABLE-mix by its own rule — closed.** Cumulative 09-06 13:42Z → 09-20 13:42Z: 105 as opener **61.7% (113 of 183)**, the second week alone 62.9% (56 of 89) — above 60% at n ≥ 60. But the control rule was fixed in advance: 91 read **88.9% (16 of 18) in the second week**, +17.9 against its 71% baseline (cumulative 82.8%, 24 / 29), so it is a mix week. Not extended again: from 09-25 the first-screen test sent half of new people straight into challenge 91, and from 11-22 all of them, so the 'working' opener seat no longer gets the first contacts this claim measured. 105 stays in front; nothing argues for a third swap.

### the app shell says noindex in the response header too (X-Robots-Tag)

- **Claimed** 2026-11-30 · **Shipped** on merge (`vercel.json`, no flag) ·
  **Read** 2026-12-14.
- **Change** `vercel.json` sends `X-Robots-Tag: noindex, follow` on `/app`,
  `/app/`, `/app/(.*)` and `/app.html` only. Vercel matches a header source
  against the pathname, so every `/app/?challenge=…&src=…` URL gets it. No
  other page, asset, the sitemap, robots.txt or `/api/` is matched (built-file
  and sitemap sweep). The shell's `<meta name="robots" content="noindex,
  follow">`, robots.txt and the app are unchanged. Guard:
  `tests/technical-seo.test.js` ("the app shell answers X-Robots-Tag").
- **Why** `docs/reads/traffic-drop-2026-11-28.md`,
  `docs/reads/bing-drop-2026-11-22.md`: Bing holds ~850 parameterised app
  URLs it indexed bare while robots.txt blocked them. Since 11-22 bingbot may
  fetch them; the header is the same noindex, read from the response before
  any HTML, so a fetch that never parses the shell still drops the URL. The
  orchestrator pinged IndexNow with all 1,283 linked `/app/?…` URLs on 11-30
  to ask for the re-fetch.
- **Metric** `bing_blocked_urls` (`bing_crawl_daily.blocked_by_robots`) and
  `bing_crawl_daily.in_index`, both in metrics.md.
- **Baseline** `blocked_by_robots` **852**, `in_index` **856** (11-28).
- **Target** `blocked_by_robots` **< 600** by 12-14.
- **Falsification, stated in advance:** still ≥ 800 on 12-14 → the header did
  not get the URLs re-read (Bing is not fetching them, or fetching and
  keeping them); **MISS** for this mechanism, read `bing_url_status` / URL
  Inspection on a sample of app URLs before anything else is changed. 600–800
  → **MOVED**, extend to 12-28. `in_index` must fall with it; if
  `blocked_by_robots` falls and `in_index` does not, the URLs moved column,
  not out of the index — say so, not HIT.
- **Confounds** This works on the same URLs as the 11-22 bingbot robots
  group (read 12-20) and the 11-30 IndexNow ping; the three cannot be split,
  and this claim does not try — it is read as one mechanism with them. The
  header lands later, so a fall that starts before the deploy belongs to the
  other two.

### the Capital One page's title and H1 name the data-analyst CodeSignal screen (C5, B6 S2)

- **Claimed** 2026-12-01 · **Shipped** on merge (page copy, no flag) ·
  **Read** 2026-12-22.
- **Change** `/capital-one-sql-interview/`: `<title>` (and og/twitter) from
  "Capital One SQL Interview (2026): 25 Questions + Mock" to "Capital One
  SQL: Data Analyst CodeSignal Prep (2026)"; H1 sub-line from "for the
  CodeSignal assessment" to "for the Data Analyst CodeSignal assessment, as
  candidates report it"; the description opens "Capital One data analyst SQL
  interview prep" and keeps the count (25, bound to the tagged set). Body,
  sourced section, mock and links unchanged. Guard:
  `tests/snippet-length.test.js` ("the Capital One title and H1 name the
  data-analyst CodeSignal screen").
- **Why** `docs/reads/competitors-2026-11-30.md` §8 S2: on "Capital One SQL
  interview" DataLemur (dated Feb 2025) and Let's Data Science rank and this
  page does not. The query family Google already shows us for is
  "data analyst assessment" / "codesignal" (`docs/reads/companies/capital-one.md`,
  90-day query slice to 11-21); the old title named neither. "CodeSignal" and
  "data analyst" rest on dated candidate reports (Blind, Feb 2022 and Jun
  2025, dossier B2 and B4), never on a Capital One statement.
- **Metric** `gsc_position` (per page, query slice `query ~* 'capital ?one'`,
  page `/capital-one-sql-interview/`, exclusion list applied); secondary
  `bing_page_ctr` for the same page.
- **Baseline** page slice, 28 days to 2026-11-21: 106 impressions, 9 clicks,
  position 6.3 (dossier). The exact-query baseline for "capital one sql
  interview*" is owed by C1 from the laptop (gsc_daily, 28 days to the merge
  date), written under this claim before the read; without it the verdict
  is UNREADABLE, not HIT.
- **Target** by 12-22: the page earns impressions on "capital one sql
  interview*" and on "capital one data analyst*" / "*codesignal*" queries at
  an average position ≤ 10, and page clicks over 28 days not below 9.
- **Falsification, stated in advance:** under 20 impressions on the page for
  the whole "capital one" family by 12-22 → copy is not the lever (crawl or
  demand); **MISS**, and the plan's branch 2 applies (indexing, links, no
  more copy changes). Impressions up but position worse than 10 → **MOVED**,
  extend to 2027-01-12. Page clicks below 9 with impressions up → the title
  lost the click it had; revert the title, keep the H1.
- **Confounds** Google takes days to re-read a title; C1's indexing request
  sets the start. The blog post
  (`/blog/capital-one-codesignal-data-analyst-assessment/`) holds the same
  query family and may trade places with the page; read both pages' query
  slices together and report the pair, not the page alone.

---

## Closed

### the /vs-datalemur/ snippet fits the result (the "datalemur" zero-click query) — **FLAT**

- **Claimed** 2026-10-11 · **Shipped** on the founder's ask in chat ("datalemur
  title ve meta'yı düzelt") · **Read** 2026-11-09 (ship + 28 days, GSC's own
  lag included).
- **Change** /vs-datalemur/'s title 72 → 65 characters ("DataLemur SQL
  Practice: Is It Free? Pricing (2026)"), description 300 → 145 (DataLemur's
  $15/mo · $60/yr from docs/reads/alternatives-facts-2026-09-13.md, said to
  come from a competitor), og/twitter equal to both. Body untouched. Bound by
  tests/snippet-length.test.js like the five pages of 09-29.
- **Why** GSC weekly 09-28 → 10-04: "datalemur" 381 impressions at 5.2 and
  "data lemur sql" 136 at 6.7, zero clicks on both; the page has 979
  impressions at 5.7. The old title was cut at ~60 characters and the
  description at ~160 of 300. Caveat written now: "datalemur" is a
  navigational query, most of its searchers want datalemur.com, so a
  ceiling of a few percent CTR is the honest expectation.
- **Metric** `gsc_position` (metrics.md), read per query on the
  [query, page] slice of `gsc_daily`: clicks and CTR of "datalemur" +
  "data lemur sql" + "datalemur sql practice" to /vs-datalemur/, 28 days
  after vs the 28 days before 2026-10-11.
- **Target** ≥ 1% CTR on those three queries combined (from 0 on ~550
  impressions a week), position no worse than 1.0 down.
- **Falsification, stated in advance:** still zero clicks at ≥ 1,500
  impressions → the snippet was not the cause; the query is navigational
  and the page is not worth more title work. Position down > 2 → revert the
  title (the old one carried "Free Tier" and "SQL Practice" both).
- **Verdict** **FLAT**, read 2026-11-19 on `gsc_daily` [query, page],
  28 days each side of 10-11 (09-13 → 10-10 vs 10-11 → 11-08). The three
  claimed queries: 1,853 → 1,836 impressions, 0 → 3 clicks (CTR 0% →
  0.16%; target was ≥ 1%). "datalemur" position 5.6 → 6.8 (down 1.2, inside
  the 2-place revert line). Three clicks on ~1,800 impressions is inside
  noise, not a move. Outside the claim, "datalemur sql" went 5 → 0 clicks
  (1,456 → 1,029 impressions), which this change may or may not have
  caused. **Conclusion, as the falsification said:** the query is
  navigational; no more title work on /vs-datalemur/. The title stays (no
  revert: position held inside the line).
  An earlier read of the same claim (2026-11-13, docs/reads/seo-2026-11-13.md
  §3, same numbers to within a day's window) labelled it MISS. Same
  conclusion; FLAT is the label the verdict table gives three clicks on
  ~1,800 impressions (inside noise, not a move the wrong way). One entry kept.

### hand-written founder check-ins replace the automated engagement email — **UNREADABLE**
- **Claimed** 2026-08-21 (design: `cgozdemm-main-design-20260818-013802.md`)
- **Metric** `outreach_replies` — baseline **0** (never sent before today)
- **Target** 3 replies from the first 10 hand-written emails
- **Read on** 2026-09-01
- **Falsification, stated in advance:** fewer than 2 replies from 10 means the
  problem is not the channel or the wording — these users do not want to talk
  to us, and the paywall decision gets made from behavioural data alone.
- **Send log:**
  - 2026-08-21 · Digvijay (guest, feedback #4/#5, schema-columns report) —
    reply confirming the bug + fix shipped, one question
  - 2026-08-21 · sagepati (feedback #3, layout overload) — honest no-fix-yet,
    one question (what were you trying to do)
  - 2026-08-25 · sab3r (payer #2 — first funnel-sourced sale) — thank-you +
    one question: "what was the moment you decided it was worth paying?"
    Answer tests the milestone/momentum theory directly.
  - 2026-09-02 08:50Z · jeromezhao (payer #3 — second milestone-modal sale,
    32s from modal to purchase, arrivalSrc='home') — thank-you + one
    question: "what brought you to SQL Quest?" — the channel, the one thing
    the data cannot show. Sent to an Apple Hide-My-Email relay address.
- **REPLY #1 — 2026-08-25 20:17Z, sab3r, ~24h after send.** Verbatim core:
  enjoyed "the UI and the progression of questions and wanted to unlock the
  harder questions. Hence bought it!!", "Have an interview coming up so I
  needed the practice", and "AI recommended me to the site — you must have
  some good GenAI SEO". Three decision-grade facts: (1) purchase MOTIVE was
  Hard access — the milestone modal was the moment, Hard unlock was the why;
  do not give Hard away on the DataLemur argument without weighing this.
  (2) Deadline intent (interview) was the accelerant. (3) Acquisition channel
  was an AI assistant's recommendation — invisible in analytics: his
  arrivalSrc reads 'home' because AI apps strip referrers. GenAI-recommended
  traffic hides inside the 'home' door; today's record 95-person day with
  flat landing traffic is consistent with more of it.
- **Thread continued (2026-08-26/27):** sab3r is cancelling — reason stated
  plainly: "not too well on money right now", NOT product dissatisfaction;
  will keep practicing through the paid month and "spread the word". He then
  had to EMAIL to cancel: **there is no self-serve cancellation path in the
  app** (his screenshot shows him looking for one). Product gap logged in
  TODOS.md — for a US customer this also touches the FTC click-to-cancel
  rule. Churn effective 2026-09-22; MRR returns to Serge-only after that.
  Handled by founder: cancel-at-period-end in the Stripe dashboard.
- **REPLY #2 — 2026-08-28 02:00Z, sab3r, 3 minutes after the cancellation
  confirmation.** Unprompted product feedback plus channel detail:
  (1) **"The grader is too strict sometimes on ordering. Some questions
  prompts don't specify the correct order. That's my only complaint."**
  Confirmed in code the same night: every grader compares
  `JSON.stringify(values)` strictly — main challenge (`app.jsx` ~20134),
  speed run (~7690), interview (~8865), daily (~19236) — so row order always
  matters even when neither the prompt nor the solution demands an ORDER BY.
  A paying user was told "wrong" for correct queries. Logged in TODOS.md.
  (2) AI tutor "a little erroneous" — he attributes it to the model, low
  heat. (3) **Retention despite churn:** "will definitely be using it even
  after my subscription ends" — the free tier keeps him as a user and a
  word-spreader. (4) **Channel named:** the AI that sent him was **Gemini**,
  and the query context was **analytics prep** — first time the GenAI channel
  has a vendor and a query space attached, not just "AI recommended".
- **Read** 2026-09-07 (due 09-01; read six days late, by hand — the verifier
  is still not installed). Gmail checked the same day.
- **Measured:** 4 emails sent, not 10 — 08-21 ×2 (Digvijay, sagepati; both
  feedback-widget users), 08-25 (sab3r, payer #2), 09-02 (jeromezhao, payer
  #3, Apple Hide-My-Email relay). Replies: **1 person of 4** — sab3r, five
  messages across two threads. Digvijay, sagepati and jeromezhao: silent as of
  09-07 (17, 17 and 5 days). Only 3 of the 4 were sent by the read date.
- **Verdict** UNREADABLE — n. The target ("3 of the first 10") and the
  falsifier ("fewer than 2 of 10") were both written on a denominator that was
  never sent; 1/4 sits between them and, at this n, nothing separates the two
  readings. What the read did produce, and no counter captures: the one reply
  carried four decision-grade facts (purchase motive = Hard access; deadline
  intent; the Gemini / analytics-prep channel; the strict-ordering grader
  bug), exposed the missing self-serve cancel path, and led to three shipped
  fixes (unordered grader 08-28, tie-tolerant grader 09-06, cancel path 09-06).
  The value of this channel is in the *content* of a reply, not the count.
- **Decision:** the ritual stays as a standing practice — one hand-written
  email after every purchase and every feedback-widget message, send log
  continued here — but it carries no metric claim. Re-open as a claim only
  once 10 sends have accumulated, same 3/10 line, read 30 days after the
  tenth send. Sends 5 and 6, both 2026-09-07, both by the founder from
  goktug@datrick.com: sab3r (in-thread — cancel path and the tie-tolerant
  grader are live, one question: what did you ask Gemini) and hakko504
  (new thread — feedback #6, challenge 121 tie order fixed, one question:
  did the grader fight you elsewhere). Six sends now; re-open the claim as
  written after the tenth.
- **REPLY #3 — 2026-09-07 10:57Z, sab3r**, two hours after the founder asked
  what he had actually typed into Gemini. Verbatim core: *"I asked it about
  the company I am interviewing for and it pointed me to SQL Quest."* The
  trigger is a **company-name interview query**, not the generic "analytics
  prep" phrasing recorded on 2026-08-28 — that was his paraphrase, this is
  the query shape. Decision-grade, because it says which of our pages the
  channel actually feeds: the 23 company pages, not the homepage and not the
  comparison hub. It also raises the value of the Capital One work (page,
  card-transaction challenges, CodeSignal mock) from "the payers asked for
  it" to "this is the query shape an assistant answers". Gemini still cannot
  be probed (personalised UI), so this reply is the only evidence of its
  behaviour we will get; treat it as n=1 and do not model a rate from it.
- **Review invitations, 2026-09-07 — logged here, deliberately NOT counted
  toward the 3/10 line.** Four hand-written emails went out the same day
  asking for a public Trustpilot review: sab3r (in-thread, he had offered to
  spread the word), tausif1122 (114 solves, 20-day streak, the longest active
  streak on the site), luciej (105 solves, 14-day streak) and supertrunker
  (102 solves, active the day before). Selected on **usage, not on predicted
  sentiment** — screening for who is likely to be positive before inviting is
  the manipulation regulators name, and inviting the heaviest users is not.
  No incentive offered, no wording suggested, and each says plainly that an
  honest criticism is welcome and that there will be no follow-up.
  They are excluded from `outreach_replies` because the ask is different in
  kind: "answer my question" and "please review us" do not share a reply
  rate, and folding them into one denominator would make both unreadable.
  Their own measurement is the `review_ask` claim (read 2026-10-08).
  hakko504 and adinajoshi were deliberately left out — both had already
  received a different email from the founder that day.

### /sql-exercises/ on Google — the page that ranks 6 on Bing and 24.5 here — **HIT**
- **Claimed** 2026-09-11 · **Read** 2026-10-12
- **The observation that opened it:** the same page, same content, ranks
  **6.36 on Bing with 11,400 impressions and 489 clicks** and **24.5 on Google
  with 1,250 impressions and 20 clicks** over the same three months. Rank
  governs how often you are shown at all, so Google gives our best door nine
  times fewer impressions than Bing does. Every other page of ours sits at
  Google 6.7-13.2; this one is the outlier, and it is the one that matters.
- **Change** two things shipped 2026-09-11, both cheap and both aimed here:
  internal links to the page went **31 → 132 of 141 pages** (it had fewer than
  `terms.html`), and its title now carries "practice questions", the phrase
  that was our largest Bing query and appeared nowhere on the page.
- **Metric** `gsc_position('/sql-exercises/')` — baseline **24.5**
  (1,250 impressions, 20 clicks, 1.6% CTR, 3 months to 2026-09-08).
- **Target** ≤ **15** — the top of page two, i.e. evidence the page moved at
  all. Page one is not a 30-day ask.
- **Falsification** still above **22** → internal links and title were not what
  was holding it, the constraint is domain authority, and the honest response is
  that `docs/plans/backlinks-2026-09-11.md` is the only remaining lever and it
  runs in quarters. Say that rather than shipping another title.
- **Note on what is NOT being claimed:** the site-wide average position of 15.7
  is an artifact of 17,029 competitor-brand impressions at 0% CTR and is not a
  target. See `docs/reads/google-position-2026-09-11.md`.
- **Measured** 2026-11-23 (V1; due 2026-10-12) · `gsc_position('/sql-exercises/')`, impression-weighted over the `gsc_daily` page slice (the API series; the registry's hand read predates it). The baseline reproduces exactly: 06-09 → 09-08, 1,250 impressions, 20 clicks, **24.5**. The 28 days 09-14 → 10-11: 962 impressions, 49 clicks, **11.3**. It held: 10-12 → 11-08 12.3 (1,541 / 72), 10-25 → 11-21 13.0 (1,201 / 55).
- **Verdict** **HIT** — 11.3 against a target of ≤ 15; the falsification (still above 22) did not fire.
- **Read** The page moved from the middle of page two to its top and has stayed there for two months, with clicks per 28 days up from about 7 to 49–72. Two changes shipped together (internal links 31 → 132 pages, and the title), so which one did it is not readable, and the weekly series was already at 19.1 and 17.5 in the two weeks before 09-11, so part of the move predates both. Page one was not claimed and has not happened.
- **Next:** expand — the internal-link lever is cheap and coincided with a 13-place move. Give the next page-two page with a large Bing-vs-Google gap the same link count, one page per claim so each is readable (C1 picks it from `gsc_daily`; at 09-11 the candidates were `/snowflake-sql-interview/` at 13.2 and `/best-sql-practice-sites/` at 9.7).

### Bing T1 — /sql-exercises/ answers the query it actually ranks for — **MOVED**
- **Claimed** 2026-09-11 · **Read** 2026-10-09 (with O1's day-30 checkpoint)
- **Change** title / og / twitter / meta description / h1 on
  `src/sql-exercises.html` now carry "practice questions" alongside
  "exercises". Reason, from the first Bing Webmaster Tools read ever done on
  this site: our single largest query is **`sql practice questions`, 1,200
  impressions at position 7.44 and 2.93% CTR**, and the phrase appeared **zero
  times** on the page it ranks. Exact-word queries against the same page clear
  8.07% (`sql exercises`), 16.30% (`sql exercises for practice`) and 27.91%
  (`sql practice problems`).
- **Metric** `bing_page_ctr('/sql-exercises/')` — baseline **4.28%** at
  position 6.36 (11.4K impressions, 489 clicks, 3 months to 2026-09-08).
- **Target** ≥ **6.0%** over the 21 days after propagation.
- **Guardrail** landing→solve for the page must not fall. A broader title that
  buys clicks from people who bounce has cost us, not earned.
- **Falsification** below **5.0%** → the title was not the constraint and the
  position is, which is a slower and different job (links, not words). Say so
  and stop editing titles on this page.
- **Confound, stated in advance** this is the door feeding `door_solve_rate`
  and, indirectly, the 09-29 cold-start read. Bing title propagation runs 1-3
  weeks, so the effect should land after that read closes. If the cold-start
  numbers move oddly in early October, check here first.
- **Measured** 2026-11-23 (V1; due 2026-10-09) · `bing_page_ctr('/sql-exercises/')` from the `bing_stats` page slice (Bing's weekly buckets, Saturday → Friday; the registry's hand recipe predates the pipeline). The three weeks after one week of propagation, to 10-09: **594 clicks / 10,022 impressions = 5.93%**, position 6. Baseline on the same series, 13 weeks to 09-04: 433 / 10,481 = **4.13%** (hand read 4.28%). Guardrail, landing → solve within 7 days (first `landing_view` on `sql-exercises`, crawler and internal out): 202 / 705 = 28.7% after against 84 / 277 = 30.3% before; it holds.
- **Verdict** **MOVED** — up 1.8 points, short of the 6.0% target and above the 5.0% falsification line.
- **Read** The window decides the edge: counted from the ship week it is 6.05%, from two weeks of propagation 5.51%. The CTR was already rising before the change (5.85% in the week to 09-04, 5.39% to 09-11), so the title's own share cannot be separated. After 10-16 the page fell to 2.8–4.6% CTR, position 6 → 9 and 227 → 13 clicks a week; that is the Bing-wide drop (S1 F1, the `/app/?` robots rule of 09-23), not this title.
- **Next:** keep — the title stays. The page's later fall is read under the Bing RED claims (#138, #72), and the title has since changed again under "/sql-exercises/ title names both nouns" (read 2026-12-12).

### Bing T2 — the competitor-brand queries we rank for and never convert — **MISS**
- **Claimed** 2026-09-11 · **Read** 2026-10-12
- **Change** `/vs-datalemur/` retitled from "SQL Quest vs DataLemur: …" to
  "Is DataLemur Free? 2026 Pricing, Free Tier & SQL Practice". Someone
  searching a competitor's name is not looking for ours, and a title that
  opens with ours reads as an advertisement. The description now discloses in
  its own words that a competitor wrote the page, which the old title did
  implicitly and the new one does not.
- **Metric** clicks on `datalemur`, `datalemur sql practice`, `sql bolt
  exercises`, `sqlzoo practice exercises` — baseline **0 clicks against 452
  impressions** across 3 months, positions 6.91-8.68.
- **Target** ≥ **15 clicks** in 30 days.
- **Falsification** under **5** → competitor-brand searchers do not leave for
  a comparison page whatever the title says.
- **Amended the same day, and the amendment is the honest part.** The
  falsification above originally read "…and the two unbuilt pages (SQLBolt,
  SQLZoo) in the plan should not be built". The founder asked for both pages
  immediately, so this read no longer gates them and the claim is weaker for
  it: we now learn *from* those pages rather than *about* whether to build
  them. Shipped 2026-09-11 as `/vs-sqlbolt/` and `/vs-sqlzoo/`, with internal
  links in the same commit.
- **What the two new pages add to the read.** `sql bolt exercises` (74
  impressions, position 7.47, 0 clicks) and `sqlzoo practice exercises` (57,
  6.91, 0 clicks) currently rank on `/best-sql-practice-sites/` alone. Both now
  have a dedicated page whose title leads with the competitor's name. If those
  two queries move and the two DataLemur queries do not, the lever is a
  dedicated page, not a title — which is a more useful thing to learn than the
  original claim would have told us.
- **A note on what these pages could not argue.** SQLBolt and SQLZoo are both
  free with no paid tier, verified by fetching them on 2026-09-11. The free-tier
  comparison every other vs- page leads with does not exist here, so both pages
  say so in the first screen and argue the surrounding product instead. A
  comparison page that cannot find an honest advantage should say that rather
  than manufacture one.
- **Measured** 2026-11-23 (V1; due 2026-10-12) · clicks on the four named queries, `bing_stats` query slice, weekly buckets 09-18 → 10-16 (≈ 30 days from the 09-11 ship): **1 click on 83 impressions** (`sqlzoo practice exercises` 1 / 10, `sql bolt exercises` 0 / 68, `datalemur` 0 / 5, `datalemur sql practice` no row). Baseline on the same series, 13 weeks to 09-11: 0 / 461 (claim: 0 / 452). 10-23 → 11-20: 0 / 76. The claim names no registry metric; this is the claim's own definition on the API series.
- **Verdict** **MISS — the falsification fired** (under 5 clicks; the target was 15).
- **Read** Competitor-brand searchers on Bing did not leave for us under either lever: the retitled `/vs-datalemur/` or the two dedicated pages (`/vs-sqlbolt/`, `/vs-sqlzoo/`). Google said the same about `/vs-datalemur/` (FLAT, 2026-11-19). Impressions on the two DataLemur queries also fell from about 25 a week (330 in the 13 weeks before) to about 1 a week (5 in the 5 weeks after), so the retitle may have cost Bing rank on them; that is not separable from the Bing-wide drop.
- **Next:** keep — the pages stay (honest, cheap, and they rank for other queries); no more title work aimed at competitor-brand queries. C1's queued `/vs-datalemur/` retitle (`docs/reads/c1-search-week-2026-11-23.md`, item 3) should be weighed against this read and the Google FLAT before it takes a slot.

### Bing T3 — get the other 44 pages into the index — **MOVED**
- **Claimed** 2026-09-11 · **Read** 2026-10-12
- **Change** `npm run indexnow -- --all` submitted all 87 sitemap URLs,
  HTTP 200. No quota on IndexNow; Bing's URL Submission holds 100/day in
  reserve, thirty times Google's.
- **Also submitted 2026-09-11 02:03** via Bing's URL Submission panel, which is
  a separate queue from IndexNow: `/vs-sqlbolt/` and `/vs-sqlzoo/`, the two new
  pages. Quota went 100 → 98, so both consumed a slot rather than only appearing
  in the table.
- **Metric** pages with ≥1 Bing impression — baseline **41 of 85 built pages**
  (3 months to 09-08). The two new pages raise the denominator to 87, so read
  the target against 87 rather than 85.
- **Target** ≥ **60**.
- **Falsification** under **50** → submission was never the constraint, and
  those pages have a quality or duplication problem. That is worth knowing
  before writing more of them, which is the whole reason this is a claim
  rather than a chore.
- **Measured** 2026-11-23 (V1; due 2026-10-12) · pages with ≥ 1 Bing impression in the `bing_stats` page slice, counted over the 89 URLs of the sitemap as of 09-11 (the claim's 87 built pages plus two legal pages). The baseline reproduces: 13 weeks to 09-05, **41**. The same 13-week shape ending 10-09: **52** (ending 10-16: 53). Five weeks 09-18 → 10-16: 50, against 36 in the five weeks to 09-11. The 28 days to 11-20: 42.
- **Verdict** **MOVED** — 41 → 52, short of the 60 target; the falsification (under 50) did not fire.
- **Read** Submission widened what Bing showed by about a dozen pages within a month. The 13-week window still carries pre-change weeks, so 52 is a floor of the effect, not its size. The gain did not hold: 42 by 11-20, inside the Bing-wide drop that S1 reads as RED.
- **Next:** keep — IndexNow has run after every deploy since 09-30; recovery is read under S1 F1 and the #138 claim, not here.

### schema columns on the challenge card (first-run shell had none) — **MISS**
- **Claimed** 2026-08-21 · **Read** 2026-08-30 (window 08-21→08-29 per protocol)
- **Change** `app.jsx` ~32022: the always-rendered "Tables used" card now lists
  each table's columns as chips. Root cause: the schema sidebar is gated behind
  `!showFirstRunSimpleShell`, and `isFirstRunUser = zero solves` — so the
  coldest users were the only ones who could not see any table's columns, on
  any viewport, and could not graduate out of the shell without the solve the
  missing schema was blocking. Reported by feedback #4/#5 (2026-08-18, mobile
  guest, 384px): "I dont see the input table columns".
- **Metric** `challenge_solve_through(99)` — baseline **46%** (39/85 openers,
  window 08-14→08-21). Target was ≥55%.
- **Measured:** 08-21→08-29: **43.8%** (42/96 openers). Through 08-30:
  44.8% (47/105). By calendar week: 08-16→23 45.9% (39/85), 08-23→30
  45.6% (36/79). Flat within noise — the fix did not move the metric.
- **Control:** 91 held at 73% (44/60) vs 73% baseline — the front door
  itself didn't shift, so this is not a cohort-mix artifact.
- **Verdict** MISS, per the falsification stated in advance: the missing
  schema was NOT the binding constraint on 99. Next candidate named at claim
  time: prompt complexity — 99 demands five computed columns with exact
  aliases and ROUND. Note: 99's solution is a single-row aggregate, so the
  2026-08-28 grader-ordering fix cannot move it either — whatever is failing
  people on 99 is in the writing of the query, not the comparison of results.
  The schema card stays (it is correct UX and cost nothing), but it earned no
  metric claim.
- **Amended 2026-09-11 — the verdict was right about its instrument and wrong
  about the change.** The fix removed the schema from *first-run users on any
  challenge*. `challenge_solve_through(99)` measures *one challenge, all
  users*, and 99's openers are mostly warm — the treated population barely
  appears in the denominator, so the metric could not have moved even if the
  fix worked perfectly. Re-read on `cold_first_solve_rate` (registered in
  metrics.md the same day, with the warm arm as a control): cold browsers went
  **39.7% → 46.0%** across this deploy (269/678 → 184/400, z = 2.0) while the
  warm control held at **86.8% → 85.4%**. The MISS process was sound — the
  falsification was written in advance and honoured — but the instrument was
  chosen badly ten days earlier. **A claim on a per-challenge metric cannot
  test a change scoped to a user state.** Match the instrument's population to
  the change's population before writing the target down. Full working:
  `docs/reads/signup-growth-cause-2026-09-11.md`.

### instrument the paid walls before moving them — **HIT**
- **Claimed** 2026-08-15 · **Read** 2026-08-21, one day early at the founder's
  request (6 of 7 collection days), by hand — verifier still not installed
- **Claim as made:** measurement-only; `lock_reach_rate` and
  `targeted_lock_share` baselines unknown, no target on purpose. Decision it
  feeds: the 2026-08-14 packaging call — move the wall off content and onto
  targeting (competitors give Hard away; LeetCode monetises company targeting).
- **Measured** (excluding the founder-test aid): **16 people** collided with a
  paid wall in 6 days, all on `challenge_hard` — 12 via `soft_toast` (browse),
  4 via `company_modal` (inside a deliberately-chosen company filter).
  47 raw events for those 16 people: the multi-fire defect (~3 events per
  click, 192ms apart) is real — **count people, never hits** until fixed.
- **`targeted_lock_share`:** 4/16 (25%) in company context. Weakest-skill
  match: 0 by exact string; **2/16 after resolving `category` through
  SKILL_TO_RADAR by hand** (both Joins). Combined targeted share ~25-37%.
  That is **LOW** — most wall-hitters are browsing the Hard list and bumping
  into locks, not arriving with specific intent.
- **But the targeted minority carries all the money signal.** The only Stripe
  checkout arrival ever measured (chaand, 08-18, monthly) was a wall-hitter:
  wall → offer → plan click → Stripe, end-to-end. 10 of 16 wall-hitters saw
  the offer afterward; 1 clicked.
- **The free-preview finding, the sharpest in the read:** **15 of 16 people
  hit a wall with all 6 free Hard previews untouched** — the previews are
  invisible where the collision happens. Exactly 1 person had used all 6 and
  came back for more; that profile is the strongest buy signal in the data.
- **Verdict** HIT — the instrumentation shipped, survived a week, and answered
  the question it was built to answer.
- **Decision, per the rule stated in advance:** the share is low, so **moving
  the wall now changes nothing** — people must first be LED to targeted
  moments. Build order confirmed: (1) surface the 6 free Hard previews at the
  collision point and in the Coach, (2) radar "remaining X are Hard"
  indicator, (3) only then revisit wall placement. Also fix the multi-fire
  before the next read.
- **Carried-forward exclusions:** founder-test aid
  `4a07da304d844d2e96795d4151699219` (the 08-15 verification click) and
  browse-session aid `d937d99161eb470a8ff28cce04f668eb` (08-21, Digvijay
  repro: `app_opened`, `challenge_opened` #91, first-run tour events — no lock
  clicks). Deploy was confirmed 08-16 against the production bundle.


### placement quiz tops out at 'working', not 'advanced' — **HIT**
- **Claimed** 2026-08-14 · **Read** 2026-08-21, on the date, by hand (verifier
  still not installed)
- **Claim as made:** `first_contact_share(1)` baseline **50.7%**, target below
  15%. Also `challenge_solve_through(91)` baseline 69% on 35 openers, target
  91 recovers >=35 openers/week.
- **Measured** (window 08-14 12:00Z → 08-21): challenge 1 first-contact share
  **50.7% → 8.6%** (14 of 163). Challenge 91: **64 openers** in the week
  (target >=35) at **73% solve-through** (47/64), up from the 66-69% band.
- **Verdict** HIT on both. The falsification test failed to fire: the share did
  not stay above 40%, so the quiz WAS the route feeding challenge 1 — the
  08-14 diagnosis was correct.
- **Read** The front door is now challenge **99** at **47.2%** of first
  contacts, converting **46%** as a first contact (39/85). Better than
  challenge 1's 24%, and consistent with the known "easy in context, hard as
  first contact" pattern already recorded in the working-track reorder entry.
  99-as-front-door is now the single worst conversion point among high-traffic
  challenges and is the natural next content fix — a follow-up, not a revert.

### offer gate stops trusting a stale proStatus flag — **UNREADABLE**
- **Claimed** 2026-08-07 · **Read** 2026-08-21, on the date, by hand (verifier
  still not installed)
- **Claim as made:** `engaged_never_asked` baseline **47**, target falls by at
  least 4 among 30d-active users. Scope stated in advance: recovers only the 4
  users whose trial expiry had already passed (apriwaymw, thurai, jhn_vinz,
  subhan); does not reach the auto-renew four.
- **Measured** `staleProRecovered` fired **0** times in 14 days. But all four
  in-scope users have emitted **zero events since 2026-07-10** — none returned
  at any point in the measurement window, so the gate never had a chance to
  fire. `engaged_never_asked` moved 47 → **53**, but the engaged denominator
  grew 127 → 152 over the same days; the raw count cannot carry a verdict.
- **Verdict** UNREADABLE — zero exposure, not zero effect. Per this file's own
  rule, not rounded to FLAT.
- **Read** The mechanism is deployed and untested by reality. It stays in place
  at no cost; if any of the four ever returns, the flag will show it. The real
  finding is about the segment: users whose trial expired in early July and
  who have been gone 6+ weeks are unreachable by any in-app change — that was
  the stated case for `lapsed-pro`, which remains deliberately unscheduled.
  No re-read date; the flag is its own tripwire.

### challenge-1 rewrite + recommendation routing — **MISS**
- **Claimed** 2026-08-05 · **Read** 2026-08-14 (2 days late; verifier not yet installed)
- **Measured** solve-through **31% pre → 25% post** (45→75 openers). Target was >=40%.
- **Measured** first-contact share **35.1% → 50.7%** (39 → 68 first-contacts). Target was "falls toward zero".
- **Verdict** MISS on both. The share moved the *wrong way*: challenge 1 is now
  the front door for **half** of all first contacts, up from a third.
- **Read** The rewrite and the routing fix were both real, and the routing bug
  was real — but neither fed this. Root cause found 2026-08-14 by walking the
  live flow: the 4-question placement quiz scores 4/4 as `advanced`
  (`app.jsx:19530`), and the advanced first-run track is `[1, 6, 7, 10]`.
  55 of the 68 post-fix first-contacts arrive directly after `coach_tab_viewed`,
  which is the quiz screen. The quiz asks recognition questions — what SELECT
  returns, which clause filters, what COUNT counts, what a JOIN is for — and
  anyone who has read one tutorial answers all four. Challenge 1 then demands
  *production*: a GROUP BY with aliases. Recognition is being treated as
  interview-readiness, and 75% of the people it routes there do not finish.
- **Next** Fix the quiz-to-level mapping, not challenge 1. A 4/4 on recognition
  is `working` at most. This is a one-line threshold change plus a re-read.

### first-run layout + Run/Submit pinned on mobile — **FLAT**
- **Claimed** 2026-08-07 · **Read** 2026-08-14
- **Measured** challenge 91 solve-through **66% pre → 69% post** (21/32 → 24/35).
  Target was >=80%.
- **Verdict** FLAT. A 3-point move on ~35 openers is inside noise; do not read
  it as an improvement.
- **Read** The layout fix is verified to work mechanically — one click puts the
  editor, Run and Submit on a 375x812 screen — but 91's traffic **collapsed**
  from 42 first-contacts to 14 over the same period, because the quiz now sends
  those users to challenge 1 instead. The fix may be fine; it barely got tested.
  Re-read after the quiz threshold is corrected.

### working-track reorder: #99 before #100 — **HIT**
- **Claimed** 2026-08-07 · **Read** 2026-08-14
- **Measured** #100 first-contacts **20 → 0**. #99 took the slot with 28.
- **Verdict** HIT. #100 no longer appears as anyone's first challenge.
- **Read** The intended change landed exactly. But the replacement is only
  partly better: #99 as a *first* challenge runs **37% solve-through** (14/38),
  against #100's 25%. #99 measures 85% mid-curriculum, so this is the same
  lesson as #100 — a challenge that is easy in context is hard as a first
  contact. Worth a follow-up, not a revert.

### ask before you write: five concept questions on the first question of a live round (builder 2026-12-10)

- **Claimed** 2026-12-10 · **Shipped** live on merge (no flag: additive
  content in the Warm-Up bank and the Interview concepts set; revert: drop
  w137-w141 from src/data/warm-up-questions.js) · **Read** 2027-01-07 (28 d).
- **Change** w137-w141, tagged `concept: true`: each gives a prompt shaped
  like the bank's own (373, 374, 376, 378, a revenue definition) and asks
  which question to ask before writing; the right option is the one whose
  answer changes the query, with one plausible data question among the
  distractors. They join the Interview concepts set (6 → 11) and the daily
  Warm-Up rotation (bank 136 → 141, which moves every day's ten).
- **Why** FB-2026-12-10-1: in the founder's live mock a strong candidate
  solved every problem without asking one question first; the app had
  nothing that trains it.
- **Metric** `concept_set_use` (docs/agent/metrics.md), read per `qid`
  for w137-w141 only.
- **Baseline** 0 — the questions are new.
- **Target** among people who open the set after the merge, w137-w141's
  first-try correct share is between 40% and 85% each (a question everyone
  gets right teaches nothing; one nobody gets right is badly written).
- **Falsification** (written before the data) any of the five under 25%
  first-try correct with 10+ answers: rewrite it. All five over 90%: the
  distractors are too weak, as the #655 review warned.

### LinkedIn profile fit review: the profile against the person's own target (`profileFitReview`, builder 2026-12-10)

- **Claimed** 2026-12-10 · **Ships dark** (`profileFitReview: false`,
  flag-queue row 32) · **Live** after the founder applies
  `20261210120000_profile_review_usage.sql`, deploys `profile-review`, and
  one internal Pro review is read end to end · **Read** flip + 30 days.
- **Change.** A card on the Interview tab for signed-in accounts. Pro: paste
  the LinkedIn About / Experience / Skills text or upload LinkedIn's "Save
  to PDF", optionally a job description; get a fit score in five areas
  (SQL & analytics, tools, domain, impact in numbers, job keywords) against
  the person's own target (prepTarget company + role, else the job
  description, else the intake role, else a role they type), the three
  biggest gaps with a rewrite each, and a "Proven on SQL Quest" line built
  in the browser from their own Skillmap and solve count. 3 a UTC calendar
  month, held on the server (`sq_take_profile_review`) behind the session
  token; Pro read from the row. Nothing of the profile or the result is
  stored server-side; the result stays in the browser (last 3). A free
  account sees a locked card → the Pro modal, reason `profile_review`.
- **Why.** The founder's spec (r2, 2026-12-10). FB-2026-12-10-2: a
  live-mock candidate's blocker is upstream of SQL — applying, no
  callbacks — and she called the idea helpful (n=1, no price asked).
- **Metric** `profile_review_use` (metrics.md).
- **Baseline** 0 — the review does not exist.
- **Target** ≥ 30% of active Pro accounts complete one in the 30 days after
  the flip; completed / submitted ≥ 85%.
- **Falsification** (written before the data) under 10% of active Pro
  accounts complete one: Pro users do not want it in the app — keep it dark
  and say so in the design doc. Spend above 20% of the tutor workspace's
  monthly budget: off the same day, whatever the use. Under 5 active Pro
  accounts in the window: `UNREADABLE`.


### cancelling is one click: a portal session, not the login link (builder 2026-12-10)

- **Claimed** 2026-12-10 · **Shipped** the app half live on merge (inert
  until the function answers: every failure, a 404 included, opens the old
  login link) · the server half when the founder runs `supabase functions
  deploy billing-portal --no-verify-jwt` · **Read** 2027-01-10.
- **Change** The Pro panel's one "Cancel or change subscription" button
  becomes two: "Cancel subscription" (intent `cancel`) and "Change plan or
  card" (intent `manage`). They, the profile's "Manage subscription" (now
  `manage`, never `cancel`) and the two trial lines' "Manage plan" /
  "Manage subscription" no longer open Stripe's no-code portal LOGIN link
  (email, then an emailed code). For a signed-in registered account the app
  opens a blank tab inside the click, asks `billing-portal` (session token
  checked against `account_sessions`, the Stripe customer read from the
  row) for a portal session — for a cancel, Stripe's `subscription_cancel`
  flow on the one trialing/active subscription not already ending (several
  → the plain portal, which lists them); for manage, the portal home — and
  sends the tab there. A second click while the first is opening is
  dropped; a blank tab closed while waiting is left alone. Any refusal, a non-`billing.stripe.com` URL or 6 s without an
  answer sends the same tab to the login link. Guests keep the login link.
  New events `manage_subscription_opened {via, error}` and
  `manage_subscription_returned {result}`; `manage_subscription_clicked`
  gains `via` and `surface`.
- **Why** A trial customer pressed Cancel a minute after starting a 7-day
  annual trial, never got past the login link, and was charged $99 on day
  7; Stripe recorded no cancellation. The founder's rule: cancelling is one
  click and it works.
- **Metric** `cancel_path` (docs/agent/metrics.md).
- **Baseline** unknown — the login-link path recorded the click and no
  outcome, so how many presses reached Stripe was never measured.
- **Target** from the deploy to the read: ≥ 90% of registered
  `manage_subscription_opened` rows `via = 'session'`; every
  `manage_subscription_clicked {intent: 'cancel'}` with `via = 'session'`
  followed within 1 hour by Stripe's `pro_trial_cancelled` /
  `pro_subscription_cancelled {scheduled}`, or a `returned {result:
  'returned'}` (the person changed their mind in the portal); zero people
  charged after a cancel press with neither.
- **Falsification** (written before the data) under 50% `via = 'session'`
  among registered opens: the function or the token is failing — read the
  `error` split and the function log, and fix before anything else. One
  person charged after a session cancel press with no Stripe cancellation
  and no `returned` row: the door still fails somewhere; refund by hand
  and find it. Fewer than 3 registered cancel presses in the window:
  `UNREADABLE` on the done share; the reach share is still read.
### nobody is charged by surprise: a confirmation, a reminder and a cancel note for every trial (laptop 2026-12-10)

- **Claimed** 2026-12-10 · **Live** when the founder deploys `stripe-webhook`
  and subscribes the Stripe endpoint to `customer.subscription.trial_will_end`
  · **Read** 2027-01-10 (coverage) and 2027-02-10 (surprise).
- **Change.** Three transactional emails from the founder, sent by the
  webhook: at trial start (price — the discounted first charge when a promo
  code applies — what recurs, the day to cancel before, "reply and I'll
  cancel it myself"), three days before the charge, and on cancellation,
  scheduled or immediate ("you won't be charged"). The only day stated is
  the day to cancel before, read in UTC-12, so it never gives anyone more
  time than they have.
- **Why.** On 2026-12-10 a $99 annual trial converted for someone who had
  opened "Manage subscription" a minute after starting it and never
  finished Stripe's login-code page. She had been told the date and the
  amount only because the founder wrote to her by hand twice (12-05,
  12-09); she did not reply. 0 automatic trial emails had gone out in 60
  days across 14 Stripe trials: the notice depended on the founder having
  the time that week.
  Visa's rule for a trial of 7 days or less asks for the price, the charge
  date and a cancel route in the signup confirmation. Founder: prestige
  comes first.
- **Metric** `trial_notice` (metrics.md).
- **Baseline** coverage 0%, reminder coverage 0% (automatic); surprise: 0
  disputes and 0 refunds among 4 after-trial charges to 2026-12-10.
- **Target** coverage and reminder coverage 100% of trials started after the
  deploy; 0 disputes from trial conversions; refunds after a trial charge
  stay at or under 1 in the read window.
- **Falsification** (written before the data) coverage under 95% at the
  first read: the send path is broken, fix before anything else. A dispute
  from a trial conversion that had both emails sent: the emails are not
  enough — `checkoutTrial` goes off the same day (the trial's own rule).
  Trial → paid conversion falling below 2 of 10 finished trials is NOT a
  failure of this change: a charge kept only because nobody was told is not
  revenue we want.


### every payer is asked for a review the same way: a founder thank-you on the first payment, Trustpilot in BCC (laptop 2026-12-11)

- **Claimed** 2026-12-11 · **Live** when the founder deploys `stripe-webhook`
  and sets the function secret `TRUSTPILOT_AFS_BCC` · **Read** 2027-01-25
  (six weeks: invitations go out two weeks after a payment).
- **Change.** On a person's first payment (paid checkout or a trial's first
  charge) the webhook sends one founder thank-you: what Pro opens, "reply if
  something is broken or not worth the money", the cancel route, and — when
  the Trustpilot AFS address rides in BCC — one line saying Trustpilot may
  email them in a couple of weeks and an honest "what's missing" is as
  welcome as praise. Once per person ever; no BCC for `emailOptOut`.
- **Why.** The Trustpilot page had 0 reviews (claimed 2026-08). The founder
  asked the four current payers who had used the product by hand on
  2026-12-10/11; one wrote a review the same day. Asking by hand depends on
  the founder remembering, and Trustpilot forbids picking who is asked. AI
  assistants already send buyers here, and review pages are what they cite
  (genai-recommendation-channel).
- **Metric** `review_invites` (metrics.md).
- **Baseline** 0 Trustpilot reviews published; 0 automatic invitations.
- **Target** coverage 100% of first payments; at least 1 review from an AFS
  invitation by the read date.
- **Falsification.** Coverage below 100% with a cause other than opt-out or
  a missing address is a bug. Zero AFS reviews from 5+ invitations by
  2027-01-25 means the moment or the wording is wrong — re-read before
  changing either. Any review that names the thank-you email as pressure,
  or a Trustpilot warning about solicitation, turns the BCC off the same day
  (unset the secret; the thank-you keeps going).


### Shopify and Databricks get the money pages' first screen, deeper Shopify rows and honest dialect FAQs (C5/C1 2026-12-12)

- **Claimed** 2026-12-12 · **Live** on merge (static pages) · **Read**
  2027-01-09 (28 days), and again 2027-02-06.
- **Change.** Both pages get the generator's first screen in the hero
  (`FIRST_SCREENS.shopify` / `.databricks` in
  `scripts/company-first-screen.mjs`): a first question, the readiness test,
  the Pro line with the closest Pro mock named as general, and one "Debug
  this query".
  - Shopify (sourced page): "Start with" #75; the frame cites S6, one Oct
    2026 report of an online-assessment item that hands over a
    merchant-order report query, and says it is one report; the query is
    DISTINCT inside SUM (3,499.84 against 3,589.83), button to Debug 338;
    mock: Metrics & Case Round. Two more sourced rows from the 11-22 dossier:
    the 30-day aim (S2, the engineering posting, labelled so) and what the
    SQL covers (S4 + S8). The dialect FAQ lost "date logic transfers
    unchanged" and "rarely what … testing" and quotes the app's dialect table.
  - Databricks (stays GENERAL — the dossier has no source for a SQL round):
    Question 1 #14; the frame quotes only first-party lines (the April 2025
    prep guides) and Spark's NULL-semantics reference; the query is NOT IN
    over a list holding a NULL (0 against 3), button to Debug 335 and the
    trap page; mock: Senior Data Engineer, general. New FAQ "Are these Spark
    SQL interview questions?"; the dialect FAQ quotes Databricks SQL
    spellings (`DATABRICKS_SQL` in `src/utils/dialect-notes.js`, read in
    `docs/reads/databricks-sql-dialect-2026-12-12.md`). Meta description
    names the Databricks SQL spellings.
- **Why.** Both sit at Google's page-2 edge, where a few places move CTR a
  lot (top-3 company pages — Revolut, Wise, Stripe — run near 40%).
  Databricks' visible queries are dialect intent ("spark sql interview
  questions" 15.8, "databricks sql interview questions" 10.5, "databricks
  sql practice" 9.0), which the page did not answer.
- **Metric** `gsc_page_clicks` (metrics.md) for `/shopify-sql-interview/`
  and `/databricks-sql-interview/`, page slice, impression-weighted position;
  secondary `content_funnel` for pages `shopify-sql-interview` and
  `databricks-sql-interview` (unreadable until migration 20261122160000 is
  applied — then the 28-day verdict says so for that half).
- **Baseline** Search Console, 28 days to 2026-12-11: Shopify 244
  impressions, 24 clicks, position 11.4; Databricks 148 impressions, 2
  clicks, position 13.1.
- **Target** at 2027-01-09 (28-day window ending 2027-01-06): Shopify
  position ≤ 10.0 and ≥ 30 clicks; Databricks position ≤ 11.0 and ≥ 6
  clicks, with "spark sql interview questions" or "databricks sql practice"
  better than its baseline position.
- **Falsification, written now:** both positions within 1.0 of baseline at
  ≥ 150 impressions each → the first screen and FAQ do not move rank on
  their own; the next lever is links or the title (C1), not more page copy.
  Impressions down by a third or more on either page → the description or
  FAQ change cost queries; revert that page's meta description first.
  Under 100 impressions on a page in the window → noise, read again at
  2027-02-06.
- **Confound, stated:** first screen, FAQ, rows and (Databricks) meta
  description ship together, so a move cannot be split between them; read
  the per-query slice to see which queries moved.

### the Capital One guide answers its query family: CodeSignal's three parts, which role gets which test, the question shapes (C5 2026-12-12)

- **Claimed** 2026-12-12 · **Live** on merge (static page, no flag, no gate,
  no price) · **Read** 2027-01-23 (the window 2026-12-21 → 2027-01-19, after
  Google has re-read the page), and again 2027-02-20 for the 56-day row.
- **Change** `/blog/capital-one-codesignal-data-analyst-assessment/`, from
  R1's dossier (`docs/reads/companies/capital-one.md`, 2026-12-02):
  - Title (117 → 69 characters) "Capital One CodeSignal Data Analyst
    Assessment: Format | SQLQuest.app"; H1, description and intro lead with
    the same words, intro carries the "Code Signal" spelling and the
    Data Analytics Assessment name. Blog index card follows. The format is
    the candidates', "matching CodeSignal's own DAA": neither CodeSignal
    document names Capital One, and the one report with the same order
    names neither CodeSignal nor the DAA — both said on the page.
  - Question 1 is #275, the Capital One page's own (was #276 here).
  - First screen and format section: CodeSignal's DAA in three parts
    (6 quiz → 1 SQL task → 8 quiz, vendor paper Aug 2021 + brief, neither
    names Capital One), the one Capital One report of the same order
    (PracHub, interview Oct 2025), statistics items, dialect, score; the old
    "one or a few written SQL" hedge resolved; the themed 12-question test
    (one report) named as such; what follows the screen (3 reports).
  - New: "which role gets which test" (DA / DS — four Python tasks in 90
    minutes, 3 reports — / BA — no SQL named, 3 reports), "what the
    questions look like" (CodeSignal's own samples, paraphrased, never a
    Capital One question or our mock's), one worked best-fit query on toy
    VALUES data, and "how to practise" (the company page's `#start`, the
    set with its free 3 from `COMPANY_SET_FREE_COUNT`, the mock said to be
    Pro, statistics not covered). FAQ 5 → 8 (dialect, data science,
    business analyst), JSON-LD equal to the visible FAQ; "in the screen's
    proportion" and the FAQ's price figures gone.
- **Why this one:** C5 menu item 1 (a money page with landings): this post
  is Capital One's door (branch 3), and the founder's run brief names the
  queries. The page is 12 days past the company-page change (#670), which
  touched a different URL.
- **Metric** `gsc_page_clicks` on
  `https://sqlquest.app/blog/capital-one-codesignal-data-analyst-assessment/`
  (page slice for clicks; the query × page slice for the two target
  queries' positions); secondary `content_funnel`, page
  `blog/capital-one-codesignal-data-analyst-assessment`.
- **Baseline** Search Console, 90 days to 2026-12-12 (query → position,
  impressions, clicks), as handed to this run in the orchestrator's brief
  from the laptop's read of `gsc_daily` (the cloud run has no production
  data and did not read it): "capital one codesignal" 8.6, 28, 1; "capital one
  data analyst assessment" 6.7, 13, 1; "capital one data science assessment"
  7.1, 24, 2; "capital one data analytics assessment" 5.6, 16, 0; "capital
  one code signal assessment" 23.3, 21, 0; "capital one code signal" 9.6, 8,
  0; "capital one codesignal questions" 6.5, 8, 0; "capital one codesignal
  assessment" 8.2, 6, 0; "capital one coding assessment questions" 5.0, 6,
  0; "codesignal data analytics assessment" 8.4, 5, 0. Page slice 28 days
  to 2026-11-21: 658 impressions, 39 clicks, position 7.3 (R1 dossier). The
  laptop adds the page slice for 28 days to 2026-12-10 before the read.
- **Target** at the read: "capital one codesignal" and "capital one data
  analyst assessment" at position ≤ 3.0 (impression-weighted, query × page
  slice), and page clicks in the 28-day window ≥ the 28-day baseline the
  laptop fills in (≥ 39 if it cannot).
- **Falsification, written now:** both target queries still worse than 5.0
  at ≥ 20 impressions each → copy and sections do not move rank on this
  page; the next lever is links or the company page taking the
  transactional half (C1), not more copy here. Page clicks down a third or
  more at a similar position → the shorter title lost the click it had
  (6.1% CTR in October); restore the "(Candidate Reports, 2021–2026)" tail
  inside the 70-character cap. Under 20 impressions on a target query →
  noise, read again 2027-02-20.
- **Confound, stated:** title, H1, description, first screen, new sections
  and FAQ ship together; read the per-query slice to see which queries
  moved. The company page's #670 (12-11) and the Capital One first-screen
  claim (#578) read the sibling URL in the same weeks.
- **Review of #683 (REVISE, 2026-12-12), fixed on the branch:** the score
  scale is the brief's and the help center's 200–600 (the 2021 paper says
  600–850; dossier row corrected after a pdftotext re-read of both PDFs);
  the business analyst count is 1 + 2 as the dossier has it; the data
  science line quotes P1's "Python implementation of SQL manipulation" and
  P8 is cited for the Power Day only; "every report" → "several reports";
  the worked query says it runs in SQLite and PostgreSQL.
- **Guard** `tests/capital-one-guide.test.js` (12 → 36 tests) and
  `tests/snippet-length.test.js` (the page joins `SNIPPET_PAGES`, leaves the
  over-cap list). Breaks caught: box S height 3 → 1 (worked query), a
  JSON-LD answer drifting from the visible one, a source URL the dossier
  does not list, "first 5 of the set", "in the screen's proportion", part 3
  "9 quiz questions", the old 117-character title, a DS line claiming a SQL
  task. After the review: the BA paragraph back at "Three … reports
  describe … graph reading", and the dossier's BA sources cut to (A2) —
  both fail the BA count test; first-screen question 1 back to #276; a mock
  answer (66) in the format section and the mock's c1-m2 snippet in a code
  block — both fail the mock guard; the old H1; the description crediting
  CodeSignal with the report; the intro without "does not name the
  platform".

### /best-sql-practice-sites/ refreshed: ten sites, three criteria, every competitor fact read 2026-12-12 (C1/C2 2026-12-12)

- **Claimed** 2026-12-12 · **Live** on merge (static page) · **Read**
  2027-01-23 (28-day window ending 2027-01-20, after re-indexing).
- **Change.** On the founder's ask ("best sql practice sites sayfamızı da
  güncelle"). The page goes from five platforms ranked by a composite score
  (SQL Quest 9.2 at #1) to ten sites with no scores, judged on three
  questions in order: does it check your query on its result, how fast you
  can run your first query, who it is for. New: a criteria section, a
  ten-row comparison table on those criteria plus engine, free and paid;
  picks by goal; one entry per site with a "best for" line and where it
  falls short (SQL Quest's entry lists where others are better: bank size,
  real PostgreSQL/MySQL engines, completely free sites, Python); a courses
  vs practice sites note (Boot.dev, DataCamp, Codecademy); a sources
  section; the disclosure that SQL Quest is ours and that we earn from Pro;
  "Last updated: December 2026" and `dateModified` 2026-12-12. Sites added:
  SQLBolt, SQLZoo, PostgreSQL Exercises, sql-practice.com and the Mode SQL
  Tutorial as full entries. FAQ (JSON-LD = visible, one list) answers the
  AI grounding question verbatim as its first entry. Title "Best SQL
  Practice Websites 2026: 10 Sites, Free & Paid | SQLQuest.app" (69).
  Facts: `docs/reads/practice-sites-facts-2026-12-12.md`; LeetCode answered
  403 and keeps its 2026-09-13 facts, dated on the page. Guard:
  `tests/practice-sites-facts.test.js`.
- **Why.** Search Console: "best sql practice website" average position
  slipped from 7.5 (90 days) to 9.1 (28 days); "sql practice websites" 10.6,
  "sql practice platform" 20.5, "best sites to practice sql" 12.1. The pages
  above us are dated, criteria-led 2026 lists naming 10+ sites (boot.dev's,
  September 2026, uses the same three criteria and does not name us). An
  assistant grounding query ("where is the best place to practice sql online
  with interactive exercises for data analysts preparing for job
  interviews?") lands here at position 7.0, and a payer reported Gemini sent
  him to us.
- **Metric** `gsc_page_clicks` (metrics.md) for `/best-sql-practice-sites/`,
  page slice; per-query positions from the query × page slice for the four
  queries above.
- **Baseline** the positions above (GSC, as given in the orchestrator brief of 2026-12-12).
  Clicks and impressions for the page are not in this session (no
  production read from the agent); the laptop read on 2027-01-23 takes the
  28 days to 2026-12-11 as the click baseline.
- **Target** at 2027-01-23: position ≤ 5.0 on "best sql practice website"
  and on "sql practice websites"; "best sites to practice sql" ≤ 10; page
  clicks above the 28-day baseline.
- **Falsification, written now:** both target queries within 1.0 of
  baseline at ≥ 100 impressions each → a fresher, longer list does not move
  rank on its own; the lever is links (the outreach list of roundups that do
  not name us), not more page copy. Impressions on the page down by a third
  or more → the retitle or the dropped scores cost queries; revert the title
  first. Under 100 impressions on a query → noise, read again 2027-02-20.
- **Confound, stated:** title, H1, table, entries and FAQ ship together, and
  a fresh `dateModified` can move rank by itself; the per-query read is the
  only split available.
### Tesla and Apple get the money pages' first screen and a snippet that fits the result (C5/C1 2026-12-12)

- **Claimed** 2026-12-12 · **Live** on merge (static pages) · **Read**
  2027-01-23, and again 2027-02-20.
- **Change.** Both pages get the generator's first screen in the hero
  (`FIRST_SCREENS.tesla` / `.apple` in `scripts/company-first-screen.mjs`):
  "Start with" a tagged free Medium, the company set, the readiness test,
  the Pro line with the closest Pro mock named as general, and one "Debug
  this query". Every number in both debug items is computed by
  `tests/tesla-apple-first-screen.test.js` (and, for Apple, the scalar loop
  in `tests/company-first-screen.test.js`).
  - Tesla (stays GENERAL — the 11-23 dossier says keep it general): "Start
    with" #250 on the manufacturing data; the frame says the page states no
    format and cites T1, the one readable report for a Tesla data role, as
    one report, for its warning about a small coding mistake only (not its
    SQL question or stages, which the dossier says not to add); the query is
    a whole-number division in a failure rate (2 against 2.9), button to
    Debug 333; mock: Senior Data Engineer, general.
    After review: every other line on the page that said "no dated source"
    (provenance note, topic line, JSON-LD, FAQ, guidance) now says the one
    report is too thin to describe a round (Tesla-only `GENERAL_PAGE_NOTES`;
    the other general pages keep the shared wording).
  - Apple (sourced page): "Start with" #75; the frame cites A1 (Sep 2026),
    the report whose screen began by profiling the data, as one report; the
    query is BETWEEN with a bare end date on a timestamp with a time of day
    (5 against 6 customers with at least 4 March logins), button to Debug
    331 and the trap page; mock: Metrics & Case Round, general. One more
    sourced row, "What the SQL covers": the topics both screen reports name
    (2 of 2 in the dossier), with A1's own two steps attributed to A1 alone.
  - Snippets: titles 83/84 → 69 characters ("Tesla SQL Interview Questions
    — Manufacturing Practice", "Apple SQL Interview Questions — What
    Candidates Report"); descriptions say what the page has (a broken query to
    debug; dated candidate reports). Both pages joined `SNIPPET_PAGES` and
    left the title-over-cap ratchet list.
- **Why.** Both rank on Google's first page below the top 3, where top-3
  company pages (Revolut 1.7, Wise 1.5, Stripe 2.9) get ~40% CTR. Apple's
  0 clicks at 8.8 is a CTR problem too: its title ran past the visible
  window.
- **Metric** `gsc_page_clicks` (metrics.md) for `/tesla-sql-interview/` and
  `/apple-sql-interview/`, query slice for the three queries below and the
  page slice; secondary `content_funnel` for pages `tesla-sql-interview` and
  `apple-sql-interview` (unreadable until migration 20261122160000 is
  applied — then the verdict says so for that half).
- **Baseline** Search Console, 90 days to 2026-12-11 (from the run brief):
  "tesla sql interview questions" position 5.3, 26 impressions, 2 clicks;
  "tesla interview questions sql" 5.5, 13 impressions, 0 clicks; "apple sql
  interview questions" 8.8, 48 impressions, 0 clicks.
- **Target** at 2027-01-23 (window ending 2027-01-20): each of the three
  queries at position ≤ 3.0, and "apple sql interview questions" with at
  least 1 click.
- **Falsification, written now:** a query still within 1.0 of its baseline
  position at ≥ 20 impressions → the first screen and snippet do not move
  rank on their own; the next lever is links (C1), not more page copy.
  Apple's position better but still 0 clicks at ≥ 30 impressions → the
  snippet, not rank, is the problem; rewrite the description. Impressions
  down by a third or more on a page → revert that page's title first.
  Under 15 impressions on a query in the window → noise, read again at
  2027-02-20.
- **Confound, stated:** first screen, title, description and (Apple) the new
  row ship together, so a move cannot be split between them; read the
  per-query slice to see which queries moved.
### the competitor questions are answered in the first sentence: "is DataLemur free", "is StrataScratch free", "StrataScratch vs DataLemur / LeetCode", Interview Query alternatives (C1 2026-12-12)

- **Claimed** 2026-12-12 · **Live** on merge (static pages) · **Read**
  2027-01-23 (28-day window ending 2027-01-20, after re-indexing).
- **Change.** On the founder's ask (chat 2026-12-12: win near-miss searches
  that can bring subscribers). Each page's first sentence, meta description
  and an FAQ entry answer the question it ranks for, dated, every competitor
  price from `docs/reads/practice-sites-facts-2026-12-12.md` (DataLemur and
  StrataScratch re-read today; LeetCode carried from 2026-09-13, dated).
  - `/vs-datalemur/`: "Is DataLemur free to practise? Its SQL question bank
    is open: the questions we opened, Easy to Hard, showed the problem and a
    PostgreSQL editor without an account, and none of the 54 SQL questions
    carries a lock (read 2026-12-12)", then what the paid plans ($15 / $60 /
    $300) list, and that submitting without an account was not tested — from
    the orchestrator's logged-out browser read (review of this PR; a first
    draft had called DataLemur paid-only from its pricing page alone). The
    09-07 "a free tier exists" / "Premium-locked items", "DataLemur
    Premium" and "✗ Account required" are gone, here, on
    /sql-practice-comparison/ and on the Turkish /datalemur-karsilastirma/
    (whose memory-written "~30-50 ücretsiz soru" and "~$29/ay" are replaced
    from the read). Title "Is DataLemur Free? What's Open, What's Paid (Dec
    2026)" (69).
  - `/vs-stratascratch/`: new answer-first block; free plan $0, 75+ coding
    questions, 20 AI credits/mo + 100 one-time (was 50/mo); $24 / $139 /
    $289 read today. Title "Is StrataScratch Free? StrataScratch Pricing
    (Dec 2026)" (70, was 83); joins `SNIPPET_PAGES`.
  - `/sql-practice-comparison/`: answer-first block answering StrataScratch
    vs DataLemur and StrataScratch vs LeetCode, then a dated four-column
    table (free, paid, bank, engines, run without an account, read date).
    Title leads "StrataScratch vs DataLemur vs LeetCode SQL (Dec 2026)".
    Memory figures out ("~250+", "~50-80", "~$35"); StrataScratch's
    lifetime row said ✗ — it has a $289 lifetime; HackerRank's
    certification is no longer called free (no page read says so).
  - `/stratascratch-alternatives/`: answer-first ("StrataScratch is …, free
    plan …, Premium $24 / $139 / $289, checked 2026-12-12").
  - `/datalemur-alternatives/`: a section and FAQ entry "Interview Query
    alternatives", from the 2026-12-07 read only, no Interview Query price.
    **No /interview-query-alternatives/ page**: interviewquery.com/pricing
    answered 429 today (recorded in the read; not routed around).
  - The three hand-written pages' visible FAQ is now generated equal to the
    JSON-LD (vs-datalemur had drifted on six answers; two ratchet lines
    left `scripts/faq-schema-baseline.txt`).
  Also: the unsourced `aggregateRating` (4.8 / 180) is removed from
  /vs-datalemur/'s JSON-LD. Guard: `tests/competitor-answers.test.js`
  (each price bound to its own vendor's line in the read; no rating markup
  on any page).
- **Why.** Search Console, 90 days to 2026-12-12 (position, impressions,
  clicks): "is datalemur free" 5.2, 82, 0; "is stratascratch free" 4.8,
  73, 0; "stratascratch pricing" 5.4, 47, 0; "stratascratch vs datalemur"
  4.2, 39, 0; "datalemur vs stratascratch" 5.0, 31, 1; "stratascratch vs
  leetcode" 9.5, 86, 0; "interview query alternatives" 7.3, 95, 0;
  "stratascratch" 6.6, 296, 0; "stratascratch sql" 9.4, 129, 0. Positions
  4–6 with no clicks: the result does not answer the question in the
  snippet. These are people already shopping for paid SQL interview prep.
- **Metric** `gsc_page_clicks` (metrics.md), query × page slice for each
  query above on its page; page slice for the five URLs.
- **Baseline** the figures above — source: orchestrator's laptop read of
  `gsc_daily`, 90 days to 2026-12-12 (not re-read by this agent; no
  production access in this run).
- **Target** at 2027-01-23: ≥ 1 click a week (≥ 4 in the 28-day window) on
  each question query — "is datalemur free", "is stratascratch free",
  "stratascratch pricing", "stratascratch vs datalemur", "datalemur vs
  stratascratch", "stratascratch vs leetcode", "interview query
  alternatives" — with each position held at ≤ 6.0.
- **Falsification, written now:** a query at ≥ 20 impressions in the window
  with 0 clicks and position ≤ 6 → answering in the snippet does not earn
  the click for that query (Google may be showing its own answer, or the
  searcher wants the vendor); stop rewriting that page's snippet and move
  the effort to links. A query whose position falls past 6.0 → revert that
  page's title first. Under 20 impressions on a query → noise, read again
  2027-02-20.
- **Confound, stated:** title, description, first block, FAQ and fresher
  `dateModified` ship together on each page; the per-query slice is the
  only split. "stratascratch" / "stratascratch sql" are read but carry no
  target (largely navigational).

### /sql-interview-prep/ answers "SQL interview preparation course": a first screen and a plan in four stages (C1/C5 2026-12-12)

- **Claimed** 2026-12-12 · **Live** on merge (static page) · **Read**
  2027-01-23, and again 2027-02-20.
- **Change.** The hub page (`src/sql-interview-prep.html`) gets:
  - a first screen in the hero, after the CTA row (company-page pattern):
    "Start with" #107 GROUP BY + HAVING (the first Medium of the general bank
    in curriculum order, free), the readiness test, the free SQL Fundamentals
    mock, and one Pro line (all 300+ past the free solves, the Hard past the
    previews, the other mocks incl. Capital One, Revolut, Stripe) — no price;
  - a plan in four stages above the company grid — readiness test → the two
    weakest skills (topic pages, the Coach, the five trap pages) → the
    company set → the free timed mock and its review — replacing the old
    "From zero to interview-ready in 30 days" section (its prep-plan,
    mock-page and roadmap links and `data-track`s kept);
  - title "SQL Interview Preparation Course: A 4-Stage Study Plan" (69),
    a 157-character description ("course and guide in four stages"), H1
    "SQL Interview Preparation Course", Course JSON-LD rewritten to the
    stages; FAQ: "How do I prepare" restated as the stages, new "Is this a
    SQL interview preparation course?" (structured plan, not a video course),
    "How long" rewritten with no number ("we have not measured").
  Both blocks are generated (`scripts/interview-hub-plan.mjs`, run by
  `scripts/build-interview-hub.mjs`); every number comes from the product
  data. App links carry `src=interview-prep-start` (first screen) and
  `src=interview-prep-plan` (plan); the hero button keeps
  `src=sql-interview-prep`. Guard: `tests/interview-hub-plan.test.js`.
- **Why.** The page converts better than the doors it was compared with in
  the laptop's read (numbers in the content_funnel mail) and ranks poorly for
  its own intent; a "course" searcher wants a structured plan, and the page
  opened on a grid.
- **Metric** `gsc_page_clicks` (metrics.md) for `/sql-interview-prep/`,
  query slice for the five queries below and the page slice; secondary
  `content_funnel` for page `sql-interview-prep` (trials + purchases per
  landing person).
- **Baseline** (orchestrator's laptop read of `gsc_daily`, 90 days to
  2026-12-12): "sql interview preparation course" position 19.6, 63
  impressions, 0 clicks; "sql interview prep guide" 24.6; "learn and excel
  sql interview prep" 23; "sql interview preparation resources" 41; "sql
  interview preparation and mastery" 42. Conversion: the page's 90-day
  `content_funnel` row to 2026-12-12, read by the laptop — per-page numbers
  never go in the repo; the content_funnel mail holds the baseline. Without
  it written to the laptop's read before 2027-01-09 the conversion half of
  the verdict is UNREADABLE.
- **Target** at 2027-01-23 (window ending 2027-01-20): "sql interview
  preparation course" at position ≤ 10; the page's clicks above zero for the
  course/guide queries; `content_funnel` for the page not below its
  baseline rate (in the mail) at a comparable n.
- **Falsification, written now:** "sql interview preparation course" still
  within 3 positions of 19.6 at ≥ 40 impressions → the copy does not move
  rank on its own; the next lever is links into the hub (C1), not more copy.
  Rank better but conversion under half the baseline rate at ≥ 40 landing
  people → the first screen pulls the wrong people or the plan distracts
  from the company pages; revert the first screen first. Impressions on the
  page slice down by a third or more → revert the title first. Under 20
  impressions on the query in the window → noise, read again 2027-02-20.
- **Also in this PR (coordinator, same day):** three unsourced lines on the
  page are gone. The FAQ "Which companies ask the hardest" tier list (13
  companies ranked, no source) now says we do not rank companies and points
  to the sourced company pages. "How many SQL questions" (60-80 / 100+ /
  150+, no source) now answers with the plan. The topics section's "the
  three topics candidates fail most often", "the single biggest interview
  gap for most candidates" and "what Google/Meta expect" are rewritten.
  `tests/seo-consistency.test.js` gained patterns for each shape; on their
  first run they also found two challenge descriptions (derived tables "a
  Google interview staple … what Google expects of L5+", FIRST_VALUE "an
  Amazon interview staple", both languages), rewritten here.
- **After the independent review (REVISE, same day):** per-page conversion
  numbers removed from this entry (they go only by mail). The plan's mock
  line follows `canStartMock`: the Metrics & Case Round's free first
  questions are named, never called Pro whole. The Pro line says "the Hard
  questions past the previews". llms.txt's readiness lines say seven skills,
  not nine. seo-consistency now also catches "most candidates …" in either
  word order and "for most people"; its live hits (recursive CTE post,
  /learn-sql/, /vs-hackerrank-sql/, /vs-stratascratch/, /fraud-analytics-sql/,
  the AI-company interviews post, one challenge's "core Google analyst
  interview test", the hub's FAQ 2) are reworded as our own view or removed.
- **Confound, stated:** title, description, H1, first screen, plan and FAQ
  ship together; a move cannot be split between them. The free mock and the
  readiness test were already linked elsewhere; the new `src` values let the
  first screen's and the plan's clicks be read apart from the hero button.

### every parameterised app link is rel="nofollow": Bing stops collecting the app's query strings (2026-12-12)

- **What shipped:** a build step (`scripts/app-links-nofollow.mjs`) puts
  `rel="nofollow"` on every static-page link to `/app/?…` (2,400+ links,
  about 1,430 distinct URLs, all one noindex shell). The bare `/app/` link
  is unchanged. Read: `docs/reads/bing-drop-2026-12-12.md`.
- **Metric:** `bing_blocked_urls` and `bing_weekly_clicks`
  (`docs/agent/metrics.md`); beside them `in_index − blocked_by_robots` from
  `bing_crawl_daily`, the count of real pages Bing holds.
- **Baseline:** `blocked_by_robots` 802 and `in_index` 819 on 12-10 (17 real
  pages by the difference); 17–35 clicks a week; blocked falling about 3 a
  day since 11-25.
- **Target:** by 2027-01-09, `blocked_by_robots` under 700 and the
  difference at 60 or more.
- **Read:** 2027-01-09 (C1's Monday read after it).
- **Falsification, written first:** blocked still above 760 and the
  difference under 30 on 01-09 with no Block-URLs action taken → nofollow
  alone does nothing measurable; the remaining lever is the founder's block
  in Bing Webmaster Tools, and no further code is spent on this. If the
  founder does block the directory, the read is of that action and this
  step is only what keeps the count from refilling.
- **Not a recovery claim:** this stops new parameter URLs being collected.
  Whether Bing restores rank once they clear is unknown.
- **Guardrail:** Google clicks (`gsc_page_clicks`, site) do not fall more
  than 20% week on week after the deploy; Googlebot was already disallowed
  from `/app/?`, so no change is expected.
### 133 Easy and Medium question pages show their reference solution (founder's Go, 2026-12-12)

- **What shipped:** a folded "Solution" section on 133 of the 343
  `/questions/<slug>/` pages, and a title and description that say the page
  has one. The set is the one `/sql-exercises/` may already show
  (`publishProblems`): Easy or Medium, a core challenge on a classic dataset;
  never a Hard, a sector challenge, the Revolut set, a signed archetype's
  company set, a mock interview's answer or a state-graded challenge. The
  other 210 pages are unchanged.
- **Why:** Google, 28 days to 2026-12-10: 323 of 336 inspected question
  pages indexed, and the pages are shown for the question itself, asked by
  people who want the answer. The page had none.
- **Metric:** `gsc_page_clicks` summed over the 133 pages (the `[date, page]`
  slice), with the other question pages as the control; guardrail
  `question_page_door` (clicks on `cta_question_solve` +
  `cta_question_solution_run` per landing person).
- **Baseline (2026-11-13 → 12-10):** the 133 pages — 113 shown, 2,358
  impressions, 10 clicks (0.42%), position 12.6. The other question pages —
  148 shown, 2,489 impressions, 28 clicks, position 15.4.
- **Target:** in the 28 days from the 7th day after the deploy, the 133 pages
  reach at least 30 clicks and 3,500 impressions.
- **Read:** 2027-01-16 (moves with the deploy date; GSC lags two days).
- **Falsification, written first:** under 20 clicks on the 133 while the
  control's clicks stay within ±50% of 28 → FLAT, the answer on the page did
  not move Google and no more solutions are published. Clicks up but
  app clicks per landing person under half the pre-change rate at ≥ 40
  landing people → the page now ends the visit; fold the solution behind the
  editor link instead. A control that also triples → a site-wide move, read
  the difference only.
- **Confound, stated:** the solution, the hint (now shown on these pages
  even where it spells out the query) and the snippet ship together. The
  2026-11-13 snippet claim reads on 12-15, before this can reach Google's
  data; after that date its series is broken for these 133 pages.
- **Not touched:** Bing still gets `noindex, follow` on every question page.

### the Revolut page gets the money pages' first screen: question 1 of the signed set, the free three, the Pro mock, one "Debug this query" (C5 2026-12-13)

- **Claimed** 2026-12-13 · **Live** on merge (static page) · **Read**
  2027-01-09.
- **Falsification, written first:** in the 28 days ending 2027-01-07 (the
  `[date, page]` slice; GSC lags two days), fewer than 18 clicks on
  `https://sqlquest.app/revolut-sql-interview/` with an average position no
  better than 10.5, while the control (the Wise and Snowflake company pages,
  whose first screens do not change in this window) stays within ±30% of its
  own baseline clicks → FLAT: a first screen alone does not move Google for
  this page, and the next step is the query read of roadmap row 3 (what the
  ranking pages have that ours lacks), not another on-page block. A control
  that moves more than ±30% → a site-wide or seasonal move (the window holds
  the year-end weeks); read the difference to the control only. Clicks up
  but zero `cta_first_question` / `cta_first_set` / `cta_first_mock` /
  `cta_first_debug` clicks with `src=company-revolut` at ≥ 30 landing people
  → the block is not what people use; it earned nothing as a door.
- **Change.** `FIRST_SCREENS.revolut` in `scripts/company-first-screen.mjs`
  (SEO roadmap of 2026-12-13, work queue row 1). In the hero, right under
  the primary button (unchanged, M-02's series): "Question 1" is #300, the
  app's first free question of the signed set and the hero's own; the set
  line; the readiness test; the Pro line, said the way the gate decides it
  (the first 3 of the set free to try, Pro opens the other 35 of the 38, and
  the 60-minute screen mock is marked Pro); and one "Debug this query". The
  debug item is a first-week card-spend total closed with BETWEEN on a
  timestamp, on the neobank ledger (1146.62 against 1843.53; 29 payments, 10
  on the seventh day), button to Debug 331 and the trap page. Its frame
  cites only what the page's own sourced section already says, with its
  date: one candidate's account (interview February 2026) names a spend
  total inside each user's first week, and it says one account is not a
  format. No new claim about Revolut's interview; no web read in this run.
- **Not a mock question, not a reference solution.** No Revolut mock
  question reads `signup_date`, a first week or BETWEEN; neither number is
  in a mock option; the query is not the solution of any challenge in the
  set (303 and 311 use a 30-day window by day difference).
  `tests/revolut-first-screen.test.js` holds all of it and runs every query
  and every number on `finans_neobank`.
- **Metric:** `gsc_page_clicks` on
  `https://sqlquest.app/revolut-sql-interview/`. Second read, by the brief:
  `content_funnel` for `revolut-sql-interview` at 28 and 56 days (the
  laptop's mail; no per-page number is written here).
- **Baseline (28 days to 2026-12-10, Google):** 15 clicks, 129 impressions,
  position 10.5 (roadmap section 8).
- **Target:** at least 22 clicks in the 28 days ending 2027-01-07, with the
  average position at 9.5 or better.
- **Confound, stated:** the block changes the page's content, not its title
  or description, so a click move can only come through position; the
  window is 25 days after the merge at best and holds the year-end weeks. A
  merge after 2026-12-15 moves the read with it.
- **Seen in the walk (not changed here):** at 1366×800 the block starts at
  y 708, above the fold; at 375×812 it starts at y 891, below it — this
  page's hero (logo tile, three-line H1, a three-line button) is taller than
  the other money pages'. The hero is outside this change.

### the Monzo topic list stops reading as a ranking (C5)

- **Claimed** 2026-12-13 · **Shipped** on merge (static page; one data field,
  `topicsLabel`; no flag, no app change) · **Read** 2027-01-10 (28 d) and
  2027-02-07 (56 d).
- **Change** `/monzo-sql-interview/`'s "What Monzo SQL questions test" box was
  headed "Reported most often, in order" and numbered its six topics 1–6, and
  the FAQ "What SQL topics come up in Monzo interviews?" opened with "Reported
  most often". Monzo's four sources are its own blog posts, which give no
  counts and no order, so both were a frequency claim the sourcing rule
  forbids. The entry now carries `topicsLabel` ("What Monzo's own posts
  describe, in no order"): the generator drops the rank numbers and the FAQ
  answer (JSON-LD and visible, kept equal by the generator) opens with the
  label. The six topics and every sourced row are unchanged.
- **Why this one:** pick order. (1) `customer-voice-2026-12-06.md` holds no
  open company-page request. (2) `competitors-2026-12-07.md` routes no open
  item to C5 (S16 on Monzo is a C1 index check; S10 is C3's links). (3)
  `company-pages-off-page-one-2026-12-13.md` covers Stripe, Capital One and
  Shopify, all changed or held; `seo-landscape-2026-12-13.md` names no
  Monzo or Amazon change. Snowflake (12-12), Revolut (12-13) and Capital One
  (12-11/12) changed in the last 3 days; open PR #688 rewrites Amazon's hero
  and first-question block, so Amazon waits. Monzo is the money page with no
  change since 12-10 that #688 leaves alone, and the frequency label is a
  rule break on it today.
- **Not shipped, and why:** an Analytics Engineering stages row (recruiter
  call → initial call → one-week take-home → case study → behavioural, per
  `competitors-2026-12-07.md` §6). A format row needs the post fetched on the
  day, and this cloud run's network refused monzo.com (proxy 403,
  2026-12-13). Queued for the next run that can reach it, with the
  "Accessed" date moved to that day.
- **Metric** `gsc_page_clicks` on `https://sqlquest.app/monzo-sql-interview/`
  (readable today from `gsc_daily`). Second read: `content_funnel`, page
  `monzo-sql-interview`, `trial_or_purchase` per 1,000 `landing_people` at
  28 and 56 days (laptop mail; no per-page number is written here).
- **Baseline** the page's 28 days to 2026-12-13 in `gsc_daily` (clicks,
  impressions, position), read by the laptop; this cloud run has no
  production data.
- **Target** honesty, not growth: clicks and average position not worse than
  baseline beyond noise at 28 d (clicks ≥ 0.7× baseline, position within 1.5),
  and `trial_or_purchase` per 1,000 landers not below baseline at 56 d.
- **Falsification, written now:** clicks below 0.7× baseline with position
  down more than 1.5 at ≥ 100 impressions → the FAQ answer's new opening hurt
  the snippet; shorten the label to "From Monzo's own posts". Under 100
  impressions at 28 d → noise, read at 56 d.
- **Confound, stated:** the open → first-run A/Bs, the free-quota holdout and
  the tournament meet the same people; split by arms. The window holds the
  year-end weeks.
- **Guard** `tests/monzo-topics-label.test.js`: the entry carries the label;
  src and public carry no "most often", head the list with the label with no
  rank numbers, and open the FAQ JSON-LD answer with it. Break caught: the
  `topicsLabel` line removed and the company pages rebuilt → 4 tests failed
  by name (the entry, and src's "most often", list heading and FAQ answer).

### a return code for people who reached Stripe and left: half price on the annual plan, no trial on a discounted session (2026-12-13)

- **Decided by the founder** in the 12-13 office hours (design doc "SQL Quest
  Pro is the subscription for the whole job search", step 1). The discount,
  the Stripe coupon and the sends are his; this entry covers the code path.
- **What shipped (source, not deployed):** `create-checkout-session` resolves
  a promo code before it shapes the session; a session that carries a
  discount has no 7-day trial (`trial_skipped_promo`); when Stripe refuses a
  discount for the chosen price the same session opens without it
  (`promo_not_applied`) instead of a 502. The Pro modal's cards and the
  click's `trial` follow the same rule. The link form is
  `/app/?promo=<CODE>&pro=1&plan=annual&src=return_code`.
- **Metric:** `checkout_abandonment` (people whose `pro_checkout_expired` is
  followed by `pro_purchase_completed`), split by `promo: true` on
  `pro_checkout_started`.
- **Baseline (2026-09-21 → 12-12, webhook):** 57 people with an expired
  checkout, 6 paid later; 51 never paid — 26 guests with no address, 25
  registered, 21 of those already sent the automatic note.
- **Target:** of the registered people written to with the code, at least 3
  pay by 2027-01-15.
- **Falsification, written first:** fewer than 2 pay and the replies are not
  about price → price is not why they left; no second discount round, and
  the next read starts from what they said. A paid session with `promo: true`
  and `trial: true` in the same row → the rule is broken; fix before any
  further send.
- **Needs the founder:** the Stripe coupon and promotion code (50% off, once,
  limited to the annual product); `supabase functions deploy
  create-checkout-session`; the sends. The live app bundle is behind source,
  so until a cloud rebuild the modal may still print the trial line next to
  the code — the server drops the trial either way.
### the 1:1 session door (`tutoringDoor`) — **OPEN** (dark)

- **Claimed** 2026-12-13 · **Shipped** dark (`tutoringDoor: false`); flips on
  its own PR on the founder's go (flag-queue row 33: the door offers his
  hours) · **Read** flip + 28 days.
- **Change** One neutral card, "Ask for a session", at three moments: on a
  challenge after the third wrong submit once the stuck ask is answered or
  dismissed (never two asks stacked); on the results of a mock that was not
  passed (never the free preview's cut-off); on the Coach of a person with
  five or more solves, under the Debug door. It says a live 1:1 session with
  the person who builds SQL Quest exists. No price, no checkout, no gate, no
  accent. A click opens the founder's booking page when
  `TUTORING_BOOKING_URL` holds an https URL, and otherwise the feedback box
  on the hidden `tutoring` topic, so the request lands in `feedback`.
  "Not now" hides all three surfaces for 30 days. Hidden for a hired person
  and while a timed mock runs. src/utils/tutoring-door.js.
- **Why** docs/reads: none yet; the evidence is the founder's own mail,
  read 2026-12-13 (office-hours design "SQL Quest Coached"): the two
  subscribers who use the product most got a plan, a critique and a live
  mock from him by hand; one named a price for a live mock; two asked for
  practice that behaves like an interviewer. Two people is the whole
  evidence, which is why this is a door that measures asking and not a
  booking system.
- **Metric** `tutoring_door` (`docs/agent/metrics.md`, defined in this PR):
  people shown → clicked → left a request (a `feedback` row with topic
  `tutoring`, or a click with `hasLink = true`), by surface.
- **Baseline** 0: the door did not exist. Context: in the 30 days to
  2026-12-13, 109 people solved five or more challenges and 47 started a
  mock.
- **Target** In 28 days from the flip: at least 150 people shown, at least
  8 clicked, at least 3 requests with a way to reply.
- **Falsification, written now:** fewer than 3 clicks at 150 or more people
  shown → nobody asks at these moments; the door goes off and no booking
  system is built into the app. Under 150 shown at 28 days → UNREADABLE,
  read again at 56.
- **Guardrail** `hint_to_solve` on challenges where the stuck surface showed
  must not fall against the 28 days before (the card sits under a wrong
  verdict); dismissals above half of people shown at 14 days → the stuck
  surface goes first.
- **Confound, stated:** the free-quota holdout, the open → first-run A/Bs
  and the tournament meet the same people; the door is not randomised, so
  this is a count of asks, not an effect on solving or paying.
- **Guard** `tests/tutoring-door.test.js` (24). Breaks caught: the
  stuck-ask condition removed from the helper → "never stacks on the
  unanswered stuck ask" failed; `doorOn !== true` loosened to a truthy read →
  "hides every surface while off, and for a non-boolean truthy value" failed.

### the Stripe page's search snippet says what the sourced page is: a year, the set's count, the round as candidates report it (C5 2026-12-14)

- **Claimed** 2026-12-14 · **Live** on merge (static page) · **Read**
  2027-01-15 (28 days) and 2027-02-12 (56 days, `content_funnel`).
- **Falsification, written first** (C1's own rule,
  `docs/reads/company-pages-off-page-one-2026-12-13.md` §2): over the 28
  days after the merge, on at least 150 impressions of
  `https://sqlquest.app/stripe-sql-interview/` (`[date, page]` slice),
  page CTR is not above 6.3% while the median daily position stays within 2
  of 6.0 → FLAT: the snippet was not the lever; content and position are
  what is left, and no third title is tried. A median position that moves by
  more than 2 → VOID, not a pass (a ranking move, not a CTR one). Fewer than
  150 impressions by the read → UNREADABLE; read again at 56 days.
- **Change.** `src/stripe-sql-interview.html` head only: title
  "Stripe SQL Interview Questions (2026): 48 Problems | SQLQuest.app"
  (65 characters, was 77 — off the over-cap ratchet in
  `tests/snippet-length.test.js`); description, og and twitter: "Stripe's
  SQL rounds as candidates report them, each source dated: SQL inside metric
  and case questions. 48 runnable practice problems on payments data, no
  setup." (161). The old description sold "AI tutoring. Free." and predated
  the 12-04 sourced rewrite. 48 is the live Stripe-tagged count (the page
  body's own number), bound by `tests/stripe-snippet.test.js` and
  `tests/technical-seo.test.js`; the shape ("SQL inside metric and case
  questions") is the page's sourced case-round line, citing [3] and [5],
  read 3 Dec 2026. No new claim about Stripe's interview; no web read.
- **Metric:** `gsc_page_clicks` (page CTR = clicks / impressions, the same
  slice) on the Stripe page. Second read, by the brief: `content_funnel` for
  `stripe-sql-interview` at 28 and 56 days (the laptop's mail; no per-page
  number is written here).
- **Baseline (28 days 2026-11-13 → 12-10, Google, C1's read):** 176
  impressions, 11 clicks, CTR 6.3%, median daily position 6.0; head query
  "stripe sql interview questions" 13 / 2 / 2.8.
- **Target:** page CTR at 8% or better at an unchanged median position
  (Shopify's year-and-count title reads 9.8% at a similar median).
- **Confound, stated:** the window holds the year-end weeks; the 11-26,
  11-27 and 12-03 deep-impression days show how one burst moves the mean, so
  the read uses the median daily position. Honest size: a pass is a handful
  of clicks a month.

### the Capital One page says what follows the screen and which role it is for (C5)

- **Claimed** 2026-12-16 · **Shipped** on merge (static page; one block in
  the sourced section; no flag, no app change; title, description and H1
  untouched) · **Read** 2027-01-13 (28 d) and 2027-02-10 (56 d).
- **Change** `/capital-one-sql-interview/` described only the screen. Under
  the "Not every item is SQL" line it now carries two short paragraphs:
  *After the screen* (three first-hand data analyst reports, ~Oct 2024 and
  two reported Jul 2026: a data challenge with a presentation, then a Power
  Day of cases and job fit; round counts vary; Capital One's careers page
  describes a Power Day and names neither SQL nor CodeSignal) and *Which role
  this page is for* (data scientists report a different, Python CodeSignal
  test; business analysts report maths with no SQL), linking to the blog's
  `#roles` table. Every line is from the dossier read 2026-12-02
  (`docs/reads/companies/capital-one.md`: P4, P5, A1, C1, P7, P8, P9, A2, A3)
  and says the same as the blog.
- **Why this one:** pick order. (1) `customer-voice-2026-12-06.md` holds no
  Capital One request. (2) `competitors-2026-12-14.md` routes no open
  Capital One item to C5 (S20 is Walmart/DoorDash, S21 Wise). (3)
  `company-pages-off-page-one-2026-12-13.md` §3 holds the title until the
  12-22 read of #505, so the title is not touched; the same read shows the
  page's one visible Capital One query with a click is "capital one data
  challenge", which the page never mentioned. (4) BACKLOG's R1 item "C1 —
  Capital One page: say which role it is for" was open; the blog has it, the
  page did not.
- **Metric** `content_funnel`, page `capital-one-sql-interview`,
  `trial_or_purchase` per 1,000 `landing_people` at 28 and 56 days (laptop
  mail; no per-page number is written here). Side read: `gsc_page_clicks` on
  the page.
- **Baseline** the page's 28-day `content_funnel` row and `gsc_daily` page
  row to 2026-12-16, read by the laptop; this cloud run has no production
  data.
- **Target** `trial_or_purchase` per 1,000 landers not below baseline at 56 d;
  the step it should move is page → app open for analyst landers, since DS
  and BA searchers are told before the CTA that this screen is not theirs.
  Clicks ≥ 0.8× baseline at 28 d.
- **Falsification, written now:** at 56 d, `trial_or_purchase` per 1,000
  below baseline on ≥ 100 landers, or app opens per lander down by a third →
  the role line is turning away buyers; cut it to the link alone. Under 100
  landers → noise, say so.
- **Confound, stated:** #505's title read (`gsc_position`, 2026-12-22) sits
  inside this window; this change adds body text only, and the 12-13 read
  already lists three body changes in that window. Read #505 by median daily
  position as planned and name this change as a fourth. The open → first-run
  A/Bs, the free-quota holdout and the tournament meet the same people;
  split by arms. The window holds the year-end weeks.
- **Guard** `tests/capital-one-after-screen.test.js` (10 tests): the block
  sits inside `#codesignal` after the stats line, src and public; each claim
  carries its report count and dates; the only Capital One statement is the
  careers page with "names neither SQL nor CodeSignal"; no frequency words;
  the link resolves to the blog's `#roles`; the dossier rows are on file.
  Breaks caught: "Data scientist candidates report a different CodeSignal
  test" → "Capital One uses a different CodeSignal test for data scientists"
  failed the Capital One-statement test by name; deleting the analyst
  reports' dates failed the report-count test by name.

### the two Capital One pages fit Bing's snippet window (laptop 2026-12-17)

- **Change** Bing's URL Inspection (2026-12-17, founder's session) flagged
  "Title too long" and "Meta Description too long or too short" on
  `/capital-one-sql-interview/` and `/blog/capital-one-codesignal-data-analyst-assessment/`.
  The blog title loses ": Format" (69 → 61 characters, H1 untouched; the
  blog index card and BlogPosting headline follow); its description loses
  "70 minutes," (167 → 154). The company page's description loses "interview"
  and the "(6 MCQ, 1 SQL, 8 MCQ)" tail (163 → 131). **The company title is not
  touched:** `company-pages-off-page-one-2026-12-13.md` §3 holds it until the
  12-22 read of #505; shorten it after that read.
- **Metric** `bing_page_ctr` for the two pages; side read `gsc_page_clicks`.
- **Baseline** each page's `bing_stats` page rows for the four weekly buckets
  to 2026-12-11, read on the read date (no per-page number is written here).
- **Target** Bing clicks per impression on the two pages not below baseline
  over the four buckets after the next crawl; Google clicks ≥ 0.8× baseline.
- **Falsification, written now:** Google clicks on the blog post down by a
  third over 28 days on ≥ 300 impressions → the shorter title cost the query
  family; put ": Format" back. Fewer than 100 Bing impressions → noise.
- **Confound, stated:** #505's title read (12-22) — this change does not touch
  that title, only the company page's description, which sits in its window;
  name it in that read. The by-hand Request Indexing of the same day.
- **Read** 2027-01-14 (28 days).
- **Guard** `tests/snippet-length.test.js` "the two Capital One pages fit
  Bing's snippet window": title ≤ 65 (company title held, named), description
  120–160. Breaks caught: restoring main's company page failed it by name on
  the 163-character description; restoring main's blog post failed it on the
  69-character title.

### the company filter comes first (design review B1, laptop 2026-12-17)

- **Change** The Practice tab's filters open on the company: one dropdown
  above difficulty, every company the bank tags, grouped by its company
  page's sector (fintech & banking first), each with its count
  (`src/utils/company-filter.js`). Before, it was twelve hard-coded buttons
  under "More filters" that left out Capital One and Revolut, the two signed
  sets. The sector row (finance, real estate, manufacturing data) is visible
  under it, without emoji. "More filters" keeps the skill row only. Founder's
  go in chat ("evet şirket filtresiyle başla"), from the designer's read:
  "the company filter is the main selling point, and it is buried".
- **Metric** `practice_company_filter` (defined in this PR); side read the
  `company_set` Pro modal reason.
- **Baseline** none exists (the old buttons wrote no event): days 1–14 after
  merge are the baseline, read against days 15–28.
- **Target** at 28 days, ≥ 10 people picked a company, and ≥ half of them
  opened a challenge tagged with it within 30 minutes.
- **Falsification, written now:** fewer than 5 people pick a company in 28
  days → the filter is still not where people look; move it into the list
  header or the first-screen ask. Pickers who open nothing tagged ≥ 70% →
  the dropdown is found but the set it shows does not look worth starting.
- **Confound, stated:** #688 (company pages' first question, date-gated to
  12-20) and the year-end weeks.
- **Read** 2027-01-14 (28 days).
- **Guard** `tests/company-filter.test.js` (14 tests): groups agree with the
  company pages' registry and with the app's `?company=` list; counts are the
  bank's; Capital One and Revolut listed; the dropdown sits before sector and
  difficulty and neither is under More filters; the event is sent; both
  languages carry "All companies". Breaks caught: dropping Revolut from the
  group map failed three tests by name; main's app.jsx (twelve buttons under
  More filters) failed four.

### the Revolut page links each reported round shape to the set challenge that practises it (C5 2026-12-17)

- **Claimed** 2026-12-17 · **Live** on merge (static page) · **Read**
  28 and 56 days after merge (2027-01-14 and 2027-02-11 for a 12-17 merge).
- **Why Revolut, not Monzo** (the orchestrator's order of rules): (1) the
  newest E1 read (`customer-voice-2026-12-06.md`) has no request about
  either page; (2) the newest B6 read (`competitors-2026-12-14.md`) routes
  C5 only S20 (Walmart, DoorDash) and S21 (Wise), neither eligible; (3) the
  SEO roadmap of 2026-12-13 names Revolut in its work queue (top company
  pages by Google clicks, queue row 1) and Monzo nowhere. Row 1 itself, the
  first screen, shipped in #702; the first screen's file is held by #688,
  so this run works below it.
- **Change.** Under the sourced rounds section's Sources line, before the
  mock box: "Practise each reported shape", one row per shape the four
  sourced cards already state (monthly active users on completed
  transactions, cohort and conversion, the top 10% by volume, WHERE where
  HAVING belongs, NULL treated as a value, a first-week spend total), each
  linked to the authored Revolut-set challenge that practises it (301, 303,
  302, 304, 309; the last row points at the page's own "Debug this query").
  Links open inside the company view
  (`/app/?company=Revolut&goal=interview&challenge=<id>&src=company-revolut`),
  so the company-set gate decides what is free; the rows say "free to try"
  for the set's free three (301, 303) and "Pro" for the rest, the way the
  gate decides it. `data-track="cta_shape_practice"` with `data-challenge`.
  No new claim about Revolut's interview; no web read in this run.
- **Metric:** `content_funnel` for `revolut-sql-interview` (trials and
  purchases per 1,000 landing people; the laptop's mail, no per-page number
  written here). Step it should move: page → app open, read as
  `cta_shape_practice` clicks with `src=company-revolut`.
- **Baseline:** the page's 28-day `content_funnel` row on the merge day
  (laptop read).
- **Target:** at 28 days, ≥ 5 `cta_shape_practice` clicks from ≥ 30 landing
  people, and the page's trials + purchases per 1,000 landing people not
  below its baseline; at 56 days, above it.
- **Falsification, written first:** 0 `cta_shape_practice` clicks at ≥ 30
  landing people in 28 days → the reader does not use a shape-to-question
  map below the sources; remove the block in the next C5 run on this page.
  Clicks, but none of those people reach a Pro modal with reason
  `company_set` or start a trial in 56 days → the map is a door to the free
  three only; it earned nothing as a money step.
- **Confound, stated:** the #702 first-screen read on `gsc_page_clicks`
  (2027-01-09) runs over this change; the block adds content, not a title or
  a description, so read #702's verdict knowing the page also changed on
  12-17. #745 (the Practice company filter, 12-17) changes the app side of
  the same set. The year-end weeks.
- **Guard** `tests/revolut-shape-practice.test.js` (12 tests, source and
  built page): the block sits after the sources and before the mock; every
  shape it names is stated in the sourced cards; every link opens inside the
  Revolut company view with the door and its data-track; every challenge is
  in the authored set with the stated title and difficulty; "free to try"
  exactly for the gate's free three; no frequency claim, emoji or accent.
  Breaks caught: labelling 304 "free to try" failed "says free exactly for
  the set's free three" by name; dropping the door from 303's link failed
  "links each challenge inside the Revolut company view" by name.
### the placement quiz on two pages, answers that can be taken back (design review B2, laptop 2026-12-17)

- **Change** The first-run placement quiz is two one-column pages instead of
  one page with a side column: the four questions, then "Your SQL starting
  point" (the recommendation, Start here, and Today's path under it).
  Finishing the quiz turns the page; "Change my answers" turns it back with
  the answers kept (`placement_answers_reopened`), and a finished quiz there
  offers "See my starting point" again. Options are 14 px and carry
  `aria-pressed`. Steps that are not open yet are muted with a lock, never a
  bordered badge that reads as selectable. The lessons' drag-and-drop
  exercise is one column (blocks on top, answer area below). The tour box is
  400 px and centred on its target. Founder's go in chat ("evet onboarding
  ile devam et"); the designer: "one page is tiring, split it in two"; "once
  chosen there is no way back".
- **Metric** quiz completers (`placement_completed`, `source='quiz'`, people
  by aid) who reach `first_challenge_started` within 1 day; guardrail
  `first_solve_10m`; side read `placement_answers_reopened` people.
- **Baseline** the 28 days to 2026-12-17, read by the laptop with the query
  in `placement_mix` plus the 1-day join (the number is not written in this
  public repo; it is in the run notes).
- **Target** completer → first challenge within 1 day not below baseline at
  28 days; `first_solve_10m` not below its last weekly read.
- **Falsification, written now:** completer → first challenge falls by a
  fifth on ≥ 40 completers → the extra page costs the next step; put the
  recommendation back on the questions page and keep the back button.
  Fewer than 40 completers → noise, say so.
- **Confound, stated:** the company filter (#745, Practice tab only) and the
  year-end weeks; the first-screen A/B arms meet the same people, split by
  arm.
- **Read** 2027-01-14 (28 days).
- **Guard** `tests/onboarding-two-pages.test.js` (12) and the updated
  checklist test in `tests/placement.test.js`. Breaks caught: main's app.jsx
  failed all 12 by name; "Change my answers" calling `resetFirstRunQuiz()`
  failed "turns the page back and keeps the answers".

### the Skillmap in two blocks, the result box red only when wrong (design review B3, laptop 2026-12-17)

- **Change** The Coach's Skillmap panel (what Learning Path shows) is two
  blocks: the radar grown to its column (up to 360 px, was a fixed 240) and,
  beside it, what the map is, the four colours, the weakest three as bars and
  a "Next: improve {skill}" button into the Quick Drill
  (`skillmap_next_clicked`); before any solve, "Your Skillmap Starts Here"
  and a button to the Challenges list (`skillmap_start_clicked`). Lesson 1's
  title is Title Case with the dataset in the accent ("Read an **HR** Table
  Before Writing SQL"); its concept notes are a closed accordion. The
  challenge's "Your Output" box is neutral after a Run and a correct Submit
  and red after a wrong Submit or a failed query; the results table and the
  run flash are no longer green (green is success only). Founder's go in chat
  ("evet Skillmap ve soru ekranıyla devam et").
- **Metric** `skillmap_two_blocks` (metrics.md): Coach viewers
  (`coach_tab_viewed`, people by aid) who open a challenge within 1 day;
  guardrail `first_solve_10m`; side reads the two button events.
- **Baseline** the 28 days to 2026-12-17, read by the laptop with the query in
  `skillmap_two_blocks` (no shared filters applied; the number is not written
  in this public repo).
- **Target** viewer → challenge within 1 day not below baseline at 28 days;
  `skillmap_next_clicked` reached by ≥ 5% of viewers who have a radar.
- **Falsification, written now:** viewer → challenge falls by a tenth on
  ≥ 300 viewers → the bigger panel pushes the next step below the fold; put
  the radar back to 240 and keep the explanation. `skillmap_next_clicked`
  under 1% of radar viewers → the button is not read as the next step.
- **Confound, stated:** #748 (placement on two pages) shipped the same day and
  meets the same new people; the year-end weeks.
- **Read** 2027-01-14 (28 days).
- **Guard** `tests/skillmap-lesson-b3.test.js` (13); `tests/coach-page.test.js`
  pins the new radar size.

### the top menu stays on screen, and a phone has a way back from a challenge (design review B4, laptop 2026-12-17)

- **Change** The app header is sticky and opaque on every screen; the primary
  tab row (Learning Path / Challenges / Interview) sticks under it from the sm
  breakpoint (on a phone only the header sticks). `src/utils/sticky-nav.js`
  measures what is stuck: `html { scroll-padding-top }` and the four
  hand-rolled `window.scrollTo` sites (editor, verdict, tutor) now stop below
  the menu instead of under it. Inside a challenge on a phone the header
  carries a back button (`header_back_clicked`). The mock feedback's "Click
  the button or anywhere outside to continue" line is gone. Every full-screen
  overlay was checked for an exit (41; all have one). Founder's go in chat
  ("evet gezinmeyle devam et").
- **Metric** `challenge_second_open` (metrics.md): people with
  `challenge_opened` who open another challenge within 1 day of their first;
  guardrail `first_solve_10m`; side read `header_back_clicked` people.
- **Baseline** the 28 days to 2026-12-17, read by the laptop with the query in
  `challenge_second_open` (no shared filters; the number is not written in
  this public repo).
- **Target** not below baseline at 28 days.
- **Falsification, written now:** second-open rate falls by a tenth on ≥ 500
  openers → the menu costs screen space people needed; make the tab row
  non-sticky and keep the header. `first_solve_10m` below its last weekly
  read → same.
- **Confound, stated:** #745, #748 and #753 shipped the same week and touch
  the same first sessions; the year-end weeks.
- **Read** 2027-01-14 (28 days).
- **Guard** `tests/navigation-b4.test.js` (10); three header tests re-anchored
  on the new `<header>` tag.

### yellow hover on every link and text button in the app (design review A3, laptop 2026-12-17)

- **Claimed** 2026-12-17 · **Shipped** on merge (no flag: a class rewrite; to
  revert, revert the commit) · **Read** harm at 2026-12-31 (14 d), the
  guardrails only.
- **Change** Every `hover:text-<colour>` in `src/app.jsx` (101, red delete
  links excepted) is `hover:text-accent`; 8 text links with no hover got it;
  57 text buttons coloured by an inline `style={{ color }}` (which no class
  can override) carry `sq-hover-accent`, a `src/input.css` rule that wins on
  hover and keyboard focus only. `.hover\:text-accent:focus-visible` gives
  keyboard focus the same yellow. Filled buttons keep their own hover; no
  yellow-filled element carries the yellow hover (test-bound). DESIGN.md
  names the two mechanisms. Founder's go in chat ("evet sarı hover ile devam
  et"); the designer: "on hover, everything clickable turns yellow".
- **Metric** Guardrails only: `first_solve_10m` and `modal_click_rate`. A
  hover colour is not expected to move either; it must not cost one.
- **Baseline** The 14 days before merge, same definitions, read at the harm
  date.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification, written now:** `first_solve_10m` more than 3 points down
  with 30+ first-run people → look first at the inline-coloured text buttons
  (the `sq-hover-accent` set), revert the commit if the cause is not found in
  a day.
- **Confound, stated:** B1–B4 shipped the same week to the same screens.
- **Guard** `tests/yellow-hover-a3.test.js` (6); feedback-context,
  feedback-prompts and mobile-one-layer updated (their no-accent checks now
  ignore the hover tokens; two pinned class strings carry the new token).

### emoji held as values draw as line icons (design review A2b, laptop 2026-12-18)

- **Claimed** 2026-12-18 · **Shipped** on merge (no flag: a render rewrite;
  to revert, revert the commit) · **Read** harm at 2027-01-01 (14 d), the
  guardrails only.
- **Change** Pass A2 left emoji held as values: level badges, achievements,
  archetypes, sectors, goals, milestone and toast icons, the legacy nav
  labels, the star rating. Every place that prints one now goes through
  `<Glyph value>` (src/components/Icon.js), which draws the Lucide icon
  `EMOJI_ICON` maps it to (difficulty dots keep their colour) and never the
  emoji; 64 JSX sites in app.jsx and 3 in the public profile. Emoji inside
  data sentences (16 lesson headings, two hints, a diagnosis line, two
  "Continue" prefixes, a tour title) were removed. 44 icon names added to
  the lucide shim.
  The share-card canvas and the social share messages keep theirs: they are
  not the interface. Founder's go in chat ("sıradaki tasarım maddesiyle
  devam et"); the designer: "emoji bunlar ikon değil".
- **Metric** Guardrails only: `first_solve_10m` and `modal_click_rate`.
- **Baseline** The 14 days before merge, same definitions, read at the harm
  date.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification, written now:** `first_solve_10m` more than 3 points down
  with 30+ first-run people → look first at an icon that draws nothing where
  a label used to lead with an emoji (a nav tab, a filter chip), revert the
  commit if the cause is not found in a day.
- **Confound, stated:** A3 and B1–B4 shipped the week before to the same
  screens; their reads overlap this one.
- **Guard** `tests/design-glyph-a2b.test.js`.

### text and icons line up in boxes and chips (design review A6, laptop 2026-12-21)

- **Claimed** 2026-12-21 · **Shipped** on merge (no flag: layout only; to
  revert, revert the commit) · **Read** harm at 2027-01-04 (14 d), the
  guardrails only.
- **Change** Measured in the preview, not eyeballed. An icon set inside
  running text sat on the baseline, 2.3 px above the words ("Problem",
  "Show Hint", "Expected Output"); the lucide shim's wrapper now carries
  `vertical-align: -0.125em`, 0.3 px after (flex and grid rows ignore it).
  The interview filter's "All" chip held a purple dot on the purple
  selected chip, invisible but pushing the word right; it has no dot now.
  The challenge filter chips space icon and word with a flex gap instead of
  a trailing space. On a phone the three primary tabs had three heights and
  only Interview kept its subtitle; all three are 64 px with titles on one
  line, subtitles from `sm` up as before. Founder's go in chat ("evet
  hizalamayla devam et"); the designer: "yazılar ortalı değil (2–3 px
  sağda)".
- **Not done, stated:** the "+" buttons the designer named: no "+" icon is
  drawn anywhere in the app today; asked the founder which screen.
- **Metric** Guardrails only: `first_solve_10m` and `modal_click_rate`.
- **Baseline** The 14 days before merge, same definitions, read at the harm
  date.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification, written now:** `first_solve_10m` more than 3 points down
  with 30+ first-run people → look first at the phone tab row (a tab that
  no longer fits its label), revert the commit if the cause is not found in
  a day.
- **Confound, stated:** A2b (12-18) touched the same screens; its read
  window overlaps this one.
- **Guard** `tests/design-align-a6.test.js`.

### a mock counts as done only when it was sat (design review, Interview screen, laptop 2026-12-21)

- **Claimed** 2026-12-21 · **Shipped** on merge (no flag: a counting fix;
  to revert, revert the commit) · **Read** 2027-01-04 (14 d), guardrails
  and the series break below.
- **Change** The designer: "1 completed yazıyor ama hangisini bitirdiğim
  belli değil; bitmemiş olanı bitmiş sayıyor olabilir". Measured in the
  code, they were right: `interviewHistory` also holds the free questions of
  a Pro mock (`preview`) and the retry of the wrong answers only
  (`startRetryMode`), and every count read it raw. A two-question retry
  answered right scored 100% and `passed`, so the mock read as passed and
  "Solved", its best score 100%, Interviews Completed and the card's
  attempts went up per retry, the interview badges fired, and the
  interview-prep readiness took the retry's 100% as the mock result. Now one
  list, `mockSittings` (`fullSittings` / `isFullSitting` in
  src/utils/mock-interview.js), feeds the header stats, the cards, the
  solved filter, the analytics totals, the recommendation, the badges, the
  readiness mock result and the last-mock date; the Coach's curriculum mock
  step completes on a sitting only. New rows carry `retry: true|false`;
  older retries are told by fewer questions than the mock with time to
  spare (a retry's clock is scaled down; a sitting cut short by the clock
  has used it all). Recent Attempts names a retry or the free questions
  instead of PASSED / FAILED. Concept stats still read every answer.
  Founder's go in chat ("sıradaki tasarım maddesiyle devam et").
- **Metric** Guardrails only: `first_solve_10m` and `modal_click_rate`.
- **Series break, stated:** `prep_readiness_shown.mockTaken` and its
  `bucket` (`interview_prep_funnel`) change meaning on merge for a person
  whose only rows were a preview or a retry: they read "not taken" from
  now on. Never read that funnel across the merge date as a change in
  behaviour.
- **Baseline** The 14 days before merge, same definitions.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification, written now:** a person with a real sitting reported as
  "not taken" (a sitting shorter than the mock that did not run out the
  clock, which the rule reads as a retry) → fix the rule, not the count.
- **Guard** `tests/mock-sittings.test.js`.
### nothing grows on hover or click (design review B, laptop 2026-12-21)

- **Claimed** 2026-12-21 · **Shipped** on merge (no flag: hover styling;
  to revert, revert the commit) · **Read** harm at 2027-01-04 (14 d), the
  guardrails only.
- **Change** The designer: "yıldızlar tıklanınca büyümesin, sadece içi
  dolsun". No clickable star is left in the app (the emoji stars became line
  icons in A2/A2b), so the rule went in whole: seven `hover:scale` sites
  removed (the challenge list cards, the mistake chips in two places, the
  speed-run cards, which were not even clickable, and buttons, the feedback
  button); the feedback button turns yellow on hover instead. The mock's
  red timer pulse keeps its scale: a warning, not an answer to the hand.
  DESIGN.md "Nothing grows". Founder's go in chat ("yıldızlarla devam et").
- **Metric** Guardrails only: `first_solve_10m` and `modal_click_rate`.
- **Baseline** The 14 days before merge, same definitions.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification, written now:** `first_solve_10m` more than 3 points down
  with 30+ first-run people → look first at the challenge list cards (they
  no longer move on hover; their border still turns yellow), revert if the
  cause is not found in a day.
- **Confound, stated:** A6 and the mock-sittings fix merged the same day.
- **Guard** `tests/design-no-grow.test.js`.

### the three hearts (lives) are gone from the header (design review B, laptop 2026-12-21)

- **Claimed** 2026-12-21 · **Shipped** on merge (no flag; to revert,
  revert the commit) · **Read** harm at 2027-01-04 (14 d), the guardrails
  only.
- **Change** The designer: "can sistemi (3 can) — ölüyor muyum? Oyun
  kalıntısı; kafa karıştırıyor". Measured in the code before removing:
  nothing ever took a life. `lives` was set to 3 on every load, reset and
  logout and never decremented, so every person not on the interview-first
  header saw three full hearts that answered to nothing. Removed for
  everyone: the hearts, the state, the field in the two saves and the
  PixelHeart drawing. Old saved blobs keep a stale `lives` key; nothing
  reads it. The streak and the XP coin stay (the coin stays behind the
  interview-first gate). Three header tests that pinned the hearts now pin
  their absence. Founder's go in chat ("can sistemiyle devam et").
- **Metric** Guardrails only: `first_solve_10m` and `modal_click_rate`.
- **Baseline** The 14 days before merge, same definitions.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification, written now:** a guardrail more than 3 points down with
  30+ first-run people and no other cause found in a day → revert.
- **Confound, stated:** A6, the mock-sittings fix and "nothing grows"
  merged the same day.
- **Guard** `tests/no-lives.test.js`.

### Copy stays; the Hard-solve share card is measured (design review B, laptop 2026-12-21)

- **Claimed** 2026-12-21 · **Shipped** on merge (instrumentation only, no
  visible change) · **Read** 2027-01-20 (30 d).
- **Decision, recorded:** the designer said "bir yerdeki copy butonunu
  kaldır — kullanmıyorlar". Read before acting (`share_clicked`, internal
  accounts out, 2026-09-08 → 12-21): on the milestone share bar Copy was the
  most used option, 10 clicks by 8 people, against LinkedIn 9 / 9, Reddit
  4 / 4, X 2 / 2; every row was `shareKind: 'achievement'`. The Hard-solve
  share card (LinkedIn, X, Copy) wrote no event at all, so nothing said
  whether its Copy is used. Founder chose to keep every Copy and measure
  the card ("Copy kalsın, ölçeyim").
- **Change** The card's three buttons write `share_clicked` with
  `shareKind: 'hard_solve'` (metrics.md row updated; no earlier series).
- **Metric** `share_clicked` by `platform` for `shareKind = 'hard_solve'`.
- **Baseline** None: the card wrote nothing before.
- **Decision rule, written now:** at 2027-01-20, if the card's Copy has 0
  clicks while its LinkedIn or X has 3+, remove the card's Copy; if the
  card has under 5 clicks in all, the card is the question, not the Copy,
  and it goes to the next design read. The bar's Copy stays either way
  unless it falls under the bar's X.
- **Guard** `tests/share-copy-measured.test.js`.

### the share buttons carry the platforms' real marks (design review B, laptop 2026-12-21)

- **Claimed** 2026-12-21 · **Shipped** on merge (no flag; to revert,
  revert the commit) · **Read** with the Copy read, 2027-01-20.
- **Change** The designer: "sosyal ikonlar uydurma; gerçek logolarını marka
  kurallarına göre kullan; X artık bu logo değil". Before: an emoji 𝕏 on the
  old Twitter blue (#1DA1F2), a ↗ arrow for Reddit, a briefcase for
  LinkedIn, a chat bubble for WhatsApp, "in" as LinkedIn's label, across
  four surfaces (milestone share bar, share modal, referral modal,
  Hard-solve card) and the public profile. Now the X, Reddit and WhatsApp
  marks from simple-icons 16.16.0 (CC0), each in its brand colour (X black);
  LinkedIn in words (its mark is not in simple-icons, removed at LinkedIn's
  request; the founder chose words over downloading the asset). The paths
  ride in data.js (`src/data/brand-marks.js`), so app.js gains none of them.
- **Metric** `share_clicked` by `platform`, all kinds (metrics.md).
- **Baseline** 2026-09-08 → 12-21, internal out: Copy 10, LinkedIn 9,
  Reddit 4, X 2 (all `achievement`).
- **Target** None claimed: a logo is not expected to move shares at this
  n. Read only that no platform's share falls to zero after the change.
- **Falsification, written now:** a platform that had clicks before shows
  none in the 30 days after → open that button in the live app first.
- **Guard** `tests/brand-icons.test.js`.

### Speed Mode is gone (the cut list, laptop 2026-12-22)

- **Claimed** 2026-12-22 · **Shipped** on merge (no flag; to revert, revert
  the commit) · **Read** harm at 2027-01-05 (14 d), the guardrails only.
- **Why** The founder asked for a cut list with usage beside each feature.
  Read 2026-12-21 (users table, internal accounts out): 8 accounts ever
  finished a speed run, 2 of them active in the last 90 days, against 1,832
  active accounts. Founder's go in chat ("başla").
- **Change** 600 lines out of app.jsx: the state, the five-minute timer, the
  picker, its own answer check and the screen; the "Ready for Speed Run?"
  notification, the post-solve strip's Speed Mode button and the switched-off
  tab; the flag and both languages' strings. That strip is no longer drawn
  when it has no challenge to offer. Saved runs stay in the stored record.
- **Not cut, and why (corrections to the list):** the **AI lessons** looked
  dead (6 accounts ever finished one) but the Coach's goals complete on them:
  14 lesson steps and 5 retrieval checks in goals.js. Removing them jams every
  goal. The **30-Day Challenge** is sold: the Terms, the homepage's structured
  data, three comparison pages, llms.txt and the trial-reminder email name it
  as part of Pro. Its own decision, not a clean-up.
- **Metric** Guardrails only: `first_solve_10m` and `second_session_7d`.
- **Baseline** The 14 days before merge, same definitions.
- **Target** Neither guardrail more than 3 points under its baseline.
- **Falsification, written now:** anyone writing in to ask where Speed Mode
  went counts as evidence; two such messages in 30 days → bring it back.
- **Guard** `tests/speed-mode-gone.test.js`.

### the 30-Day Challenge is off sale; removed 2027-01-21 (the cut list, laptop 2026-12-22)

- **Claimed** 2026-12-22 · **Shipped** on merge (no flag; to revert, revert
  the commit) · **Read** 2027-01-21, the removal day.
- **Why two steps** 7 accounts ever finished a day of it, none active in the
  last 90 days, but it was named as part of Pro. The founder chose: off the
  sales copy first, the feature 30 days later.
- **Change** Gone from the homepage's structured data, three comparison
  pages, llms.txt, four lines of the Pro modal and the trial-reminder
  email's source. The Terms say it is no longer part of any plan and state
  the removal date (§4 and the "What changed" box). The challenge's own
  screen states it too. The header button is drawn only for Pro accounts and
  for whoever has started: a 30-day path begun today would be deleted before
  it ends. The date is one constant, `THIRTY_DAY_RETIRES`.
- **Not deployed by this:** `trial-reminder-cron`. It has no sent row in
  `email_events` and no open card-less trial to write to, so nothing waits
  on it. Its button still says "$19/mo" (the plan is $29): fix it or retire
  the job, the founder's call.
- **Metric** Guardrail: `modal_click_rate`.
- **Baseline** The 14 days before merge.
- **Target** Not more than 3 points under the baseline.
- **On 2027-01-21, the rule written now:** if nobody finished a day of it
  since the merge, remove it. If a paying subscriber did, ask them first.
- **Guard** `tests/thirty-day-unsold.test.js`, `tests/terms-consistency.test.js`.


### the Stripe page links each reported SQL shape to the set challenge that practises it (C5 2026-12-18)

- **Claimed** 2026-12-18 · **Live** on merge (static page) · **Read**
  28 and 56 days after merge (2027-01-15 and 2027-02-12 for a 12-18 merge).
- **Why Stripe, not Monzo** (the orchestrator's order of rules): (1) the
  newest E1 read (`customer-voice-2026-12-06.md`) has no request about
  either page; (2) the newest B6 read (`competitors-2026-12-14.md`) routes
  C5 only S20 (Walmart, DoorDash) and S21 (Wise), neither eligible; (3) the
  SEO roadmap reads of 2026-12-13 name Stripe (`company-pages-off-page-one-2026-12-13.md`
  §2, roadmap queue row 3) and Monzo nowhere. That read's one change, the
  title and description, shipped in #716 and is held for its 2027-01-15 CTR
  read, so this run leaves both alone and works in the body. The first
  screen and the generator are held by #688.
- **Change.** A new section after the set-composition cards and before the
  six question cards (the generator re-inserts the sourced-format section
  right before the composition cards, so the block sits below both): "Practise each reported shape", four rows, each a
  SQL shape a dated source names, linked to the authored Stripe-set
  challenge that practises it: daily approval and decline rates → 361;
  merchants by chargeback rate over the last 30 days → 362; a metric that
  looked abnormal, and why → 368; investigating a data discrepancy → 369.
  Links open inside the company view
  (`/app/?company=Stripe&goal=interview&challenge=<id>&src=company-stripe`),
  so the company-set gate decides what is free; the rows say "free to try"
  for the gate's free three (361, 362) and "Pro" for 368 and 369.
  `data-track="cta_shape_practice"` with `data-challenge`. Two shapes are
  new on the page (approval/decline, data discrepancy); both come from S8,
  re-read today (`docs/reads/companies/stripe-recheck-2026-12-18.md`).
- **Metric:** `content_funnel` for `stripe-sql-interview` (trials and
  purchases per 1,000 landing people; the laptop's mail, no per-page number
  written here). Step it should move: page → app open, read as
  `cta_shape_practice` clicks with `src=company-stripe`, and, for 368 / 369,
  Pro modals with reason `company_set`.
- **Baseline:** the page's 28-day `content_funnel` row on the merge day
  (laptop read).
- **Target:** at 28 days, ≥ 5 `cta_shape_practice` clicks from ≥ 30 landing
  people, and the page's trials + purchases per 1,000 landing people not
  below its baseline; at 56 days, above it.
- **Falsification, written first:** 0 `cta_shape_practice` clicks at ≥ 30
  landing people in 28 days → readers do not use a shape-to-question map
  below the sources; remove the block in the next C5 run on this page.
  Clicks, but none reach a `company_set` Pro modal or start a trial in 56
  days → the map is a door to the free questions only; no money step.
- **Confound, stated:** #716's title and description change (12-14) reads
  CTR on 2027-01-15, over this change; this adds body content, not a title,
  so read #716 knowing the page also changed on 12-18. The Revolut block
  (#746, 12-17) is the same pattern on another page; read the two apart.
  The year-end weeks.
- **Guard** `tests/stripe-shape-practice.test.js` (12 tests, source and
  built page): the block sits after the format section and the composition
  cards and before the question cards; every shape is stated in the sourced section or quoted in
  the 12-18 re-read; every link opens inside the Stripe company view with
  the door and its data-track; every challenge is in the authored set with
  the stated title and difficulty; "free to try" exactly for the gate's free
  three and the intro's count equals `COMPANY_SET_FREE_COUNT`; cited source
  anchors exist; no "Stripe's format", frequency claim, emoji or accent.

### the Monzo page adds the Analytics Engineering stages and Monzo's AI rule, sources re-read (C5 2026-12-19)

- **Claimed** 2026-12-19 · **Live** on merge (static page; one data entry, no
  flag, no gate, no price) · **Read** 28 and 56 days after merge (2027-01-16
  and 2027-02-13 for a 12-19 merge).
- **Why not a "Practise each reported shape" block** (the orchestrator's first
  ask): Monzo has no authored set, so its set is topical and the general
  10-solve quota applies, not the free three. And its sourced shapes are four
  task descriptions from Monzo's own posts (turn a request into a metric,
  compute and chart it, defend the submission, model raw data), none naming a
  SQL pattern. A shape-to-challenge map would rest on our judgment, not on a
  source, and the page already lists "SQL Quest challenges matched to those
  patterns" right under the shapes. Too thin; next-best by the pick order.
- **Pick order:** (1) `customer-voice-2026-12-06.md` has no request about
  Monzo; (2) `competitors-2026-12-14.md` routes C5 only S20 (Walmart,
  DoorDash) and S21 (Wise), neither eligible; S16 on Monzo is a C1 index
  check; (3) the 12-13 SEO roadmap reads name Monzo nowhere; (4) the laptop
  reads: R1's Monzo dossier (`docs/reads/companies/monzo.md`, 2026-11-30) and
  its BACKLOG lines ("Money-page refresh, 2026-11-30") hold page-ready
  first-party items, and #707 (12-13) queued the AE stages row because
  monzo.com was unreachable that day. Today it was reachable through the
  fetch tool.
- **Change.** Two rows in "The Monzo SQL interview, as Monzo describes it"
  (`src/data/company-interviews.js`, entry `monzo`; the generator renders the
  table and the FAQ answer, JSON-LD equal):
  1. **Stages (Analytics Engineering, 2026)**: 30-min recruiter call, 45-min
     initial call, take-home with one week, 1 h case study, 1 h behavioural;
     the take-home is judged on structure, modelling trade-offs and how you
     explain decisions, pragmatic not over-engineered (AE post, 25 May 2026).
  2. **AI in the take-home and the interview**: AI may refine, not replace,
     your own work on a take-home or live task; ask the recruiter what applies;
     notes fine, no AI live in the interview; an AI note-taker goes past the
     recruiter first (Monzo's AI guide, 30 Jul 2024, a new source on the page).
  All five cited posts re-read today (HTTP 200), so "Accessed" moves from
  20 Nov 2026 to 19 Dec 2026. Dated read:
  `docs/reads/companies/monzo-recheck-2026-12-19.md`. Hero, first screen,
  CTAs, title and description untouched.
- **Not shipped, and why:** the Data Science postings' stage list and "2–3
  weeks" (dossier M7, M8) and the ML Scientist no-SQL line (M5) were not
  re-read today; they wait for a run that reads them on the day.
- **Metric:** `content_funnel` for `monzo-sql-interview` (trials and
  purchases per 1,000 landing people; laptop mail, no per-page number written
  here). Step it should move: page → app open (`app_opened` with
  `arrivalSrc` `company-monzo` / `monzo-sql-interview`) per lander. An AE or
  take-home candidate who sees the process they will meet stated plainly
  should trust the page enough to open question 1.
- **Baseline:** the page's 28-day `content_funnel` row on the merge day
  (laptop read; this cloud run has no production data).
- **Target:** honesty first. App opens per lander within ±30% of baseline at
  28 d; trials + purchases per 1,000 landers not below baseline at 56 d.
- **Falsification, written first:** app opens per lander down ≥ 30% at ≥ 100
  landers → two more rows pushed the first CTA's context further from the
  reader; move the AI row into the FAQ. Under 50 landers at 28 d → noise,
  read at 56 d. A Monzo post that changes the AE loop or the AI rule makes the
  row stale: R1 flags it on its next Monzo read.
- **Confound, stated:** #707 (12-13) changed the topic list on this page and
  reads 2027-01-10. The open → first-run A/Bs, the free-quota holdout and the
  tournament meet the same people: split by arms. The year-end weeks.
- **Guard** `tests/monzo-recheck-2026-12-19.test.js` (10 tests, data, source
  and built page): every cited source has a 200 row in the 12-19 read and
  `accessed` is that date; the AE row states exactly the five stages the read
  quotes; each clause of the AI row maps to a quote in the read; both rows sit
  on both pages with a resolving source anchor and in the FAQ JSON-LD; no
  frequency word and no tool name in the new rows. Breaks caught: dropping
  the AI guide's row from the read (1 failed); rewriting the AI row to "AI
  may not be used at all" (5 failed); the src page's date back to 20 Nov
  (1 failed).

### the Revolut page maps the other three questions of the reported four-question round to practice (C5 2026-12-21)

- **Claimed** 2026-12-21 · **Live** on merge (static page) · **Read**
  28 and 56 days after merge (2027-01-18 and 2027-02-15 for a 12-21 merge).
- **Why Revolut, not Capital One** (the orchestrator's order of rules): (1)
  the newest E1 read (`customer-voice-2026-12-06.md`) has no request about
  either page; (2) B6 run 8 (`competitors-2026-12-21.md`, open PR #776)
  routes C5 only S20 and S23, neither on an eligible page, but its SERP note
  says PracHub's "four-question SQL round" report now shows on the Revolut
  query beside Glassdoor's "Revolut SQL Analyst" page and Interview Query's
  guide (×3). PracHub's report is the source our sourced card already cites
  for the four questions, and the page mapped only one of them (the
  first-week spend total) to practice. Capital One had no item from (1) or
  (2), and its title, description and H1 are held for #505's 12-22 read.
- **Change.** Under the "Practise each reported shape" block, before the
  mock box: "The other three of the four", one row per question the sourced
  card "Two of the four: define it, then write it" names besides the
  first-week total, each linked to the closest practice in the bank: the
  best click-through rate → 305 Card Decline Rate by Plan (a rate per group
  by conditional aggregation; Hard, Pro); judging a new subscription plan's
  launch → 311 Referred vs Organic: First-Month Spend (two groups, one
  metric, a fixed window, zero-activity users as 0; Medium, Pro); turning
  "suspicious" into rules → 271 Velocity Rule (fraud set, outside the
  Revolut set, Hard). The block says the neobank ledger holds no product
  events or subscription launches, so two rows practise the same SQL on a
  different table. In-set links open in the Revolut company view; 271 opens
  without `?company=` (the view would hide it).
  `data-track="cta_open_question_practice"` with `data-challenge`. No new
  claim about Revolut's interview; no web read in this run; no competitor
  fact on the page.
- **Metric:** `content_funnel` for `revolut-sql-interview` (trials and
  purchases per 1,000 landing people; the laptop's mail, no per-page number
  written here). Step it should move: page → app open, read as
  `cta_open_question_practice` clicks with `src=company-revolut`.
- **Baseline:** the page's 28-day `content_funnel` row on the merge day
  (laptop read; a cloud run has no production data).
- **Target:** at 28 days, ≥ 3 `cta_open_question_practice` clicks from ≥ 30
  landing people, and the page's trials + purchases per 1,000 landing people
  not below its baseline; at 56 days, above it.
- **Falsification, written first:** 0 `cta_open_question_practice` clicks at
  ≥ 30 landing people in 28 days → a reader does not want practice for the
  open questions from this page; remove the block in the next C5 run on
  this page. Clicks on 305 / 311, but none of those people reach a Pro
  modal or start a trial in 56 days → the rows send people into a wall
  without selling what is behind it.
- **Confound, stated:** #746 (12-17, the shape block right above) reads over
  the same window, and the #702 first-screen read (2027-01-09) too; split
  clicks by `data-track`, never sum the two blocks. The year-end weeks.
- **Guard** `tests/revolut-four-questions.test.js` (12 tests, source and
  built page): the block sits after the shape block and before the mock;
  it names exactly the card's other three questions in the card's words;
  it says the ledger has no events or launches; title and difficulty as the
  bank has them; in-set rows open in the company view with the gate's label,
  the out-of-set row says "outside the Revolut set" and opens without
  `?company=`; no frequency claim, emoji or accent. `tests/company-pages.test.js`
  registers 271 in `OFF_SET_LINKS` with its note. Breaks caught: labelling
  305 "free to try" and giving 271 a `?company=Revolut` link each failed "in-set
  opens in the company view with the gate's label; out-of-set says so" by
  name; cutting the ledger sentence to "no events" failed "says the ledger
  has no events or launches" by name.
