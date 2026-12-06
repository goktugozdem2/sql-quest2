# Stripe — open data postings, counts only (2026-12-06)

**Read:** 2026-12-06 (R1). **How:** one plain `curl` GET of Stripe's public
Greenhouse job-board API,
`https://boards-api.greenhouse.io/v1/boards/stripe/jobs?content=true`
(HTTP 200, 750 postings). No posting text is kept here (copyright); only the
counts, titles and URLs.

**Filter:** title matches data analyst, data scientist, analytics engineer,
data engineer, marketing analytics or insights & analytics. **M = 19**
(interns and managers included; finance, risk-operations and other
"Analyst" titles excluded — they are operations roles).

A page may say "N of the 19 Stripe data postings open on 6 Dec 2026 name X".
That is a dated count of documents R1 read, never a claim about how often
anything is asked in an interview.

## Counts (postings that name the term at least once)

| term | postings |
|---|---|
| SQL | **17 of 19** |
| Python | 11 of 19 (most as "Python or R") |
| Spark | 10 of 19 — as a distributed data framework ("Spark, Hadoop"), never as "Spark SQL" |
| Airflow | 3 of 19 |
| Tableau / Looker (any BI tool) | 2 of 19 |
| Snowflake, Databricks, dbt | 1 of 19 each — the Analytics Engineer posting, as examples of ETL tools ("e.g., Snowflake/Databricks, dbt, or similar") |
| Presto/Trino, Hive | 1 of 19 — a Staff Software Engineer (Risk Data Engineering) stack list |
| BigQuery, Redshift, PostgreSQL, T-SQL | 0 of 19 |
| window functions, CTEs | 0 of 19 |
| an assessment platform (HackerRank, CodeSignal, CoderPad, Karat) | 0 of 19 |
| take-home, interview stages | 0 of 19 |
| A/B testing or experiments | 8 of 19 |

**What it settles for the page:** no open Stripe data posting names a SQL
dialect for an analyst or data-scientist role. That agrees with the page's
"Not stated here" row and its FAQ ("We have no source for what Stripe runs
internally"). The postings say nothing about the interview.

## The 19 postings

| title | location | updated (API) | URL |
|---|---|---|---|
| AMER Data Analyst - Sales Strategy and Operations | Chicago, US Remote, SF, NYC, Seattle | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8354566 |
| Analytics Engineer | New York or San Francisco | 2026-11-30 | https://stripe.com/jobs/search?gh_jid=8430938 |
| Data Analyst | US | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=5601881 |
| Data Analyst | Canada | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=5416444 |
| Data Analyst, Intern | New York, Seattle, South San Francisco HQ | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8194291 |
| Data Analyst, Intern | Toronto | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8194287 |
| Data Science Manager, Risk | Bengaluru | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=7923653 |
| Data Scientist | Toronto | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=5895430 |
| Data Scientist, Fraud | Toronto | 2026-12-04 | https://stripe.com/jobs/search?gh_jid=8113100 |
| Data Scientist, FX Quantitative Research | New York, NY | 2026-12-04 | https://stripe.com/jobs/search?gh_jid=8346831 |
| Data Scientist, FX Quantitative Research | Toronto | 2026-12-04 | https://stripe.com/jobs/search?gh_jid=8346778 |
| Finance and Strategy Data Analyst | Bengaluru | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8364868 |
| Financial Data Analyst Intern, Technical Operations | Singapore | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8186442 |
| Manager, Marketing Analytics | Toronto, Chicago, Atlanta | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8335413 |
| PhD Data Scientist, Intern | Toronto | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8194285 |
| PhD Data Scientist, Intern | New York, Seattle, South San Francisco HQ | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8194283 |
| Staff Data Scientist, Fraud | N/A | 2026-11-20 | https://stripe.com/jobs/search?gh_jid=8323907 |
| Staff Software Engineer, Risk Data Engineering | Toronto | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8112043 |
| Startup Products Strategy & Operations, Insights & Analytics | Remote US | 2026-11-19 | https://stripe.com/jobs/search?gh_jid=8234710 |
