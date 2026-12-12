# Robinhood — SQL interview dossier

**Dossier date:** 2026-12-12 (R1, first dossier; R1 reopened for one run by
the founder's go in chat, 2026-12-12). **Refresh by:** 2027-02-10.
**Postings:** `robinhood-postings-2026-12-12.md`.
**Page:** none. Earlier reads: `docs/reads/company-page-candidates-2026-09-09.md`
(rejected: six fresh SQL-titled incumbents including DataLemur) and
`docs/reads/company-research-2026-11-20.md` (DEFER: the only fetched SQL
account was an intern screen). This run adds three full-time data-science
accounts.

## Demand

Not measured (no page). The 11-20 read found more dedicated prep pages for
Robinhood than for PayPal or Coinbase. Picked for this run by the founder's
2026-12-12 mid-size thesis (Revolut 1.7, Wise 1.5, Stripe 2.9).

## Sources

Read 2026-12-12. WebFetch for web pages; plain curl GET for the job board.
No Apify, no other fetcher.

| id | source | URL | publish date | interview date | first-hand? | fetched |
|---|---|---|---|---|---|---|
| H0 | Robinhood's open data postings (Greenhouse board `robinhood`, in careers.robinhood.com's page source), counts only | https://boards-api.greenhouse.io/v1/boards/robinhood/jobs?content=true | updated 2026-11-03 → 12-10 | — | first-party | curl 200 — `robinhood-postings-2026-12-12.md` |
| H1 | Exponent / aced.io guide, republished by Yale SOM Career Development Office; says it was made with the help of a Robinhood interviewer | https://cdo.som.yale.edu/blog/2025/09/12/get-a-job-at-robinhood-interview-process-and-top-questions/ | 2025-09-12 (URL) | — | prep guide | 200 |
| H2 | PracHub — Senior Data Scientist, SQL joins and a product ROI case | https://prachub.com/interview-experiences/robinhood-senior-data-scientist-interview-with-sql-joins-and-a-product-roi-case-1099 | 2026-12-04 ("added Dec 2026") | not stated | retold: relayed from Interview Query, AI-anonymised | 200 |
| H3 | PracHub — Data Scientist, trading volume and product metrics | https://prachub.com/interview-experiences/robinhood-data-scientist-interview-on-trading-volume-and-product-metrics-1105 | 2026-12-04 ("reported May 2026") | not stated | retold (IQ relay) | 200 |
| H4 | PracHub — Data Scientist intern, four SQL and two Python questions in 45 minutes | https://prachub.com/interview-experiences/robinhood-intern-data-scientist-interview-experience-four-sql-and-two-python-questions-in-45-minutes | 2026-11-12 | Oct 2026 | first-hand, curated by PracHub | 200 |
| H5 | PracHub — Data Scientist, sample-size maths in the experimentation round | https://prachub.com/interview-experiences/robinhood-data-scientist-interview-experience-sample-size-math-in-the-experimentation-round | 2026-08-25 | Oct 2025 | first-hand, curated | 200 |
| H6 | PracHub — Senior Data Scientist, short process and a CodeSignal data exercise | https://prachub.com/interview-experiences/robinhood-senior-data-scientist-interview-with-a-short-process-and-a-codesignal-data-exercise-30819 | 2026-12-03 ("reported Mar 2025") | not stated | retold (IQ relay) | 200 |
| L | PracHub Robinhood list, pages 1–4 (67 stories; 5 data-science, no analyst or data engineer) | https://prachub.com/interview-experiences?company=Robinhood | Dec 2026 → | — | list | 200 ×4 |

H2, H3, H6 are one relay family (Interview Query via PracHub, 12-03/04).
H4 and H5 are first-hand and dated.

**How confidence is counted (orchestrator review of #680, 2026-12-12):**
independent sources are first-party (H0), each first-hand dated account
(H4, H5), the relay family as **one** (H2, H3, H6 = "R"), and the guide
(H1) as one prep source. High needs 3+ of those.

**Not usable this run:** 1point3acres (403 on an Affirm thread this run;
its seven Robinhood DS / analytics-engineer threads stay titles only),
Glassdoor and Interview Query not attempted (IQ 429 this run). DataLemur's
"8 Robinhood SQL Interview Questions (Updated 2025)" (200 on 12-12) has no
candidate trail; not used.

## Format

| fact | sources | confidence |
|---|---|---|
| **SQL is in the data-science technical screen.** | H4 (intern: 4 SQL + 2 Python in 45 min, first-hand), R (H2 joins in a technical + product round; H3 SQL on user trading volume, "the main filter"; H6 two Robinhood tables, window functions) — 4 of 5 DS accounts (M includes 3 from one relay site); 2 independent | **medium** (was high) |
| The screen is timed and tight. | H4 (45 min, did not finish; told finishing is not the point), R (H6 fluency under time pressure) — 2 independent | medium |
| **An experimentation / A/B round in the DS loop.** | H5 (sample size, power, too little data; first-hand), R (H2; H3 A/B design discussion) — 2 independent | **medium** (was high) |
| A product case (ROI of a feature, how to test it; a metric reasoned from trades). | R only (H2, H3) | **low** (was medium) |
| The DS onsite has four rounds: product analytics, "product jam", SQL + Python, experimentation. | R (H2) | low |
| The DS SQL screen ran on CodeSignal. | R (H6) | low |
| Engineering screens are a CodeSignal coding challenge; non-engineering roles may get a 45-minute HM call instead; the final round is 4–6 interviews of 45–60 min; 4–6 weeks overall. | H1 (prep guide made with a Robinhood interviewer); PracHub list title "New Grad Software Engineer CodeSignal and Super Day", Aug 2026 (a title, not opened) | low; engineering half only |
| Python alongside the SQL (pandas groupby on trades; partial order fills). | H4, R (H6) — 2 independent | medium |
| Dialect. | None stated. Postings (5 data roles): SQL 3, Python 4, experiments 4; Snowflake 1, BigQuery 1, Presto/Trino 1 (H0). | do not state |

## Topics reported

M = 4 DS accounts with SQL content (H2, H3, H4, H6) (M includes 3 from one
relay site):

- Joins — 2 of 4 (H2, H4)
- Window functions — 1 of 4 (H6)
- Two-level aggregation (max per group, then sum) — 1 of 4 (H4)
- Ranking — 1 of 4 (H4)
- A product metric from trading data — 1 of 4 (H3)
- Consecutive trading days — in the guide (H1), not in a report

## Question shapes (paraphrased)

- **H4 (low, one first-hand report):** fund transfers (user, bank id,
  amount, in or out) and a bank table that maps each user's bank ids to
  bank names. Take each user's largest transfer at each bank, add those
  maxima up by bank name, return the top bank. Trap: one user holds several
  bank ids. Skills: joins, aggregate of an aggregate.
- **H4 (low):** rank users or banks by outgoing and by incoming amounts.
- **H3 (low):** a trading-volume metric per user — define it, then query
  it.
- **H6 (low):** two trading tables; a run of window-function questions
  (partition and order).
- **H1 (guide):** users who traded on three consecutive days (gaps and
  islands).

## Role variants

- **Data Scientist (incl. product / experimentation):** recruiter → HM or
  technical screen with SQL (+ Python) → onsite with product, SQL + Python
  and experimentation rounds (H2–H6).
- **Data Analyst, Data Engineer:** no account found; no open data-analyst
  posting (H0).

## Page decision

**(a) Enough for a SOURCED page: barely, for data science only**
(re-rated 2026-12-12, relay family = one source). Nothing is high. Medium
(2 independent each): SQL in the DS technical screen; an experimentation
round; a timed screen; Python beside the SQL. Low: the product case, the
onsite's four rounds, every platform. No analyst or engineer account.

**(b) SERP read, 2026-12-12** (WebSearch, US, "robinhood sql interview
questions"): datalemur.com (dedicated, "8 Robinhood SQL Interview Questions
(Updated 2025)", 200 on curl), dev.to (a Robinhood data-engineering prep
guide), letsdatascience.com (a Robinhood problem set), glassdoor.* (many
reviews), 1point3acres.com (a senior DS / analytics-engineer phone-screen
thread), prachub.com (the intern report). **Specialist sites with a
dedicated page: yes — DataLemur, plus two more prep pages and a ranking
PracHub report.** The most crowded of the five. (letsdatascience.com's
Robinhood set answered 403 on 12-12, not opened; with it and the dev.to
guide this SERP fails the gate's "no more than one SQL-specialist page",
R1 brief 1.2.0.)

**(c) Verdict: SKIP (this run)** — unchanged by the re-rating. Medium facts
would carry a thin DS-only page, but
the results already hold four dedicated prep pages, there is no analyst
account and only five open data postings, and the bank has no trades or
transfers table — the 09-09 rejection stands. Re-open if the Affirm or
Adyen page (DataLemur-held results) reaches the top 3 within 60 days of
going live.
