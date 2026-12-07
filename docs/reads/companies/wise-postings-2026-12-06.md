# Wise — open data postings, counts only (2026-12-06)

**Read:** 2026-12-06 (R1). **How:** Wise's own careers site. The vacancy
sitemap `https://wise.jobs/vacanciessitemap.xml` (lastmod 2026-12-05) listed
396 open roles; the 41 data and analytics roles were fetched one GET each,
one second apart, and read from each page's `JobPosting` JSON-LD
(`description`, `datePosted`). robots.txt allows `/job/` (it disallows only
`/jobs?*`, which was not used). No posting text is kept here (copyright);
only the counts, titles and URLs.

**Trap, for the next run:** the Greenhouse board named `wise`
(`boards-api.greenhouse.io/v1/boards/wise`) answers 200 but is **Wise
Benefits, the worksite division of Horace Mann** (field-sales roles) — not
Wise the money-transfer company. Do not read it as Wise.

**Filter:** URL slug names data analyst, product analyst, analytics
engineer, data scientist, product analytics, analytics manager / lead /
director, digital analyst, or data platform. **M = 41** (ICs and managers;
KYC, payment-operations, WFM, commercial and transaction-health analysts
excluded — operations roles).

A page may say "N of the 41 Wise data and analytics postings open on 6 Dec
2026 name X". That is a dated count of documents R1 read, never a claim
about how often anything is asked in an interview.

## Counts (postings that name the term at least once)

| term | postings |
|---|---|
| SQL | **34 of 41** (9 say "advanced SQL") |
| Python | 30 of 41 |
| **Snowflake** | **13 of 41**; **3 of 41 say, in Wise's words, "our warehouse is Snowflake"** (Lead Data Analyst, Tallinn; Lead Data Analyst – Total Service, London; Senior Data Analyst, Tallinn); one more names "a modern data warehouse (like Snowflake)" |
| dbt | 14 of 41 |
| Airflow | 16 of 41 |
| any BI tool (Looker, Tableau, Power BI, Superset, Lightdash) | 22 of 41 (Looker 18, Tableau 15, Power BI 15, Superset 6, Lightdash 6 — mostly listed together as examples) |
| BigQuery, Redshift, PostgreSQL, Databricks, Spark, Presto/Trino | 0 of 41 |
| window functions, CTEs | 0 of 41 |
| an assessment platform (HackerRank, CodeSignal) | 0 of 41 |
| take-home or case study | 0 of 41 |
| A/B testing or experiments | 16 of 41 |

**What it settles for the page:** Wise's own postings name Snowflake as its
warehouse (3 say so outright, 13 name it). The page's FAQ answer "We have no
source for what Wise runs internally" is now out of date — see the proposed
fix in `BACKLOG.md` (R1, 2026-12-06). The postings still say nothing about
the interview, and nothing says the take-home or any SQL test is written in
Snowflake SQL — do not imply it.

## The 41 postings

| title | datePosted (JSON-LD) | URL |
|---|---|---|
| Analytics Senior Manager - Risk & Controls | 2026-10-26 | https://wise.jobs/job/analytics-senior-manager-risk-and-controls-in-singapore-jid-4400 |
| Data Analytics Manager - Risk & Controls | 2026-10-26 | https://wise.jobs/job/data-analytics-manager-risk-and-controls-in-london-jid-3847 |
| Director of Analytics - Customer Support | 2026-10-23 | https://wise.jobs/job/director-of-analytics-customer-support-in-london-jid-4397 |
| Director of Risk Analytics | 2026-11-26 | https://wise.jobs/job/director-of-risk-analytics-in-london-jid-4083 |
| Director, Product Analytics (APAC) | 2026-10-08 | https://wise.jobs/job/director-product-analytics-apac-in-singapore-jid-3333 |
| Lead Analyst - IC3 - Data Platform | 2026-11-30 | https://wise.jobs/job/lead-analyst-ic3-data-platform-in-london-jid-4416 |
| Lead Analytics Engineer - Product | 2026-11-30 | https://wise.jobs/job/lead-analytics-engineer-product-in-london-jid-1727 |
| Lead Data Analyst, Customer Support | 2026-11-04 | https://wise.jobs/job/lead-data-analyst-customer-support-in-london-jid-4460 |
| Lead Data Analyst - Financial Reporting | 2026-11-02 | https://wise.jobs/job/lead-data-analyst-financial-reporting-in-london-jid-4450 |
| Lead Data Analyst - FinCrime Operations | 2026-11-06 | https://wise.jobs/job/lead-data-analyst-fincrime-operations-in-london-jid-4471 |
| Lead Data Analyst | 2026-06-30 | https://wise.jobs/job/lead-data-analyst-in-tallinn-jid-2307 |
| Lead Data Analyst - Risk & Controls | 2026-11-23 | https://wise.jobs/job/lead-data-analyst-risk-and-controls-in-london-jid-4126 |
| Lead Data Analyst - Total Service (Operations) | 2026-06-24 | https://wise.jobs/job/lead-data-analyst-total-service-operations-in-london-jid-3625 |
| Lead Data Analyst - Treasury Operations | 2026-10-13 | https://wise.jobs/job/lead-data-analyst-treasury-operations-in-london-jid-4310 |
| Lead Data Scientist - Agentic AI / AML | 2026-11-04 | https://wise.jobs/job/lead-data-scientist-agentic-ai-aml-in-london-jid-4252 |
| Lead Data Scientist - Treasury Liquidity | 2026-11-03 | https://wise.jobs/job/lead-data-scientist-treasury-liquidity-in-london-jid-4413 |
| Lead Product Analyst - FinCrime | 2026-10-14 | https://wise.jobs/job/lead-product-analyst-fincrime-in-london-jid-4292 |
| Lead Product Analyst | 2026-07-20 | https://wise.jobs/job/lead-product-analyst-in-london-jid-3846 |
| Product Analytics Lead - AML/Risk | 2026-11-16 | https://wise.jobs/job/product-analytics-lead-aml-risk-in-hyderabad-jid-4502 |
| Product Analytics Manager - Liquidity (Investments) | 2026-03-09 | https://wise.jobs/job/product-analytics-manager-liquidity-investments-in-london-jid-2851 |
| Senior Analytics Manager - AML Prevent | 2026-11-18 | https://wise.jobs/job/senior-analytics-manager-aml-prevent-in-london-jid-4539 |
| Senior Analytics Manager - Compliance | 2026-11-30 | https://wise.jobs/job/senior-analytics-manager-compliance-in-london-jid-4388 |
| Senior Analytics Manager - WISE Platform | 2026-11-11 | https://wise.jobs/job/senior-analytics-manager-wise-platform-in-london-jid-4503 |
| Senior Data Analyst - CRM Analytics | 2026-12-04 | https://wise.jobs/job/senior-data-analyst-crm-analytics-in-london-jid-2679 |
| Senior Data Analyst - Growth | 2026-11-06 | https://wise.jobs/job/senior-data-analyst-growth-in-london-jid-3806 |
| Senior Data Analyst | 2026-06-08 | https://wise.jobs/job/senior-data-analyst-in-tallinn-jid-3115 |
| Senior Data Science Lead - AML Risk | 2026-09-30 | https://wise.jobs/job/senior-data-science-lead-aml-risk-in-london-jid-3146 |
| Senior Digital Analyst (Data Activation) | 2026-10-21 | https://wise.jobs/job/senior-digital-analyst-data-activation-in-london-jid-4383 |
| Senior Manager - Fincrime Analytics | 2026-11-06 | https://wise.jobs/job/senior-manager-fincrime-analytics-in-hyderabad-jid-4037 |
| Senior Product Analyst - AUP (Fraud Squad) | 2026-11-11 | https://wise.jobs/job/senior-product-analyst-aup-fraud-squad-in-tallinn-jid-4393 |
| Senior Product Analyst - Customer Reporting | 2026-07-15 | https://wise.jobs/job/senior-product-analyst-customer-reporting-in-tallinn-jid-3739 |
| Senior Product Analyst - Financial Crime | 2026-10-08 | https://wise.jobs/job/senior-product-analyst-financial-crime-in-london-jid-4291 |
| Senior Product Analyst - Grow  - Scalable Platform | 2026-11-05 | https://wise.jobs/job/senior-product-analyst-grow-scalable-platform-in-london-jid-4468 |
| Senior Product Analyst (IC2), SEND | 2026-10-15 | https://wise.jobs/job/senior-product-analyst-ic2-send-in-london-jid-4259 |
| Senior Product Analyst | 2026-11-30 | https://wise.jobs/job/senior-product-analyst-in-austin-jid-4600 |
| Senior Product Analyst | 2026-11-17 | https://wise.jobs/job/senior-product-analyst-in-singapore-jid-2973 |
| Senior Product Analyst, Regional Expansion, Global Coverage | 2026-11-13 | https://wise.jobs/job/senior-product-analyst-regional-expansion-global-coverage-in-london-jid-4137 |
| Senior Product Analyst - WISE Platform - Send for Partners | 2026-11-11 | https://wise.jobs/job/senior-product-analyst-wise-platform-send-for-partners-in-london-jid-4472 |
| Senior Product Analytics Manager (AL2), SEND | 2026-10-13 | https://wise.jobs/job/senior-product-analytics-manager-al2-send-in-london-jid-4289 |
| Senior Product Analytics Manager - Online Platforms | 2026-10-13 | https://wise.jobs/job/senior-product-analytics-manager-online-platforms-in-london-jid-4234 |
| Staff Data Analyst | 2026-11-11 | https://wise.jobs/job/staff-data-analyst-in-london-jid-4500 |
