# The human scorecard — Friday 2026-12-11 (B2)

The Friday read of the five numbers on bot-filtered **people**, on the
exclusion block of `scripts/scorecard-weekly.sql` as committed (unchanged
since 11-27). Read-only Supabase MCP, read time 2026-12-11 ~09:20 UTC,
every window ending 2026-12-11 00:00 UTC. Aggregates only.

**The 12-04 Friday was not read** (B2 ran only the O2 day-23 row that
week). Its week, 11-27 → 12-03, is read here for the first time and is the
comparison column.

## The numbers

"This week" = first opens / events 2026-12-04 → 12-10. A 7-day metric's
"this week" is the cohort of 11-27 → 12-03 (runway closed 12-10 24:00).

| # | Number | This week | n | Previous week | n |
|---|---|---|---|---|---|
| 1 | `first_solve_10m` (new human openers, solve ≤ 10 min of first `app_opened`) | **22.2%** (45) | 203 (12-04 → 10) | 27.2% (50) | 184 (11-27 → 12-03) |
| 2 | `visitor_to_payer` (webhook first charges ÷ human visitors, 30 d) | **0.18%** (4 ÷ 2,276) | 30 d to 12-10 | 0.09% (2 ÷ 2,151) | 30 d to 12-03 |
| 3 | `hint_to_solve` (person-challenge with a wrong submit → that challenge solved ≤ 60 min) | **88.4%** (183) | 207 pairs, 60 people | 83.2% (153) | 184 pairs, 59 people |
| 4 | `second_session_7d` (another `app_opened` > 1 h and ≤ 7 d after the first) | **15.2%** (28) | 184 (cohort 11-27 → 12-03) | 14.6% (22) | 151 (cohort 11-20 → 26) |
| 5 | Active subscribers (Query 3) | **7** (3 monthly, 4 annual), MRR **$95.83**; 3 in a free trial; 1 lifetime grant outside MRR | snapshot 12-11 09:26Z | 4, $49.58 | 12-03 |
| T | 6+ distinct solves in 7 days | **12.0%** (22) | 184 (cohort 11-27 → 12-03) | 8.6% (13) | 151 (cohort 11-20 → 26) |

O2 columns, 30 d to 12-10: **4 payers** (US$236), **90 six-solvers** of 283
who solved one. The day-30 row and its two caveats are in
`docs/agent/objectives.md` ("Day 30").

## What it says (and does not)

- **Volume is up two weeks running; rates are flat.** New human openers
  151 → 184 → 203. None of the four rates moved beyond what n ≈ 200 allows.
- **`first_solve_10m` 27.2% → 22.2%.** Six of this week's 203 are the
  `baidu_app` crawler, which the block does not carry yet; on that rule the
  week is 45 / 197 = 22.8%. Still inside the 22–27% band of the last three
  weeks, above the 15.3% of 11-13 → 19.
- **6+ in 7 days back to 12.0%** after one week at 8.6%. The plan's
  baseline is 11.8%.
- **Money:** 4 first charges in 30 days on ~2,300 human visitors, the
  highest count this series has held. One is a trial conversion whose
  payer pressed "manage subscription" two minutes into the trial; one is a
  returning payer at the India price. Read the counts, not the rate.
- **Quota wall, 30 d to 12-10:** 44 people met the free-quota wall, 6
  clicked a plan, 3 started a trial, 0 have paid. Part of the population
  is in the quota holdout (`fqArm`), which this count does not split.

## Reproduction

- The 11-27 read's weeks, re-read today: `first_solve_10m` 36 / 151 and
  23 / 151 (was 23 / 150), `hint_to_solve` 77 / 105 and 116 / 141, human
  visitors 30 d to 11-26 2,091 (was 2,090). One late-linked person.
- The day-23 six-solver window (30 d to 12-03 11:19Z): 81 of 257, exact.
- A01 Query 1 reproduced W42–W45 and W47 of the 11-27 block in every
  column except W47's return (7 → 8, the runway that was open); W46 moved
  by one person.

## Not read in this run

- A01 Query 2 (source, country, landing page) and Query 5 (segments).
- Step 4b, the homepage usage line (`scripts/usage-line.sql`): the last
  read is 11-28, and `tests/usage-line.test.js` fails a line more than 21
  days older than the newest read. It needs its own page PR.
- Ledger claims past their read date: #663 (12-10) wrote the verdicts that
  were due; this run did not re-list the ledger.
- The Stripe dashboard. Subscriber states are `users.data` plus webhook
  rows.
