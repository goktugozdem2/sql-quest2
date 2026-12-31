# BACKLOG — ranked by impact (audit of 2026-10-06)

Concrete issues found in the repo and the production data, highest impact
first. Each line says what is wrong, the evidence, and where to start. The
work order is `docs/PLAN.md`; the founder's open feature list is
`docs/plans/backlog-2026-09-21.md`. Numbers were measured on the date above —
re-measure before acting on one.

## Open: rebuild-only commit for public/app.js.map (2026-12-12, #681)

`public/app.js.map` is stale since #681: a rebuild on main changes only its
`sourcesContent` for `src/utils/dialect-notes.js` (`app.js` is byte-identical).
#681 could not commit it — the 4.9 MB one-line diff is past the pre-push
scanner's limit. Ship it as its own rebuild-only commit (the #671 pattern);
never sweep it into an unrelated commit.

## Progress — the autonomous run from 2026-11-22

The founder's instruction (2026-11-22): keep developing without asking,
close the open items one by one, keep this file current. One item, one
branch, one PR. All of #77–#96 merged 2026-11-22 on the founder's "merge et hepsini";
main rebuilt clean, 2,709 tests, lint 0 errors. Each item below
carries its own **DONE** / **Status** line.

| # | item | PR | state |
|---|---|---|---|
| 6 | Capital One read + page | #77 | merged 11-22 |
| 11 | CDN pins + SRI | #78 | merged 11-22 |
| 28 | landing rows: crawler fingerprints | #79 | merged 11-22 |
| 19 | stale root copies | #80 | merged 11-22 |
| 22 | root notes → docs/archive | #81 | merged 11-22 |
| 14 | lint app.jsx (2 live ReferenceErrors) | #82 | merged 11-22 |
| 23 | build leaves the tree clean | #83 | merged 11-22 |
| — | overdue ledger reads (5) + this table | #84 | merged 11-22 |
| 10 | measure /app boot before splitting data.js | #85 | merged 11-22 |
| 12 | users_public readers | #84 | audited, no action |
| 9 | Google + Bing view (`search_weekly`) | #86 | merged 11-22 — founder applies the migration |
| 5 | tutor spend | #84 | volume read; dollars in the console (founder) |
| 20 | inline mirrors | — | already removed |
| 21 | lapsed-pro held until its copy is rewritten | #87 | merged 11-22 — founder deploys |
| 13 | resend-webhook signature, executed | #88 | merged 11-22 — founder deploys |
| 24 | CLAUDE.md: five sections to the archive | #89 | merged 11-22 |
| 13 | account-password, executed | #91 | merged 11-22 |
| 29 | (new) one SHA-256 for passwords | #91 | written up — founder's call |
| 17 | Quiz JSON-LD on question pages | — | closed, not doing (no rich result for SQL) |
| 15 | quota wall checked in a real browser (smoke) | #92 | merged 11-22 |
| — | `guest_resumed.solvedCount` was 0 on all 755 rows | #93 | merged 11-22 |
| — | syntax errors get the line that fixes them | #94 | merged 11-22 |
| idea 1 | quota wall headline says the trial | #95 | merged 11-22 |
| idea 3 | column mismatch gets one fix line | #96 | merged 11-22 |
| 8 | Google brand searches | #84 | read: demand, not ranking |
| — | P1 reads: diff panel FLAT, tutor HIT/MISS, picker MISS | #84 | written |
| — | `weakSkillNext` off (its falsification fired) | #90 | merged 11-22 |
| 16 | faq_open / scroll_depth | — | already fixed |
| 7 | Bing question pages | — | superseded by #72 |
| — | account ask at the 3rd solve (`signupAskAtThree`), ladder never asks twice | #98 | merged 11-22 |
| — | **first screen A/B over: challenge arm ships** (fs10 37.2% vs 15.5%, n 527/536) | #99 | merged 11-22 |
| — | deep link to a locked Hard → free Hard of the same kind (cold start) | #100 | merged 11-22 |
| — | Run / Submit on an empty editor run the starter (the first click was dead) | #101 | merged 11-22 |
| — | syntax / column errors get the one line that fixes them (`near "X"`, the missing column) | #94, #96 | merged 11-22 |
| — | quota wall headline says the trial ("Try Pro free for 7 days") | #95 | merged 11-22 |
| — | no tenth-solve ask in front of the quota wall (72% closed it in < 3 s) | #104 | merged 11-22 |
| — | ledger: tutor nudge HIT, guest continuity HIT/confounded, explain-approach MISS | #105 | merged 11-22 |
| — | "Explain your approach" box only on the live round | #106 | merged 11-22 |
| — | **monetization plan: 12 ranked ideas** (`docs/plans/monetization-ideas-2026-11-22.md`) | #107 | merged 11-22 |
| M-04 | "Try Pro free" in the header for free people with 3+ solves (`headerProButton`) | #108 | merged 11-22 |
| M-02 | company page hero names question 1 (32 pages) | #110 | merged 11-22 |
| M-06 | currency warning only on the Payment Link path (part 1; descriptor line waits on a receipt) | #111 | merged 11-22 |
| M-10 | last 48 h of a Stripe trial: date, price, what is left, Manage plan (`trialEndingLine`) | #112 | merged 11-22 |
| M-12 | quota wall names the person's company (`quotaWallCompany`) | #113 | merged 11-22 |
| M-07 | quota wall once a day, then inline — A/B by aid (`quotaWallInline`) | #114 | merged 11-22 |
| — | ledger: streak card (headline fired, split clears the card), access revoke HIT, users writes day-30 HIT | #109, #115 | merged 11-22 |

Founder decisions surfaced, not taken: the free quota's 10-09 rule fired
(2 < 3 → quota to 20) and was never asked; the session-token cut (item 1);
the Stripe endpoint's `setup_intent.setup_failed` subscription (item 2).

**Waiting on the founder (the session's permission classifier refuses
these to the agent):**
- `supabase functions deploy lapsed-pro resend-webhook` — the lapsed-pro
  hold (#87) and the constant-time Svix compare (#88) are merged but not
  live until deployed.
- `supabase db query --linked -f supabase/migrations/20261122100000_search_weekly_view.sql`,
  then the probe in `supabase/manual/20261122_search_weekly_view_probe.sql` (#86).
- The Anthropic console: this month's tutor spend against the $10 cap (item 5).
- Monetization items that need money, Stripe or deploys (plan doc, M-01/03/05/06 part 2/08/09/11): the day-7 charge fix (`stripe-webhook` deploy + `billingIssue` server-owned field + Smart Retries), the India one-time pass, the portal's cancellation reasons, the statement descriptor check from one receipt, annual-default trial, card-free trial, the expired-session recovery link.
- Stripe by hand: one mid-October trial may be paying two subscriptions (refund / dispute risk).
- Vercel Hobby build limit was hit on 11-22 ("retry in 24 hours"); merges #107–#115 deploy when it clears — check `/app.js` for `headerProButton` afterwards.

## Verdict follow-ups — B2, 2026-11-22 (each from a ledger verdict written today)

B2 builds none of these; each names the lane that owns it.

- **C1 — question pages: CTA above the description, schema below the fold.**
  Pre-written action of "question pages…" (falsification fired: 1.5%
  solved-one, 11 of 744 landers, vs 27.8% on `/sql-exercises/`). Read the
  Bing noindex claim (reads 2027-01-08) before shipping, so the two do not
  land in one window.
- **C1 — company pages: test the readiness block below the FAQ.** The
  company-template verdict's letter fired (9.6% < 25%), but its baseline was
  on another definition (same query before: 12.3%) — a test, not a settled
  fix.
- **B3 — tiebreakers in reference solutions, prompts that state the order.**
  The grader verdict (FLAT, falsification fired): tie rejections were rare;
  the next lever is content.
- **A2 — does the First 90 Days card render for a hired person?** One status
  set (10-19), zero `ticket_opened` rows ever.
- **B1 — `app_opened` per person halved (2.13 → 1.13) and
  `second_session_7d` fell to 6.9%.** Check whether #49 (10-08) changed what
  fires on a return visit before anyone reads retention (scorecard, 11-22).
  **Read 11-25 (`docs/reads/second-session-2026-11-25.md`): not the event.**
  Return-day coverage is flat at 82–89% across 10-08; returns themselves
  fell, from the 09-26 flag batch on, inside the same doors. Baseline
  restated 18.7% under today's crawler filter. Open question moves to
  product: which 09-26 change cost the return.
- **B1 — three events that never fire:** `pro_modal_shown {reason:
  'email_link'}` (0 rows ever, though 80 activated notes went out),
  `cta_practice_validate_ai_sql_*` and `editorial_claudequest_click` (0 rows,
  14 app opens from that page).

## Content QA findings — Q1, 2026-11-22 (docs/reads/content-qa-2026-11-22.md)

D1 (challenge 323's example range) is fixed in #167. These are the author
lanes' calls:

- **DONE 2026-11-23: Easy cards that need a window function (D2).** The
  orchestrator decided it (#222, `orchestrator-decisions.md`): 320 and 321
  stay Easy as window on-ramps. Q1's check 5 now allows one Easy shape, a
  single window function over one table (PARTITION BY / ORDER BY only, no
  frame, CTE, subquery or join). Reverse rule: if either card's solve-through
  is more than 15 points below the Easy median on 2026-12-20, relabel both
  Medium.
- **B3 — on-ramp cards hand over the method and the query (D3).** Spot-checking
  the Chime set: the hints of 172, 174, 289 and 291 contain the query or most
  of it, and the prompts of 172 (LAG), 275 (strftime), 289 and 291 (CTE /
  LEFT JOIN / COALESCE) name the method. This is the 168–179 on-ramp and
  275–299 card-analytics style, and it conflicts with check 6 and with the
  company-page card rule. Start by counting the cards whose hint parses as
  SQL. Then decide, per set, whether the method text moves behind
  `practiceNote` the way the Capital One prompts did on 2026-09-19.
- **C1 — the rollup page's engine table has no dated read (D4).** PostgreSQL,
  SQL Server, Oracle, Snowflake, MySQL WITH ROLLUP and SQLite have no
  `docs/reads/` file. Fetch the vendor docs from the laptop, write the read,
  and cite it in `src/data/sql-rollup.js`.

## Routed by C7, question mining — 2026-11-22 (docs/reads/questions-2026-11-22.md)

- **C6: UPDATE with values from another table** (UPDATE … FROM in SQLite 3.33+, the correlated-subquery form, and MySQL's / SQL Server's spellings). Seven threads in run 1's sources (Quora, sqlite.org forum). Challenges 180–185 practise DML, but no page explains it. This is C6's DML item #1; the read has the links.
- **B3/C6 practice gap: a consecutive-calendar-day streak.** The window tutorial now works it on `logins` (5-day streaks for customers 4 and 8, the March-6 double login, the month boundary). No challenge asks it: challenge 68 is a ≤7-day-gap streak on orders, a different shape. One Medium/Hard challenge on `logins` with DISTINCT as the trap.
- **Q1/C1: hard-coded count on the window tutorial.** "SQL Quest has 68 window-function-specific challenges" and the related link "68 window function challenges" are literal numbers that `tests/site-counts.test.js` doesn't bind. Re-measure, then move them to a helper or drop the number. Left alone in the C7 PR because it isn't a question answer.
## Routed by C7, question mining — 2026-11-23 (docs/reads/questions-2026-11-23.md)

C6 backlog (missing topics, no page owns them):
- **C6 (2026-11-24): the DDL/DML guide page, next week's budget.** 325-329 and 355-359 (10 state-graded challenges) still have no guide or hub door, so `topic_funnel` cannot read them. Step (b) was deferred on 11-24 because the site-wide 3-new-pages week was spent (/sql-interview-prep-plan/, /sql-mock-interview/, /sql-debugging-practice/). First C6 run from 2026-11-30 with budget room: one guide, every statement run in a test, links to 325 first with `src=topic-ddl-dml`. 357 is also the practice question for C7's "UPDATE with values from another table" line above.
- **C1 (2026-11-24): link /sql-not-in-null/ to challenge 356.** 356 is the NOT IN trap as a DELETE (two guest orders with no `customer_id`). The trap page's related links can point at it through the generator (`src/data/sql-patterns.js`), with `src=pattern-sql-not-in-null`.
- **C6: SQLite vs PostgreSQL dates — a translation guide.** `date_trunc('month', ts)` ↔ `strftime('%Y-%m-01', ts)`, `EXTRACT` ↔ `strftime('%Y')`, `generate_series` ↔ a recursive date list, `interval` ↔ date modifiers, and month arithmetic (SQLite's `date('2023-01-31', '+1 month')` overflows into March; PostgreSQL clamps to the month's end). Four threads in run 2's sources (sqlite.org forum, HN). Today the only coverage is one sentence on `/sql-cheat-sheet/` and the dialect table in the app (`src/utils/dialect-notes.js`), which lists format strings, not the month-end trap. Our users practise on SQLite and interview on PostgreSQL or Snowflake, so this is the page that bridges the two. Every query needs a test on both shapes of result; run the PostgreSQL side by hand or say it was not run.
- **B3/C6 practice gap: a date spine.** No challenge in the bank asks for a report that includes days with zero rows (the only recursive challenges walk an org chart or a chargeback chain). `/blog/recursive-cte-explained/#missing-days` now works it on `logins` (March 8–9, the `COUNT(*)` trap). One Medium on `logins` or `orders`: daily counts over a fixed range, graded on the zero days.

## Routed by C7, question mining — 2026-11-24 (docs/reads/questions-2026-11-24.md)

C6 backlog (missing topics, no page owns them):
- **C6: UPSERT — insert, or update if the row exists.** SQLite `INSERT … ON CONFLICT (…) DO UPDATE SET … = excluded.…` (3.24+) and `INSERT OR REPLACE` (which deletes and re-inserts, so unlisted columns reset), PostgreSQL's `ON CONFLICT`, MySQL's `ON DUPLICATE KEY UPDATE`, and `MERGE`. Six threads in run 3's sources (sqlite.org forum, HN). The bank has 0 UPSERT challenges (`docs/reads/topic-coverage-2026-11-22.md`), so it pairs with the DML item from run 1 (UPDATE with values from another table). Needs a table with a unique key; the shared-`db` DML grading finding in the coverage read applies.
- **C6: median and percentiles.** PostgreSQL `percentile_cont(0.5) WITHIN GROUP (ORDER BY x)`; SQLite has `median()` only when built with the percentile extension, so the portable answer is the window-function form (`ROW_NUMBER` and `COUNT(*) OVER ()`, average the middle one or two rows). Five threads in run 3's sources. Today `percentile_cont` is named on `/sql-interview-questions-data-analyst/` with no worked query. Test the window form on the bank's data and check whether sql.js in the app has `median()` before the page says either way.

## Routed by C7, question mining — 2026-11-25 (docs/reads/questions-2026-11-25.md)

No 7-day count this run: Reddit and Stack Overflow refused the search tool, the Stack Exchange and HN Algolia APIs had no route, and no thread in the reachable sources (Quora, HN, sqlite.org forum) is from the last 7 days. Counts are threads found, any date. No new missing topic; UPSERT and median/percentiles from run 3 sit in open PR #294.

- **C7 (next content run): the window tutorial's ROWS-vs-RANGE answer misleads on gappy dates.** Four threads ask why a "7-day" rolling sum is wrong when some days have no rows. `/blog/window-functions-tutorial/` says `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` "gives you exactly 7 rows" and "use ROWS unless…", in both the FAQ (JSON-LD and visible) and the callout. That holds only on a gap-free daily series. The answer on the existing page: aggregate to one row per day, then either `RANGE BETWEEN 6 PRECEDING AND CURRENT ROW` ordered by `julianday(day)` (SQLite 3.28+; PostgreSQL wants `RANGE BETWEEN INTERVAL '6 days' PRECEDING` on a date column) or a date spine LEFT JOINed first. Run every shown query in a test on `logins` or `orders` with a missing day, and check the FAQ schema still equals the visible FAQ.
- **C6 note: the date spine has a third reader.** The same cluster and the month-over-month zero-month case both need the calendar spine already routed on 2026-11-23 (C7) and in B3's calendar-spine item. Raise its priority; no new item.
- **Watch: single vs double quotes** (string literal vs identifier, SQLite's fallback that reads `"col"` as a string when no column matches). One thread; below the bar of 3.
- **Not routed: "CAST after the division is too late".** Seven threads on integer division; `/blog/sql-group-by-tutorial/` already answers "write 100.0", but not that `CAST(a / b AS REAL)` still truncates. That page is in open PR #278, so this waits for #278 to land.

## GEO gaps — G1, 2026-11-22 (docs/reads/geo-2026-11-22.md)

G1 builds none of these. Each one names the lane that owns it. Baseline:
- Perplexity named or cited us in 3 of the 5 prompts it answered; it named us in 1 (a sign-in wall stopped it after 5 of 15).
- 0 of 15 prompts in the search proxy's top 10.

- **C2 — a page for "SQL practice with an AI tutor that explains my mistakes" (panel #8).** No page answers it, and neither console shows a matching query. The search proxy gives the slot to DataCamp's blog and academic papers. On the 2026-09-06 panel this was the family we won (4/4). The page shows the diagnosis on a real wrong query; `/vs-chatgpt/` already holds the rules for claims about AI.
- **BUILT 2026-11-22 (C2, branch `seo/prep-plan-and-mock-pages`): /sql-mock-interview/.** ~~**C2 — a general "timed SQL mock interview" page (panel #11).**~~ The mocks sit inside the Capital One and Revolut pages. dbSyntax, DataDriven and Exponent each have a dedicated page in the top 10. Say "Pro" and the free general mock, as the homepage FAQ does.
- **BUILT 2026-11-22 (C2, branch `seo/prep-plan-and-mock-pages`): /sql-interview-prep-plan/.** ~~**C2 — a general 2-week SQL interview plan (panel #13).**~~ Only the Amazon page has one. The top 10 is Exponent, Coursera, datadriven.io and LearnSQL.
- **C2 — a Turkish interview-prep page (panel #15).** `/turkce-sql-ogren/` is a learn-SQL page. The Turkish top 10 is DataCamp TR, Guru99 TR and Techcareer.
- **C2 — `/meta-sql-interview/` ranks 20.1 on "meta sql interview questions" (GSC, 14 imp, 28 d; panel #10).** Fix the page's answer-first summary before building anything new.
- **C3 — third-party lists cited for panel prompts that do not name us.** Each was checked on 2026-11-22.
  - The lists: boot.dev best-sql-practice-sites (#1, #2), prepshotz best-sites and datalemur-alternatives (#1, #2), unchaindata best-sql-practice-sites (#1, #2), onjob.io sql-practice-sites (#1), tensortonic datalemur- and stratascratch-alternatives (#4, #5), analyticsinsight's 2026 top 10 (#2).
  - What C3 does: drafts only, behind the founder. A correction or suggestion note to each list's author, with facts from llms.txt.
  - The only list that names us is thequerylab.com, so it needs no note.
- **C3 — alternativeto.net lists DataLemur's alternatives (cited for #4) and does not list SQL Quest.** It is a user-submitted directory. C3 drafts the listing text; the founder submits it.

**G1, 2026-11-25 (docs/reads/geo-weekly-2026-11-25.md).** Perplexity was not read: a sign-in wall on the first query. The search proxy had 1 of 15 in its top 10 (#8), on the wrong host. Google had 5 of 15, flat. `ai:*` landings were 100 people in 30 d (99 last week).
- **C1 — the 301 `sql-quest2.vercel.app` → `sqlquest.app` now costs a panel citation.** For #8 (AI tutor that explains mistakes), the search proxy cites `sql-quest2.vercel.app/llms.txt` and names SQL Quest from it. It is the week's only proxy hit, and it credits the duplicate host. `llms.txt` is plain text with no canonical, so only the host redirect fixes it. Same item as R1-3 / P4 below: check the Supabase Auth Site URL first.
- **C2 — the #8 AI-tutor page, re-raised.** It is still unbuilt. It is the one panel intent where a search summary names us unprompted, but the citation has no sqlquest.app page to land on. The proxy still shows no competitor page built for this intent (DataCamp blog, research prototypes).
- **C3 — two more #1 lists that omit us** (fetched 2026-11-25): analyticsinsight.net `/photo/best-sql-interview-preparation-platforms` and positioniseverything.net `/10-best-platforms-to-practice-sql-choose-by-your-goal/`. Drafts only, behind the founder.

**G1, 2026-12-02 (docs/reads/geo-weekly-2026-12-02.md).** The search proxy had 2 of 15 in its top 10 (#8, #14), both on `sql-quest2.vercel.app`, which has answered 301 since 11-26 (not yet re-crawled). Google had 5 of 15, flat. `ai:*` landings were 99 people in 30 d, 20 in 7 d. Perplexity is monthly.
- **C2 — the #8 AI-tutor page, third time.** The search summary still names SQL Quest first for it. Once re-crawled, the citation can only land on `sqlquest.app/llms.txt`, a text file. Under the 11-30 focus, build it only as a first-solve door: the page opens on a runnable wrong query and its diagnosis, and links into the app.
- **C3 — three new #1 list citations, not yet checked for us:** marktechpost.com `/2023/12/07/best-platforms-to-practice-sql/`, designgurus.io `/answers/detail/where-to-practice-sql-questions-for-interview`, positioniseverything.net `/6-platforms-to-practice-your-sql-skills/`. Fetch, check for "SQL Quest", and draft only behind the founder.

**G1, 2026-12-09 (docs/reads/geo-weekly-2026-12-09.md).** The search proxy had 2 of 15 (#8, #14), still on the Vercel host. Google had 5 of 15, flat. `ai:*` landings were 106 people in 30 d, and 41 in 7 d against 20.
- **C3 — the dev.to price line is now inside a panel answer.** For #8, the search summary that names SQL Quest first also cites the founder's dev.to post and repeats its "$19/month for unlimited AI tutor". It is the same item as `docs/reads/backlinks-2026-11.md` item 2, raised in priority: it is the only wrong fact about us in any panel answer. The founder edits it; C3 keeps the one-line replacement ready.
- **C3 — a new free competitor in #7:** egrosman1.github.io, a free, no-signup 135-question set aimed at analyst interviews. It is a GitHub Pages course, not a list, so there is nothing to draft. It is context for C2/B6.
- **B6 — SQL Noir is now in alternativeto's DataLemur list** (#4), next to LeetCode, HackerRank and InterviewBit. SQL Quest is still absent (the C3 listing draft of 11-22 stands).

## Company research — R1, 2026-11-22 (docs/reads/companies/)

R1 builds none of these; each names the lane that owns it. Dossiers:
`capital-one.md`, `revolut.md`, `stripe.md`, `wise.md`, `jpmorgan.md`;
batch 2: `plaid.md`, `ramp.md`, `morgan-stanley.md`; batch 3:
`goldman-sachs.md`, `amazon.md`, `snowflake.md`; coverage and queue in
`INDEX.md`.

- **C1 — Capital One page + blog: cite the vendor, tighten the count.**
  CodeSignal's own help page (support.codesignal.com article 4407377178647)
  describes the Data Analytics Assessment as 70 minutes, **14 quiz + 1
  coding**, CSV data in any tool. That is the shape candidates report for
  Capital One. The page's "around 14 to 15 questions … plus one or a few
  written SQL" can become "15 items: 14 multiple choice + 1 coding". Add the
  vendor as a source row, and say that it does not name Capital One. New and
  page-ready: the 200–600 score scale, no published cut-off, and two retakes
  in 180 days (article 4407377197847). This also answers the Bing query
  "does capital one codesignal allow sql?": any tool for the CSV questions;
  the coding question is done in the platform.
- **C1 — Capital One page: say which role it is for.** *Done on the page 2026-12-16 (C5; ledger "the Capital One page says what follows the screen and which role it is for").* Data scientists get a
  different CodeSignal: 4 Python/pandas tasks in 90 minutes (PracHub, interview
  Aug 2026, plus one aced.io report; medium). Capital One's own business
  analyst page describes cases, not a test (first-party). One line on the
  page stops DS and BA searchers from preparing for the wrong screen.
- **B3 — Capital One mock: 12 + 2 against the vendor's 14 + 1.** *Done 2026-12-12 (B3, founder's go; ledger "the Capital One mock follows the reported order"): 6 → 1 → 8, 15 items.*
  `capital-one-codesignal` runs 12 multiple choice + 2 written SQL. The
  vendor's assessment is 14 multiple choice + 1 coding. The 12 + 2 split was
  the founder's QA call on 2026-09-19, so changing it needs the founder's go.
  The page and the mock should at least not contradict the cited source.
- **C1 — Revolut page: second source, and two caveats.** Add PracHub's Data
  Analyst report (interview Feb 2026, published 2026-08-25): a four-question
  SQL technical screen after the HR call. With Interview Query, the round is
  now medium confidence. Also add Revolut's careers page (stage order:
  intro → coding challenges → technical → culture fit → team fit). Update
  "27 candidate reports" to Interview Query's current 30. Say that the live
  round's length disagrees inside one publisher (45 vs 60 min). Mark "top
  10%" and "MAU" as single-family; no second source confirms them.
- **C1 — Stripe page: from general to sourced.** Three dated candidate
  reports, Oct 2025 – Q4 2026, put live SQL in the Data Scientist and Data
  Analyst loops (high). The first round is a hiring-manager conversation with
  no coding (high). The DS loop has a one-week take-home: SQL or Python, a deck
  plus code (high that it exists; details from one report). These go in
  `SOURCED_FORMATS` or a template entry. The DA round's platform (HackerRank)
  and length (45 min) come from one report and must be worded as one
  candidate's account. Do not cite the "Stripe Candidate Recruiting Resource"
  Google Doc: it is engineering-only and its origin is unverified.
- **C1 — Wise page: one first-party row.** wise.jobs/analytics-case-study:
  the analyst take-home is returned within 7 days, about 2 hours suggested,
  no more than 3 hours. It is scored on analysis, problem solving and
  presentation, and names no SQL or tool. Other first-party lines: interviews
  default to Zoom, and AI use is allowed on the take-home if disclosed. **Do
  not state a "30-minute SQL interview"** (a Bing query asks for one). No
  source describes one; the 30-minute round on record is the recruiter/phone
  screen.
- **C1 — JPMorgan page: no change.** Nothing page-ready. Next step: a hand
  read in a browser of JPMorganChase's application PDF
  (`/content/dam/jpmorganchase/documents/careers/jpmc-ec-application-reflection.pdf`,
  over 10 MB, too large for the fetcher). Its search snippet names HireVue
  and HackerRank.
- **B3 — "define the metric, then query it" (no challenge has this form).**
  It is reported for Revolut (PracHub Feb 2026: success of a subscription
  launch; Interview Query: a new plan with no defined metric) and Stripe
  (S3: an abnormal metric; S8: choosing the metric was the hard part). That
  is 4 sources from 3 publishers. Every challenge in the bank states its
  metric. A two-step challenge on `finans_neobank` would fit: choose the
  metric that answers "did the premium tier launch work?", then compute it.
- **B3 — click-through rate from an event log.** Revolut, PracHub Feb 2026
  (low, one report): views and clicks per product, a ratio guarded against
  zero views, top 1. The bank has no event-log (view/click) table in any
  fintech dataset, and no CTR challenge.
- **B3 — combine fraud rules into one review list.** Revolut, PracHub
  Feb 2026 (low): write several rules, such as login country ≠ registration
  country or an amount or burst threshold, then flag the transactions with
  the rule that fired. Challenges 270–273 each teach one rule alone; none
  combines them.
- **B3 — reconcile two sources.** Find the rows missing on either side, and
  the matching keys whose amounts differ. Stripe data engineer (S10,
  synthesis) and JPMorgan analyst (J5, reconcile figures across reports):
  low–medium. No challenge does both-direction anti-join or full-outer
  reconciliation.
- Covered already, no B3 needed: completed spend within N days of sign-up
  (303, 311), chargeback rate per merchant (280), decline rate (305),
  top 10% by volume (302), MAU (301). The Stripe variants add a trailing
  30-day window and a per-day split; those are content edits to 280 and 305,
  not new shapes.
- **C1 — companies with demand and no page: none found.** About 60 large
  employers were checked in gsc_daily and bing_stats over 90 days; no
  interview-intent query turned up. GSC cannot see queries for pages we lack,
  so take C7's clusters instead and re-check monthly (`INDEX.md`).

### R1 batch 2, 2026-11-22: Plaid, Ramp, Morgan Stanley

- **C1 — Ramp page: wait for one more source, then make it sourced.** Two
  dated candidate sources from two publishers put a **live SQL round** in
  Ramp's loops (medium):
  - Interview Query, Data Analyst, interviewed Q4 2025 (offer): SQL with
    date wrangling and edge cases, after a take-home case presented to a
    panel.
  - DataDriven thread, analytics engineer, 2026-08-27: a live CodeSignal
    session, 8 SQL questions + 3 follow-ups.

  Do not state yet: the platform (one AE thread, possibly a Blind repost),
  the take-home or the "AI interview + one-hour assessment" (one report
  each). If C1 wants a line now, it can say that candidates for analyst and
  analytics-engineering roles report a live SQL round, citing both, and
  nothing more. Otherwise keep "no dated public source" until a third source
  is found. The postings' "SQL (preferably Redshift, Snowflake, BigQuery)"
  is a first-party fact about the job, usable in the topic sentence.
- **C1 — Plaid page: no change.** No candidate report was opened. The only
  facts are first-party job text: every data posting names SQL, with dbt
  for analytics engineering and DBT/Airflow/Redshift for data engineering.
  The page's "no dated public source" stays true.
- **C1 — Morgan Stanley page: no change.** The one opened SQL-test report
  (GfG, data engineer, 2021: a 2-hour HackerRank test with an SQL section)
  is too old and too single to state. The first-party video-interview line
  names no vendor. The data-analyst reports are on Glassdoor and Interview
  Query, both unreadable this run.
- **B3 — a calendar spine (fill the missing days) on a fintech dataset.**
  Ramp's DA report (Q4 2025, low) names date wrangling with edge cases as
  the hard part. The bank has date math, rolling windows (50, 319) and
  streaks, but no challenge builds a day-by-day series with zero-activity
  days (a recursive date CTE LEFT JOINed to activity). Only 44, 81 and 274
  use a recursive CTE, and none for dates. Fit: daily card spend per
  account on `finans_neobank` with gaps, then a trailing 7-day sum that
  counts the empty days.
- **B3 — rolling distinct active users (trailing 7 days, per day).** A
  Dataford snippet (not opened) names it for Ramp DA. PracHub's Ramp and
  Plaid templates (low) name trailing-window rates. Challenge 60 counts
  daily distinct actives and 50 smooths revenue, but none counts *distinct*
  users over a trailing window, which cannot be a window COUNT(DISTINCT) in
  SQLite. Low; build only if B3 has a slot.
- **B3 — success rate per counterparty over a trailing window.** Plaid
  (PracHub template, low): API-call success per institution over 7 days.
  The fintech datasets have no request/attempt log. The nearest is the
  decline rate (305). If built, put it on `finans_neobank` card
  authorisations (approve/decline per merchant, trailing 7 days).
- **B3 — "how many rows does this join return?" as a mock MCQ.** Morgan
  Stanley DE (GfG 2021, low): predict each join type's row count when the
  key repeats on both sides. Challenges 291/298 and `/sql-join-fan-out/`
  teach the fan-out by writing a query; no MCQ asks for the count. That is a
  mock-question edit, not a new challenge.
- Covered already, no B3 needed:
  - nth-highest and top-N per department (29, 48, 89, 163);
  - median without PERCENTILE (72; none on fintech data, a minor gap);
  - cohort retention (88, 303);
  - period-over-period (84, 126).
- Plaid's settlement reconciliation by currency (PracHub, low) joins the
  existing **"reconcile two sources"** B3 line above as a third report.

### Batch 3, 2026-11-22: Goldman Sachs, Amazon, Snowflake

Dossiers: `goldman-sachs.md`, `amazon.md`, `snowflake.md`.

- **C1: Amazon page, add Amazon's own BIE process.** Amazon's BIE
  interview-prep page (atoz.amazon, 301 from amazon.jobs `bie-interview-prep`;
  first-party, undated) names an **online assessment** with a SQL challenge,
  a "Working with SQL" part and a Work Styles survey, open for 7 days. It
  also names a 60-minute phone screen with a senior leader (SQL, technical,
  Leadership Principles), a loop of **five 55-minute interviews**, and four
  competencies: SQL and scripting, analytical problem solving,
  visualisation/metrics/reporting, and business acumen.
  `SOURCED_FORMATS.amazon` has no OA row and cites only Blind and Exponent
  for the stages. Add the first-party source and an OA row. "About five
  rounds … 45 minutes to an hour" can become "five interviews of 55 minutes
  (Amazon)". Keep the 75-minute phone-screen reports as candidate reports
  (Blind 2025; PracHub Sep 2026, where it ended at about 60).
- **C1: Amazon page, "three SQL problems in an hour" now has two reports.**
  These are the round reported to us (BIE, Oct 2026) and PracHub's Business
  Analyst screen (Jul 2026, published 2026-09-05: three SQL questions, a
  behavioural deep-dive and a business case). Medium, across two roles, so
  the row can say "two candidates in 2026" and name both roles. A dashboard
  design task (PracHub BIE, Sep 2026) matches Amazon's named visualisation
  competency. One line, medium.
- **C1: Amazon page sits at position 36–46** for "amazon interview questions
  on sql" (82 impressions / 90 days) and "amazon sql interview questions"
  (29). It has demand and no rank. Adding the first-party facts above is the
  content side; C1 owns the rest.
- **C1: Goldman page, say whose "Analyst" it is, and cite three reports.**
  Every readable report is an engineering-division **Analyst**, which is
  Goldman's corporate title, not the data-analyst role. That holds for
  GfG 2024 (on the page), GfG campus (last updated 2023-01-02) and
  lets-code.co.in Summer Analyst (interviews 2025-07-16). In all three, SQL
  comes inside live mixed rounds next to DSA problems, and the OA has no SQL
  (GfG ×2 + LinkJob). Fixes: the page's "Where SQL appears" row (one source
  today) can cite three; the description "the analyst process" should say
  engineering Analyst; and the page should say that no data-analyst report
  could be read. The Goldman page has 5 impressions in 28 days and no
  query, so this is accuracy, not traffic.
- **C1: Snowflake page, no interview-format section.** All 11 clicks in
  90 days came from dialect queries ("snowflake sql practice", position
  2.0). Snowflake's own hiring page covers engineering only and does not
  mention SQL, and every analyst or analytics-engineer report is on
  Glassdoor, Blind or Interview Query, which are unreadable. Keep the page
  dialect-first. Do not add "How the interview runs (sourced)" until an
  analyst report can be read. (Note: the title's "95 Runnable Challenges"
  is a count. Check it against the site-count helpers; that is C1's lane,
  not R1's.)
- **B3: effective-dated salary history.** Goldman (GfG 2024, medium with the
  September read): employees + salary history with start/end dates +
  departments. Find each active employee's current salary, then the top
  three departments by average. The `employees` dataset is one table with
  no history, so **no challenge picks "the row that is current" from a
  date range**. Fit: a new `salary_history` table, or account-tier history
  on `finans_neobank`.
- **B3: share threshold against a company benchmark, year over year.**
  Amazon BIE (PracHub, Sep 2026; low, one report): departments where more
  than half of employees beat their quarterly target but sales growth is
  below the company average. The pieces exist separately (30 YoY,
  108 above-average, 169 share), and nothing combines a conditional-
  aggregation share, a company-level CTE and YoY in one HAVING. There is no
  targets table.
- **B3: a bridge table and the fan-out it causes.** Two companies, low each.
  Amazon's follow-up asks about an employee in two departments. Snowflake's
  campus round (GfG 2023) asks for employees on at least one project and the
  department with the most active projects. No dataset has an
  employee–project or employee–department assignment table. Teach EXISTS
  vs JOIN (no duplicated employees) and count after dedupe. This joins the
  `/sql-join-fan-out/` trap.
- **B3: UNION with a source tag (the trap).** Goldman campus (GfG 2023,
  low): return the distinct rows of two tables with a column naming the
  source. Challenge 27 does UNION ALL with a source column, but no challenge
  shows that a tag added before UNION keeps the cross-table duplicates.
  Small; mock MCQ or a Medium.
- Covered already, no B3 needed: dedupe keep-one (183, 73); nth-highest
  (29, 89); earns more than manager (17, 149, 315); consecutive days (318,
  319); above department average (131, 171); running totals (24, 173).

### Batch 6, 2026-11-25: Netflix, Airbnb, NVIDIA, Anthropic

Dossiers: `netflix.md`, `airbnb.md`, `nvidia.md`, `anthropic.md`. All four
pages stay general; none clears "medium" for a SQL-round fact.

- **C1: "patterns X screens for" with no source — NVIDIA, Anthropic (and
  OpenAI, Plaid, Ramp, Morgan Stanley).** `<meta name="description">`,
  `og:description`, `twitter:description` and JSON-LD `Course.description`
  say what the company "screens for"; NVIDIA's hero adds "its interviews
  screen for exactly that", two lines above the page's own "no dated public
  source" box. Same fix as Tesla in #237: "Practice SQL on <kind of data>".
  `grep -l "screens for" src/*-sql-interview.html` lists 8 pages; Revolut
  and Wise are sourced pages, so check theirs against the dossier before
  changing anything.
- **C1: Netflix and Airbnb descriptions name roles no report covers.**
  Netflix says "data analyst and data engineer", Airbnb "data analyst and
  data scientist"; the readable reports are DS (Netflix) and DS + DE
  (Airbnb). Drop the role list or name the reported roles.
- **C1: Anthropic, one first-party dated line is page-ready.** Anthropic's
  candidate AI guidance (anthropic.com/candidate-ai-guidance, updated
  2025-07-10): take-homes and live interviews are done without AI unless
  Anthropic says otherwise. A FAQ line with the link and date; it is not a
  SQL-round claim, so the page stays general.
- **C1: the stale FAQ sentence "such as the Capital One page"** is still in
  17 `src/*-sql-interview.html` pages (grep 2026-11-25; 21 on 11-23).
- **B3: page dwell time with LEAD.** Airbnb DE onsite (PracHub, Sep 2026;
  low, one report): from a page-view log, time on each page = the next
  event's timestamp minus this one, per user. The bank's only LEAD item is
  47 (salaries); no item computes a duration from the next row. Fits any
  event dataset; teaches LEAD + the last-event NULL.
- **B3: "define the metric, then query it" gains a fifth source.** Airbnb
  Sr DS tech screen (PracHub, Aug 2026): a vague retention request, define
  which retention, then write it. Add to the existing line above (Revolut,
  Stripe).
- Covered already, no B3 needed: seven-day streaks (318, 319), top-N with
  ties (20, 23, 28), conversion rate (Order Funnel Conversion; mock CTR).

### Money-page refresh, 2026-11-30: Monzo, Revolut, Amazon

Dossiers: `monzo.md` (first), `revolut.md`, `amazon.md`. Wise and Stripe
are in #489 / #424 and were not touched.

- **C5 / C1 — Monzo page, four first-party lines.** (1) Monzo's AI rule
  (monzo.com blog, 2024-07-30, linked from the live DS postings): no AI live
  in the interview; on a take-home AI may "refine, not replace" your work, be
  transparent. (2) The live Data Science postings (Greenhouse, Nov 2026):
  recruiter → initial call → technical assessment → final interviews
  (business fit, case study, technical interview), about 2–3 weeks; say it
  beside the blog's version, which puts the technical interview in the
  screen. (3) ML Scientist loops have no SQL round (blog 2026-06-30). (4)
  The postings name "dbt and BigQuery SQL" as the stack — the take-home's
  tool stays unsourced.
- **C5 — Revolut page, one medium line.** Two 2026 candidate reports
  (PracHub Operations Manager, Jul 2026; aced.io Senior BizOps, Sep 2026)
  describe a week-long take-home with SQL on a fraud / financial-crime
  analysis after an aptitude test. Still open from 11-22: cite PracHub's Feb
  2026 DA report (R3) — the page cites none.
- **B3 — fraud rules: low → medium.** The "combine fraud rules into one
  review list" line above now has three independent reports (Revolut DA Feb
  2026, Ops Jul 2026, BizOps Sep 2026).
- **C1 / C5 — Amazon page.** "Three SQL problems in a round" now has three
  2026 reports (reported to us Oct; PracHub BA Jul; PracHub BIE Aug, A6) —
  high. "Alongside the SQL": three BIE reports describe visualisation
  questions (A4, A6, A7), not one. First-party: OA result in two business
  days, loop outcome in five. C5: A6's "can this filter move from WHERE to
  ON" is the `/sql-left-join-where-filter/` trap — link it.
- **B3 — two Amazon shapes, low (one report each, PracHub BIE onsite Oct
  2025):** share of users who logged in on mobile only, desktop only, or
  both (two login tables; full outer join or UNION + conditional
  aggregation), and hours worked per day from in/out badge events (pair
  events, bucket by day). The bank has neither.

### Money-page refresh, 2026-12-02: Capital One, Snowflake

Dossiers: `capital-one.md`, `snowflake.md` (both refreshed; 11-22 was the
first). Every Capital One line stays "as candidates report it" or "as the
vendor describes its own test" — never Capital One's own statement.

- **C5 / C1 — Capital One page: the format box can name the three parts.** *Done on the page 2026-12-11 (C5; ledger "the Capital One screen box names the three parts").*
  The box still says "around 14 to 15 questions … plus one or a few written
  SQL questions" and is dated "September 2026". CodeSignal's own documents
  (paper "Data Analytics Skills Evaluation Framework", published Aug 2021,
  and its technical brief, on discover.codesignal.com, read 12-02) describe
  the DAA as 70 minutes, 15 items in three parts: 6 quiz questions on one
  CSV table → **1 SQL coding task** (10–20 lines) → 8 quiz questions on 3–5
  CSV tables. A first-hand Capital One senior data-analyst report (PracHub,
  interview Oct 2025, published 2026-08-25) describes exactly that order.
  Cite the vendor with "does not name Capital One" and the report as one
  candidate's account; keep "Capital One does not publish the format". Do
  not state the report's point weights (one report).
- **C1 — Capital One page + blog: the dialect answer.** *Done on the page 2026-12-11 (C5); the blog post is not changed.* The CSV quiz items
  can be done in any tool (vendor; Blind Feb 2022). The one SQL task is
  "standard SQL"; the vendor's brief lists MySQL, PostgreSQL and Microsoft
  SQL. This answers the Bing query "does capital one codesignal allow
  sql?" as a FAQ line. The app runs SQLite; the existing dialect sentence
  (`src/utils/dialect-notes.js`) covers the gap.
- **C5 — Capital One page + blog: say that some items are statistics.** *Done on the page 2026-12-11 (C5); the blog post is not changed.*
  The vendor's third part includes t-tests and p-values; the Oct 2025
  candidate's last two items were confidence intervals. Our page, blog and
  mock are SQL only — say so in one line, so a candidate does not meet the
  stats items cold.
- **C5 — Capital One page: the mock's "proportion" sentence is now wrong.** *Done on the page 2026-12-11 (C5; ledger "the Capital One screen box names the three parts").*
  The page says the mock runs "in the proportion candidates describe — 12
  multiple-choice … then 2 written SQL"; the mock's description in
  `src/data/mock-interviews.js` says "in that proportion". The vendor and
  the Oct 2025 report say 14 + 1, with the SQL task in the middle. Fix the
  words now ("close to the reported shape: theirs is 14 quiz + 1 SQL, ours
  12 + 2"); changing the mock itself is the next line.
- **B3 / FOUNDER — the Capital One mock's split and order.** *Done 2026-12-12 (founder's go in chat: 6 quiz → 1 SQL → 8 quiz; one confidence-interval item last; the SQL task 30 of 176 points, its old share, not P3's triple — one report, low).* Ours was: 12 MCQ
  in 48 min, then 2 written SQL in 22. Reported: 6 quiz → 1 SQL → 8 quiz,
  the SQL item reported (once) as worth three quiz items, and a statistics
  item or two at the end. The 12 + 2 split was the founder's QA call
  (2026-09-19); a re-order or a stats item needs his go.
- **C1 — Capital One page: one line on what follows the screen.** Three
  first-hand DA reports (PracHub, two "reported Jul 2026", published
  2026-09-04; aced.io, interview ~Oct 2024) describe a data challenge with a
  presentation, then case interviews and a Power Day — high that it
  exists, round counts vary. Only one of them (P4 in the dossier) puts SQL inside a later
  interview, so the page's "Then the harder half: a 60-minute live-round
  mock" must stay framed as our practice, not as a reported round.
- **C1 — Capital One page: the role line is now high on both sides.** Data
  scientists: CodeSignal Data Science Assessment, 4 Python tasks in 90
  minutes (3 first-hand reports: Aug 2026, May 2026, ~May 2026). Business
  analysts: the online test is graph reading, percentages and maths, and
  three BA reports name no SQL (PracHub Jul 2026; aced.io ×2, 2026).
- **B3 — the best-fit range join (no challenge has it).** The vendor's own
  sample SQL task: each item goes into the smallest container that fits on
  every dimension, then count by container type — a join on inequalities,
  keep the best match per row, then group. R1 found no challenge that does
  this (21 and 26 join on inequalities for pairs). Write our own on
  `finans_fraud`, e.g. each transaction's tightest fee or risk band by
  amount bounds; never reuse CodeSignal's sample.
- **C5 — Snowflake first screen: drop "consecutive-day" from what the
  reports describe.** `scripts/company-first-screen.mjs` (the Snowflake
  mock note) says the Hard SQL Interview mock is "the closest we have to the
  ranking and consecutive-day shapes the reports describe". Read in full on
  12-02, DataDriven's consecutive-days query is its own "Snowflake-style"
  practice item, not one of its six candidate-reported questions (R1's
  11-22 count was wrong). Say "the ranking shape the reports describe" and
  keep the consecutive-days question as a fact about the mock;
  `tests/snowflake-first-screen.test.js` / `company-first-screen.test.js`
  may pin the sentence.
- **C1 — Snowflake page: one first-party FAQ line, the AI rule.** *Done
  by C5 2026-12-08 (agent/c5-2026-12-08-snowflake-ai-faq); "take-home" left
  out of the list, the company-pages format guard reads it as a format.*
  Snowflake's careers blog (published 2026-01-20): AI is fine for
  preparation, not permitted on application answers, written assessments,
  take-homes or technical exercises; coding interviews run without any
  coding or AI assistant, and one coding interview is held in person. Not
  a SQL-round claim, so the page stays general. Optional second line from
  Snowflake's own "Navigating the Data Slopes" (2025-01-01): a 30–45 min
  first screen, and assignments (a deck, a writing task, a small project)
  for some roles.
- **Snowflake — no format section, unchanged.** PracHub has 0 Snowflake
  data-analyst and 0 data-engineer reports; the one analyst report
  (aced.io, ~Jan 2024, not first-hand) is behavioural only; the one DS
  report (Oct 2025) is a live Streamlit build with SQL + Python — low.
  Interview Query 429 again.

### Money-page refresh, 2026-12-06: Stripe, Wise

Dossiers: `stripe.md`, `wise.md` (refreshed; 11-22 was the first), with two
dated counts-only posting snapshots, `stripe-postings-2026-12-06.md` and
`wise-postings-2026-12-06.md`. Monzo spot-checked: no change. A posting
count is a count of documents R1 read on a date, never a claim about how
often anything is asked.

- **C1 / C5 — Wise page: the dialect FAQ is out of date.** Wise's own
  postings name its warehouse: 3 of the 41 data and analytics postings open
  on wise.jobs on 2026-12-06 say "our warehouse is Snowflake", and 13 of 41
  name Snowflake (none names BigQuery, Redshift, PostgreSQL or Databricks).
  The page answers "We have no source for what Wise runs internally" at
  `src/wise-sql-interview.html:100` (FAQ JSON-LD) and `:413` (visible FAQ;
  the two must stay equal, `tests/faq-schema.test.js`). Proposed answer:
  "Wise's own job postings name Snowflake as its data warehouse (3 of the 41
  data and analytics postings open on 6 Dec 2026 say so). No source we read
  says the case study or any SQL test is written in Snowflake SQL, so
  practise standard SQL: …" (keep the rest). Optionally add one format row
  in `SOURCED_FORMATS.wise` (`src/data/company-interviews.js` ~line 597)
  citing the postings with a new source key and the read date. Never word
  it as "Wise's SQL test uses Snowflake".
- **C1 — Stripe page: nothing contradicted; one optional line.** 17 of the
  19 Stripe data postings open on 2026-12-06 (Greenhouse API) name SQL and
  none names a SQL dialect for an analyst or DS role. That supports the
  page's "Not stated here" row (`src/data/company-interviews.js:658`) and its
  FAQ (`src/stripe-sql-interview.html:91`, `:502`); the row could add
  "Stripe's own data postings name SQL but no dialect (17 of 19, 6 Dec
  2026)". No change needed.
- **C1 — Stripe page: keep "candidate reports put …", never "every loop".**
  A Nov 2026 data-scientist account (PracHub, published 2026-12-03, relayed
  from Interview Query) lists a general-pool process — manager screen,
  technical case, written assignment, five finals, team matching — with no
  SQL named, and a Staff Data Engineer account had no SQL round. The page's
  current wording already allows this; a future edit must not tighten it.
- **R1 / FOUNDER — Stripe Business Partner Analyst (new role, low, n = 1).**
  Recruiter → a 3–5-day take-home on sales data (Excel + presentation) → a
  hiring-manager interview "with a live SQL assessment" (not yet taken) →
  three finals. Not page-ready. If the candidate's follow-up appears, read
  it for the SQL round.
- **B3 — no new question shape** this run (the new Stripe accounts carry
  product cases and system design, not SQL).
- **R1 queue:** Revolut, Amazon, Monzo next (all 11-30).

### Money-page refresh, 2026-12-08: Amazon, Revolut

Dossiers: `amazon.md`, `revolut.md` (refreshed; 11-30 was the last), with a
dated counts-only posting snapshot, `amazon-postings-2026-12-08.md`. Monzo
was spot-checked on 12-06 and not repeated. Fourteen of the new accounts are
PracHub's 12-03/04 relays of Interview Query reports — one family each per
company, retold, with a "reported" month and no interview date.

- **DONE 2026-12-08 (branch `content/amazon-page-1208`, guard
  `tests/amazon-sourced.test.js`): the Amazon dialect FAQ, "two or three SQL
  problems", and the OA's multiple-choice line.** The FAQ (JSON-LD and
  visible) carries the postings line (75 of 96, 8 Dec 2026) and says no
  source puts the OA or any round in Redshift's dialect; "What the SQL round
  covers" says five reports put two or three SQL problems in one round (R0,
  A5, A6, A9, A13 — the two single-report rows keep their own "three"); the
  "Online assessment" row says the two multiple-choice accounts were both
  relayed from Interview Query by PracHub (one family), not "two candidate
  reports".
- **C5 — Amazon page: link the debug set when `debugQuestions` flips.** The
  OA's multiple-choice items (find the error in a query, predict its output;
  A10, A13) are the debug set's shape.
- **DONE 2026-12-08 (branch `content/amazon-alongside-sql`, guard
  `tests/amazon-sourced.test.js`): Amazon "Alongside the SQL" (open from
  11-30).** The row no longer says "one September 2026 report": it names
  Amazon's visualisation competency (A1), three candidate reports with a
  visualisation or dashboard question beside the SQL (A4 Sep 2026, A6 Aug
  2026, A7 Oct 2025), and four more accounts "all relayed from Interview
  Query by PracHub (one source)" (A9, A12, A13, A14; reported Jun 2025 → Jul
  2026) — never "seven reports". A7, A12, A14 added as sources with read
  dates. The guard binds the cited keys to the dossier's list and each count
  to its keys.
- **B3 — Amazon shapes (one report each, low; bank grep 2026-12-08):**
  (1) top ten and bottom ten records in one result, NULLs handled — no
  "bottom N" challenge; (2) products shipped **only** in one year — no
  exclusive-year challenge; (3) titles that sold last year but not this
  year, flagged; (4) trailing revenue where order status (completed,
  refunded, cancelled) decides what counts — parts exist (24, 329), not
  together. (2) and (3) are the same skill, "in one period and not
  another": two reports, one family.
- **C2 / B3 — "a stakeholder says this dashboard number is wrong"** (Amazon
  BIE screen, relayed Jul 2026): a reconciliation case, not written SQL.
  The First 90 Days tickets and challenge 330 are the nearest surfaces.
- **Revolut — nothing new is page-ready for the data-analyst format.** The
  only new DA account with SQL is the Interview Query candidate already
  counted (R5a); the page's "HackerRank screen" card still rests on one
  family. The 11-30 items (cite R3 for the four-question round; the ops
  take-home line; the case-after-SQL line) are unchanged.
- **C1 — Revolut, optional scope line (high):** three 2026 reports for
  operations and strategy roles start with an aptitude test (CCAT-style,
  SHL-style, a 45-minute maths test) before any case or SQL take-home.
- **R1 queue:** Capital One and Snowflake next (12-02), then Monzo (11-30),
  Stripe and Wise (12-06).

### New-company run, 2026-12-12: Klarna, Adyen, Robinhood, Booking.com, Affirm

Founder's go in chat (2026-12-12; `orchestrator-decisions.md`): the first
run of the gated weekly new-company pipeline (R1 brief 1.2.0). Confidence
counts the PracHub relay of Interview Query accounts as one source
(orchestrator review of #680). Dossiers
`affirm.md`, `adyen.md`, `booking.md`, `klarna.md`, `robinhood.md`, each
with a dated counts-only postings file and a "Page decision" section.
Robinhood: SKIP (most crowded SERP, no analyst account, no trades table).

- **C1 — new company page: Affirm — dossier docs/reads/companies/affirm.md, verdict WRITE PAGE (sourced).** Sourced rows: the take-home (high), its panel presentation (medium), a lending case (high), recruiter → HM first (high), the shared R&A process (first-party). No SQL-round row: that fact is the relay alone (low). Needs a ledger claim and the 6-week read (position ≤ 10 and ≥ 1 click).
- **C1 — new company page: Adyen — dossier docs/reads/companies/adyen.md, verdict WRITE PAGE (general, topic-tagged only).** Downgraded from sourced on re-rating (every candidate account is one relay site). Before writing, confirm gate (ii): letsdatascience.com's Adyen set answered 403, so a second SQL-practice page is unverified. Needs a ledger claim and the 6-week read.
- **C1 — new company page: Booking.com — dossier docs/reads/companies/booking.md, verdict WRITE PAGE (general, topic-tagged only).** Needs a ledger claim and the 6-week read.
- **C1 — new company page: Klarna — dossier docs/reads/companies/klarna.md, verdict WRITE PAGE (general, topic-tagged only).** Needs a ledger claim and the 6-week read.
- **B3 — a loan-application status log (BNPL) — no dataset or challenge
  has it.** Affirm DA (PracHub relay of Interview Query, reported Sep 2026;
  one report, low): one row per status event per user → each user's latest
  status, the time between a user's consecutive statuses, daily funnel
  conversion, month-over-month growth. Challenge 82 is a funnel over one
  status per order, not an event log. A small instalment / loan-status
  table would also give the Affirm and Klarna pages honest topic practice.
- **B3 — aggregate of an aggregate with a many-to-one key trap.**
  Robinhood DS intern (PracHub, first-hand, interview Oct 2026; low): each
  user's largest transfer at each bank, summed by bank name, where one user
  maps to several bank ids. Write our own on `finans_neobank` or
  `finans_fraud`; low priority (Robinhood is SKIP).
- **FOUNDER — hand reads that would lift a verdict:** three to five dated
  Glassdoor Klarna data-analyst reviews (Klarna → sourced if two agree on
  the SQL test); one 2026 Booking.com data-analyst review (Booking →
  sourced); one first-hand Adyen data-analyst account (Adyen → sourced);
  1point3acres Affirm threads 1139452 / 1139680 (403 to the
  agent).

## SEO sentinel — S1, 2026-11-22 (docs/reads/seo-sentinel-2026-11.md)

- **C1 — RED: Bing index at 1.94 × the sitemap (`in_index` 833 vs 429
  URLs; `blocked_by_robots` 828, still +9 on 11-21).** This is the starting
  condition, diagnosed in `docs/reads/bing-drop-2026-11-22.md`.
  - The fix, #138 (the bingbot group), is live: robots.txt is byte-equal to
    main from the 12:15 UTC deploy on 11-22. No Bing data after it yet.
  - Under SEO-loop rule 1, no new page ships while red.
  - Watch: `blocked_by_robots` should stop rising by **11-26**, then fall
    with `in_index`. If it is still rising on 11-26, re-check that bingbot
    matches the group, for example with Bing's robots.txt tester (FOUNDER).
  - Red ends the day the ratio falls below 1.3.
  - The Bing clicks rule cannot fire while weekly Bing clicks are below 50
    (now 32 a week); the index ratio is the rule that sees the drop.
- **C1 — watch: Google positions on the `/sql-exercises/` queries.**
  - `sql practice exercises with solutions` 4.2 → 7.9 and `sql exercises`
    18.1 → 23.5, weeks 11-08 → 11-14 vs 11-15 → 11-21, on 12–27 impressions.
  - Confounded by #65's title change on 11-20. Change nothing on the page
    before #65's read on 12-12.
  - Escalate if the first query stays below position 7 for two more weeks.
- **A0 / orchestrator — amber: page PRs rate-limited on Vercel stay off the
  site when only docs merges follow.**
  - #144 and #146 show "Deployment rate limited", so production is still at
    35afda6d (#143). The live sitemap has 330 lastmods behind main.
  - `scripts/vercel-ignore.sh` diffs `HEAD^..HEAD` only, so every docs-only
    merge since then skips the build.
  - Fix: diff against the last deployed sha (Vercel documents
    `VERCEL_GIT_PREVIOUS_SHA` for this step; check it before relying on it),
    or push one non-docs commit after a rate-limited page merge.
  - This is a code change to the deploy path, so it goes to A1/A0.

## SEO sentinel S1 + traffic C8, 2026-11-23

Reads: `docs/reads/seo-sentinel-2026-11.md` (F4) and `docs/reads/traffic-2026-11-23.md`.

- **C1 — RED, day 2.** Bing is 838 against 431 URLs (1.94), flat since #72.
  `blocked_by_robots` is still +5 on 11-22, the first day #138 could show.
  The 11-26 check stands.
  - Only 8 of 312 question pages have been re-crawled since #72. Read #72 on
    `in_index − blocked_by_robots` and `code_2xx`, never on `in_index` alone.
- **B2 — stamp the UTC landing crawler.** It started 2026-11-22: 77 people,
  0 app opens, and a spoofed `bing.com` / `google.com` referrer.
  - Fingerprint: the user agent disagrees with the window band (a mobile
    agent at a desktop size, a desktop agent at a mobile size). Do not
    fingerprint the time zone.
  - Put it in `src/utils/bot-signals.js` and `src/track.js` with a test.
    Numbers are in the metrics.md trap of 11-23.
- **B2 / A0 — #246 (`topic1lang`) is due.** That crawler was 98 people last
  week and 69 on 11-23 by 15:52 UTC. Every read drops it by hand until
  #246 merges.

## SEO sentinel S1, 2026-11-24

Read: `docs/reads/seo-sentinel-2026-11.md` (F5, indexing step).

- **C1 / deploy owner — AMBER (F5).** The deployed site lacks the
  `/sql-debugging-practice/` link on `/sql-exercises/`, `/sql-for-the-ai-era/`,
  `/tiktok-sql-interview/` and `/shopify-sql-interview/`; main's committed
  `public/` has it on all four (`scripts/build-debug-pages.mjs`
  `linkTargets()`). Since #276 the deploy builds from source, so trace why
  that build differs on these pages, and add a served-copy check for every
  `linkTargets()` page. S1 re-checks on 11-25.
- **C1 — RED, day 3 (F1), unchanged.** No new Bing data today (last fetch
  11-23 18:40 UTC). The 11-26 `blocked_by_robots` check stands.

## SEO sentinel S1 + traffic C8, 2026-11-27

Reads: `docs/reads/seo-sentinel-2026-11.md` (run 5) and `docs/reads/traffic-2026-11-27.md`.

- **C1 — RED, day 6 (F1): `blocked_by_robots` was still rising at the 11-26
  check.** It went 833 → 841 → 850 → 853 (11-22 → 11-25), +3 on the last
  day. `in_index` is 858 against 445 sitemap URLs (1.93).
  - The live `robots.txt` = main, with the bingbot group present.
  - Either Bing has not re-read the file, or the counter only ages out.
  - **FOUNDER:** Bing robots.txt tester, `bingbot`, on
    `/app/?challenge=91&src=sql-exercises`. "Blocked" means ask Bing to
    re-fetch robots.txt.
- **B2 — before the Friday scorecard fill:** add A2's 11-26 walk aids
  (`a2a21126%`, `d9fe96e2bdf44aefa9195673a6496888`) to the `founder` rule in
  `scripts/scorecard-weekly.sql`. They are 13 "people" and 1 solver in the
  week of 11-23. Keep the `google_ua` UA rule: #392's stamp catches only
  2 of 16 GoogleOther rows (cached `track.js`, metrics.md).
- **F5 (deploy drops the Debug-hub link) — cleared.** All four pages carry
  the link live on 11-27. Nothing for C1.

## SEO sentinel S1, 2026-12-05

Read: `docs/reads/seo-sentinel-2026-12.md` (run 6).

- **C1 — Bing RED, easing (F1).** `blocked_by_robots` fell 853 → 822 after
  11-25 and `in_index` 858 → 841 (1.84× the 457-URL sitemap). The founder's
  robots-tester check is no longer needed. Watch `code_2xx` (533, above the
  sitemap): Bing now fetches `/app/?` URLs, which #488's noindex should keep
  out of `in_index`.
- **C1 — AMBER watch A1: `/revolut-sql-interview/` on Google.** Impressions
  went from ~7 a day to ~2 a day from 11-26, and clicks from 4 to 0 week on
  week. This predates #518 (12-04), and the page is clean live. Re-read on
  12-18 with #518's day-14 read; no change before then (SEO-loop rule 4).
- **Not an anomaly:** Google's 12-03 impressions (10,281) were a one-day
  spike on anonymised queries. Read the impression line around 12-03, never
  across it.

## SEO sentinel S1, 2026-12-07

Read: `docs/reads/seo-sentinel-2026-12.md` (run 7).

- **C1 — AMBER watch A3: Bing has not crawled the Capital One pair since
  September.** `/capital-one-sql-interview/` was last crawled 09-20 and
  `/blog/capital-one-codesignal-data-analyst-assessment/` 09-07.
  - The API submitter sent both on 10-19, 11-02 and 11-23, and Bing did
    not come back.
  - `bing_stats` has had no row for either since 10-02.
  - On Google the pair took 72 clicks in 28 days.
  - Today's Monday submit sends them again. If `bing_url_status.last_crawled`
    has not moved by 12-10, the founder makes a by-hand Bing URL Inspection
    request for the two. Make no page change for it.
- **C1 — Bing RED, still easing.** `in_index` is 836 (1.83×) and
  `blocked_by_robots` is 815. `code_2xx` rose 533 → 549 while `in_index`
  fell, so #488's noindex on `/app/?` is honoured.
- **C1 — small:** `bing_crawl_daily` has no 12-04 row (12-03 and 12-05
  exist). Look at `scripts/bing/fetch.mjs` only if a gap repeats.

## Traffic C8, 2026-12-08

Read: `docs/reads/c8-traffic-2026-12-08.md`.

- **B2 — add `baidu_app` to the exclusion block of
  `scripts/scorecard-weekly.sql`** (and to `person` in any read that copies
  it), as its own PR: first `app_opened` whose `landingSrc` matches
  `^ref:(.+\.)?baidu\.com$` and no `landing_view` ever, placed beside
  `cn_app`. 6 "first openers" 12-04 → 12-07, 0 runs; they sit in the
  `new_openers` of the weeks of 11-30 and 12-07. A stamp in
  `src/utils/bot-signals.js` can follow if it grows.
- **C1 — watch: Revolut page, 0 human landers since 12-04 12:45** (3.8 days,
  baseline ~1 a day; about 1 in 50 by chance). Check the page's GSC clicks
  and position before the 12-17 comparison. No page change for it.

## Funnel findings — B1, 2026-11-22 (docs/reads/funnel-2026-11-22.md)

Six-solvers 209 → 57 (first solvers 500 → 222, reach-six 41.8% → 25.7%;
windows 09-02 → 10-02 vs 10-23 → 11-22). ~62% of the drop is fewer people
solving anything; the `/sql-exercises/` Bing door alone is ~half of it.
Measurement ruled out (#49 changes nothing for real people). B1 builds
nothing for traffic; these lines are for the owning lanes.

- **C1 — Bing `/sql-exercises/` collapsed on impressions, not CTR.** Bing
  page slice, 4 weeks to 10-02 vs to 11-21: clicks 674 → 114, impressions
  11,296 → 3,290, position 6.0 → 7.3; site clicks 292/wk (09-21) → 21/wk
  (11-16). Every query fell together: `sql practice questions` 821 → 390
  impr (pos 5.0 → 6.3), `sql practice exercises` 279 → 132 (2.3 → 4.0),
  `sql practice` 2,545 → 609 (8 → 10), `sql exercises` 209 → 94 (3.0 →
  6.5), brand `sql quest` 360 → 177 (3.5 → 4.0). Site-level, not one
  query. Bing `in_index` rose 195 → 830 over the same weeks (the
  `/questions/` pages) — check whether the fall tracks the index bloat
  (#72's bingbot noindex, 11-20, is the live test; its read is 2027-01-08 —
  pull a 4-week interim on Bing impressions by 12-20). Also: Bing reports the
  homepage as `https://www.sqlquest.app/` (88 → 22 clicks), not the bare
  host — check which host Bing treats as canonical. This door made
  117 of 209 six-solvers in September; nothing in the app can replace it.
  **C1 read 11-22** (`docs/reads/bing-drop-2026-11-22.md`): the index growth
  is mostly not the question pages — `in_index` 830 vs a 422-URL sitemap;
  the robots-blocked `/app/?` URLs (0 → 819 from the 09-23 rule) fill the
  gap, and clicks peaked the week the rule shipped. Host, canonical, crawl
  status and the page's own edits ruled out. Code PR: bingbot may fetch the
  app URLs to read their noindex (A1). #72's `in_index` check is now
  confounded — read its own URLs.
- **C1 — the homepage lost half its views** (`landing_view` on `/`
  157–197/wk mid-September → 71–95/wk) while Google clicks stayed flat
  (~150/wk): find which Google/Bing queries used to land on `/`.
- **B1 (own, next run 11-24 / 12-01) — read the 11-23+ cohorts** on 1 → 3,
  3 → 6 and #94 → #95, split by `signupAskAtThree` exposure. #90
  (`weakSkillNext` off) and #98 (account ask at 3) landed the same day on
  the same step. Rules written in the read (§4): ≥ 36% 1 → 6 → the gap is
  traffic only; < 30% with #94 → #95 under 75% → B1's experiment is the
  post-solve handoff; 3 → 6 down only among people shown the ask → the ask
  goes back to the 10th solve.
- **B4 / FOUNDER — the quota halved returns.** Return within 7 days among
  people with 6+ first-day solves 56.3% → 26.9%, all groups down, step at
  the 09-28 cohort (first week under the 10-solve quota). It costs few
  six-solvers (most reach six in the first session) but it is the quota's
  retention cost; read it with the quota's 10-09 rule, not as activation.
- **FOUNDER (Stripe dashboard, ~15 min) — India checkout dies on Stripe's
  page before any card attempt** (`docs/reads/india-checkout-2026-11-22.md`).
  India-priced clickers: 17 in 90 days → 1 trial-or-paid (the same returning
  payer); rest 9 of 29. Since 10-08: 8 new India session starters, 0 trials,
  0 declines, 0 `pro_card_setup_failed` (0 rows ever, any region); median
  click → return 11 s (n = 7) vs ~76 s elsewhere. Open those 8 sessions and
  record: any payment/setup attempt, which methods were shown, RuPay under
  Cards, `setup_intent.setup_failed` on the endpoint. ≥ 3 of 8 with a
  declined attempt → issuer/3DS block (fix 3, on-session India pay); ≤ 2 →
  B1 builds the India card line + the return-reason tap (fix 2). Also read
  the one India trial's day-7 charge (due ~11-24 18:00 UTC) on 11-25.

## Decisions taken 2026-11-22 (founder: "kararlar sana ait olsun")

| Decision | Data | Next read |
|---|---|---|
| **Free quota stays at 10.** The 10-09 rule (2 < 3 → move to 20) is retired, not executed. | Since 09-26: 141 met the wall, 18 clicked (12.8%), 5 trials + 1 sale within 7 days — the wall is the surface that sells. Moving it to 20 would halve how many reach it. | quota_wall, 2026-12-20 |
| **`weakSkillNext` off** (#90). | Its own falsification: take rate 40.8% → 17.3% (29.3% → 15.7% under 10 solves). | — |
| **`diagnosisHints` stays on.** The written revert is not taken. | FLAT (84.9% vs 84.9%): no cost, no gain; the list it would restore says less. The rule's useful half — "read which kinds stall" — is done: `syntax_error` (75.1%) and `column_set` (69.7%) stall; #94 answers the first. | syntax claim, 12-20 |
| **Activation flag queue paused** (rows 3, 6, 7). | Row 3 reaches ~1.5 goal starters a week (12 in 8 weeks); rows 6–7 add questions before the first solve while `first_solve_10m` sits at its long-run ~13%. Work goes to the surfaces people actually reach: the challenge list, the quota wall, company pages. | revisit 12-20 |
| **No second AI-comparison page, no next trap batch, no blog exit.** | /vs-chatgpt/ 10 impressions; trap pages 352 / 500; blog 7 practice clicks — all pre-registered falsifications. | — |

Merging: the agent's merge call is refused by the session's permission classifier; PRs wait for the founder's merge (or a permission rule).

## Ideas — proposed 2026-11-22, each from a number read today

Ranked by expected effect on payers (O1: 50 a month by 12-08). Each would get a ledger claim when built.

1. **[BUILT — #95] Trial-first at the quota wall.** The wall sells (12.8% click) and the trial is how people buy (9 trials, most sales after a trial). Make "Start 7 days free" the wall modal's primary button, the plans second. Metric `quota_wall` trial starts per person; target 2× in 28 days.
2. **[PARKED 11-22 — the door is too small] A free first question of the Capital One mock.** Measured: ~3 clicks a month on the page's mock buttons, so even a 10× lift is a handful of people; the mock engine change is not worth its risk yet. Revisit if the Capital One page's clicks (#77) grow. 0 Pro modals from the Capital One / trap-page mock links in 28 days, 3 clicks on the page's mock buttons — the mock is a locked door with no window. Let question 1 of the 70-minute mock run free, then the modal (`mock_link`). Capital One is 2 of the first 3 payers.
3. **[BUILT — #96] `column_set` gets its own line** (69.7% recovery, the weakest kind): name the extra / missing column against the expected header (`SELECT *` → list them). Same pattern as #94.
4. **[PARKED 11-22 — measured small] Count AI-grounded impressions.** Measured: chat-shaped queries are ≤ 38 impressions per page in 28 days (the query explainer, the trap pages, two blog posts) and a crude classifier mixes in real Turkish searches; not worth a metric yet. Original idea: GSC query slices for trap and company pages are chat turns ("давай", "rispondi", pasted exam questions). A weekly count of chat-shaped queries per page (`ai_grounded_impressions`) tells which pages assistants retrieve — the channel two payers came through — and where an answer-first summary would be quoted.
5. **[READ 11-22 — hold, re-read 12-20] Company-set guardrail split.** Split done: Capital One / Revolut arrivals (gated) 45 people → 13 solved one, **1 reached six (2.3%)**, 10 met the set wall, 1 clicked, 1 trial-or-paid; every other company 216 → 42 → **16 (7.4%)**. The gated group reaches six less, but 1 / 44 against 7.4% is inside noise (Fisher p ≈ 0.25) and the gate has sold once. No money change on that n. Original idea: Reach-6 fell to 5.8% (12.4% before). Split by "met the set wall" before touching the gate; if the wall is the cost, open 5 of the Capital One set instead of 3 (that set's arrivals are the most valuable).
6. **[READ 11-22 — not built, population too small] Tutor ladder: bypass at 52%.** Read `docs/reads/tutor-ladder-2026-11-22.md`: 112 of 209 Help opens bypassed (median 29 s after the open), but only **21 people** bypassed on two or more challenges in 30 days (rule: ~30), and bypassers solve within the hour at **72.3%** vs 60.5% on rung 1 and 66.7% at rung 2+ — the bypass does not cost the solve. Found instead: the panel's rung count skips the silent opener, so the first typed follow-up gets rung 1 again; fixing that count is the smaller, everyone-wide change (own claim). Original idea: Half of Help opens skip to the answer. A/B rung 2 (the clause) as the opener for people who bypassed before — keep the 72% open→solve.
7. **Password hashing to PBKDF2 on next sign-in** (item 29): dual-scheme, account-login re-hashes after a successful check. Defence in depth; no user-visible change.
8. **Split data.js** only if `app_boot` (#85) shows `dataJsMs` ≥ 40% of boot at p75 in a band (read ~12-06).
9. **Brand demand** fell with mail volume (sends ~350 → 84–245 a week). A monthly "new questions for your company" note to engaged non-payers is the test — outward email, so it needs the founder's words.
10. **The `guest_resumed` fix (#93) unlocks a real continuity read:** how many solves people bring back on day 2+, and whether a "save your progress" ask at 3 solves (88% never sign up) moves sign-ups.

**Monetization ideas M-01…M-12 (2026-11-22)** — full write-ups with data, metric, falsification and test plan in `docs/plans/monetization-ideas-2026-11-22.md`; competitor read in `docs/reads/monetization-competitors-2026-11-22.md`. AGENT-NOW = ships without the founder; FOUNDER = price, Stripe setting, deploy, migration or outward email.

11. **M-01 [FOUNDER] The day-7 charge gets a self-serve fix** — 2 of 4 trials that reached day 7 failed the first charge (1 lost, $99); the failure email says "reply to me". Invoice link in the email + a past_due line in the app + Stripe Smart Retries. Also: check one possible double subscription by hand.
12. **M-02 [AGENT-NOW] Company pages hand off to the app** — the best money door (2.3% trial-or-paid per arrival) loses 81% of landing people before the app; hero CTA names question 1.
13. **M-03 [FOUNDER] India pays once, not by subscription** — a third of modal viewers; trial sessions start 1 of 8; the RBI e-mandate fails off-session charges. A $39 one-payment 12-month pass for IN only.
14. **M-04 [AGENT-NOW] A "Try Pro free" header button for free users at 3+ solves** — person-opened modals click 27–32% vs 3–13% for automatic asks; free users have no Pro button in the header.
15. **M-05 [FOUNDER] Cancellation reasons + one save offer in the Stripe portal** — 4 of 8 matured trials cancelled, reasons unknown. Dashboard only.
16. **M-06 [AGENT-NOW] Two untrue lines on the paying surface** — "Datrick, Inc." vs the SQLQUEST.APP descriptor; a local-currency warning the session path no longer needs. Founder confirms the descriptor from a receipt.
17. **M-07 [AGENT-NOW, A/B] The quota wall asks once a day, then waits inline** — 53% of wall people saw the modal 3+ times.
18. **M-08 [FOUNDER] The trial button defaults to annual (A/B)** — annual trial sessions start trials at 50% vs 25% monthly; clicks are 78% monthly.
19. **M-09 [FOUNDER] Card-free trial** — the 11-22 money-read proposal; build after M-01 (same add-a-card link).
20. **M-10 [AGENT-NOW] Trial ending line from 48 h before the charge** — date, price, what Pro still holds; fewer surprise charges and disputes.
21. **M-11 [FOUNDER] Expired Stripe sessions get their recovery link** — 23 expired / 30 d, 7 abandon mails; Stripe `after_expiration.recovery`.
22. **M-12 [AGENT-NOW] The wall's sub-line names the person's company** — small population (≤ 20 of 142 wall people); cheap.

## The activation read of 2026-11-22 (what the four PRs above answer)

New people 11-08 → 11-21, bots and crawler window sizes out: 394 → 271
opened a challenge (69%) → **119 ran a query (44% of openers)** → 98
solved (82% of runners). The leak is the first run. Three causes found
and fixed: the quiz-first screen (the A/B said so, 2.4× on first_solve_10m),
a dead Run/Submit on the empty editor, and an Easy starter offered to
people who linked in for a Hard. Next to read (12-20): `open_to_first_run`
and `first_solve_10m` after these three; the guest sign-up rate after #98.

## The money read of 2026-11-22 — where paying stops

30 days to 11-22: 120 people saw the Pro modal → 17 clicked a plan (14%)
→ ~20 Stripe sessions → **17 expired unpaid** → 5 trials + 3 purchases.
**15 of the 17 expired sessions were trial sessions** (12 default region,
3 India): the trial asks for a card ("nothing is charged today"), and most
stop at the card. The modal-to-click step (14%) and the card step are the
two leaks; the abandon mails run (7 `checkout_abandon`, 53
`modal_abandon` in 45 days; click tracking reads 0, so judge by returns).

**Proposal — a card-free trial (founder's call: money + deploy).** Stripe
can start a trial without a card (`payment_method_collection:
'if_required'`, `trial_settings.end_behavior.missing_payment_method:
'cancel'` is already set). It only pays if the person can add a card before
day 7, and today nothing lets them: no billing portal, and the trial
reminder links a Payment Link (a second subscription). Three pieces, one
flag (`cardlessTrial`, off):
1. `create-checkout-session`: `if_required` when the flag is on and the
   session is a trial.
2. A `billing-portal` edge function (Stripe Customer Portal session for
   the person's customer) and an "Add a card to keep Pro" line in the app
   from day 5 of a card-free trial.
3. `trial-reminder-cron` links the portal, not a Payment Link, for those.
Read: trial starts per Stripe session (today ~25%) and day-7 conversion
(today: every trial has a card). Falsification: day-7 conversion of
card-free trials under 20% → card-free trials only move the start number;
off. Not built autonomously: it needs two deploys and a money decision.

## Errors — A3, 2026-11-23 (docs/reads/errors-2026-11-23.md)

Each item needs the founder (cron, migration, deploy or auth). A3 does not
touch them.

- **A3-1. The 10:00 UTC mail crons time out together.** RESOLVED 2026-11-24
  (#225 deployed 11-23 13:21 UTC; the 11-24 10:00 runs all returned 200 in
  13–14 s, no statement timeout). On 11-22,
  `skill-decay`, `welcome-back` and the 10:00 `streak-reminder` all
  returned 500. Each one reads every user with an email in a single request
  (`select username, email, data`). The three ran at once and hit the 8 s
  statement timeout at 10:00:12. On the two days before, the same runs
  took 15.6–19.2 s. No welcome-back or skill-decay mail went out on 11-22,
  while pg_cron logged "succeeded".
  FOUNDER, smallest fix (spread the jobs out):
  `select cron.alter_job((select jobid from cron.job where jobname='skill-decay'), schedule => '20 10 * * *');`
  `select cron.alter_job((select jobid from cron.job where jobname='welcome-back-daily'), schedule => '40 10 * * *');`
  Durable fix (a code PR in `supabase/functions/`, held for 6d): page
  the users read with `.range()`, or select only the `data` keys each
  sender needs.
- **A3-2. The sign-up "email taken" check (`sq_email_registered`) is slow
  and needs an index.** It timed out once on 11-22. FOUNDER: apply the
  written migration `supabase/migrations/20261123100000_users_email_lookup_index.sql`
  (one `create index concurrently` statement, no downtime), then run the
  rolled-back probe `supabase/manual/20261123_users_email_lookup_index_probe.sql`
  (it fails before the index and passes after; rollback file beside it).
  Separately (auth, 6d): decide whether a timeout there should let the
  sign-up continue to the server's own check, instead of failing the form.
  2026-11-28: the index is still not in `pg_indexes` (no timeout in the
  window, 2 sign-ups).
  2026-11-29: a person met it. A sign-up from the third-solve prompt got a
  500 at 11-28 21:07:54 (the throw path: only a 404 falls back), and their
  second submit went through 5 s later. Index still missing
  (`errors-2026-11-29.md`).
  2026-11-30: a second person met it (00:07:56, an interview arrival
  signing up; through on the retry 15 s later). Third timeout in 8 days.
  Index still missing (`errors-2026-11-30.md`).
  2026-12-01: two more people the same afternoon (11-30 13:11 and 15:13,
  both through on a second submit). 14 calls in ~21 h, 2 failed (14%),
  the rest ~1.0 s at the origin. Four people in 3 days; a sign-up that
  gave up leaves no row. Index still missing (`errors-2026-12-01.md`).
  2026-12-02: no failure (4 calls, 4 × 200). Too few calls to call it
  fixed. Index still missing (`errors-2026-12-02.md`).
  2026-12-03 (day 12-02): a fifth person met it. One of 6 calls returned
  500 at 03:57:41, a guest with 13 solves signing up. They got through on
  a resubmit 3 s later. Index still missing (`errors-2026-12-03.md`).
- **A3-3. `my-referral-stats` was never deployed (it has been in the repo
  since 05-02).** RESOLVED 2026-11-23 13:21 UTC (deployed; 5 POSTs answered
  200 on 11-24). The profile and the referral modal call it. The preflight
  gets 404, so the server-owned `personal_ref_code` never reaches the
  client. Its RPC `get_my_referral_stats` exists in production.
  FOUNDER: `supabase functions deploy my-referral-stats`. Then open the
  referral modal once as a registered account and check that the card
  shows the server's code. `claim-referral-reward` is undeployed too; it
  is a separate decision, because it grants Pro.

## Errors — A3, 2026-12-12 (docs/reads/errors-2026-12-12.md)

- **A3-13. The one-click cancel (#665) has never worked in production.**
  The first real `billing-portal` call (12-12 11:12) answered 503:
  `session create failed: ee/more_permissions_required/403` — the
  restricted Stripe key has no Customer portal: Write. The client fell
  back to the login link and the person cancelled through it. FOUNDER: add
  **Customer portal: Write** (and Subscriptions: Read) to the restricted
  key in Stripe; no deploy.
- **A3-13b (small, any lane, behind the fix above):** a signed-in browser
  with no session token gets `no_session` and the login link (one
  long-standing annual account on 12-11). Offer a re-sign-in before the
  login link, so the one-click door is reachable.
- **The two 12-12 trials both cancelled on the last day; 0 charged.** Both
  got the `trial_cancelled` note. `stripe-webhook` is v29 (#675), no real
  event on it yet.
- **A3-5 continued:** the `checkout-abandon` lookup timed out for the
  second day running (12-12 15:00); its 2 `modal_abandon` notes were right,
  by luck on v14. **A3-9 continued:** 1 of 6 `streak_save` sends at the
  wrong hour (12-11). **A3-2:** the one sign-up did not time out.
- **A3-12 on the money path:** a tab on a pre-#665 bundle pressed "cancel"
  and never called `billing-portal`.

## Errors — A3, 2026-12-11 (docs/reads/errors-2026-12-11.md)

- **A3-10: the person is paid.** Stripe's 12-11 retry went through; the
  account is Pro with no `billingIssue`. The proposal (write `billingIssue`
  on a cycle `invoice.payment_failed`) stays open, held for the founder.
- **`stripe-webhook` is v28** (#454, #595, #664, #666 live): four real
  calls, all 200, every row names the person. The "v27, behind main" row
  below is done.
- **A3-5 continued:** the `checkout-abandon` click lookup timed out again
  on 12-11 15:00 (first since 11-23); nothing was mailed wrongly. The
  deployed function is v14, older than the fail-closed fix. FOUNDER: the
  index, then `supabase functions deploy checkout-abandon`.
- **A3-9 continued:** 5 of 6 `streak_save` sends on 12-10 at the wrong
  hour. **A3-2 continued:** 2 of 2 sign-ups met the 8 s timeout.
- **`pending_subscriptions` (small code PR, any lane):** the table does not
  exist, and the client's lookup on every registered sign-in puts the
  person's email in the request URL (21 × 404 in a day). Remove the two
  call sites in `src/app.jsx`, or gate them on the table existing.

## Errors — A3, 2026-12-10 (docs/reads/errors-2026-12-10.md)

- **A3-12. A tab on an old bundle never learns there is a new one.** On
  12-10 one returning guest polled the leaderboard query that left the app
  on 09-22 (23 × 401 on `users_public`): a bundle about 80 days old. Since
  `segV` shipped (~11-28), 2–7 people a day open the app on a bundle at
  least 12 days old. Fixes, flags and the free quota (09-26) do not reach
  them, and no event says which build a person runs.
  - Step 1 (measurement, its own PR): stamp a build id on `app_opened`.
  - Step 2 (code, behind a dark flag): on tab focus, compare the tab's
    build id with a small `/build.json`; when it differs, offer a reload
    between challenges, never mid-query or in a timed mock.
- **A3-4 is closed by Stripe:** the old India subscription ended for
  non-payment on 12-09 19:01; nobody lost access. FOUNDER: check that its
  11-24 invoice is void or uncollectible.
- **`stripe-webhook` is v27 (11-25), behind main by #454 and #595.**
  FOUNDER: `supabase functions deploy stripe-webhook`.
- **A3-9 continued:** 5 of 8 `streak_save` sends on 12-09 at the wrong
  hour. **A3-2 continued:** 5 of 7 sign-ups met the 8 s timeout.
- **Wording note (B2/A2):** a guest out of free tutor answers pressed Help
  six times in two minutes, and each press showed the sign-up prompt. The
  prompt does not say the free answers are used up.

## Errors — A3, 2026-12-06 (docs/reads/errors-2026-12-06.md)

- **A3-10. A renewal in Stripe's retry gets the Pro modal, not the fix
  link.**
  - `users.data.billingIssue` (M-01) is written only on the
    `customer.subscription.updated` transition into `past_due`.
  - Both past_due transitions since M-01 (11-23, 11-24) came before the
    11-25 webhook deploy. So the field is on 0 rows, and
    `billing_issue_shown` has never fired.
  - On 12-05, the $29 monthly customer in retry (3rd failure, next attempt
    12-11) opened the modal 8 times and started two new Checkout Sessions.
    They abandoned both. A new subscription bought this way can leave two
    subscriptions, the A3-4 shape.
  - Proposal: `stripe-webhook` also writes `billingIssue`, when it is
    missing, on `invoice.payment_failed` with `billing_reason
    subscription_cycle`.
  - This is the money path: rule 6d, hold for the founder, then deploy.
  - FOUNDER today: send that customer the open invoice's hosted link.
- **Save events logged as `guest` (fixed in #573, awaiting A1/A0).** The
  save-refused listener kept the first render's closure. All 11
  `save_refused` / `save_recovered` rows since 09-22 carry username
  `guest`. The 12-06 refusals (three stale tabs of one new account) were
  recovered with nothing lost.
- **A4 (feedback, day-2 prompt, guest, 1 solve):** the person dislikes the
  UX.
  - The background is too dark.
  - Too many header rows sit on top.
  - The Browse page is too cluttered to navigate.
  - No contact given. A4 to weigh it against DESIGN.md.
- **A3-9:** 3 of 5 `streak_save` sends on 12-05 went at 18:00 UTC to
  non-UTC zones (#546 not deployed). **A3-2:** a tenth timeout (12-05
  11:33; the person got through on a resubmit).

## Errors — A3, 2026-12-05 (docs/reads/errors-2026-12-05.md)

- **A3-9 continued (#546 not deployed):** on 12-04, 4 of 8 `streak_save`
  sends went at 18:00 UTC to non-UTC zones (2 Chicago at noon, 2 India at
  23:30). FOUNDER: `supabase functions deploy streak-reminder`.
- **A3-4 step 3 has resolved itself:** the customer came back on 12-04 and
  paid $9 monthly on a new subscription, after one at-checkout decline,
  which sent no mail. FOUNDER: in Stripe, cancel the old 11-17 trial
  subscription and void its open 11-24 invoice if they are still open, so
  the customer does not hold two subscriptions.
- **A3-2:** a ninth timeout in 8 days (12-04 10:57, through on a resubmit).
  The index is still missing.
- **Measurement papercut:** `pro_checkout_clicked.trial` records the
  client's request (`wantsTrial`, flag-based). It does not record what the
  modal offered or what the server applied. A read of offered trials must
  use `pro_modal_shown.trialOffered`.

## Errors — A3, 2026-12-04 (docs/reads/errors-2026-12-04.md)

- **A3-9. `streak-reminder` mails ~30% of people at the wrong hour.**
  - The zone map was the newest 1,000 activation rows (~19 h on 12-03), so
    a person who practised yesterday morning got the UTC fallback.
  - 28 of 93 sends in 30 days (23 people) went at 18:00 UTC to non-UTC
    zones.
  - Fix in #546 (a 48 h window, paged). FOUNDER after merge:
    `supabase functions deploy streak-reminder`.
- **`content_funnel` view is not in production.** The Content funnel
  workflow has 404'd on all 3 runs (11-26, 11-30, 12-04). FOUNDER:
  `supabase db query --linked -f supabase/migrations/20261122160000_content_funnel_view.sql`,
  then the probe `supabase/manual/20261122_content_funnel_view_probe.sql`.
  The ledger read is 12-10.
- **A person wrote (day-2 ask, 12-03):** the main dashboard is "busy",
  there are too many sections, and it is unclear where to start.
  - Who: a registered learner with 7 solves, from Bing → the subqueries
    topic page, on desktop. No contact, so E1 has nothing to reply to.
  - For A4 / B5: one verbatim, not a count. Read it next to the first-run
    and second-session numbers before changing any layout.

## Errors — A3, 2026-12-02 (docs/reads/errors-2026-12-02.md)

- **A3-8. `trial-reminder-cron` scans `users` daily for an audience that
  has been empty since 2026-08-20.** It serves only the old card-less
  in-app trial (`proType 'trial'`). All 52 such accounts have expired,
  no code writes that value any more, and Stripe trials are skipped by
  design. On 12-01 14:00 the scan hit the statement timeout and the
  function returned 500 (pg_cron: "succeeded"). Nobody missed a mail.
  FOUNDER: `select cron.unschedule('trial-reminder-cron');` (save the
  `cron.job` row first, so it can be re-created).
  2026-12-03 (day 12-02): 200 at 14:00, no timeout. The audience is still
  empty, so the unschedule still stands (`errors-2026-12-03.md`).

## Errors — A3, 2026-11-30 (docs/reads/errors-2026-11-30.md)

- **A3-7 (papercut, measurement; its own PR under rule 6b).
  `classifyQueryError` files YEAR, MONTH, DAY, DATEDIFF, DATE_TRUNC,
  DATETRUNC, EXTRACT, TO_DAYS, DATEADD, DATEPART, AVERAGE, LEN as
  `no_such_function`, not `dialect_mismatch`** (`src/utils/query-error.js`,
  `DIALECT_MARKERS`). YEAR alone was 9 people in 120 days, so the
  `dialect_mismatch` series undercounts other-engine SQL. Add the markers
  with a dated note that the series changes from the merge. The user-facing
  half (the hint) is the dark `dialectFunctionHints` PR #478.

## Errors — A3, 2026-11-29 (docs/reads/errors-2026-11-29.md)

- **A3-5 (papercut, B lane). `no such table: table_name` is a copied
  template, not a mistake about the data.** One learner copied the SELECT
  topic explanation's `SELECT column1, column2 FROM table_name;`
  (`TOPIC_EXPLANATIONS` in `src/app.jsx`) into #98, three times. A
  diagnosis line could catch it: when the error names `table_name`, say
  "replace table_name with <the challenge's first table>". Or the
  explanation could use the challenge's own table. n = 1, so it is not
  urgent.

## Errors — A3, 2026-11-25 (docs/reads/errors-2026-11-25.md)

- **A3-4. Deploy `stripe-webhook`: it is behind main, and it revoked Pro from a
  converted trial.** The deployed webhook predates M-01: its rows carry no
  `after_trial`, and its emails have no invoice button. On 11-24 a trial's
  first charge failed with `attempt_count` 0 and no next attempt. The webhook
  read that as "Stripe gave up" and revoked Pro within the hour. The fix is in
  #355 (draft, held under rule 6d).
  FOUNDER:
  1. Review #355.
  2. Run `supabase functions deploy stripe-webhook`.
  3. In Stripe, open the subscription with the open $9 invoice of 11-24
     19:00 UTC. If it is still unpaid, send the customer the invoice's
     hosted link and restore Pro by hand until it is settled.
  2026-11-26: steps 1–2 are DONE (#355 merged, v27 deployed 11-25). Step 3
  is still OPEN. About 35 h later the account still reads `proStatus` false,
  and no `invoice.paid` has reached the webhook (`errors-2026-11-26.md`).
  2026-11-27: still OPEN, about 62 h after expiry. A
  `customer.subscription.updated` reached the webhook at 11-27 03:28 UTC
  and wrote no row (only cancel/reactivate changes are logged); it may be
  this subscription moving status on Stripe's retry schedule. Read its
  status in Stripe (`errors-2026-11-27.md`).
  2026-11-28: still OPEN, about 82 h after expiry; still `proStatus` false,
  no `invoice.paid`, not back since 11-25 (`errors-2026-11-28.md`).
- **A3-5. `pro_events` has no index on `username`, so per-person lookups scan
  the table.** On 11-23 at 15:00 the `checkout-abandon` read
  `username = … AND event IN (plan/checkout clicked)` hit the 8 s statement
  timeout. That code ignores the error, so it treats the person as "never
  clicked" and can send them the modal-abandon note (fail-open). The `used`
  check before the recovery link has the same shape.
  FOUNDER (no downtime):
  `create index concurrently if not exists idx_pro_events_username_event on public.pro_events (username, event);`
  Source half (any lane, small PR in `supabase/functions/checkout-abandon/`):
  skip the person when either read returns an `error`.
  2026-11-26: the source half is #398, held under 6d. After merge,
  FOUNDER: `supabase functions deploy checkout-abandon`.
  2026-11-27: #398 merged 11-26 10:51 UTC, but the deployed function is
  still v14 (2026-09-17); the 11-26 15:00 run used the old code. The deploy
  is still due.
  2026-11-28: still v14; the 11-27 15:00 run used the old code again.
  2026-12-02: it fired again. On 12-01 15:00:04 the lookup timed out and
  v14 mailed that person the modal-abandon note. Right this time: 0
  clicks ever. Deploy and index still due (`errors-2026-12-02.md`).
- **A3-6. A failed sign-in leaves no `pro_events` row.** On 11-27 a
  registered person got four 401s and a 429 lockout from `account-login`,
  then got in 45 min later; only the function logs show it. Papercut: a
  `login_failed {error: invalid_credentials | locked}` event (no username
  typed, no password) would make lockouts countable. Not urgent at n = 1.

## Customer voice — E1, 2026-11-29 (docs/reads/customer-voice-2026-11-29.md)

- **FB-2026-11-29-1. Stripe-shaped questions: payments, merchants, fraud,
  disputes, product adoption.** A trial user with a Stripe interview asked
  for more of these (a reply to the founder; the screen was her Stripe plan).
  Six Stripe-tagged questions already exist on the card dataset (280, 286,
  292, 293, 294, 298), but nothing points a Stripe-target person at them
  first. Product adoption (feature uptake, activation by cohort) has no
  question at all. Start: (a) in the Coach's Stripe plan / the Interview
  tab's Stripe pin, put the six card-dataset questions before the generic
  revenue ones; (b) R1/B3: one or two product-adoption questions on an
  existing dataset, with a source rule like every company claim. A Stripe
  page claim needs the dated reads in C1's Stripe row above.
- **FB-2026-11-29-2. Progressive follow-ups after a correct answer.** The
  same user asked for questions where, once the query is right, the
  interviewer adds a business constraint or asks her to explain an anomaly.
  This is B6's item 10 above ("mock follow-up question after a correct
  answer"), now asked for by a user, not only seen at a competitor. Start:
  one follow-up step on a single Stripe card-dataset question (280 is the
  natural one: add a minimum-volume rule, then "which month did the rate
  jump?"), graded by the existing diagnosis. Dark flag, a ledger claim.
  E1 told her both are "on my list". When either ships, E1 drafts the
  "you asked, it's live" note.
  **Built dark 2026-12-07** (PR feat/challenge-follow-ups, flag
  `challengeFollowUps`, flag-queue row 29): anchored on 362, the Stripe
  set's dispute rate per merchant, rather than 280 (Capital One set);
  step 1 a $250 minimum-volume rule, step 2 the month Copperleaf Books'
  rate jumped. Ledger "the interviewer's follow-up"; metric
  `followup_reach`. E1's note waits for the flip, not the merge.
- **E1 tooling: the Gmail connector rewrites every URL in a draft into a
  `google.com/url` redirect at write time.** Proven 11-29 with a raw read
  of a test draft (bare, `https://` and `<a href>` forms all rewritten).
  The 11-28 "clean links" reply went out redirected. Until fixed, E1
  drafts carry no URLs (titles, or a named button). Not a repo change:
  the connector, or the founder pastes links in Gmail.
- **FB-2026-12-04-1. The main screen is too busy; a returning learner
  could not tell where to start.** `day2` feedback (row 27, screen
  `quests`, 7 solves at the time, intent learning, no Coach goal, back
  after four weeks): too many sections on the main dashboard, unclear
  where to start. The same session showed the goal picker and the debug
  door on open, then CLS 0.38–0.54 and LCP 6.0 s (poor) on the app.
  Start (A4 / B5): with no active goal, lead with one next step (the
  curriculum's next unsolved challenge, or the goal picker alone) and fold
  the rest below it; read `day2` rows for the same theme before building.
  E1's reply says it is "on my list"; when it ships, E1 drafts the "you
  asked, it's live" note.
- **FB-2026-12-08-1. After the first few solves, nothing shows what is ahead.**
  A free user (Snowflake door, 11 solves, moving into a data engineer role)
  replied to the founder: after about six challenges he wanted an overview
  of the topics still to come. Start (A4 / B5): after solve 5-6, one card or
  line that names the next two or three canonical skills on his path, with
  the Skillmap as the source and the curriculum order, never raw id order.
  This fits B1's open → run leak read: people leave without a next step.
- **FB-2026-12-08-2. A progress line toward the next level.** Same reply:
  "something like 'You are halfway through the easy challenges to unlock
  intermediate'". Nothing is locked by difficulty today, so do not invent a
  gate. Show the progress honestly, e.g. "6 of 14 Easy on Joins solved;
  Medium next". It belongs with FB-2026-12-08-1 as one change behind a dark
  flag, with a ledger claim on `second_session_7d`. The founder's reply
  said both are "on my list"; when they ship, E1 drafts the "you asked,
  it's live" note.
- **FB-2026-12-06-1. "Got the offer?" sets `hired` on one press, and a
  person who had no offer was switched to First 90 Days.** Screen: Coach
  (`renderGotTheJobLink`, `setHiredStatus('coach_link')`). A returning
  payer pressed it on 12-04, bought Pro three minutes later, and on 12-05
  answered the founder's congratulations: no offer yet, still looking. A
  second person pressed it on 12-05; unverified. The press swaps the
  Coach's front card and the intent with no confirmation, and the founder's
  outward note read it as fact. Start (B5 / A4, dark flag): one confirming
  step ("Congratulations — did you accept an offer?" yes / not yet), and
  read `post_hire_status_set {status: hired}` against `interview_outcome {passed}`
  before trusting the status anywhere outward. E1's rule from today: never
  congratulate on `hired` alone; ask. E1's reply says it is "on my list";
  when it ships, E1 drafts the "you asked, it's live" note.
- **FB-2026-12-06-2. Clutter, second voice: dark background, too many
  headers, a cluttered Browse page.** `day2` feedback (row 31, guest,
  job-ready, screen `guide`, 1 solve): the background is too dark, the top
  has too many headers, the Browse page is too cluttered to navigate. Same
  theme as `FB-2026-12-04-1` from a different screen four days later; fold
  into that item's work (A4), and check the header stack (status strip,
  tabs, banners) on a 1470-wide laptop. No contact, no reply.
- **FB-2026-12-10-1. A live mock found what the app does not teach:
  removing duplicates without losing columns, and asking before writing.**
  Founder-run 45-minute mock with a long-time Pro user (anonymous by
  request; consent given to use the feedback). Challenges 373, 374, 376,
  378, all solved. Two gaps the app's checker cannot see: (a) on 376 the
  fix offered for the fan-out was `SELECT DISTINCT staff_id` from the
  payroll feed, which corrects the row count but drops the payroll columns
  a report needs; the interview answer keeps one full row
  (`ROW_NUMBER() … = 1`). Start (content lane): a follow-up step on 376
  in the `challengeFollowUps` shape whose expected output includes a
  payroll column, so the DISTINCT-only fix fails, with a hint naming the
  pattern from 378. (b) No clarifying question before writing; the
  hardest part for her was choosing a short path to count extra rows
  (she built a cross join). Start: the concept set gets one "which
  question would you ask first?" item per dataset. Window functions named
  as her hardest topic again.
- **FB-2026-12-10-2. The blocker for a job-seeker can sit before SQL: no
  callbacks.** Same session: applying, no replies, no interview date, so
  no `prepTarget.date` to plan against. She called the LinkedIn-fit idea
  helpful (n=1, no price asked). This is evidence for the get-hired
  design doc's LinkedIn module, not a decision; its spec-review fixes come
  first. Also asked: how often a live mock would help — weekly for a
  beginner, two or three in four days mid-level, one or two a week when
  strong. Paid live mock stays parked until volume (founder, 12-09).
- **FB-2026-12-09-1. A trial user knew the answer and froze on the clock;
  the screen also asked a concept question the app does not practise.**
  Reply to the founder (Microsoft door, 48 solves in the trial week; trial
  not kept; never ask this person for a review). A third-party timed
  assessment: movies never tagged with one genre that carry more than two
  genres, i.e. an anti-join (`NOT EXISTS`) on a many-to-many bridge, then
  `GROUP BY … HAVING COUNT(*) > 2`. He wrote the correct query the next day.
  Second question: what an index speeds up and what it slows down. His
  next employer's recruiter list (a Snowflake shop) asked for the same
  shapes: join row counts on duplicate keys, unmatched records three ways,
  one row per key, and query performance. Candidate report, n=1: evidence
  for content, never a company claim on a page. Start: (a) content lane, one
  Medium on an existing bridge table that needs anti-join + HAVING in one
  query; (b) the concept set gets "index: faster reads, slower writes" and
  one pruning/filter-early item; (c) B6: a short timed warm-up (three solved
  shapes, no hints, a clock) is what he was missing, the founder wrote it
  by hand. Metric: `interview_outcome`, `second_session_7d`.
- **FB-2026-12-11-1. "Build me a plan from the job description, with the
  questions to do first."** A long-time Pro user (anonymous by request) got
  a three-day notice for a BI engineer screen and asked for a preparation
  plan from the posting plus her mock notes, naming specific SQL Quest
  questions. The founder wrote it by hand: three kinds of question read
  from the posting, 15 titles in three blocks, a clarifying-question habit,
  a no-Run rehearsal. The app's plan knows a company and a date, never a
  role or a posting. Start (get-hired design doc, dark flag): on the
  interview plan, an optional "paste the job description" field that maps
  its phrases to the nine canonical skills and reorders the plan's
  challenges; no claim about the employer's interview. Second ask this
  month for a hand-built plan (see FB-2026-11-29-1). Metric:
  `interview_prep_funnel`, `interview_outcome`.
- **FB-2026-12-12-1. "Several independently navigable tracks are mingled
  together": a refunded payer could not see how challenges and lessons
  connect, or where he was.** Reply to the founder's one question (monthly
  subscriber in September, 37 solves, refunded in October; never ask for a
  review). No single view of progress or roadmap across challenges,
  lessons, the Coach and the mocks. Third voice on this theme in ten days,
  and the first from a person who paid and left: fold with
  `FB-2026-12-04-1`, `FB-2026-12-08-1` and `-2` into one change (A4 / B5):
  one screen that says where you are, what comes next and why. The
  founder's reply calls it the top of his list; when it ships, E1 drafts
  the "you asked, it's live" note to the three who asked. Metric:
  `second_session_7d`, `payer_churn`.
- **FB-2026-12-13-1. A checkout-abandoner asked whether SQL Quest covers R
  and Python, and data-scientist interviews.** Reply to the founder (Wise
  door, opened the monthly checkout before solving anything, raised
  affordability; never ask for a review). The answer was no: SQL only, the
  SQL round of a data-science loop and nothing else. Nothing on the Pro
  modal or the company page says the scope, so a person can reach checkout
  without knowing it. Start: one scope line where the plans are shown
  ("SQL only: the SQL round of analyst and data-science interviews"), dark
  flag, read on `modal_click_rate`. Not a request to build R or Python
  (n=1).
- **Exit reasons, 2026-12-07 → 12-13 (`feedback` rows 32–36, internal
  accounts excluded): 2 `too_expensive`, 2 `more_free`, 1 `not_ready`.**
  Five answers, none with a contact or free text. Read with the price
  work, not as a request; the founder wrote by hand to the 12-07
  `too_expensive` person on 12-09, no reply yet. Also this week, a reason
  that is not a problem: an early payer cancelled in September because he
  got the job he was preparing for.
- **FB-2026-12-15-1. A first-round report: a pivot that returned the
  wrong column, and concept questions the app does not drill.** Reply to
  the founder from a long-time Pro user (anonymous by request) straight
  after a business-intelligence screen. Asked: conditional aggregation as
  a pivot (`MAX(CASE WHEN … END)` per status, grouped by customer), the
  difference between ROW_NUMBER, RANK and DENSE_RANK, UNION against UNION
  ALL, a short Python list clean-up, and a dashboard for late deliveries.
  Her two mistakes were not typos: every date column returned the status
  column instead of the date (`THEN operation` for `THEN operation_dt`),
  and the literal's letter case did not match the data. Candidate report,
  n=1: evidence for content, never a company claim on a page. Start
  (content lane): (a) one Medium pivot on an existing event table with
  three date columns, where the expected output fails a query that
  returns the wrong column, and a hint that says "does each column hold
  what its name says?"; (b) the concept set gets the three ranking
  functions on tied rows and UNION against UNION ALL; (c) the dialect
  note on string comparison names letter case. Check the bank first:
  challenge 27 already does UNION ALL. The next round is behavioural, not
  SQL. Metric: `interview_outcome`.
- **FB-2026-12-18-1. "You can't just move on to the next question while
  marking the previous question wrong": the per-question clock in the
  Capital One mock.** In-app feedback (row 40, screen `trials`, a trial
  user who started the trial for this mock and sat it a minute after the
  trial began). The mock is 70 minutes in total, and every question
  also carries its own `timeLimit` (5 to 12 minutes,
  `src/data/mock-interviews.js`); when one runs out,
  `submitInterviewAnswer(timedOut = true)` in `src/app.jsx` records the
  question as unanswered and moves on. The person says the real screen
  has no limit per question; that is one candidate's report, and neither
  dated read in `docs/reads/` settles it, so no page may say it either
  way. Same person afterwards: six mock sittings in two days (both
  Capital One mocks, passed and failed), the readiness test at 89, and
  the trial cancelled on day two. Start (B6, dark flag): on a sourced
  company mock, keep the one total clock and make the per-question time
  a guide (a colour change at the limit, never an auto-submit); a
  dated read on how the assessment is timed before any copy changes.
  Practice Mode already has no clock, but nothing on the timed mock's
  start screen says so. Metric: `trial_funnel`, `interview_prep_funnel`.
  E1's draft says it is "on my list"; when it ships, E1 drafts the "you
  asked, it's live" note. Never ask this person for a review (cancelled).
- **FB-2026-12-18-2. A cancellation confirmed by email, and the card was
  charged four days later.** A monthly payer asked by email to cancel
  (12-05); the founder's reply of 12-07 said it was cancelled and that
  the retry of 11 December would not run. `pro_events` shows the opposite:
  `pro_subscription_status {past_due → active}` on 12-11 (the retry took
  the money), no `pro_subscription_cancelled` row for the account at any
  time, `period_end` 12-23, and the record still reads `proAutoRenew:
  true`. On 12-18 she wrote again, angry, asking for the account to be
  deleted and the payments to stop; the founder promised a refund this
  week. Money and deletion are the founder's. Start (E1 / process, no
  product change needed first): a cancel done by hand is not written to
  the customer until `pro_subscription_cancelled` exists for that
  person; E1's weekly read lists every "cancelled" promise in Sent mail
  against that event. Papercut for A3: the cancel-by-email path has no
  runbook. Never ask this person for a review. Metric: `payer_churn`,
  disputes (zero is the target).
- **Exit reasons, 2026-12-14 → 12-21 (`feedback` rows 38, 39, 41, 42,
  internal accounts excluded): 2 `not_ready`, 2 `more_free`.** Four
  answers, none with a contact or free text; all four at exactly 6
  solves, all four arrived from Google search (two through
  `/sql-exercises/`). No `too_expensive` this week. Row 37 is an
  internal test account (`test5`, matched by `isInternalAccount`) and is
  left out. Also this week: a public-list maintainer accepted the listing
  after the tutor-allowance fixes, and noted that the Terms still name
  the grandfathered Lifetime plan's 100 calls a day, which is accurate
  but should be remembered whenever limits are listed for every plan.
- **FB-2026-12-28-1. "A timer at the top of the screen for every
  question": a count-up clock on a practice challenge.** Reply to the
  founder (12-24) from a free registered user looking for a data
  engineer role: 28 solves in eleven days, back every day, goal
  `job_ready`. He wants to see how long he spends on a question and did
  not know whether Pro has it. It does not: the daily challenge counts
  up (`dailyTimer` in `src/app.jsx`) and the mocks count down, but a
  practice challenge shows no clock and `challengeAttempts` keeps no
  duration. Start (dark flag): a small count-up beside the challenge
  title, from the open to the first correct run, paused while the tab is
  hidden, with a way to hide it; never a limit and never an auto-submit
  (FB-2026-12-09-1 and FB-2026-12-18-1 are both people who froze on a
  countdown). Store the seconds on the attempt, so the weekly report's
  "Avg" (today the daily challenge's time only) can cover practice
  too. Metric: `second_session_7d`, `hint_to_solve`. E1's draft says it is "on my list"; when it ships, E1
  drafts the "you asked, it's live" note.
- **FB-2026-12-28-2. "Company-wise most frequently asked questions",
  asked by someone who has had the company filter in front of him for
  eleven days.** Same reply. The Practice tab already filters by company
  and the Interview tab pins one, and he viewed the Interview tab twice
  (12-24, 12-25) and started one mock; he has no `prepTarget`, so no
  surface ever asked him for a company (`intakeAfterFirstSolve` is still
  off). Two days after the mail he met the Pro modal a fourth time and
  answered `not_what_i_need` (`feedback` row 45). Two separate things:
  (a) discoverability: a `job_ready` person with 20+ solves and no
  company is never shown that the sets exist; (b) the words "most
  frequently asked" are a claim we may not make without a dated source
  (SEO rules, 2026-09-22), so the answer is never a frequency ranking;
  it is the tagged set, said as what it is. Start: for a person with no
  `prepTarget` after N solves, one line on the Practice list that names
  the company filter (the company ask's own copy, flag-queue row 13);
  on the Pro modal, one row that says what a company set is. Metric:
  `company_ask_split`, `modal_click_rate`. E1 asked him which companies
  are on his list; file the answer here.
- **FB-2026-12-28-3. Data engineer candidates, a second voice: the round
  was "a whole pipeline from ingestion to the processing", nothing to
  look up.** Reply to the founder (12-23) from the free user of
  FB-2026-12-08-1 (20 solves, moving from software engineering); the
  person in the two items above is the second data-engineer job-seeker
  in two weeks. The app's goals, roles and copy say analyst:
  `INTAKE_ROLES` has `engineer` but nothing reads it to change what
  comes next. Candidate report, n=1: evidence for content, never a
  claim about any company's interview. The SQL inside such a round is
  small and the bank already has it: latest row per key and
  de-duplication with ROW_NUMBER ("Delete Duplicate Records, Keep the
  Original", "Each Person's Latest Salary Record"), which is what the
  founder's reply pointed him to. Missing: a load that is safe to run
  twice (insert-or-update on a key) and the checks after it (row counts
  in and out, NULLs in the key, totals against the source). Start
  (content lane, R1 first): a dated read on what a data-engineer SQL
  round asks before any page or goal says so; then a short "pipeline
  SQL" path over the existing questions plus two new ones (an
  idempotent load, a reconciliation check), offered when the role is
  `engineer`. Metric: `interview_prep_funnel`, `second_session_7d`.
- **FB-2026-12-18-2, closed from the customer's side (12-28).** She
  wrote that the refund arrived, that she likes the site and may come
  back when money allows; the founder answered the same morning. The
  process item in it (no "cancelled" written to a customer before
  `pro_subscription_cancelled` exists) stays open. Still never a review
  ask.
- **Exit reasons, 2026-12-21 → 12-28 (`feedback` rows 43–46, internal
  accounts excluded): 2 `not_ready`, 1 `too_expensive`, 1
  `not_what_i_need`.** No free text and no contact on any of the four.
  Solves at the answer: 8, 10, 10 and 28; two had told the app
  `interview`, two `job_ready`. The `too_expensive` person stood at
  exactly 10 solves with an interview goal, i.e. at the quota wall. The
  28 is the person of FB-2026-12-28-1 and -2. No day-2 notes and no
  widget messages this week.

## E1, 2026-11-30 — an outward-email cap that does not hold

- **E1-2026-11-30-1. `skill-decay` mails past its own lifetime cap of 3.**
  `MAX_LIFETIME_SENDS = 3` (supabase/functions/skill-decay/index.ts) counts
  past sends with one `email_events` select (`.limit(50000)`), but the table
  holds 1,620 `skill_decay*` sent rows, and a PostgREST read returns at most
  the API's max-rows (1,000 by default) whatever `.limit` says. Most likely
  cause, not yet proven against the project's max-rows setting. Measured
  2026-11-30: 126 people have had 4 to 7 sends (28 four, 33 five, 55 six,
  10 seven); 299 over-cap sends since the week of 10-12, rising (100 in the
  week of 11-16, 122 in the week of 11-23). It runs daily at 10:00 UTC.
  `welcome-back` and `prep-plan-note` count the same way (no over-cap rows
  yet). Start: count per username in SQL (an RPC, or a `.in('username', …)`
  read per batch) instead of pulling every row; a test that fails when the
  count source can be truncated. The fix is an edge function, so the
  founder deploys it; pausing the cron until then is his call.

## Competitor watch — B6, 2026-11-22 (docs/reads/competitors-2026-11-22.md)

Ranked by expected money per hour. B6 builds none of these; each names its lane.
Every competitor fact cited must come from that read (URL + date).

1. **C5 — Capital One assessment block on the blog guide.** SERP for the
   assessment is Blind, Glassdoor, IQ and Dataford guides; nobody offers a
   timed rehearsal. Fetched, dated candidate reports → the mock → question 1.
2. **C5 (+B3) — Wise sourced format section + a 4-question / 60-minute set.**
   No page about Wise's SQL screen ranks; DataLemur's hit is WiseTech. Our
   page has no sourced format section.
3. **C1 — 301 `sql-quest2.vercel.app` → `sqlquest.app`.** The vercel.app host
   is indexed with $19 / 200+ / May 2026 copy. Check Supabase Auth Site URL
   and redirect URLs first (`src/data/config.js` names the vercel.app host).
4. **C2 — drop the AI-coach exclusivity on the comparison pages.** "No other
   platform has it" is stale: StrataAI tutor (10-27), LDS Socratic mentor,
   Aced AI feedback. Keep the specific, still-true claims.
5. **C5 — Revolut: cite the two PracHub candidate reports** (0 today) and put
   the Revolut mock above the fold.
6. **C5 / C1 — Monzo: question 1 and readiness test above the fold;** C1
   checks why the page is absent from an empty SERP.
7. **B4 — price landscape for the monthly read.** $10–15/mo annual cluster,
   Dataford annual = $99 = ours, three lifetimes, LeetCode Black Friday code.
   No agent changes a price.
8. **C2 / C5 — say what a free account gets after a wrong answer** (the
   diagnosis, from `freeTierSentence`); the market's top complaint is
   paywalled solutions. No competitor named.
9. **C6 — cohort retention + funnel conversion topic funnel** (Revolut,
   Chime reports); C7 confirms demand.
10. **backlog (orchestrator) — mock follow-up question** after a correct
    answer, graded by the diagnosis. AI mocks are table stakes in the set.
- **C3 (founder's hand)** — alternativeto.net and the dev.to post state
  $19 / 200+ / 10 categories.

## Live QA — A2, 2026-11-23 (docs/reads/live-qa-2026-11-23.md)

- **Footer links under 44 px on a phone, where #145's rule does not reach.**
  `FOOTER_FIT_STYLE` (`scripts/footer-partner-link.mjs`) sizes `.flk a` and
  `.fnav a` only. Measured at 375 px:
  - the homepage `.flegal` links (Privacy, Terms, Refund) are 17 px tall;
  - the `/for-teams/` footer links are 16 px tall;
  - the Datrick partner link is 28–35 px tall on every page.

  Start: add `.flegal a` and the partner link to the rule, and give
  `/for-teams/` the shared footer. Extend `tests/uiux-footer.test.js`.
- **11 px text outside the footers and question cards, set inline.** It
  falls under DESIGN.md's 12 px floor:
  - company-page hero stat captions and topic-coverage captions
    (`build-company-pages.mjs` and the 23 older pages);
  - `/sql-exercises/` solution pills (`build-exercise-solutions.mjs`);
  - `/vs-sqlzoo/` table notes;
  - the app's primary-tab badges (10 px) and their descriptions (11 px).

  The homepage Coach mock is 11 px under `zoom:.85` on purpose. Leave it, or
  decide it.

## P0 — security and money

1. **Any account's data can still be overwritten with the public anon key.**
   Session tokens are recorded but not enforced (step 4 of
   `docs/plans/account-session-tokens-2026-09-22.md`, "the cut"). In the 7
   days to 2026-10-06, `session_token_misses` logged 50 calls without a token
   from 33 usernames — the cut would refuse those, so the client paths that
   still send none must be found first. Needs the founder's go.
2. **A trial's card failure is invisible.** The webhook handles
   `setup_intent.setup_failed` (since 2026-10-02), but the Stripe endpoint is
   not subscribed to it (dashboard, founder). With `checkoutTrial` on since
   10-01, a 3D Secure failure on a trial leaves no row anywhere.
3. **No trial has started yet** (0 `pro_trial_started` to 2026-10-03, 1 trial
   plan click). The first trial and its day-7 charge must be checked by hand
   (earliest 2026-10-08). If a trial conversion is disputed, `checkoutTrial`
   goes off the same day (ledger rule).
   **Status 2026-11-22:** 9 trials started through the webhook; checked by
   hand per trial in the payer reads. Open only as a watch item.
4. **The modal → checkout step is still the leak.** Milestone ask: 178
   shown → 14 clicked (7.9%, up from 3.4%), but 2 paid in 30 days. The plan
   mix is 19 monthly / 2 annual choosers. There is no single document of the
   funnel's events (PLAN item 1): they exist (`pro_modal_shown`,
   `pro_plan_clicked`, `pro_checkout_clicked`, `checkout_session_fallback`,
   `pro_checkout_expired`, `pro_trial_started`, `pro_purchase_completed`,
   `pro_payment_failed`, `pro_card_setup_failed`) but are spread across
   `docs/agent/metrics.md` and the code. **`docs/funnel.md` written
   2026-10-06** (PLAN item 1), with a new server-side stage 4
   (`pro_checkout_started`); the leak itself is PLAN item 2.
   **Status 2026-11-22:** the `modalPlansFirst` A/B reads 0.91× control at
   100 / 110 viewers (ledger interim) — the fold is not the friction; the
   Stripe-step fix of 11-20 (#70) is the next thing to read.
5. **The AI tutor runs on a $10/month workspace.** The live nudge reaches
   browsers since 2026-10-03 (it never did before — CORS); ~100 wrong submits
   a day, capped at two nudges per challenge. A spend limit took the tutor
   down for three days on 2026-09-27. Check spend weekly until a month of
   data exists.
   **Status 2026-11-22:** `ai_usage` holds steady at ~200 calls a week for
   six weeks (178–283; ~65% are `#nudge` calls), 45–55 people a week, on
   `claude-sonnet-5-5`. The dollars are only in the Anthropic console: the
   founder checks the month's spend against the $10 cap there — at this
   volume on this model the cap may be close.
6. **A guest's trial pays onto the guest row after the person signs in to
   an account** (found 2026-12-07 by the A0 review of #454; residual, not
   fixed there or in the renewal-idempotency PR). A guest who starts a trial
   gets `stripeCustomerId` on the guest row
   (`supabase/functions/stripe-webhook/index.ts:305,446`). If the person then
   signs in to an EXISTING account, `mergeGuestIntoAccount`
   (`src/app.jsx:20404-20416`) keeps the account's money
   (`src/utils/progress-merge.js:136-145`) and `sq_save_user` keeps the
   account row's own server keys, `stripeCustomerId` among them
   (`supabase/migrations/20261122130000_billing_issue_server_owned.sql:90-99,229-235`),
   so the account never gets the customer id. (A NEW registration copies
   it through `p_carry_pro_from`, lines 117-143, and `pickCustomerRow`
   then prefers the account — that path is fine.) On day 7 the charge's
   lookup (`index.ts:108`, `customer-row.ts:31`) finds only `guest_xxx`:
   the matched branch extends Pro on the guest row (`index.ts:585-595`)
   while the person, signed in as the account, stays free, and writes the
   applied `pro_purchase_completed {after_trial: true}` under the guest
   username (`index.ts:601`). `distinctPayerKeys`
   (`src/utils/purchase-funnel.js:70-98`) keys an applied row by username
   alone, so the person is counted as `guest_xxx` — and twice if the
   account also carries an applied money row. Renewals follow the guest row
   for the subscription's life.
   **Fix direction:** move the plan with the person at sign-in, server-side
   and proven by the guest secret: a `sq_save_user` existing-row branch (or a
   small `sq_claim_guest_plan` RPC) that, given `p_carry_pro_from` +
   `p_carry_token` for a paid `guest_*` row, copies `plan_keys` (including
   `stripeCustomerId`) onto the account when the account holds no paid plan
   of its own, and clears them on the guest row; `mergeGuestIntoAccount`
   passes `carryProFrom` like the register path does. Then the webhook's
   existing guest-loses rule in `pickCustomerRow` does the rest. A one-off
   read first: `users` rows `guest_*` with `stripeCustomerId` and an
   account that merged them (`guest_progress_merged.account`), to size it
   and repair any already split.

## P1 — the pages that bring buyers

6. **Capital One page (2 of the first 3 payers prepared for it):** cards
   give the solution shape away, the page quotes six different counts, and
   both mock buttons are Pro without saying so. Frozen until the 2026-10-12
   read; the exact changes are written in
   `docs/plans/capital-one-2026-10-12.md` (section E).
   **DONE 2026-11-22** (branch `feat/capital-one-1012`): read taken —
   branch 3, the blog owns the queries (641 imp, 39 clicks) — section E plus
   steps A–C applied, freeze lifted; ledger "Capital One: the 10-12 read",
   read 2026-12-20.
7. **135 `/questions/` pages have never been crawled by Bing** (all 135 of
   the never-crawled sitemap URLs, `bing_url_status`, 2026-10-01). Bing sends
   about as much traffic as Google. The automatic submitter can re-send them
   from Monday 2026-10-12 (14-day cooldown). Recount on 10-08.
   **Superseded 2026-11-20** (#72): the 307 question pages carry `bingbot`
   noindex, follow — they leave Bing's index on purpose. Closed.
8. **Google brand searches fell from 2026-09-27** (homepage landers from
   Google 127 → 21 week on week). Not explained yet; read `gsc_daily` by query
   before changing any page.
   **Read 2026-11-22** (`gsc_daily` query slice, Friday weeks): not a ranking
   loss — brand (`sql ?quest`) position went 7.9 (Sep 1–26) → 2.6 after.
   Fewer people search the name: brand impressions 99–177 a week in
   September → 22–63 in October–November, brand clicks 47–56 → 5–28.
   Non-brand visible clicks held (11–25 a week). Same weeks, mail sent fell
   ~350 → 84–245 a week (lifetime caps and cooldowns, by design). Not
   proven as the cause; nothing on a page explains it. Watch item, no page
   change.
9. **PLAN item 6 conflicts with what was built.** Bing data lives in its own
   tables (`bing_site_daily`, `bing_stats`, `bing_crawl_daily`,
   `bing_url_status`, `bing_submissions`), not in `gsc_daily` with an
   `engine` column — Bing's query/page rows are weekly buckets, Google's are
   daily, so one table would mix grains. Recommend a read-only view
   (`search_daily` with `engine`) over both instead of a migration; decide
   before session 6.
   **DONE 2026-11-22** (branch `feat/search-weekly-view`, #86): the view,
   at the grain both honour — `public.search_weekly` (engine, Friday
   `week_end`, slice, days), security_invoker, metrics_reader only.
   Migration + rollback + rolled-back probe; **the founder applies it.**

## P2 — performance

10. **`/app` downloads ~1 MB gzipped of JavaScript before it is useful:**
    `public/app.js` 1.39 MB (376 KB gz) and `public/data.js` 2.47 MB
    (646 KB gz, every dataset and the whole bank, needed or not). Split
    `data.js` by dataset and load a dataset when its first challenge opens;
    measure LCP/INP on `/app` first (the homepage is measured, `/app` is not).
    **Status 2026-11-22** (branch `feat/app-boot-timing`): the measuring
    half — `app_opened` carries `bootMs`, `renderMs`, `lcpMs`, `appJsMs`,
    `dataJsMs`, `net`; metric `app_boot` with the split rule written before
    the data. The split waits for 14 days of rows.
11. **React and ReactDOM load from unpkg.com** (`src/app.html`), a
    third-party CDN in the critical path, without integrity attributes.
    Self-host the two UMD files or add SRI.
    **DONE 2026-11-22** (branch `fix/cdn-pins-sri`): SRI on all 16 CDN
    tags + the dynamic sql.js loader, and two moving versions found and
    pinned — `lucide@latest` → 1.77.0, `supabase-js@2` → 2.119.2.
    `tests/cdn-pins.test.js`. Self-hosting is still open (one fewer
    origin), not needed for integrity.
12. **`users_public` computes its JSON for every row** — any sorted or
    filtered read through it rebuilds the table (the leaderboard cost ~39 h of
    DB time in nine days). The fix pattern exists (`leaderboard_public`);
    audit the remaining readers.
    **Status 2026-11-22:** audited on `ops.query_stats_daily` (24 h to
    11-21): no `users_public` sort in the top eight any more; the client
    reads one row through `rpc/sq_load_account`. The heaviest statement now
    is the email senders' scan of `users` (username, email, data) — 40 calls,
    94 s a day, ~2.4 s each. Not urgent; the fix is a narrow view or a
    column filter in the senders (edge-function deploy, founder).

## P3 — missing tests

13. **No test file for `create-checkout-session`** (the function that makes
    every paid session; its price env var once pointed at the old $19 price),
    **`resend-webhook`**, or **`account-password`**. The `ai-tutor` function's
    rate limiting and buckets are pinned only by source greps
    (`tests/live-nudge.test.js`), not run.
    **Status 2026-11-22:** `resend-webhook` — DONE (#88): its Svix check is
    lifted out of the real file and executed in Node, and the compare is now
    constant-time. `account-password` — DONE (#91): its hash helpers and
    the browser's `hashPassword` run on the same inputs, so a format drift
    would fail CI before it locks out a sign-in. `create-checkout-session`
    has `tests/checkout-session.test.js`. Remaining: the tutor's buckets.
14. **`src/app.jsx` is not linted** (`npm run lint` covers `src/utils/` and
    `tests/`). 41,000 lines, the file most edited. Lint it with a separate,
    looser config first; 41 known warnings in the linted part.
    **DONE 2026-11-22** (branch `chore/lint-app-jsx`): `npm run lint` now
    covers app.jsx with a crash-only block (no-undef, rules-of-hooks, dupe
    keys…), 0 errors. The first run found two live ReferenceErrors (a
    referral check dead since 09-08, the guest AI-limit message) and one
    handler named like a hook; all fixed. Tighten one rule at a time.
15. **Most app behaviour is pinned by source guards** (regexes over
    app.jsx), not by rendering. They catch removals, not regressions in
    logic. The smoke test (28 checks) is the only render-level coverage;
    paywall moments (PLAN item 3) have none.
    **Status 2026-11-22** (branch `test/smoke-quota-wall`): the quota wall —
    the paywall that sells most (141 met it, 18 clicked) — now has a render
    check in the smoke: a guest resumed at 10 solves deep-links to an
    unsolved Easy and must get the `challenge_quota` lock, the Pro modal
    under `free_quota` with both plans, and the 10-of-10 counter. 30/30
    locally. Paywall moments (`paywallMoments`, dark) get theirs when the
    flag flips.

## P4 — SEO gaps

16. **`faq_open` and `scroll_depth` are still discarded** — they go to
    Vercel custom events, which the Hobby plan drops. Move them to
    `[data-track]` / `track.js`.
    **DONE before 2026-11-22** (found already fixed): both go through
    `window.sqTrack` (`FIRST_PARTY_ONLY` on the four landing pages) — 22
    `faq_open` and 103 `scroll_depth` rows in the 60 days to 11-18.
17. **Question pages carry `LearningResource` + `BreadcrumbList` but no
    per-question `Quiz`/`Question` structured data**, and the template is
    frozen until 2026-10-27 (template change rule). Plan it for that date.
    **Closed, not doing (2026-11-22):** Google's Education Q&A (Quiz)
    markup feeds a carousel keyed to established curriculum frameworks
    (Common Core, UK National Curriculum —
    developers.google.com/search/docs/appearance/structured-data/education-qa);
    nothing supports SQL interview questions as a subject, so the markup
    would buy no result type. The question pages' snippet was already
    rewritten under the 10-27 rule (#63).
18. **DMARC aggregate reports bounce** (`rua` points at an address with no
    routing rule). Harmless at `p=none`; needed before tightening the policy.

## P5 — dead code and repo hygiene

19. **Stale copies at the repo root, all tracked:** `app.jsx` (883 KB, an
    April copy of `src/app.jsx`), `ai-tutor.ts`, `stripe-webhook.ts`,
    `sql-quest-code-fixes.js`, `plan.md`, plus `src/data/challenges.js.bak`
    and `dist/`. A grep for a function name finds the wrong file first.
    Delete after confirming nothing imports them (nothing in `scripts/`,
    `tests/` or `vite.config.js` does today).
    **DONE 2026-11-22** (branch `chore/remove-stale-root-copies`): all
    seven removed after a `git grep` found no reference outside comments;
    Vercel serves `public/` only. They stay in git history.
20. **Inline mirrors in app.jsx** — the weekly report (~190 lines) and the
    skill-drill helpers duplicate `src/utils/weekly-report.js` and
    `skill-drill.js`; orphan Skill Forge helpers remain.
    **Mostly done before 2026-11-22** (found): both mirrors are gone —
    app.jsx imports `buildWeeklyReport` / `buildDrillQueue` from the
    utils. What remains is a few unused imports (`DRILL_SIZE`,
    `prioritizeBySector`, …), which the app.jsx lint (#82) can catch once
    `no-unused-vars` is turned on for it.
21. **`lapsed-pro` sender exists with copy that is false for part of its
    audience** ("your trial ended" to people whose access we withdrew). It is
    unscheduled; rewrite or delete before anyone runs it.
    **Held 2026-11-22** (branch `fix/lapsed-pro-hold`): a real send now
    returns 423 before reading users or calling Resend; `?dry=1` still
    previews. Takes effect on the founder's next `supabase functions deploy
    lapsed-pro`. The copy rewrite is the founder's (outward email).
22. **Twenty analysis/setup `.md` files at the root** (AI_TUTOR_ANALYSIS,
    SOUND-FIXES, UX-SIMPLIFICATION-GUIDE, …) predate the current product and
    contradict it in places. Move to `docs/archive/` with a dated note.
    **DONE 2026-11-22** (branch `chore/archive-root-docs`): 17 moved with a
    dated `docs/archive/README.md`; `ARCHITECTURE.md` and `TODOS.md` stay
    (linked from README and the ledger); `plan.md` goes with item 19.
23. **`public/weekly/` changes on every build** (date-stamped), so the tree
    is never clean after a build and a careless `git add` ships it.
    **DONE 2026-11-22** (branch `fix/weekly-deterministic`): `/weekly/`
    builds only through `npm run build:weekly` (0 people and 1 Google click
    in 90 days — not worth a daily diff), refreshed once to W47 with the
    footer it never got; llms.txt dated by the lastmod manifest and built
    last. Two consecutive builds now leave the same tree.
24. **`CLAUDE.md` is 1,400 lines** of operating history with stale lines
    (fixed four on 2026-10-06). Keep the repo map at the top current; prune
    sections whose features were removed.
    **Status 2026-11-22** (branch `docs/claude-md-prune`): five historical
    sections moved verbatim to `docs/archive/claude-md-history-2026-11-22.md`
    with one-line pointers (shipped skill-calc fixes, the Public Profile
    deploy notes, the goal gate that was off the same night, the April
    notifications changelog, the done inline mirrors); the free-tier
    section's "all dark" corrected. −3.6 KB. The rest is still operating
    knowledge; prune further only with the founder.

## P6 — data quality traps (for anyone reading numbers)

25. `users.data.lastActive` is epoch-ms on some rows and ISO on others; SQL
    over it needs both branches.
26. `users.created_at` was overwritten on every save before 2026-09-12; use
    `users.data.createdAt` for cohorts.
27. Email `opened` events are structurally zero (open tracking off at send);
    judge campaigns by return within 48 h.
28. **Landing reads counted crawlers as readers** (found 2026-11-22): a
    `landing_view` carried no viewport, so the window-size fingerprints the
    app has stamped since 10-07 could not apply — 941 Shanghai + 855 LA
    no-source "readers" in 30 days against ~250 real blog readers.
    **DONE 2026-11-22** (branch `fix/landing-bot-fingerprint`): track.js
    writes `viewport` and stamps the app's fingerprints; metrics.md says how
    to read across the date.
29. **Passwords are stored as one SHA-256 of salt + password** (found
    2026-11-22 while testing account-password). Fast hash: if `users` ever
    leaked, the hashes are cheap to brute-force. Anon can no longer read
    them (sq_load_account strips them, 09-22), so this is defence in depth,
    not an open hole. Fix shape: account-login re-hashes with PBKDF2 (Web
    Crypto, ≥ 100k iterations) on the next successful sign-in and marks the
    row's scheme; account-password writes the new scheme. Founder's call —
    it touches every sign-in.
- **A/B metric SQL in metrics.md reads crawlers as people (B2, 2026-11-27).**
  `company_direct_split`'s block filters only `metadata.bot` and internal
  names; 45 of the 63 browsers assigned to `companyDirectOpen` by 11-27 are
  `app1lang` crawlers (0 runs), so a read as written dilutes both arms about
  threefold. Swap its filters for the `scripts/scorecard-weekly.sql`
  exclusion block, and check the other A/B blocks (`runnable_starter_split`,
  `mobileRunBar`, `mobileOneLayer`) and `scripts/ab/read-test.mjs` the same
  way. A definition change, so its own PR (README 6b). Owner B2.

## Inbox review — 2026-11-23 (docs/reads/inbox-review-2026-11-23.md)

- ~~**IR-1 (B3/R1). The Stripe reconciliation round that a paying user
  reported** (two partner tables against an expectations table; check the
  key is unique; anti-join in both directions; filter the expectations to the
  partner). Add it to `docs/reads/companies/stripe.md` as "a reconciliation
  round reported by a candidate", unattributed, as the founder promised. Then
  write one challenge in that shape. The Amazon report from the same person
  already became three challenges.~~ **Shipped in #236 (merged 2026-11-24),
  marked 2026-12-07:** dossier row S11 in `docs/reads/companies/stripe.md`
  (round reported 2026-10-12, unattributed) and challenge 330 "Reconcile Two
  Payment Partners' Reports" (Hard, `ecommerce` tables `expected_payments` /
  `partner_a_report` / `partner_b_report`, tagged Stripe).
  `tests/challenge-330.test.js` fails a one-direction answer, an answer with
  the expectations unfiltered by partner (29 rows instead of 7) and one that
  repeats a duplicated report row. 330 is not on `finans_payments`, so it
  sits outside the authored set and leaves the free three (360–362)
  unchanged. FB-2026-11-29-2 (follow-ups) stays open.
- **IR-2 (E2). The feedback widget is used as a help desk it can't serve.**
  Twice a guest asked "what's my mistake" with no contact; the latest was on
  11-19, from the /sql-exercises/ solutions. When the widget opens on a
  challenge screen, attach the challenge id, the last query and the
  diagnosis, and answer on the spot with a link to the diagnosis or the
  tutor ("This box goes to the founder. For this query, the tutor answers
  now."). Measure it with `feedback_submitted` rows that carry a challenge
  id.
- ~~**IR-3 (founder). A payer's job question,** asked 2026-09-14 and never
  answered. One honest line, either way.~~ **Closed 2026-11-24:** the payer
  asked again on 11-24 and the founder answered in the same thread that day
  (no opening promised; he would name her if asked for someone). E1 checked
  on 11-26: the founder's reply is the last message, so no further draft.
- **IR-4 (founder). Acknowledge the 09-15 security report** once #223 is
  deployed. The reporter left no contact, so this item is just to close the
  loop in the ledger.

## Competitor watch — B6 run 2, 2026-11-23 (docs/reads/competitors-2026-11-23.md)

New items only; run 1's ten (PR #179) keep their numbers, progress in §4 of
the read. Every competitor fact cited must come from that read (URL + date).

- **N1 · C5 — Capital One blog guide answers IQ's 11-16 guide.** IQ's
  `/guides/capital-one-data-analyst` (updated 2026-11-16, AI mock button
  above the fold) holds our best payer query twice. Fold into run-1 #1: first
  screen names the reported format from R1's dossier and offers our 70-min,
  14-question timed mock by its specifics; show a visible updated date.
- **N2 · C5 / B3 — the OA bottleneck is multi-file joins and rates under a
  clock.** Confirm the `capital-one-codesignal` mock has a multi-table rate
  question and the guide says so in our words; if not, B3 adds one.
- **N3 · C2 — raise run-1 #4 (AI-coach exclusivity) above run-1 #5.**
  `src/best-sql-practice-sites.html` L102/L635 still claim "the only
  platform … with … an AI Coach"; two more dated counter-examples today
  (IQ AI mock, Prepfully AI Wingman).
- **N4 · B4 — price inputs.** Big Tech Interviews $359.99/yr and $949.99/yr;
  LearnSQL $39 per course, $599 lifetime; Prepfully $99–$279 per coaching
  session. No agent changes a price.
- **N5 · C5 (+B3) — Monzo "debug this query" item** on `/monzo-sql-interview/`,
  framed by the Monzo blog citation already on the page. Prepfully holds the
  SERP with 6 paginated DS bank URLs and no runnable SQL.
- **N6 · C1 (laptop) — check Revolut/Monzo index status and queries before
  any content answer to pagination.** We do not paginate.
- **N7 · C6 — `/sql-exercises/` vs "sql practice questions" intent**
  (LearnSQL blog #1). Add only what our page lacks; no copying.
- **N8 · C5 — one line on the Capital One guide separating the DA
  assessment from the general coding assessment** quantvault.org describes.
  Fold into N1.

## Competitor watch — B6 run 3, 2026-11-24 (docs/reads/competitors-2026-11-24.md)

New items only; run 1 and run 2 items keep their numbers (progress in §7 of
the read: #220 and #215 shipped; R1-2, R1-3, R1-5 still open). Every
competitor fact cited must come from that read (URL + date).

- **P1 · C5 — `/capital-one-sql-interview/` targets "capital one data analyst
  sql interview".** The only practice platform on it is DataLemur's post
  "Updated 2025-02-15", silent on the assessment. Our company page title has
  no "Data Analyst"; add it to title/H1 with a visible updated date.
- **P2 · B3 → C5 — one state-graded challenge in the reported
  sequential-update shape** (IQ 11-16: a seat-reservation question processed
  in order), on our own card/transaction data, using the DML engine (#172).
  C5 adds one sourced line to the Capital One guide. Never copy IQ's text.
- **P3 · C5 — link the Debug hub (`/sql-debugging-practice/`, live 11-24)
  from the Monzo and Wise pages**, one sourced line each (candidates report
  debugging a given query). Closes run-2 N5.
- **P4 · C1 — raise R1-3 (301 `sql-quest2.vercel.app`) to the top.** Its
  `/vs-datalemur/` page ("Updated May 2026") now shows in a DataLemur review
  search.
- **P5 · C2 / C1 — `/sql-mock-interview/` vs a weakly held SERP** (one DE
  mock, Dataford previews, the rest editorial): analyst framing in an H2, the
  two company mocks by their numbers; C1 requests indexing (laptop).
- **P6 · C2 — `/sql-interview-prep-plan/` leads with the date-sized plan**;
  the SERP is course marketing and nobody sizes a plan to the date.
- **P7 · C5 / C7 — HackerRank is the reported test room for Revolut, Wise
  and Stripe.** One sourced line per page after C5 fetches dated reports; C7
  answers "what is the HackerRank SQL test like" on an existing post.
- **P8 · backlog (orchestrator) — re-read R1-10 (mock follow-up) with new
  evidence:** DataDriven ships up to 8 AI follow-ups, curveballs and a
  hire/no-hire verdict (DE only). Claim nothing we lack.
- **P9 · B4 / C2 — DataLemur unchanged: $15/mo, $60/yr, $300 lifetime.** Its
  bank count is stated three ways on one page; C2 quotes none of them.

## Competitor watch — B6 run 4, 2026-11-25 (docs/reads/competitors-2026-11-25.md)

New items only; earlier items keep their numbers (progress in §7 of the read:
only the Monzo format section moved since run 3; P1 and P3 are still the
cheapest open items). Every competitor fact cited must come from that read.

- **Q1 · C6 / C5 / C1 — the Debug hub against an empty SERP.** "fix the sql
  query interview" and "sql debugging practice" are held by docs, blogs and
  single question pages (PracHub, Dataford). Interview framing in the hub's
  title or H2; link it from Monzo and Wise (closes P3); C1 requests indexing.
- **Q2 · C6 — a DML practice hub.** "ddl dml practice exercises" is PDFs and
  Scribd; our state-graded DML items (325–329) have question pages but no
  hub. Generated like the Debug hub, with sitemap and links in one commit.
- **Q3 · C5 / C2 — StrataScratch sells "your interview loop" but pools
  fintech** into one Stripe/PayPal/Block DA loop, with no Capital One,
  Revolut, Wise, Monzo or Chime loop. Show the round-by-round shape above the
  fold on our five consumer-fintech pages; C2 adds one dated comparison line.
- **Q4 · B4 — Black Friday is live:** StrataScratch 40% off Yearly and
  Lifetime, LeetCode $30 off annual. Founder-held; no agent creates a code or
  changes a price.
- **Q5 · B4 / C2 — AI is credit-metered at StrataScratch and LeetCode.**
  Context beside our tutor caps; never claim "unlimited" or "no credits".
- **Q6 · C7 (after a C5 fetch) — practise a query without running it**
  (Wise: short timed sets in a Google Doc). Copy in our own words, sourced.
- **Q7 · C2 guard — timed company mocks are no longer rare** (StrataScratch
  AI mocks per loop, LeetCode Interview Simulations, IQ AI mock). Do not
  claim otherwise.

## Competitor watch — B6 run 5, 2026-11-30 (docs/reads/competitors-2026-11-30.md)

First weekly run. New items only; P3 and R1-3 are done (§7 of the read).
Every competitor fact cited must come from that read (URL + date).

- **S1 · C2 — refresh `/best-sql-practice-sites/`.** Lost Google rank
  (6.5 → 8.3) and last modified 09-07; names three sites while Dataford's
  dated list names eight. Add Dataford, Let's Data Science and Interview
  Query from the read, a visible "checked" date, bump lastmod.
- **S2 · C1 / C5 — Capital One query: better page, no rank.** DataLemur
  (Feb 2025) and Let's Data Science (no format, Pro-gated) rank; we don't.
  C1 reads GSC/Bing for the exact query (laptop); C5 ships P1 (title).
- **S3 · C5 / B3 — Revolut: cite PracHub's dated report** (four-question
  timed screen, half "define the metric, then write it"); closes R1-5. B3:
  one written mock question of that kind in our own words.
- **S4 · C5 — ship the Wise sourced section (R1-2).** Dataford holds the
  query alone with a paywalled, generic guide dated 10-08.
- **S5 · B4 — human mocks sell at ~$139–209 a session** (Dataford, since
  10-17). Input for A06/A08; founder-held.
- **S6 · C5 — Stripe: fetch one dated report before any format claim.**
- **S7 · C5 / C1 — Snowflake query reads as the product;** check GSC
  queries, then one QUALIFY FAQ or drop it from the money set.
- **S8 · no action — no competitor explains the Bing drop.** The Bing-door
  queries are held by W3Schools, w3resource, LearnSQL and PDFs as before.
- **S9 · C2 (after A09) — `/dataford-alternatives/`,** only after S1.

## Competitor watch — B6 run 6, 2026-12-07 (docs/reads/competitors-2026-12-07.md)

S2, S3, S4, S6, S7 done; S1, S5 open; S9 waits on S1 (§7 of the read).

- **S10 · C3 / C1 — money pages need links, not content.** On Capital One,
  Amazon and Stripe the rankers are old or unsourced (LearnSQL's Amazon post
  is 2024-12 with no Amazon data); ours are sourced and absent. C1 reads each
  page's own query first; C3 aims this week's link work at those five pages.
- **S11 · C3 (founder sends) — Boot.dev's 2026 list** ranks first on the
  list query, ranks by "checks your query" and "no account", omits us. One
  addition request, drafted by C3.
- **S12 · C2 — ship S1 now** with a visible "checked" date; three dated 2026
  lists omit us and our list page shows with a stale May snippet.
- **S13 · C1 — alias URLs still listed** (`sql-quest2.vercel.app/…`); the
  301 works. Check GSC/Bing, request removal in Bing if indexed.
- **S14 · B4 / E1 — outcome proof.** IQ sells where members landed beside
  its price. A counted `interview_outcome` line on the modal, founder's go.
- **S15 · C2 — "badly worded questions"** is the recurring complaint about
  three platforms; one test-backed sentence on what we run, no names.
- **S16 · C1 (check only) — Monzo's own blog ranks** on the Monzo query; our
  page already cites it. Confirm our page is indexed.

## Competitor watch — B6 run 7, 2026-12-14 (docs/reads/competitors-2026-12-14.md)

S1/S12 done (#684); S11 done before routing (boot.dev contacted 11-23, no
reply); S5 partly (#711 `tutoringDoor`, dark); S9, S10, S13–S16 open (§7).

- **S17 · orchestrator / C8 — practice inside the assistant.** PracHub sells
  graded practice in Claude Code and Codex through an MCP server on every
  paid plan; Aced exposes a public MCP endpoint. Decide whether a read-only
  free-tier endpoint earns a plan; C8 reads `ai:*` arrivals first.
- **S18 · B4 / E1 — counted outcomes, third site.** Merged into S14.
- **S19 · B4 — price context.** LDS Pro $14.99/mo, 126 graded SQL free;
  PracHub $89.99/yr with a new-account timer and no trial. No price change.
- **S20 · C5 — Walmart and DoorDash cite "Exponent" at tryexponent.com.**
  Rename to "Aced (formerly Exponent)", aced.io URLs, rebuild.
- **S21 · C1 / C5 — Wise vs WiseTech.** Check GSC for `/wise-sql-interview/`
  on the "data analyst" wording; disambiguate the title if it sits in 4–20.

## Competitor watch — B6 run 8, 2026-12-21 (docs/reads/competitors-2026-12-21.md)

S5 corroborated (Prepfully $169–499 a session); S9, S10, S13–S17, S21 open;
S20 is four pages, not two (§7).

- **S23 · C5 — Monzo's Credit interview post** (9 Sep 2026) shows on the
  Monzo query and our page does not cite it. One sourced stages row; it
  names SQL only as a tool, so no SQL round is implied.
- **S20+ · C5 — "Exponent" at tryexponent.com on DoorDash, Walmart, LinkedIn
  and Microsoft.** Rename to "Aced (formerly Exponent)", aced.io URLs, re-read.
- **S24 · C1 / C3 — Monzo SERP is Prepfully listings and Monzo's own posts.**
  Read GSC for `/monzo-sql-interview/`; one link if it sits at 11–30.
- **S25 · B4 — dated, non-renewing packs** (Prepfully $49 / 30 days; PracHub
  Lifetime). Context only, founder-held.

## Career path — First 90 Days and Moving up (plans 2026-11-25)

Founder's request 2026-11-25 ("ilk iş ilk 90 gün" / "yükselme ve güncel
stack"). Two plans, measured starting points in each:
[docs/plans/first-90-days-2026-11-25.md](docs/plans/first-90-days-2026-11-25.md)
and
[docs/plans/moving-up-current-stack-2026-11-25.md](docs/plans/moving-up-current-stack-2026-11-25.md).
Metrics defined in `docs/agent/metrics.md` (rule 6b): `outcome_ask_answer`,
`ticket_door`, `stack_content_reach`, `at_work_share`, `moving_up_goal`.

**Starting point.**
- First 90 Days: 1 real person has set `hired`, 0 non-internal ticket opens
  since 2026-10-04, and 0 `interview_outcome` rows ever.
- Moving up: 0 opens recorded for any id above 321 since 2026-11-15 (Debug
  and DDL/DML included), and 96 dialect-note openers in 90 days.

**First 90 Days, first three tasks**
1. **F1 measure PR** (B2): `outcome_ask_shown`, `first90_link_shown`,
   `ticket_card_shown`, and `interview_outcome.source='in_app'`. Behaviour is
   unchanged.
2. **F1 build:** the in-app "Did your interview happen?" ask, behind a flag,
   with a ledger claim on `outcome_ask_answer`.
3. **F2 build:** a ticket-1 Coach card for Analyst Day-One and job-ready
   people (6+ solves), behind a flag, with a claim on `ticket_door`. Waits
   for founder decision 1 in the plan.

**Moving up, first three tasks**
1. **U1** (A2 walk, then the owning lane): find why no challenge above
   id 321 has an open since 2026-11-15, and fix it with a source guard
   before 2026-12-08, so the 12-22 Debug read has real opens.
2. **U2 measure PR:** the `at_work` intent answer ("I use SQL at work and
   want to move up"), behind a flag, with a claim on `at_work_share`.
   `first_solve_10m` is the guardrail.
3. **U3 draft:** the "Moving up" goal in a branch, from existing ids only.
   Not merged until U2 reads ≥ 10% and the founder approves.

**Founder decisions:**
- Tickets for people who are not hired.
- The outcome email.
- Stripe cancellation reasons and #242.
- The "Moving up" and "SQL with AI" goals.
- The `at_work` answer.
- PostgreSQL mode.
- Python in or out of O2.

The full list is in §9 of each plan.

- **B6/B4 — DataCamp read (2026-12-09):** `docs/reads/datacamp-2026-12-09.md` — differences, seven ranked ideas (Interview Pass and paid mock need the founder), and what a future `/datacamp-alternatives/` may quote (no DataCamp price until a browser re-read).
