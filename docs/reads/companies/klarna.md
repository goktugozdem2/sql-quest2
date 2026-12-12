# Klarna — SQL interview dossier

**Dossier date:** 2026-12-12 (R1, first dossier; R1 reopened for one run by
the founder's go in chat, 2026-12-12). **Refresh by:** 2027-02-10.
**Postings:** `klarna-postings-2026-12-12.md`.
**Page:** none. Earlier reads: `docs/reads/company-page-candidates-2026-09-09.md`
(rejected: an Exponent 2026 edition) and `docs/reads/company-research-2026-11-20.md`
(DEFER: every analyst SQL fact was a Glassdoor or Interview Query snippet;
Exponent's Klarna page held one PM question, no SQL).

## Demand

Not measured (no page). Picked by the founder's 2026-12-12 mid-size thesis
(Revolut 1.7, Wise 1.5, Stripe 2.9). Klarna is consumer fintech, the shape
of our two winners.

## Sources

Read 2026-12-12. WebFetch for web pages; plain curl GETs for the job board.
No Apify, no other fetcher.

| id | source | URL | publish date | interview date | first-hand? | fetched |
|---|---|---|---|---|---|---|
| K0 | klarna.com — careers home | https://www.klarna.com/international/careers/ | none | — | first-party | 200; **describes no hiring process** |
| K1 | Klarna's open data postings on its Deel board (linked as "See open positions"), counts only | https://jobs.deel.com/klarna/llms.txt | lastmod 2026-06-29 → 12-08 | — | first-party | curl 200 ×26 (index, sitemap, 24 jobs) — `klarna-postings-2026-12-12.md` |
| K2 | PracHub Klarna list (11 stories) | https://prachub.com/interview-experiences?company=Klarna | Mar 2025 → Dec 2023 | — | list | 200; **no data role** (software engineers, a full-stack developer, a designer) |

**Refused this run (final for the run):** interviewquery.com (429, Klarna
data-analyst guide), cleverprep.com (429, data-analyst page),
jointaro.com (429, a 2019 data-engineer report). The NoraHQ Klarna DS guide
read on 11-20 returned only its page title this run (rendered by script).
Not attempted: Glassdoor (every search result for Klarna analyst interviews
is a Glassdoor review), Blind (402 on 11-20), 1point3acres.

DataLemur `/blog/klarna-sql-interview-questions` and StrataScratch
`/blog/klarna-sql-interview-questions`: **404** (curl, 2026-12-12).

## Format

| fact | sources | confidence |
|---|---|---|
| Any stage, platform, length or take-home for a Klarna data role. | none opened | **not sourced** |
| Off-role: a logic or cognitive test appears in the titles of two Klarna engineering reports (software engineer, Jul 2024; full-stack developer, Jun 2024). | K2 (titles) | low, engineering only |
| **The postings name SQL in 22 of 24** open data and analytics roles; Python 19; Spark / PySpark 6; Databricks 5; Redshift 4; Airflow 2; no BI tool; no assessment platform, take-home or interview stage. | K1 (12 Dec 2026) | first-party, dated count |
| The postings are credit, underwriting, fraud, pricing and open-banking roles; none is titled data analyst or product analyst on this date. | K1 | first-party, dated |

The Glassdoor snippet facts in the 11-20 read (a skills test of three SQL
problems for a data engineer; "easy SQL coding tasks"; a logic test) stay
unused: seen in snippets only.

## Topics reported

None. M = 0 opened data-role reports.

## Question shapes

None sourced.

## Role variants

From the postings only (K1): data scientists (fraud, credit risk modelling,
model validation, open banking), analytics managers and analysts in
consumer-credit underwriting and credit policy, a pricing analytics
manager, credit and lead data engineers. No interview source for any of
them.

## Page decision

**(a) Enough for a SOURCED page: no.** Not one high or medium format fact
for a data role. The only usable facts are first-party dated counts of the
postings (SQL 22 of 24; Databricks, Redshift, Spark named).

**(b) SERP read, 2026-12-12** (WebSearch, US, "klarna sql interview
questions"): glassdoor.* (reviews across five country domains),
cleverprep.com (Klarna data-analyst and data-engineer pages),
interviewquery.com (Klarna data-analyst, data-engineer and PM guides),
jointaro.com (a 2019 data-engineer report), prepfully.com (question lists).
**No specialist SQL-interview site holds a dedicated Klarna page** —
DataLemur and StrataScratch both 404; Interview Query and CleverPrep are
role-level interview guides, not SQL question pages. This is the Revolut /
Wise shape (no DataLemur page; our two best positions).

**(c) Verdict: WRITE PAGE (general, topic-tagged only).** The results have
no SQL-specialist page for a consumer fintech, so the opening is real, but
nothing sourced can describe the screen: the page says the format is not
published, cites the postings count, and practises tagged topics (as the
Wise page did at first). The bank has no BNPL / instalment table yet (B3,
R1 2026-12-12). Lift to sourced only after a hand read of dated Glassdoor
analyst reviews (FOUNDER list). (The 2026-12-12 re-rating — relay family
counts as one source — changes nothing here: no candidate account was
read.)
