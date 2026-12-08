# Revolut — SQL interview dossier

**Dossier date:** 2026-12-08 (R1, weekly money-page refresh; first written
2026-11-22; refreshed 2026-11-30). **Refresh by:** 2027-02-06.
**Page:** `/revolut-sql-interview/` (sourced; signed interview-prep archetype
`neobank-analyst`; mock `revolut-analytics-screen`; set 300–311 Revolut-only).
Its format section today rests on **one** source: an Interview Query guide read
September 2026 ("27 candidate reports stamped Q3 2026").

## Demand (gsc_daily page slice, read 2026-11-30)

28 days to 2026-11-28: page 157 impressions / 21 clicks / position 8.0
(down from 205 / 36 / 4.5 in the 11-22 read).

### Demand, read 2026-11-22

28 days to 2026-11-21: page 205 impressions / 36 clicks / position 4.5. Query
slice, 90 days: "revolut sql interview questions" 66 · 27 · 1.5; "revolut data
analyst interview" 3 · 0 · 20.3; "revolut hackerrank test" 2 · 0 · 21;
"revolut data scientist interview questions" 2 · 0 · 22; "revolut hackerrank",
"revolut pandas interview", "revolut analytical test questions" 1 each.

## Sources

Read 2026-11-22 (research helper, spot-checked by R1: R3 re-opened and
confirmed). Fetched with WebFetch unless marked Apify.

| id | source | URL | date shown | type | fetched |
|---|---|---|---|---|---|
| R1 | Revolut Careers — Data team | https://www.revolut.com/careers/team/data/ | none | first-party | Apify 200 (WebFetch 403) |
| R3 | PracHub — "Revolut Data Analyst … a brutal four-question SQL round" | https://prachub.com/interview-experiences/revolut-data-analyst-interview-experience-a-brutal-four-question-sql-round | interview Feb 2026; published 2026-08-25 | candidate report (edited by PracHub) | 200 |
| R4 | PracHub question page built from R3 | https://prachub.com/coding-questions/find-high-value-crypto-users-and-top-ctr | last updated 2026-05-07 | Q&A, **not independent of R3** | 200 |
| R5 | Interview Query — Revolut Data Analyst guide | https://www.interviewquery.com/interview-guides/revolut-data-analyst | "Updated 3 days ago" on 2026-11-22; says 30 reports, "synthesized from 45" | prep guide (aggregates reports) | Apify 200 (WebFetch 429) |
| R5a | the one candidate report shown in full on R5 (Data Analyst, "Interviewed Q4 2026", AI-anonymised by the site) | same URL | Q4 2026 | candidate report on a prep site | Apify 200 |
| R6 | Interview Query — Revolut Data Scientist guide | https://www.interviewquery.com/interview-guides/revolut-data-scientist | "Updated 1 day ago" on 2026-11-22; 28 reports | prep guide | Apify 200 |
| R7 | The Loop (Interview Query) — "Revolut's live SQL round gives you three tables, four questions, and 45 minutes…" | https://theloop.interviewquery.com/r/revoluts-live-sql-round-gives-you-three-tables-four-questions | 2026-04-07 | candidate story, same publisher as R5; only the opening is public (rest behind a submit-to-unlock wall, not passed) | Apify 200 |
| R8 | PracHub — Revolut Data Scientist guide | https://prachub.com/interview-guide/revolut-data-scientist-interview-questions-guide-2026 | updated 2026-09-24 | prep guide; cites only PracHub pages | 200 |
| R9 | Dataford — Revolut Data Analyst guide | https://dataford.io/interview-guides/revolut/data-analyst | updated 2026-09-15 | prep guide, cites nothing | Apify 200 |

Added 2026-11-30 (WebFetch; read date 2026-11-30):

| id | source | URL | date shown | type | fetched |
|---|---|---|---|---|---|
| R10 | PracHub — "Revolut Data Analyst … Recruiter Call, Then a Four-Question SQL Screen" | https://prachub.com/interview-experiences/revolut-data-analyst-interview-experience-recruiter-call-then-a-four-question-sql-screen | interview Feb 2026; published 2026-08-24 | candidate report — **the same Feb 2026 round as R3** (same four questions), published twice by PracHub; counted once | 200 |
| R11 | aced.io — Revolut Senior Data Analyst (L5) | https://www.aced.io/experiences/revolut-senior-data-analyst-interview-c562a8 | listing: interviewed Jul 2026; page: "about 5 months ago", added "about 4 months ago" | candidate report | 200 |
| R12 | PracHub — Revolut Operations Manager: take-home case rejected before deadline | https://prachub.com/interview-experiences/revolut-operations-manager-interview-experience-take-home-case-rejected-before-deadline-c034af1e1d | reported Jul 2026; published 2026-09-04 | candidate report, non-data role | 200 |
| R13 | aced.io — Revolut Senior BizOps & Strategy (L5, UK remote) | https://www.aced.io/experiences/revolut-senior-bizops-strategy-interview-2c7a27 | listing: interviewed Sep 2026 | candidate report, non-data role | 200 |

Refused 2026-11-30: revolut.com/careers/team/data (R1) — **403** to WebFetch
(it was read through Apify on 11-22; not retried through any other fetcher);
Interview Query — 429 (not attempted again after the first 429 of the run);
Glassdoor — 403 on the run's one Glassdoor fetch (Monzo), not attempted here.
PracHub's Revolut Data Scientist filter returns no reports.

Added 2026-12-08 (WebFetch; read date 2026-12-08). R14–R19 are **one
family**: PracHub published them on 2026-12-03, each marked as relayed from
Interview Query and "AI-anonymized by the source" — retold, edited twice,
with a "reported" month and no interview date. Per the 12-06 lesson they may
be the same people as the reports inside R5/R6; none is added to a count
that was not already high.

| id | source | URL | reported / published | type | fetched |
|---|---|---|---|---|---|
| R14 | PracHub: "Revolut Data Analyst interview with cross-border authorization metrics and SQL" | https://prachub.com/interview-experiences/revolut-data-analyst-interview-with-cross-border-authorization-metrics-and-sql-33638 | Oct 2026 / 2026-12-03 | relayed report (offer). **Almost certainly the same candidate as R5a** (same cross-border debit authorisation deep-dive); counted once | 200 |
| R15 | PracHub: "Revolut Data Analyst recruiter interview on Python projects" | https://prachub.com/interview-experiences/revolut-data-analyst-recruiter-interview-on-python-projects-37309 | Oct 2026 / 2026-12-03 | relayed report (in progress; HR call only) | 200 |
| R16 | PracHub: "Revolut Operation Manager interview with an HR screen and SHL assessment" | https://prachub.com/interview-experiences/revolut-operation-manager-interview-with-an-hr-screen-and-shl-assessment-39109 | Oct 2026 / 2026-12-03 | relayed report (in progress) | 200 |
| R17 | PracHub: "Revolut HR screen and planned pandas and math rounds" (Data Scientist) | https://prachub.com/interview-experiences/revolut-hr-screen-and-planned-pandas-and-math-rounds-36319 | Oct 2026 / 2026-12-03 | relayed report (in progress) | 200 |
| R18 | PracHub: "Revolut Data Scientist interview with a recruiter screen and a planned live pandas round" | https://prachub.com/interview-experiences/revolut-data-scientist-interview-with-a-recruiter-screen-and-a-planned-live-pandas-round-39167 | Nov 2026 / 2026-12-03 | relayed report (in progress) | 200 |
| R19 | PracHub: "Revolut Data Engineer interview with a Python assessment and technical theory" | https://prachub.com/interview-experiences/revolut-data-engineer-interview-with-a-python-assessment-and-technical-theory-29916 | Sep 2026 / 2026-12-03 | relayed report (offer) | 200 |
| R20 | aced.io: Revolut Strategy and Ops Manager (Revenue Team), L4, remote | https://www.aced.io/experiences/revolut-bizops-strategy-interview-7e62dd | list card: interviewed Jan 2026; page: "about a year" before it was added "about a month ago" — the dates disagree | first-hand candidate report (rejected after the case) | 200 |

PracHub's Revolut list (page 1 of 14 read) now holds four Data Scientist
reports; its DS filter returned none on 11-30. Not opened (not data roles):
the software-engineer reports (one names a "Gorilla" assessment and
HackerRank-style coding, Dec 2026), a product manager and a product designer
case. Revolut's own pages: `revolut.com/sitemap-index.xml` answers 200 with
an HTML page, not a sitemap, so no first-party posting count was possible;
the careers page was not fetched again (403 on 11-30).

Re-read 2026-12-02 (C5, Apify web-fetch; WebFetch and curl cannot reach
prachub.com from the cloud): **R3** 200, published 2026-08-25, interview
Feb 2026, text as summarised below; **R7** 200, published 2026-04-07 (no interview
date on the page; a third-person report), the public
opening only (three tables, four questions, live, ran out of time on the
fourth; 45 minutes in its title). Both now cited on the page's fourth
rounds card.

Source families (for independence): **Revolut** (R1) · **PracHub** (R3, R4,
R8) · **Interview Query** (R5, R5a, R6, R7) · **Dataford** (R9, probably
derived from IQ) · **aced.io** (R11, R13; new 2026-11-30). PracHub now also
holds R10 (= R3's round) and R12. Not usable: Glassdoor (not attempted — refuses automated
reads), Blind (402), three expired Revolut Data Analyst job posts (404), a
LinkedIn job post (404) whose snippet listed HackerRank → recruiter → 45-min
live coding → 45-min analysis → 45-min bar raiser → 30-min team (snippet only).

## Format

| fact | sources | confidence |
|---|---|---|
| Stages for the data team: intro call → coding challenges → technical rounds → culture fit → team fit (no durations, no platform). | R1 (first-party); R3, R5, R5a, R7 describe the same order | **high** |
| A **timed online test** comes before the live rounds. | R5, R5a ("timed SQL and analytical assessment"), R7 ("automated assessment"), R1 ("coding challenges") | high that it exists |
| The online test is on **HackerRank**. | R5 (R9 likely copies it) | low |
| Online test length/content: ~60–75 min; SQL plus multiple-choice stats/probability/A-B, sometimes Python (one report: six SQL+Python tasks in 75 min; another: 60 min, two SQL + MCQ stats). | R5 | low (the guide's own earlier editions said 30, then 60 min) |
| A **four-question SQL round** after the HR screen, on users / transactions / activity-event tables. | R3 (Feb 2026), R5, R7 | **medium** (2 independent families) |
| That round's length: **45 min** (R7) vs **60 min** (R5) — same publisher disagrees with itself. | R5, R7 | low — do not state a length |
| A case / product interview follows the SQL (or live-coding) round. | R3 (invited to a case right after), R5, R5a, R9, **R11** (live coding → a "data analysis interview" of five case questions) | **high** (three families: PracHub, IQ, aced) — up from medium |
| A bar-raiser round. | R5a, R6, R8, R9 | medium (IQ + PracHub) |
| Data Scientist: live pandas round (~1 h) is the main technical step; SQL only in some accounts; sometimes an optional take-home. | R6, R8 | medium |
| Data Analyst take-home: none reported. | — | — |
| **Operations / BizOps roles get SQL in a week-long take-home** that includes a fraud / financial-crime analysis, after an online aptitude test. | R12 (Operations Manager, Jul 2026: "JIRA workflow, process maps, SQL queries, and a full fraud-detection analysis"), R13 (Senior BizOps, Sep 2026: process improvement + a SQL financial-crime analysis; CCAT-style test, 40 questions in 20 minutes) | **medium** (two families); new |
| Senior Data Analyst (R11): a live coding round, then five case questions on one feature — no SQL detail given for the coding round. | R11 | low |
| *2026-12-08:* **The timed online test's SQL covers window functions, aggregations, joins and multi-step CTEs on financial data, plus a business problem** (R14 = R5a's candidate, Oct 2026, offer). No platform or length named. | R14 (IQ family) | low — one family, possibly one person; the page's "HackerRank" stays on R5 alone |
| *2026-12-08:* The technical deep-dive after the test is live with a senior data lead: authorisation rates, transaction routing, unit economics (R14). | R14, R5a (same person) | low |
| *2026-12-08:* **Data Scientist: three more relayed accounts name a live pandas round and no SQL** (R17: AI-assisted pandas, then a maths round, system design, bar raiser, hiring manager; R18: live pandas problem solving; R17's pandas tasks: joining tables, recurring transactions, retention). | R6, R8, R17, R18 | medium (unchanged: the new three are IQ's family, like R6) |
| *2026-12-08, new role variant:* **Data Engineer**: CV screen → about ten Python questions in an online test (own IDE) → 30 min live coding → database theory (transactions, race conditions) → team fit. No SQL task named. | R19 | low (one report) |
| *2026-12-08:* **Operations / strategy roles open with an aptitude test**: CCAT-style, 40 questions in 20 min (R13), "SHL style" (R16), a 45-min maths aptitude test (R20). The SQL take-home comes after it (R12, R13); R16 and R20 did not reach it. | R13, R16, R20 | **high** that an aptitude test comes first (three independent reports, 2026, from two families: aced.io R13 and R20 — different people and roles — and IQ via PracHub R16) |
| Dialect: not stated. R7 describes a Looker/BigQuery/Trino/dbt stack; R1 lists SQL, Python, Looker, GCP. | R1, R7 | not a format fact |

## Topics reported

M = 6 sources with SQL topic content (R3, R5, R5a, R6, R8, R9) from three
families — not all independent.

- Joins — 6 of 6
- Window functions — 5 of 6
- Date windows / period-over-period (7-day window, MoM, LAG, rolling) — 5 of 6
- Top-N / ranking (ROW_NUMBER vs RANK) — 4 of 6
- Cohort, retention or funnel — 3 of 6
- CTEs — 2 of 6
- Conditional aggregation — 2 of 6
- Users with no transactions (anti-join, NULL) — 2 of 6
- **Define a metric, then write the SQL** — 2 of 6 (R3, R5; two families)
- Fraud / suspicious-activity rules — 2 of 6 (R3; R9 unsourced). **2026-11-30:**
  plus the two non-data take-homes (R12, R13) — fraud or financial-crime SQL
  in 3 independent candidate reports across PracHub and aced.
- Deduplication — 2 of 6
- Status filter (completed vs declined/attempted) — 1 of 6 (R3)

## Question shapes (paraphrased)

From R3 (the only first-person, dated SQL round):
1. Users whose **completed crypto** spend within the **first 7 days after
   account opening** passes a threshold. Tables: users (sign-up date),
   transactions (type, status, amount, time). Skill: date window anchored on
   each user's own sign-up, status filter, HAVING.
2. **Click-through rate per product**, return the best one. Table: an activity
   log of views and clicks. Skill: conditional counts, a ratio guarded against
   zero views, top-1.
3. **Define success for a new premium subscription tier's launch**, then
   compute it from the existing tables. Skill: metric definition, then
   grouped aggregation (the candidate split by country).
4. **Write rule-based flags for suspicious transactions** (e.g. login country
   different from registration country, amount or burst thresholds), then the
   SQL. Tables: transactions, users, activity. Skill: multi-table joins,
   threshold logic, combining rules.

From R5/R6 (prep, aggregated): month-over-month spend growth including users
with no prior month; 7-day rolling average; top-N per group; latest record per
user (ROW_NUMBER); judging a newly released plan with no defined metric.

From R10 (same round as R3, more detail): amounts are in pounds, the crypto
threshold is £100, declined transactions do not count, and the new tier is
named (Ultra); the recruiter call covered relocation of the headquarters and
visa sponsorship for senior roles.

From R11 (Senior DA, Jul 2026; product-analytics case, not SQL): one in-app
partner-offers widget, five questions — which metrics, and a funnel when only
the final purchase is visible (users leave for the partner's site); a
dashboard (audience, metric tree, guardrails); an A/B test; how to measure
without one (difference-in-differences, holdout markets, interrupted time
series); and a conditional-probability question (overall purchase rate across
three tabs, then the share of purchases from one tab — Bayes).

From R12, R13 (non-data roles): a fraud-detection / financial-crime analysis
written in SQL as part of a week-long take-home. No tables or questions given.

From R5a (Q4 2026): a technical deep-dive on why cross-border debit
authorisation rate dropped, and the trade-offs of a fix — a metrics
discussion, not written SQL.

## Role variants

- **Data Analyst** (incl. Product / Financial Data Analyst, R1): online test →
  four-question SQL round → case/product → bar raiser (R3, R5, R5a, R7).
- **Data Scientist:** pandas-first; ML foundations; a specialisation deep-dive;
  some take-homes (R6, R8).
- **Operations Manager / BizOps & Strategy (new 2026-11-30):** aptitude test →
  week-long take-home with SQL (fraud / financial crime) and a process case
  (R12, R13; medium).
- **Data Engineer (new 2026-12-08, low):** Python online test → live
  coding → database theory → team fit; no SQL task named (R19).
- **Analytics Engineer:** sits inside Data Analytics (R1); R7's candidate was
  an analytics engineer on a Data Analyst loop who ran out of time on Q4.

## What changed since the 2026-11-30 dossier

1. **No new first-hand data-analyst SQL round.** The one new DA account with
   SQL (R14, Oct 2026) is the Interview Query candidate already counted as
   R5a; it adds what the timed test covered (window functions, aggregations,
   joins, multi-step CTEs on financial data) — low, one family.
2. **Data Scientist stays pandas-first**: two more DS accounts (R17, R18)
   name a live pandas round and no SQL; R17 adds a maths round and system
   design.
3. **New role variant, low:** Data Engineer — a Python online test and
   database theory, no SQL task named (R19).
4. **Operations roles: an aptitude test comes first** — now high (R13, R16,
   R20). The SQL take-home (R12, R13) is unchanged at medium.
5. No first-party re-read: Revolut's sitemap answers an HTML page, the
   careers page stays 403. The stage line (R1) is still carried from 11-22.
6. **For the page (C1/C5):** nothing new is page-ready for the data-analyst
   format. The "HackerRank screen" card still rests on one family (R5);
   R14 calls it a timed online test and names no platform. The open 11-30
   items (cite R3 for the four-question round; the ops take-home line; the
   case-after-SQL line) are unchanged.

## What changed since the 2026-11-22 dossier

1. **No new data-analyst SQL round.** PracHub's second Revolut DA page (R10)
   is the same Feb 2026 round as R3, written up twice; counted once. It adds
   the £100 threshold, the declined-transaction exclusion and the tier's name.
2. **"A case interview follows the SQL round" is now high** — a third family
   (aced.io, Senior DA, Jul 2026) describes live coding followed by a
   five-question product-analytics case.
3. **New role variant, medium:** two 2026 candidate reports (Operations
   Manager, Senior BizOps) describe a week-long take-home with SQL on fraud /
   financial crime after an aptitude test. Revolut puts SQL in front of
   non-data hires.
4. **Fraud-rule SQL now has three independent reports** (R3, R12, R13) —
   the B3 "combine fraud rules" line moves from low to medium.
5. Revolut's careers page answered 403 this run; its stage line (R1) is
   carried from 11-22, not re-verified.
6. Nothing new on the online test's platform or length (Interview Query 429).

## Ready for C1 / C5 (2026-11-30)

- **Still open from 11-22 and ready:** cite R3 (PracHub, interview Feb 2026,
  published 2026-08-25) for the four-question round — the page cites no
  PracHub report today (BACKLOG C5 item 5 / S3).
- **Page-ready, medium:** "Two 2026 candidate reports for operations and
  BizOps roles describe a week-long take-home that includes SQL on a fraud or
  financial-crime analysis" (R12, R13) — a scope line under roles.
- **Page-ready, high:** a product/case interview follows the SQL round (R3,
  R5, R11).
- **Not page-ready:** the HackerRank platform and the online test's length
  (one family); R11's live-coding contents (none given).

## What changed since the existing read (Interview Query, September 2026)

1. **Independent confirmation:** the four-question SQL round on
   users/transactions/events is now backed by a PracHub candidate report
   (Feb 2026) as well as Interview Query — medium, up from one source.
2. **The status-filter trap is confirmed** by R3's first question (completed
   transactions only).
3. **Not confirmed outside Interview Query:** the "top 10% of users by
   volume" and "monthly active users with completed transactions" questions,
   and the WHERE/HAVING and COALESCE mistakes. Our page states them as the
   reports' — still true of that one source, but they stay single-family.
4. **New shapes:** CTR from an event log; a metric to define for a
   subscription launch; written fraud rules. Two of the four R3 items are
   open-ended (define, then query).
5. **Revolut's own careers page names the stage order** (R1) — a first-party
   line our page does not cite.
6. **Interview Query's guide now counts 30 reports ("synthesized from 45")**,
   not 27, and gives the online test as ~60–75 min; the live round's length
   disagrees inside that publisher (45 vs 60 min).
