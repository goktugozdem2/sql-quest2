# Affirm — SQL interview dossier

**Dossier date:** 2026-12-12 (R1, first dossier; R1 reopened for one run by
the founder's go in chat, 2026-12-12). **Refresh by:** 2027-02-10.
**Postings:** `affirm-postings-2026-12-12.md`.
**Page:** none yet. No earlier read in this repo.

## Demand

Not measured: we have no Affirm page, so `gsc_daily` cannot show its
queries (INDEX, "Companies with search demand and no page", 2026-11-22:
none of about 60 employers without a page had an interview-intent query).
Why it was picked: the founder's 2026-12-12 read — our company pages reach
Google's top 3 where the company is mid-size (Revolut 1.7, Wise 1.5, Stripe
2.9 on "<company> sql interview questions", 90 days) and not where it is a
giant (Amazon ~32–36, Google 16.5, Meta 19.9, Microsoft 45).

## Sources

Read 2026-12-12. WebFetch for third-party pages; plain curl GETs for the
first-party job board. No Apify, no other fetcher.

| id | source | URL | publish date | interview date | first-hand? | fetched |
|---|---|---|---|---|---|---|
| F0 | Affirm's open Risk & Analytics postings (Greenhouse board `affirm`, named in affirm.com/careers' jobs script), counts only | https://boards-api.greenhouse.io/v1/boards/affirm/jobs?content=true | updated 2026-12-01 → 12-11 | — | first-party | curl 200 — `affirm-postings-2026-12-12.md` |
| F1 | PracHub — Senior Analyst (Risk & Analytics), rejected after a three-part virtual onsite | https://prachub.com/interview-experiences/affirm-senior-data-analyst-interview-experience-rejected-after-a-three-part-virtual-onsite-for-rambling-answers | 2026-11-12 | early Sep → 2026-10-23 (onsite) | first-hand, curated by PracHub | 200 |
| F2 | PracHub — Senior Data Analyst, downlevelled after the take-home | https://prachub.com/interview-experiences/affirm-senior-data-analyst-interview-experience-a-downlevel-after-passing-the-take-home | 2026-09-28 | Jul → Sep 2026 | first-hand, curated | 200 |
| F3 | PracHub — Data Analyst, 30-minute lending revenue case | https://prachub.com/interview-experiences/affirm-data-analyst-interview-with-a-30-minute-lending-revenue-case-30065 | 2026-12-03 ("reported Sep 2026") | not stated | retold: relayed from Interview Query, AI-anonymised | 200 |
| F4 | PracHub — Data Analyst, SQL on status logs + strategy presentation | https://prachub.com/interview-experiences/affirm-data-analyst-interview-with-sql-status-logs-and-a-strategy-presentation-39322 | 2026-12-03 ("reported Sep 2026") | not stated | retold (IQ relay) | 200 |
| F5 | PracHub — Data Analyst, charge analytics coding screen | https://prachub.com/interview-experiences/affirm-data-analyst-interview-with-charge-analytics-and-a-coding-screen-11063 | 2026-12-04 ("reported Apr 2026") | not stated | retold (IQ relay) | 200 |
| F6 | PracHub — Data Scientist, four rounds in about two weeks | https://prachub.com/interview-experiences/affirm-data-scientist-interview-with-four-rounds-in-about-two-weeks-13833 | 2026-12-03 ("reported Mar 2026") | not stated | retold (IQ relay) | 200 |
| F7 | PracHub — Data Analyst, list manipulation + engagement-metrics case | https://prachub.com/interview-experiences/affirm-data-analyst-interview-with-list-manipulation-and-an-engagement-metrics-case-11062 | 2026-12-04 ("reported Sep 2025") | not stated | retold (IQ relay) | 200 |
| F8 | PracHub — Senior Risk Analyst, risk-case take-home + medium SQL | https://prachub.com/interview-experiences/affirm-senior-risk-analyst-interview-with-a-risk-case-take-home-and-medium-sql-32674 | 2026-12-03 ("reported Apr 2024") | not stated | retold (IQ relay) | 200 |
| F9 | PracHub — Senior Analyst, finance case + SQL 1:1 | https://prachub.com/interview-experiences/affirm-senior-analyst-interview-with-a-finance-case-and-an-explicit-recommendation-32768 | 2026-12-03 ("reported Mar 2024") | not stated | retold (IQ relay) | 200 |
| L | PracHub Affirm list, pages 1–4 (68 stories; 11 data or analyst roles, 2 quant analysts excluded) | https://prachub.com/interview-experiences?company=Affirm | Nov 2026 → Mar 2024 | — | list | 200 ×4 |

F3–F9 are one relay family (Interview Query accounts republished by PracHub
on 2026-12-03/04, AI-anonymised, "reported" month only). They are different
candidates, but read the family as one site, not seven. F1 and F2 are the
only first-hand accounts with dates.

**How confidence is counted (orchestrator review of #680, 2026-12-12):**
independent sources are first-party (F0), each first-hand dated account
(F1, F2) and the relay family as **one** (F3–F9 = "R"). High needs 3+ of
those, medium 2, low 1. A fact resting on the relay alone is low.

**Not usable this run:** 1point3acres (403 on thread 1139452 — final for the
run; its Affirm analytics phone-screen threads are titles only); Glassdoor
and Interview Query not attempted (IQ answered 429 on the Klarna read the
same run). DataLemur's "10 Affirm SQL Interview Questions (Updated 2025)"
exists (200 on 12-12) but has no candidate trail; not used for a fact.

## Format

| fact | sources | confidence |
|---|---|---|
| **Analyst candidates go through one shared Risk & Analytics interview process and are matched to a team afterwards** (not interviewed per team). | F0: 3 of the 10 open analytics postings (early-career analyst; both Senior Analyst postings), 12 Dec 2026 | first-party, dated |
| A recruiter call, then a hiring-manager conversation, opens the process. | F1, F2, R (F4, F5, F6, F8, F9) — 3 independent | **high** |
| **A take-home is part of the analyst / DS loop.** | F1, F2, R (F4, F5 announced, F6, F8, F9) — 7 of 9 data reports (M includes 7 from one relay site); 3 independent | **high** |
| **The take-home is presented to a panel** (slides, then questions). | F1 (15 min + 10 min Q&A, 5–7 slides + a code appendix), R (F4 three strategies, F8 slide deck, F9 panel) — 2 independent | **medium** (was high) |
| Take-home window about two days. | F1 (48 hours, first-hand), R (F8, ~2 days) — 2 independent | medium |
| A written SQL round or SQL assessment. | R only (F4 SQL assessment, F6 "technical centrepiece", F8 medium SQL round, F9 live 1:1 SQL call) — 4 of 9 reports (M includes 7 from one relay site); 1 independent. F2's "technical screen" is not described. | **low** (was high) — **may not reach a page** |
| A coding screen whose language is not stated (list or charge-record manipulation). | R only (F5, F7) | **low** (was medium) |
| **A lending business case** (loan products, fees vs interest, delinquency, capital allocation). | F1, F2, R (F3, F9) — 3 independent | **high** |
| SQL syntax need not be perfect; reasoning is what is judged. | R (F9) | low |
| DS onsite: four one-hour panels; probability questions in the HM screen. | R (F6) | low |
| Senior analyst onsite: presentation + a cross-functional round with a product partner + an analyst case panel. | F1 | low |
| Dialect. | No report names one. Postings: Snowflake 2 of 10, dbt 2 of 10, SQL 10 of 10, Python 8 of 10, no BI tool named (F0). | do not state a dialect for the interview |

## Topics reported

M = 4 reports that describe SQL content (F4, F6, F8, F9) (M includes 4
from one relay site — every count below is one independent source):

- Window functions — 2 of 4 (F4, F6)
- Event / status-log funnel (time between events, final state) — 1 of 4
- Month-over-month change — 1 of 4
- Aggregation — 1 of 4
- Multi-table queries from a schema handed over in the round — 1 of 4
- Difficulty given only as "medium" (F8)

## Question shapes (paraphrased)

- **F4 (low, one report):** a loan-application status log, one row per
  status event per user. Find each user's latest status; the time between a
  user's consecutive statuses; daily funnel conversion; month-over-month
  growth. Skills: ROW_NUMBER / LAG over a partition, conditional
  aggregation, date bucketing.
- **F9 (low):** several related tables are handed over with their columns;
  the interviewer asks a run of business questions, each answered with a
  query. Skill: reading a schema and joining fluently.
- **F3 and F9 (low: two reports, one relay site — a case, not SQL):** compare a 0%-APR
  instalment loan with a higher merchant fee against an interest-bearing
  loan with a lower fee — which wins for the merchant (F3) or the customer
  (F9), and which KPIs you would watch.
- **F2 (low, a case):** the delinquency rate rose recently; what could
  explain it, and how would you check.
- **F7 (low, not stated as SQL):** two event lists (date, user, type):
  count the users who appear in both with at least two distinct types in
  each. In SQL: an intersection plus `HAVING COUNT(DISTINCT type) >= 2`.

## Role variants

- **Analyst (Full Stack / Senior Analyst, R&A):** recruiter → hiring
  manager → SQL assessment or a coding screen → take-home → panel
  presentation + case rounds (F1, F2, F4, F5, F8, F9).
- **Data Scientist:** recruiter → HM with probability → take-home → four
  one-hour panels, SQL central (F6, one report).
- **Data Engineer:** no report found.

## Page decision

**(a) Enough for a SOURCED page: yes, on the process — not on the SQL.**
(Re-rated 2026-12-12 after the orchestrator's review: the relay family
counts as one source.) High (3 independent: F1, F2, the relay): a
take-home in the loop; a lending business case; recruiter → hiring
manager first. Medium (2): the take-home is presented to a panel; a
two-day window. First-party, dated: the shared R&A interview process (3 of
10 postings, 12 Dec 2026) and the postings' SQL count (10 of 10). **Low,
off the page:** the written SQL round (the relay alone), every SQL topic,
the coding screen. The page's "How the interview runs (sourced)" rows can
state the take-home, the presentation, the case and the shared process; it
must not say there is a SQL round — only that the postings name SQL.

**(b) SERP read, 2026-12-12** (WebSearch, US, query "affirm sql interview
questions"): datalemur.com (dedicated page, "10 Affirm SQL Interview
Questions (Updated 2025)", 200 on curl), 1point3acres.com (three Affirm
analytics / DS phone-screen threads), glassdoor.* (many reviews),
coursera.org (generic SQL article). **A specialist SQL-interview site holds
a dedicated page: yes, DataLemur.** Calibration: DataLemur also holds Stripe
(we rank 2.9) and Capital One, and holds none for Revolut or Wise (1.7,
1.5) or Monzo (curl 404, 12-12).

**(c) Verdict: WRITE PAGE (sourced)** — unchanged by the re-rating, but
narrower: three high and two medium process facts plus a first-party line,
consumer BNPL (the shape of our winners), and one SQL specialist in the
results; expect a Stripe-like position, not Revolut's. A SQL-round row
needs one more first-hand dated account that names it.
The bank has no loans or instalment table, so the topic block is
tag-based until B3 adds one (BACKLOG, R1 2026-12-12).
