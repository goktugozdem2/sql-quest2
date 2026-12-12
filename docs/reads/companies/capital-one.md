# Capital One — SQL interview dossier

**Dossier date:** 2026-12-02 (R1, weekly money-page refresh; first dossier
2026-11-22). **Refresh by:** 2027-01-31.
**Page:** `/capital-one-sql-interview/` (sourced; hand-written; format section
still dated "September 2026" and citing only Blind and prep guides on
2026-12-02) and the blog post
`/blog/capital-one-codesignal-data-analyst-assessment/` (cites CodeSignal's
help page since #220, 2026-11-23).
**Why first:** 2 of the first 3 payers prepared for this screen (CLAUDE.md).
Every Capital One fact below is **as candidates report it**, or as the test
vendor describes its own test. None of it is Capital One's own statement
about its data-analyst screen; Capital One does not publish that format.

## Demand (gsc_daily, read 2026-11-22; not re-read this run)

28 days to 2026-11-21, page slice: blog 658 impressions / 39 clicks /
position 7.3; company page 106 / 9 / 6.3. Query slice, 90 days: "capital one
data analyst assessment" 21 · 0 · 8.0; "capital one code signal assessment"
16 · 0 · 25.4; "capital one codesignal" 11 · 1 · 8.7; "capital one data
analytics assessment" 10 · 0 · 6.8; "capital one data science assessment"
8 · 0 · 9.6; "capital one business analyst codesignal" 5 · 0 · 22.2. Bing
(bing_stats, 90 days): "does capital one codesignal allow sql?" 4 impressions
— answered by V4/V5 below.

## Sources

"Read" is the date R1 opened the page in full. **Publish date** and
**interview date** are separate columns: a page's publish date is never an
interview date. "First-hand" = the candidate writes in the first person;
"reported" = someone else retells it.

### New or re-read on 2026-12-02 (WebFetch unless noted; no Apify, no other fetcher)

| id | source | URL | publish date | interview date | kind | read |
|---|---|---|---|---|---|---|
| V4 | CodeSignal Skills Evaluation Lab — "Data Analytics Skills Evaluation Framework" (paper, two named authors) | https://discover.codesignal.com/rs/659-AFH-023/images/Data-Analytics-Skills-Evaluation-Framework-CodeSignal-Skills-Evaluation-Lab-Short.pdf | **August 2021** (on the paper) | — | assessment vendor, describing its own test; **does not name Capital One** | 2026-12-02, 200 (PDF, read in full) |
| V5 | CodeSignal — "Data Analytics Skills Evaluation Framework: Technical Brief" | https://discover.codesignal.com/rs/659-AFH-023/images/Data%20Analytics%20Framework%20Technical%20Brief.pdf | none shown | — | assessment vendor; does not name Capital One | 2026-12-02, 200 (PDF, read in full) |
| P3 | PracHub — Capital One Senior Data Analyst: "A 70-Minute, 15-Question OA With Excel, SQL, and Stats" | https://prachub.com/interview-experiences/capital-one-senior-data-analyst-interview-experience-a-70-minute-15-question-oa-with-excel-sql-and-stats | 2026-08-25 | Oct 2025 | **first-hand**, "curated and edited by PracHub" | 2026-12-02, 200 |
| P4 | PracHub — Capital One Data Analyst: "SQL and final business case" (McLean, VA) | https://prachub.com/interview-experiences/capital-one-data-analyst-interview-sql-and-final-business-case-815590f1a8 | 2026-09-04 | not stated (page: "Reported Jul 2026") | first-hand, edited by PracHub | 2026-12-02, 200 |
| P5 | PracHub — Capital One Data Analyst: "Power Day cases after a data challenge" | https://prachub.com/interview-experiences/capital-one-data-analyst-interview-power-day-cases-after-a-data-challenge-7b0e5d5d7a | 2026-09-04 | not stated ("Reported Jul 2026"; process ~2 months) | first-hand, edited by PracHub | 2026-12-02, 200 |
| P6 | PracHub — Capital One Data Analyst: "Same OA, now cruise-themed instead of superheroes" | https://prachub.com/interview-experiences/capital-one-data-analyst-interview-experience-same-oa-now-cruise-themed-instead-of-superheroes | 2026-08-24 | Jul 2026 | first-hand, edited by PracHub | 2026-12-02, 200 |
| A1 | aced.io — Capital One Data Analyst, L3 | https://www.aced.io/experiences/capital-one-data-analyst-interview-ce03d5 | relative: "submitted 4 months ago" on the page, "added 3 months ago" on the list | list: Oct 2024; page: "2 years ago" | first-hand | 2026-12-02, 200 |
| P7 | PracHub — Capital One Intern Data Scientist: "CodeSignal, HM call, and a four-round Powerday" | https://prachub.com/interview-experiences/capital-one-intern-data-scientist-interview-experience-codesignal-hm-call-and-a-four-round-powerday | 2026-11-12 | May 2026 | first-hand, edited by PracHub | 2026-12-02, 200 |
| P8 | PracHub — Capital One Data Scientist: "Four random-order rounds and a CodeSignal tech round" | https://prachub.com/interview-experiences/capital-one-data-scientist-interview-experience-four-random-order-rounds-and-a-codesignal-tech-round | 2026-11-12 | Sep 2026 | first-hand, edited by PracHub | 2026-12-02, 200 |
| P9 | PracHub — Capital One Business Analyst: "graph and percentage assessment" | https://prachub.com/interview-experiences/capital-one-business-analyst-interview-graph-and-percentage-assessment-ad8f83453c | 2026-09-04 | not stated ("Reported Jul 2026") | first-hand, edited by PracHub | 2026-12-02, 200 |
| A2 | aced.io — Capital One Business Analyst, L3 (…-5b94e9) | https://www.aced.io/experiences/capital-one-business-analyst-interview-5b94e9 | relative: "submitted 5 months ago" | list: Jun 2026; page: "6 months ago" | first-hand | 2026-12-02, 200 |
| A3 | aced.io — Capital One Business Analyst, L3 (…-593c64) | https://www.aced.io/experiences/capital-one-business-analyst-interview-593c64 | relative: "submitted 5 months ago" | list: May 2026; page: "7 months ago" | first-hand | 2026-12-02, 200 |
| C1 | Capital One Careers — "What to expect during your Capital One interview" (Students 101) | https://www.capitalonecareers.com/what-to-expect-during-your-capital-one-interview-students-101 | none (footer © 2026) | — | first-party, generic | 2026-12-02, re-read; unchanged |

Role lists opened (they give counts, not facts): PracHub
`/interview-experiences?company=Capital%20One&role=Data%20Analyst` (filtered;
4 stories), `…&role=Data%20Scientist` (filtered; 36 stories),
`…&role=Business%20Analyst` (8 stories; two slugs name other roles);
aced.io `/experiences?company=capital-one&role=data-analyst` (not filtered:
11 Capital One cards of mixed roles, then two other companies).

### Carried from 2026-11-22 (not re-read this run)

| id | source | URL | date shown | kind | 11-22 fetch |
|---|---|---|---|---|---|
| V1 | CodeSignal Help Center: DAA structure (article 4407377178647) | https://support.codesignal.com/hc/en-us/articles/4407377178647 | none shown | vendor | Apify 200 (WebFetch 403). **12-02: WebFetch 403 again; not retried by any other route.** |
| V2 | CodeSignal Help Center: DAA rules and score | https://support.codesignal.com/hc/en-us/articles/4407377197847 | screenshots dated 2022-12-02 | vendor | Apify 200 |
| V3 | CodeSignal Help Center: score conversion | https://support.codesignal.com/hc/en-us/articles/13260678794775 | none shown | vendor | Apify 200 |
| C2 | Capital One Careers: "Cracking the business analyst interview" | https://www.capitalonecareers.com/cracking-the-business-analyst-interview-students-101-cdev | none (© 2026) | first-party | 200 |
| P1 | PracHub: Capital One Data Scientist, "Four CodeSignal tasks…" | https://prachub.com/interview-experiences/capital-one-data-scientist-interview-experience-four-codesignal-tasks-and-no-reply-after-nearly-two-weeks | published 2026-08-30 | interview Aug 2026; first-hand, edited | 200 |
| P2 | aced.io: Capital One Data Science Manager | https://www.aced.io/experiences/capital-one-data-scientist-interview-0056f8 | relative only | interview list date May 2026 (12-02 list); first-hand | 200 |
| G1 | thita.ai guide | https://thita.ai/blog/interview/codesignal-capital-one | published 2026-10-21 | prep guide | 200 |
| G2 | Interview Copilot guide | https://theinterviewcopilot.com/blog/capital-one-codesignal-assessment | published 2026-10-26, modified 2026-11-12 | prep guide | 200 |
| B2 | Blind: "Capital One CodeSignal for Data Analysts" | https://www.teamblind.com/post/capital-one-codesignal-for-data-analysts-07h0ouhn | posted Feb 2022 | first-hand | Q1, 2026-11-23 |
| B4 | Blind: "Captial one Code signal for Data Analysis" | https://www.teamblind.com/post/captial-one-code-signal-for-data-analysis-c318r0cw | posted Jun 2025 | first-hand (+ a reply from an account labelled Capital One) | Q1, 2026-11-23 |

Plus the blog post's September table (Blind Dec 2021, Nov 2022; linkjob Aug
2025; extrabrain Feb 2026; finalroundai), dated in
`src/blog/capital-one-codesignal-data-analyst-assessment.html` §Sources.

**Not usable this run.** CodeSignal Help Center (support.codesignal.com):
WebFetch 403 — final for the run; the two vendor PDFs above are different
documents on CodeSignal's own marketing host and carry the same facts and
more. Glassdoor, Blind, Interview Query: not attempted (403 / 402 / 429 on
every earlier run). A search result points at a CodeSignal product page that
lists an "AI-Assisted Data Analytics Assessment" beside the DAA — **search
snippet only, not opened, not used.**

## Format

| fact | sources | confidence |
|---|---|---|
| **The DAA has three parts, 15 items, 70 minutes:** (1) 6 quiz questions on **one** CSV table (under 500 rows; no joins; 10–15 min expected); (2) **1 SQL coding task** ("10–20 lines of SQL", 15–25 min expected); (3) 8 quiz questions on **3–5** CSV tables (500–2,000 rows; merging, conditional aggregation, basic statistical inference; 25–30 min expected). | V4 (Aug 2021), V5 | **vendor, first-party for the test; does not name Capital One** |
| **A Capital One senior data analyst reports exactly that order:** Q1–6 on one CSV, Q7 the SQL question, Q8–15 on the same data split across four CSVs, the last two on confidence intervals; 70 min, 15 questions. | P3 (interview Oct 2025) | first-hand, one report — **with V4/V5 it ties Capital One's DA screen to the DAA's structure: high** |
| The DAA's score scale is **200–600** (V5, V2/V3); the August 2021 paper (V4) gives **600–850** instead. Candidates "are not necessarily expected to complete all tasks" in 70 minutes — how far you get is part of the score (V4). *Corrected 2026-12-12 on re-read of V4/V5 (pdftotext of both PDFs): the 12-02 row credited 200–600 to V4.* | V5, V2, V3 (scale); V4 (600–850, completion) | vendor |
| One candidate saw points, not the scaled score: **SQL question 300 points, every other item 100 (1,700 total)**; skip-and-return allowed; scored on submit, time logged per item. | P3 | first-hand, one report (low) — do not state the weights on a page |
| **SQL dialect:** the vendor's paper says the SQL task is "standard SQL"; its technical brief says the task can use common queries of "MySQL, PostgreSQL, Microsoft SQL". | V4, V5 | **vendor — the 11-22 "unverified" is now verified from CodeSignal's own documents** (still not Capital One's statement) |
| Quiz items are tool-agnostic: the vendor names Google Sheets, Excel, R, Python; candidates report Excel (filter, VLOOKUP, pivot tables) and SQL. | V4; P3; B2 | vendor + first-hand: high |
| **Some quiz items are statistics, not SQL:** the vendor's part 3 includes t-tests and p-values; a Capital One candidate's last two items were confidence intervals. | V4, V5; P3 | vendor + one first-hand report: medium for Capital One |
| The DAA can be retaken twice within 180 days, then a cooldown. | V2 | vendor (11-22, not re-read) |
| **After the DA screen, reports describe a data challenge and case interviews:** OA (Excel + SQL) → a take-home or in-loop **data challenge** with a presentation → a Power Day with case interviews and job fit (P5: four rounds — data challenge, two cases, job fit). One report adds a two-hour business case as the final round, and SQL inside an earlier business-case interview (P4). | P4, P5 (both reported Jul 2026), A1 (interview ~Oct 2024) | **3 first-hand reports — high that a data challenge and cases follow the screen**; round counts vary (medium) |
| A different, themed 12-question online test (cruise scenario; win rates, a mode, an optimisation pick, written justifications; no SQL named) reported by one data analyst; the candidate says earlier posts had a superhero theme. | P6 (interview Jul 2026) | first-hand, one report — **low**; it is not the DAA's 6 + 1 + 8 shape, so which DA roles get it is unknown |
| Capital One's own generic process: automated assessment after applying (some roles); recruiter screen; an hour-long virtual exam on the role's subject (some roles); 30-min hiring-manager pre-screen; take-home **Data Science Challenge** for data-science roles; Power Day of job-fit, behavioural and case interviews; mini-cases ~30 min; video required. **No SQL or CodeSignal named.** | C1 (re-read 12-02, unchanged) | first-party, generic |

## Topics reported

From the vendor (V4/V5), as the SQL task's expected knowledge: selecting,
filtering, sorting; aggregate and count functions; IF/CASE; string
functions; subqueries; inner, left, right and outer joins; window functions
and window aggregates. Excluded: "complex queries", JSON/XML.

From the prep guides (M = 4: linkjob Aug 2025, extrabrain Feb 2026,
finalroundai, G1 Oct 2026 — they repeat each other, so not independent):
joins 4 of 4; GROUP BY aggregates 4 of 4; window functions 4 of 4; CTEs and
subqueries 2 of 4; CASE WHEN 1 of 4; date filtering 1 of 4; ratios, charts,
spreadsheet work 1 of 4.

From the candidate reports that name content (P3, P4, P5, A1 — 4 reports):
SQL 4 of 4; Excel 3 of 4 (P3, P5, A1); a subquery or temp table 1 of 4 (P3);
statistics (confidence intervals) 1 of 4 (P3); presenting a data analysis
2 of 4 (P5, A1).

## Question shapes (paraphrased)

- **DA, part 1 (V4 example, P3):** one table of aggregated logs; define a
  ratio per row, then find the group (date, time slot) with the highest
  average ratio, or the smallest share of a total. Skill: a derived ratio,
  then aggregate at the right grain. *Bank: share-of-total exists (276);
  "average of a per-row ratio vs ratio of sums" is the
  `/sql-average-of-averages/` trap.*
- **DA, part 2 — the SQL task (V4 example):** two tables, items and
  containers with three dimensions; each item goes into the **smallest
  container (by volume) it fits in on every dimension**; count containers
  used per type. Skill: a non-equi join on three inequalities, then pick the
  minimum per item (window rank or correlated subquery), then group. P3's
  candidate describes their Q7 as one subquery or temp table, easy–medium.
  *Bank: R1 found no challenge that joins on inequalities and keeps the
  best match per row (21 and 26 use an inequality join, for pairs, not a
  best fit); checked `challenges.js` and `sector-challenges.js`, 12-02.*
- **DA, part 3 (V4 example):** four CSVs (ads, videos, platforms, stats);
  count rows whose foreign key has no match in the dimension table (an
  anti-join), and test which platforms' mean is significantly below a
  benchmark at α = 0.05. P3: last two items were confidence intervals.
  *Bank: the anti-join exists (278, dormant cards); the significance test
  is not SQL and our mock has none.*
- **DS (P1, P7):** CodeSignal Data Science Assessment, 4 tasks in 90
  minutes, Python (pandas, scikit-learn): three DataFrame tasks (merge CSVs,
  rebuild a multi-join aggregate) and one model to a target score.
- **DS Power Day technical round (P7, P8):** code review — explain a shell
  script, a fit/transform class and its tests, debug unfamiliar code. Not
  SQL, not LeetCode.

## Role variants

- **Data analyst:** CodeSignal DAA — 70 min, 6 quiz + 1 SQL + 8 quiz on CSV
  data (vendor + one first-hand report + the Blind counts: high); then a
  data challenge and case interviews (3 reports: high). One report of a
  different themed 12-question test (low).
- **Data scientist:** CodeSignal Data Science Assessment, 4 Python tasks,
  90 min — **now 3 first-hand reports** (P1 Aug 2026, P7 May 2026, P2 ~May
  2026): **high** (was medium). Data Science Challenge take-home before Power
  Day (C1, first-party); Power Day technical round is code review (P7, P8).
- **Business analyst:** cases first (C2, first-party). The online test is
  graph reading, percentages and multi-step maths, no SQL named (P9); two
  more BA reports name behavioural, maths and a profit question, no SQL (A2,
  A3). **3 reports, none names SQL: high that the BA screen is not a SQL
  test.**
- **Software engineer:** the General Coding Assessment (4 algorithm
  questions) — not ours.

## What changed since the 2026-11-22 dossier

1. **The vendor's own documents give the screen's internal order:** 6 quiz
   (one table) → 1 SQL task → 8 quiz (3–5 tables, statistics). V1's
   "14 + 1" is the same test; the split was not known before.
2. **A first-hand Capital One report matches that order item for item**
   (P3, interview Oct 2025). The link from "Capital One's DA screen" to "the
   DAA" was an inference (medium); it is now high.
3. **Dialect is sourced:** standard SQL; MySQL, PostgreSQL, Microsoft SQL
   accepted (vendor). Was "unverified".
4. **Statistics items exist** (vendor part 3; P3's confidence intervals).
   Nothing on our page, blog or mock says so.
5. **The loop after the screen is now reported:** data challenge +
   presentation, case interviews, Power Day (3 DA reports).
6. **DS screen: medium → high** (third report). **BA: no SQL, high.**
7. Our mock is still 12 multiple choice then 2 written SQL; the vendor's
   test is 6 → 1 SQL → 8, with the SQL item in the middle and (one report)
   weighted three times an MCQ.
8. Unchanged: no candidate-sourced wording for the DA SQL question exists;
   the vendor's example is the only concrete SQL task, and it is CodeSignal's
   sample, not a Capital One question.

## Ready for C1 / C5 (2026-12-02)

See BACKLOG "Money-page refresh, 2026-12-02". In short: the page's format box
can name the three parts with the vendor as source (saying the vendor does
not name Capital One) and P3 as the Capital One report; the dialect line;
"some items are statistics"; one line on what follows the screen; one line
for DS and BA searchers. The mock's split stays the founder's call.

**Later, 2026-12-12 (B3, the founder's go):** `capital-one-codesignal` now
follows the order above — 6 multiple choice on one table (`transactions`),
1 written SQL task, 8 multiple choice over the four tables, the last one a
95% confidence interval; 18 + 20 + 32 = 70 minutes. The SQL task is 30 of 176
points (17%, its old share), not P3's 300-for-SQL (one report, low). No new source was read for
this; item 7 of "What changed" above no longer holds.
