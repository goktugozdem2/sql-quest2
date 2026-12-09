# Snowflake — SQL interview dossier

**Dossier date:** 2026-12-02 (R1, weekly money-page refresh; first dossier
2026-11-22). **Refresh by:** 2027-01-31.
**Page:** `/snowflake-sql-interview/` (hand-written
`src/snowflake-sql-interview.html`; its first screen comes from
`scripts/company-first-screen.mjs` since #450, 2026-11-28). The page states
no interview format, and says so.

## Demand (gsc_daily, read 2026-11-22; not re-read this run) — mostly dialect intent

28 days, page slice: 132 impressions / 10 clicks. Query slice, 90 days:
**"snowflake sql practice" 34 / 11 clicks / position 2.0**; "snowflake sql
interview questions" 14 / 0 / 8.7; "\"snowflake questions\"" 12 / 0 / 14.9;
"snowflake practice" 9 / 0 / 8.4; four dialect queries at 1–3 each. Every
click came from a query about **Snowflake's SQL dialect**, not about
interviewing at Snowflake the company.

## Sources

"Read" is the date R1 opened the page in full. Publish date and interview
date are separate columns. "First-hand" = the candidate writes in the first
person; "reported" = someone else retells or lists it.

### New or re-read on 2026-12-02 (WebFetch, except where curl is noted)

| id | source | URL | publish date | interview date | kind | read |
|---|---|---|---|---|---|---|
| S7 | Snowflake Careers blog — "AI Cheat Sheet: How (and When) to Use AI in Your Snowflake Interview" | https://careers.snowflake.com/us/en/blogarticle/ai-cheat-sheet-how-and-when-to-use-ai-in-your-snowflake-interview | **2026-01-20** (the page's own `originalPublishedDate`; not shown on screen) | — | **first-party**, linked from S1 | 2026-12-02: WebFetch 200 with an empty body (client-rendered); full text read from the same page's HTML by a plain curl GET |
| S8 | Snowflake Careers blog — "Navigating the Data Slopes: Applying and Interviewing at Snowflake" | https://careers.snowflake.com/us/en/blogarticle/navigating-the-data-slopes-applying-and-interviewing-at-snowflake | 2025-01-01 (`originalPublishedDate`; a 1 January stamp may be a placeholder) | — | **first-party**, linked from S1 and S7 | as S7 |
| S1 | Snowflake Careers — "Get hired" | https://careers.snowflake.com/us/en/gethired | none (© 2025) | — | first-party | 2026-12-02, re-read; one line not in the 11-22 dossier: you may be asked to attend **at least one interview at an office** |
| S3 | DataDriven — Snowflake data engineer interview guide | https://datadriven.io/companies/snowflake/interview | last updated 2026-09-23 (unchanged) | its list: 2026 (L3), 2025 (L4, L5), 2024 (L5) | prep guide; lists "6 real Snowflake interview questions" as candidate-reported, **with no link to any report** | 2026-12-02, WebFetch 200 + curl of the same page to check wording |
| S9 | PracHub — Snowflake Data Scientist: "Built a Streamlit app instead of LeetCode, rejected after onsite" | https://prachub.com/interview-experiences/snowflake-data-scientist-interview-experience-built-a-streamlit-app-instead-of-leetcode-rejected-after-onsite | 2026-08-25 | Oct 2025 | **first-hand**, "curated and edited by PracHub" | 2026-12-02, 200 |
| S10 | aced.io — Snowflake Data Analyst, L3 | https://www.aced.io/experiences/snowflake-data-analyst-interview-9150b8 | relative: "submitted a month ago" | list: Jan 2024; page: "about 3 years ago" | **reported** (no first-person narration) | 2026-12-02, 200 |
| S11 | Snowflake's Ashby job board (public posting API) | https://api.ashbyhq.com/posting-api/job-board/snowflake | postings dated 2025-08-27 → 2026-11-23 | — | first-party postings | 2026-12-02, curl 200: 385 postings, 6 data-role titles; none describes the interview |

Role lists opened: PracHub `?company=Snowflake&role=Data%20Analyst` — **0
stories**; `…&role=Data%20Engineer` — **0**; `…&role=Data%20Scientist` — 1
(S9). aced.io `?company=snowflake` — not strictly filtered; 5 Snowflake
cards: four software engineer, one data analyst (S10).

### Carried from 2026-11-22 (not re-read this run)

| id | source | URL | date shown | kind |
|---|---|---|---|---|
| S2 | interviewing.io — Snowflake interview process | https://interviewing.io/snowflake-interview-questions | title "in 2024"; edit note Dec 2025 | prep guide (SWE) |
| S4 | GeeksforGeeks — Snowflake campus interview (DE body) | https://www.geeksforgeeks.org/?p=1054489 | last updated 2023-08-31 | first-hand |
| S5 | Exponent guide republished by the University of Miami career center | https://customcareer.miami.edu/blog/2026/05/14/get-a-job-at-snowflake-interview-process-and-top-questions/ | 2026-05-14 | prep guide |
| S6 | Snowflake Analytics Engineer – Finance posting via Wing VC | https://careers.wing.vc/companies/snowflake/jobs/88673160-analytics-engineer-finance | posted 2026-08-04 (closed) | first-party text, third-party host |

**Not usable this run.** Interview Query (Snowflake data analyst guide):
**429** on the one fetch — final for the run, not retried by any route.
Glassdoor, Blind, datainterview.com: not attempted (403 / 402 / 429 on
earlier runs). The analyst reports seen in search results on 11-22 are
still snippets only and still unused.

## Format

| fact | sources | confidence |
|---|---|---|
| **Engineering hiring, as Snowflake states it:** four stages over two to four weeks — a 30-min recruiter/hiring-manager screen; technical interviews of 60 min (live coding and/or system design); a panel of three to five 60-min sessions (+ an optional 30-min tech talk); a decision within a few days. At least one interview may be at an office. | S1 | **first-party**; **SQL is not mentioned** |
| **Any role, as Snowflake states it:** the process "may vary across teams and departments"; an initial screen of **30–45 min** with a recruiter or hiring manager; interviews with the hiring manager and stakeholders, as panels or one-on-ones; **assignments for some roles** (a deck, a writing task or another small project, announced early); technical roles show coding or design skills; interviews are virtual or in person. | S8 (2025-01-01) | **first-party**; new; names no SQL |
| **AI rule:** AI is fine for preparation (resume polish, mock questions, research). It is **not permitted** on application answers, "written assessments, take-home projects, or technical exercises"; coding interviews run **without any coding or AI assistant**, and **one coding interview is held in person**. | S7 (2026-01-20) | **first-party**; new; **page-ready** (not a SQL-round claim) |
| Technical screen runs on CoderPad (+ Zoom) or HackerRank. | S2, S5 | medium (2 guides; engineering) |
| Data engineer loop: recruiter ~30 min → technical phone screen ~60 min "focused on SQL" → onsite 4–5 h with a SQL deep-dive, system design, coding, behavioural. | S3 | low (aggregator; its own three linked candidate reports do not show this loop — one was an ML assessment on HackerRank, one an algorithms test in Java/C++, one an SQL screen of 2–3 medium questions) |
| **Data scientist (one report):** hiring-manager project chat → live technical screen, screen shared throughout, building a small **Streamlit** data app with window-function ("partition") SQL and Python plotting, web search allowed → onsite of three: senior DS, a data engineer on **data modelling**, a DS on a **product case** (metrics and trade-offs). Further steps (presentation, cross-functional, HM) not reached. | S9 (interview Oct 2025) | first-hand, **one report — low** |
| **Data analyst (one report):** recruiter screen → final round; two questions, both behavioural; about two weeks. No SQL, platform or length given. | S10 (interview ~Jan 2024) | reported (not first-hand), one report, old — **low** |
| Analytics and BI postings ask for SQL by name ("Advanced SQL skills"; "strong SQL, Python"; "utilizing SQL … building large-scale relational datasets"). | S6, S11 | first-party postings; **say nothing about the interview** |
| **Data analyst / analytics engineer SQL round:** no readable source. | — | **none** (unchanged) |

**Dialect:** S3 says Snowflake SQL itself (QUALIFY, FLATTEN over VARIANT,
MATCH_RECOGNIZE) matters for data engineers — prep-guide claim, low,
unchanged. No source says an analyst SQL round is in Snowflake's dialect.

## Topics reported

M = 3 sources with candidate-attributed SQL: S3's reported-question list
(an aggregator, counted once), S4 (2023 campus DE), S9 (2025 DS).

- Ranking: nth / second-highest value — 2 of 3 (S3 list, L3 2026 OA and an
  undated L3 screen; S4)
- Window functions in a live build — 1 of 3 (S9)
- Self-join on a manager id (earns more than the manager) — 1 of 3 (S3 list,
  L4 2025 onsite)
- Modelling a cumulative sales-history table — 1 of 3 (S3 list, L5 2025
  phone screen)
- Group and count, then the top group; a bridge-table join — 1 of 3 (S4)
- SQL and warehouse theory — 1 of 3 (S4)
- **Consecutive-day activity — 0 of 3.** Correction: on 11-22 this was
  counted for S3. Read in full on 12-02, it is S3's own practice item ("Try
  a Snowflake-style SQL round", with a claim about how often the shape shows
  up), **not** one of its six candidate-reported questions.

## Question shapes (paraphrased)

- **Second / nth-highest salary (S3, S4).** *Bank: 29, 89.*
- **Earns more than the manager (S3), excluding the person with no
  manager.** *Bank: 17, 149, 315.*
- **Employees on at least one project; the department with the most active
  projects (S4).** *Bank: no project or assignment table* (BACKLOG B3
  "bridge table" line, 11-22).
- **Keep a cumulative sales history beside current data (S3, L5).**
  Modelling, not a bank query.
- **Build a small data app live (S9):** query with window functions and
  plot in Python, talking through it. Not a bank shape; the SQL part is a
  windowed aggregate.
- ~~Three or more consecutive active days~~ — not a reported Snowflake
  shape (see the correction above). The bank's 318 stays good general
  practice; it is not Snowflake evidence.

## Role variants

- **Software / data engineer:** first-party process (S1); CoderPad or
  HackerRank (S2, S5); SQL deep-dive for DE (S3, low).
- **Data scientist:** one 2025 report: a live build with SQL + Python, then
  data-modelling and product-case rounds (S9, low).
- **Data analyst / analytics engineer:** SQL is named in the postings (S6,
  S11); no readable report of an SQL round. The one analyst report (S10)
  describes behavioural rounds only.

## What changed since the 2026-11-22 dossier

1. **Two first-party Snowflake pages, dated:** the AI rule (2026-01-20) and
   the all-roles process (2025-01-01: 30–45 min screen, role-dependent
   assignments, virtual or in person). Neither names SQL.
2. **Correction:** "consecutive-day activity" is not a reported Snowflake
   question. It was in the 11-22 topic counts and the page's first screen
   now relies on it (`scripts/company-first-screen.mjs`, the Pro mock note:
   "the ranking and consecutive-day shapes the reports describe").
3. New role evidence, all low: one DS report (live Streamlit build), one
   analyst report (behavioural only).
4. PracHub has no Snowflake data analyst or data engineer report at all.
5. Unchanged recommendation: keep the page dialect-first and state no
   format. The AI rule is the one first-party fact a page can carry.

## Ready for C1 / C5 (2026-12-02)

See BACKLOG "Money-page refresh, 2026-12-02".
