# Amazon — SQL interview dossier

**Dossier date:** 2026-12-08 (R1, weekly money-page refresh; first written
2026-11-22, batch 3; refreshed 2026-11-30). **Refresh by:** 2027-02-06.
**Page:** `/amazon-sql-interview/` (sourced; `SOURCED_FORMATS.amazon` in
`src/data/company-interviews.js`, role "Business Intelligence Engineer / data
analytics roles"; sources: Blind 2025-09-14, Exponent read 2026-09-14, and the
BIE round reported to us by email 2026-10-21 —
`docs/reads/amazon-bie-candidate-report-2026-10-21.md`).
**Why it matters:** Amazon is the one company set that produced a payer
(CLAUDE.md, free-tier boundary), and the page carries 123 impressions in 28
days (INDEX).

## Demand (gsc_daily page slice, read 2026-11-30)

28 days to 2026-11-28: page 121 impressions / 2 clicks / position 19.5
(123 / 5 in the 11-22 read). The page slice's position is not comparable
with the query-slice positions below.

### Demand, read 2026-11-22

Query slice, 90 days: "amazon interview questions on sql" 82 impressions /
0 clicks / position 36.1; "amazon sql interview questions" 29 / 0 / 37.3;
"amazon sql interview" 5 / 0 / 46.4; "amazon sql assessment" 3 / 0 / 50.8;
"amazon business analyst sql interview questions" 2 / 0 / 33.5; "amazon bie
sql interview questions" 1 / 0 / 49.0. Real demand, page 4–5 of results: the
page has impressions but no position.

## Sources

Read 2026-11-22 with WebFetch unless marked.

| id | source | URL | date shown | type | fetched |
|---|---|---|---|---|---|
| A1 | Amazon: Business Intelligence Engineer interview prep | https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/business-intelligence-engineer (301 from amazon.jobs/content/en/how-we-hire/bie-interview-prep) | none shown | **first-party** | 200 |
| A2 | Amazon: university hiring, data roles (BIE and data engineer) | https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/university/data (301 from amazon.jobs) | none shown | **first-party** | 200 |
| A3 | aced.io (ex-Exponent): Amazon BIE interview guide | https://www.aced.io/guides/amazon-business-intelligence-engineer-interview (301 from tryexponent.com) | "Updated 3 days ago by Amazon candidates" on 2026-11-22 | prep guide | 200 |
| A4 | PracHub: Amazon BIE, "SQL Interrupted and a Shortened Phone Screen" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-interview-experience-sql-interrupted-and-a-shortened-phone-screen | interview Sep 2026; published 2026-09-28 | candidate report (edited by PracHub) | 200 |
| A5 | PracHub: Amazon Business Analyst interview with SQL and business case | https://prachub.com/interview-experiences/amazon-business-analyst-interview-with-sql-and-business-case-88452e0571 | interview Jul 2026; published 2026-09-05 | candidate report | 200 |

Added 2026-11-30 (WebFetch; read date 2026-11-30). A1 was re-read the same
day: unchanged, plus two lines not recorded before — the OA result is sent
"within two business days" of completing it, and the loop's outcome
"within 5 business days".

| id | source | URL | date shown | type | fetched |
|---|---|---|---|---|---|
| A6 | PracHub: Amazon BIE, "Deep Leadership Follow-ups, SQL, and Data Visualization" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-interview-experience-deep-leadership-follow-ups-sql-and-data-visualization | interview Aug 2026; published 2026-08-30 | candidate report (phone screen; rejected) | 200, body unlocked |
| A7 | PracHub: Amazon BIE final round, "SQL, Analytics Case Studies, and Two Straight Rounds of Behavioral Questions" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-final-round-interview-experience-sql-analytics-case-studies-and-two-straight-rounds-of-behavioral-questions | interview Oct 2025; published 2026-08-24 | candidate report (onsite) | 200, body unlocked |
| A8 | PracHub: "Amazon Assessment" (BIE) | https://prachub.com/interview-experiences/amazon-assessment | interview Jun 2026; published 2026-11-18 | candidate report (OA only) | 200 |

Also listed by PracHub's BIE filter, not used: "Five Onsite Rounds and a
Verbal Offer" (new grad, Oct 2025) — body locked. PracHub's Data Analyst
filter for Amazon is empty; its two Data Engineer reports (Feb, Aug 2026)
show no SQL in their excerpts. aced.io's Amazon list has no BIE/analyst
report newer than a Nov 2023 intern.

Added 2026-12-08 (WebFetch; read date 2026-12-08). **All seven are one
family:** PracHub published them on 2026-12-03 and 12-04, each marked as
relayed from Interview Query and "AI-anonymized by the source". Each is one
candidate's account; none is the same person as A4–A8 (different dates and
contents). PracHub shows only a "reported" month — no interview date — so
the month below is the report month, not the interview date. All are
retold (relayed, edited twice), not first-hand posts. PracHub's BIE filter
now lists 12 Amazon reports (5 on 11-30). A1 was re-read the same day:
unchanged (no time limit for the OA, no date shown, no dialect named).

| id | source | URL | reported / published | type | fetched |
|---|---|---|---|---|---|
| A9 | PracHub: "Amazon BIE interview: live SQL and dashboard reconciliation" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-interview-live-sql-and-dashboard-reconciliation-4938 | Jul 2026 / 2026-12-03 | relayed report (in progress) | 200 |
| A10 | PracHub: "Amazon BIE assessment on self-joins and SQL scenarios" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-assessment-on-self-joins-and-sql-scenarios-306 | Apr 2026 / 2026-12-04 | relayed report (OA only) | 200 |
| A11 | PracHub: "Amazon BIE SQL and business case" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-sql-and-business-case-10318 | Apr 2026 / 2026-12-03 | relayed report (rejected after the HM round) | 200 |
| A12 | PracHub: "Amazon BIE interview with timed SQL and a final interview loop" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-interview-with-timed-sql-and-a-final-interview-loop-961 | Jun 2025 / 2026-12-04 | relayed report (rejected) | 200 |
| A13 | PracHub: "Amazon BIE interview with MySQL syntax and project deep dives" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-interview-with-mysql-syntax-and-project-deep-dives-960 | Jun 2025 / 2026-12-04 | relayed report (rejected) | 200 |
| A14 | PracHub: "Amazon BIE interview with two live SQL interviews" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-interview-with-two-live-sql-interviews-959 | Jun 2025 / 2026-12-04 | relayed report (rejected) | 200 |
| A15 | PracHub: "Amazon BIE interview with shipment aggregation and a bar raiser interview" | https://prachub.com/interview-experiences/amazon-business-intelligence-engineer-interview-with-shipment-aggregation-and-a-bar-raiser-interview-962 | Mar 2025 / 2026-12-04 | relayed report (offer) | 200 |
| P1 | Amazon's own BIE postings on amazon.jobs (public search JSON), counts only | `docs/reads/companies/amazon-postings-2026-12-08.md` | read 2026-12-08 | **first-party** (job postings) | 200 |

Carried, not re-read today: Blind BIE L5 2025 thread (2025-09-14, replies to
2025-10-15; Blind now answers 402), and **R0**: the BIE round reported to
us by email on 2026-10-21 (`docs/reads/amazon-bie-candidate-report-2026-10-21.md`;
name withheld; cited on the page as "reported to us").

**Added 2026-12-15: R1**, a BIE technical screen reported to us by email on
2026-12-15 by the same person as R0
(`docs/reads/amazon-bie-candidate-report-2026-12-15.md`; name withheld). In
it: conditional aggregation that pivots an order event log long to wide
(each event's date into its own column), ROW_NUMBER vs RANK vs DENSE_RANK,
UNION vs UNION ALL, a Python list clean-up without pandas, and a
late-deliveries dashboard design. One report. *Bank:* the shape is now card
380 "One Row per Order From an Event Log" (tagged Amazon). Before it, the
bank had only the counting pivot (14).

Refused today: Medium BIE experience post — 403; igotanoffer BIE guide — 403;
LeetCode Discuss — 403 (site-wide this run). Interview Query not attempted
(429 on every other company this run). Glassdoor not attempted.

## Format

| fact | sources | confidence |
|---|---|---|
| **BIE stages, as Amazon states them:** application → **online assessment** → one or two technical phone screens (some candidates go straight to the loop) → the interview loop. | A1 | **first-party** |
| **The BIE online assessment has three parts — a SQL challenge, a "Working with SQL" part and a Work Styles survey — and is open for seven days.** | A1 | **first-party**; **not on our page today** |
| **Phone screen: 60 minutes with a senior leader**, covering SQL, technical and Leadership Principles questions. Candidate reports describe being told 75 minutes (Blind 2025; A4, where it ended after about an hour). | A1; Blind (Sept), A4 | first-party for 60; the 75 is medium (2 reports) |
| **Loop: five 55-minute interviews** with members of the BI community; each interviewer typically asks two or three behavioural questions. | A1 | first-party; the page's "about five rounds" + "45 min to an hour" can tighten |
| BIE technical competencies Amazon names: SQL and basic scripting; analytical problem solving; visualisation, metrics and reporting; business acumen and requirements gathering. No visualisation tool named. | A1 | first-party |
| University (intern / new-grad) data roles: full-time = one 45–60 min interview, then three to four more of 45–60 min; technical interviews mix verbal and coding exercises. | A2 | first-party |
| **Three SQL problems in a ~60-minute round, each with follow-ups**: BIE, reported to us (Oct 2026); Business Analyst screen with three SQL questions, a behavioural deep-dive and a business case (A5, Jul 2026); **BIE phone screen with three SQL questions plus visualisation and LP follow-ups (A6, Aug 2026)**. | R0, A5, A6 | **high** (3 reports, 2026) — up from medium |
| The editor: a shared editor where queries often cannot be run (Blind 2025); an Amazon-branded web editor (R0). Whether code runs is not stated by Amazon. | Blind, R0 | medium for "do not count on running it" |
| A **dashboard design task** can sit in the technical screen: one page of metrics and charts for an operations process. | A4; A1 names visualisation as a competency | medium (first-party competency + 1 report) |
| **Data-visualisation questions sit beside the SQL in BIE rounds**: a dashboard to design (A4, screen, Sep 2026), visualisation in the phone screen (A6, Aug 2026), "explain a dashboard you built" in an onsite round (A7, Oct 2025). | A4, A6, A7; A1 (competency) | **high** (3 reports + first-party); new |
| **Onsite of five rounds** (A7): (1) visualisation + an analytical case + a behavioural question; (2) SQL — two problems — + a behavioural question; (3) a product-market-fit case and a root-cause question + a behavioural question; (4–5) behavioural deep-dives. Matches Amazon's "five interviews" (A1). | A7, A1 | first-party for five; the round contents are one report (low) |
| The OA's SQL part is graded by **test cases** ("passed all test-cases"), finished in two of the seven days. | A8 | low (one report) |
| Outcome timing: OA result within two business days; loop outcome within five business days. | A1 | first-party; new |
| Technical screen: "at least five questions" across SQL, Python, visualisation and business analytics; onsite five to six rounds of 45–60 min with a bar raiser. | A3 | prep guide, low on its own; agrees with A1 on the loop |
| *2026-12-08:* **The online assessment's contents, as candidates report them:** SQL coding problems (A10 "easier than expected"; A11 four, easy to medium; A13 four, medium to hard), multiple-choice items, and a scenario section — A10 names it "Working with Data", Amazon names it "Working with SQL". | A10, A11, A13, A15, A8; A1 (the three parts) | first-party for the parts; the number of SQL problems varies (2 expected, 4 reported twice) — low on a number |
| *2026-12-08:* **Multiple-choice OA items ask you to find the error in a query or predict its output** (A10: self-joins written without aliases, find the mistake; A13: output prediction). | A10, A13 | medium (2 reports, **one relaying family**) |
| *2026-12-08:* **Two or three SQL problems in the phone screen.** Two in A9 and A13, three in R0, A5, A6. | R0, A5, A6, A9, A13 | high that it is a few problems, not one; the page's "three" should read "two or three" |
| *2026-12-08:* **Query optimisation as a follow-up** (A11, the HM round; A14, the first technical round, live performance troubleshooting). | A11, A14 | medium (2 reports, one family) |
| *2026-12-08:* **Python appears somewhere in the BIE process** — OA (A11, A15), a quiz (A14), a loop round in a notepad-style editor (A13). | A1 ("basic scripting"), A11, A13, A14, A15 | first-party competency + 4 reports, one family |
| *2026-12-08:* Stage order differs by team: A15 had a phone screen **before** the OA; A11 a one-hour hiring-manager round with SQL and a pricing case after the assessment. Amazon says some candidates skip the screen (A1). | A1, A11, A15 | first-party that it varies |

**Dialect:** no source says what dialect the interview uses. One relayed
report (A13, Jun 2025) says the OA "leaned into MySQL-style syntax" (low,
one report). **New 2026-12-08, first-party:** Amazon's own BIE postings name
Redshift in 75 of 96 (P1), next to Oracle and NoSQL and its AWS stack — what
the team works on, not the interview's dialect.

## Topics reported

**Recounted 2026-12-08: M = 12** candidate reports with SQL topic content —
the 5 below plus A9–A15. Seven of the twelve are one relaying family
(Interview Query via PracHub); read the counts with that in mind.

- Joins (incl. self-joins, two-table aggregation) — 11 of 12 (all but A11)
- Window functions / ranking — 8 of 12 (Blind, R0, A6, A9, A11, A12, A13, A14)
- Rolling or trailing windows over dates — 4 of 12 (R0, A9, A12, A13)
- CTEs — 3 of 12 (A6, A12, A13)
- Edge cases, duplicates, validating the result as follow-ups — 3 of 12 (R0, A4, A9)
- Year-over-year or period comparison — 2 of 12 (A4, A12)
- **In one period and not another (anti-join / exclusion)** — 2 of 12 (A12, A15); new
- Grouped aggregate against a group or company average — 2 of 12 (R0, A4)
- Shares by segment — 2 of 12 (A4, A7)
- Query optimisation / performance — 2 of 12 (A11, A14)
- **Reading a query: find the error or predict the output** — 2 of 12 (A10, A13); new
- One each: consecutive-day streaks (R0), pairing in/out events (A7), status
  decides what counts as revenue (A12), NULLs in a ranking (A12), top N and
  bottom N in one result (A12), distinct customers per month (A15), string
  aggregation (A13)

### The 2026-11-30 count (kept for the record)

M = 6 candidate reports with SQL content (Blind 2025, R0 Oct 2026, A4 Sep
2026, A5 Jul 2026, A6 Aug 2026, A7 Oct 2025 — A5 names no topics, so topic
counts use **M = 5** from 2026-11-30; they used M = 3 on 11-22).

- Joins, incl. self-joins and join semantics — 5 of 5 (Blind, R0, A4; A6 a
  two-column join key and moving a filter from WHERE into ON; A7 combining a
  mobile-login and a desktop-login table)
- Window functions / ranking (ROW_NUMBER vs RANK vs DENSE_RANK) — 3 of 5 (Blind, R0, A6)
- Grouped aggregates compared against a group or company average — 2 of 5 (R0, A4)
- Shares / percentages by segment — 2 of 5 (A4 share over a threshold; A7 mobile-only / desktop-only / both)
- Year-over-year comparison — 1 of 5 (A4)
- Consecutive-day streaks / rolling windows — 1 of 5 (R0)
- Pairing events into durations (in/out timestamps → hours per day) — 1 of 5 (A7)
- CTE vs subquery as an accepted rewrite — 1 of 5 (A6)
- Edge cases and duplicates as follow-ups — 2 of 5 (R0, A4)

## Question shapes (paraphrased)

- **Above the group average (R0):** employees paid more than their
  department's average. *Bank: 131, 171.*
- **Rated twice, higher second time (R0).** *Bank: 317.*
- **Three consecutive login days, then any three in a rolling seven (R0).**
  *Bank: 318, 319.*
- **Teams that beat targets but lag on growth (A4):** departments where more
  than half of employees beat their quarterly target, but the department's
  sales growth is below the company-wide average, year over year. Tables:
  employees, departments, sales, targets. Skills: a share computed with
  conditional aggregation, a company-level benchmark in a CTE or subquery, a
  YoY comparison, two conditions in HAVING. Follow-up: an employee who
  belongs to two departments (a bridge table and the fan-out it causes).
  *Bank: **no targets/quota table and no employee–department bridge**; the
  parts exist separately (30 YoY, 108 above average) but not together.*
- **Two join keys (A6, Aug 2026):** a join that is only correct on two
  columns; the candidate missed one and had to ask what a column meant.
  Skill: reading the schema before joining. *Bank: not checked this run.*
- **WHERE or ON? (A6):** can this filter move from WHERE into the join's ON?
  (For an inner join, yes — the expected answer.) *Site: the trap page
  `/sql-left-join-where-filter/` teaches the outer-join half.*
- **Mobile only, desktop only, both (A7, Oct 2025):** two login tables, one
  per device; the share of users in each of the three groups. Skills: a full
  outer join or a UNION + conditional aggregation, the denominator over the
  union of users. *Bank: no such challenge (title grep 2026-11-30).*
- **Hours worked per day from badge events (A7):** in and out timestamps per
  employee; pair each in with its out and sum per day. Skills: LEAD or
  ROW_NUMBER pairing, date bucketing, unmatched events. *Bank: no such
  challenge; 162 sessionises orders, a different shape.*
- *2026-12-08 (relayed reports, one family; each shape is one report, low):*
  - **Top and bottom ten in one answer (A12):** rank records both ways and
    return the ten highest and ten lowest together, with NULLs handled.
    *Bank: no title or description match for "bottom N" (grep 2026-12-08).*
  - **Titles that sold last year but not this year (A12):** totals per title
    for two years side by side, flagging titles with no sales in the later
    year. Skills: conditional aggregation or a left join, a NULL that means
    "no sales".
  - **Trailing revenue where the status decides (A12):** revenue by date
    over a trailing window, from orders whose status is completed, refunded
    or cancelled. *Bank: the parts exist (24 running total, 329 refunds), not
    together.*
  - **Products shipped only in one year (A15):** "only" excludes products
    that also shipped in any other year. Skills: NOT EXISTS, or HAVING on
    the minimum and maximum year. *Bank: no match for "only in" (grep).*
  - **Monthly shipped quantity and distinct customers (A15):** join a
    shipping and a customer table, group by month, sum and count distinct.
  - **A rolling metric over time (A9)** and **customers chosen by their
    order behaviour (A9)** — no tables given.
  - **Spot the error in a self-join with no aliases (A10, multiple choice).**
    *Site: the debug set ("an AI assistant wrote this query, find and fix the
    bug") is this shape; it is dark behind `debugQuestions`.*
  - **A stakeholder says a dashboard number is wrong (A9, case):** confirm
    the definition, compare with the source, trace each transformation,
    check missing rows, duplicates, bad joins and stale data. Not written
    SQL. *Site: the First 90 Days tickets and 330 (reconcile two reports)
    are the nearest.*
  - **Books sales fell 6% — design the dashboard (A13, phone screen).**
- **Operations dashboard (A4):** define the metrics and charts for one page
  on warehouse inbound performance. Not SQL; it says the BIE screen also
  tests metric definition.

## Role variants

- **BIE:** OA with SQL (first-party) → 60-min phone screen → five 55-min
  interviews; SQL, visualisation, metrics, LPs throughout.
- **Business analyst:** OA, then a screen with three SQL questions and a
  business case (A5, one report). Low-medium.
- **Data engineer:** SQL plus ETL and data modelling (A2, first-party role
  description). No readable candidate report today.
- **Intern / new grad (BIE, DE):** two-stage, 45–60 min interviews (A2).

## What changed since the 2026-11-30 dossier

1. **Seven more BIE reports** (A9–A15), all relayed from Interview Query by
   PracHub on 12-03/04 (one family; reported Mar 2025 → Jul 2026). Topic
   counts now use M = 12.
2. **The OA's contents now have candidate accounts** that match Amazon's
   three parts: SQL coding, multiple choice, a scenario section (A10, A11,
   A13, A15). New, medium: multiple-choice items that ask you to **find the
   error in a query or predict its output** (A10, A13).
3. **"Three SQL problems" becomes "two or three"**: A9 and A13 had two in
   the phone screen. Still high that the screen holds a few SQL problems.
4. **Visualisation beside the SQL: now seven reports** (A4, A6, A7, A9,
   A12, A13, A14) plus Amazon's competency list.
5. **First-party dialect line:** Amazon's own BIE postings name Redshift in
   75 of 96 (P1, counts file). The page's FAQ "We have no source for what
   Amazon runs internally" is now out of date, the same fix Wise got.
6. New shapes (one report each, low): top and bottom ten together; sold
   last year, not this year; products shipped only in one year; trailing
   revenue by status; a dashboard number someone says is wrong.
7. A1 re-read: unchanged.

## Ready for C1 / C5 (2026-12-08)

- **Page-ready, first-party:** the dialect FAQ can say "Amazon's own
  Business Intelligence Engineer postings name Redshift (75 of the 96 on
  amazon.jobs on 8 Dec 2026), next to Oracle and NoSQL; none says what the
  interview's SQL runs on — practise standard SQL." Source: P1.
- **Page-ready, high:** "two or three SQL problems" in the phone screen,
  not "three" (R0, A5, A6, A9, A13).
- **Page-ready, medium (say "two candidate reports"):** the OA's multiple
  choice can ask you to find the bug in a query or predict what it returns
  (A10, A13). C5: link the debug set when `debugQuestions` is on.
- **Still open from 11-30:** the BA row and visualisation wording, the
  outcome timings, the WHERE-vs-ON link (BACKLOG, R1 2026-11-30).
- **Not page-ready:** the MySQL-style OA (one report); every new shape
  (one report each); the number of OA SQL problems.

## What changed since the 2026-11-22 dossier

1. **"Three SQL problems in one round" is now high**: a third 2026 report
   (A6, BIE phone screen, Aug 2026) joins the BIE round reported to us and the
   Business Analyst screen.
2. **Visualisation beside the SQL is now high**: three BIE reports (A4, A6,
   A7) plus Amazon's own competency list. The page says "one September 2026
   report".
3. **First readable onsite report** (A7, Oct 2025): five rounds, one of them
   SQL with two problems; the other SQL-free rounds are cases and
   behavioural. Agrees with Amazon's five interviews.
4. **Two new B3 shapes** (A7): device-overlap shares and hours from in/out
   events. One report each — low.
5. First-party lines not recorded before: OA result within two business
   days, loop outcome within five business days.
6. One OA report (A8): graded by test cases. Low.

## Ready for C1 / C5 (2026-11-30)

- **Page-ready, high:** change the "Business analyst" row and the "three SQL
  problems" wording to three reports — BIE (reported to us, Oct 2026), BA
  (PracHub, Jul 2026), BIE (PracHub, Aug 2026; A6).
- **Page-ready, high:** "Alongside the SQL" can say three BIE reports
  describe visualisation questions — design a dashboard, or explain one you
  built — not "one September 2026 report" (A4, A6, A7).
- **Page-ready, first-party:** the outcome timings (A1).
- **C5:** A6's WHERE-vs-ON question is the trap page's subject; link it from
  the Amazon page's question list.
- **Not page-ready:** A7's round-by-round contents and both its shapes (one
  report); A8's test-case grading (one report).

## What changed since the 2026-09-14 read and the 2026-10-21 report

1. **First-party BIE page found (A1).** It names the online assessment (three
   parts, two of them SQL, seven days), the 60-minute phone screen, and five
   55-minute loop interviews. Our page has no OA row and cites only a
   candidate and a prep guide for the stages.
2. A second readable BIE report (A4, Sep 2026) with a new shape: a share
   threshold against a company benchmark, year over year, with a
   many-to-many follow-up.
3. A Business Analyst report (A5) that also has three SQL questions in one
   screen, so "three SQL problems in an hour" now has two reports.
4. Exponent's guide moved to aced.io; same content as September, newer
   "updated" stamp.
