# Company interview dossiers — index

Owned by R1 (`docs/agent/fleet/R1-company-research.md`). One dossier per
company in this folder, `<slug>.md`: format rows with dated sources, topic
counts ("N of M reports", never "most asked"), paraphrased question shapes,
role variants, a confidence per fact. A dossier older than 60 days is due for
a refresh. A low-confidence fact never reaches a page.

Older per-run reads (not dossiers; pages cite them today):
`docs/reads/company-research-2026-09-13.md` (DoorDash, Goldman Sachs,
Walmart, TikTok, LinkedIn, Microsoft, Bloomberg), `-09-14.md` (Amazon, Meta),
`-11-20.md` (PayPal, Coinbase, Monzo; Robinhood, Klarna, Adyen deferred),
`-11-22.md` (Chime; Nubank, N26 deferred). A company whose only read is one of
these shows "none" below, with the read in the last column.

## The 34 page companies (`COMPANIES`, `scripts/build-company-crosslinks.mjs`)

Impressions / clicks: gsc_daily page slice, 28 days to 2026-11-21.

| company | sector | dossier | confidence of the format | 28-day imp / clk | what is new / older read |
|---|---|---|---|---|---|
| Capital One | fintech | **2026-12-02** | high (DA screen = CodeSignal DAA, 6 quiz → 1 SQL → 8 quiz) | 106 / 9 (+ blog 658 / 39; to 11-21) | 12-02: CodeSignal's own DAA papers (Aug 2021 + brief): three parts, standard SQL (MySQL/PostgreSQL/MS SQL), stats items; a first-hand Capital One report (interview Oct 2025) matches item for item. Loop after the screen: data challenge + cases (3 DA reports). DS screen high (3 reports); BA no SQL (3). Help Center 403 to WebFetch. |
| Revolut | fintech | **2026-12-08** | medium (four-question SQL round); high (a case round follows); **high** (ops roles: aptitude test first) | 157 / 21 (to 11-28) | 12-08: seven new accounts, no new first-hand DA SQL round — the one DA account with SQL (Oct 2026, relayed from IQ) is R5a's candidate; it adds the timed test's topics (window, aggregation, joins, CTEs). DS: two more pandas-first, no SQL. **New role, low:** DE — Python test, no SQL task. Ops: aptitude test first, now high (3 reports). Sitemap answers HTML; careers 403. |
| Stripe | fintech | **2026-12-06** | high (live SQL in DS/DA loops; DS take-home; first round no coding) | 69 / 4 | 12-06: four Nov 2026 PracHub accounts (relayed from IQ; may overlap S8–S9): DS general pool names no SQL (low); **new role, low:** Business Partner Analyst — 3–5-day sales take-home (Excel + deck), then an HM round "with a live SQL assessment"; Staff DE loop had no SQL. Postings: 17 of 19 name SQL, **none names a dialect**. Page not contradicted. |
| Wise | fintech | **2026-12-06** | high (analyst take-home, first-party) | 206 / 53 | 12-06: **Wise's own postings name the warehouse** — "our warehouse is Snowflake" in 3 of 41 open data/analytics postings, Snowflake in 13 (counts file `wise-postings-2026-12-06.md`); page FAQ "no source for what Wise runs internally" is out of date (fix proposed). No data-role candidate report found (PracHub: 5, all engineering). Greenhouse `wise` board is a different company. |
| JPMorgan | fintech | **2026-11-22** | low (nothing page-ready) | 56 / 3 | Only generic first-party lines; the JPMC application PDF (HireVue / HackerRank) needs a hand read. |
| PayPal | fintech | none | — | 0 / 0 | read 2026-11-20 (page cites it) |
| Coinbase | fintech | none | — | 0 / 0 | read 2026-11-20 |
| Monzo | fintech | **2026-11-30** | first-party only (no readable candidate report) | 24 / 1 (to 11-28) | First dossier. New first-party: live DS postings' stage list + "2–3 weeks" (Nov 2026), Monzo's AI rule (no AI live; take-home "refine, not replace", 2024-07-30), ML Scientist loops have no SQL round (2026-06-30), "dbt and BigQuery SQL" stack. Glassdoor 403, IQ 429. |
| Chime | fintech | none | — | 0 / 0 | read 2026-11-22 |
| Plaid | fintech | **2026-11-22** | low (nothing page-ready) | 14 / 1 | No candidate report opened (IQ 429, 1point3acres 403). First-party: every data posting names SQL (dbt, Redshift; fraud/credit DS). PracHub template shapes only. |
| Ramp | fintech | **2026-11-22** | medium (live SQL round in DA/AE loops) | 31 / 3 | Two dated candidate sources: IQ DA reports Q4 2025 (take-home case + panel, SQL date wrangling) / Q1 2026; DataDriven AE thread Aug 2026 (live CodeSignal, 8 SQL Qs). One more source → sourceable. |
| Goldman Sachs | fintech | **2026-11-22** | high for the engineering Analyst track (OA without SQL; SQL inside live mixed rounds); none for data analyst | 5 / 0 | Three readable reports (GfG 2024, GfG campus 2023, lets-code Summer Analyst Jul 2025) agree. All are engineering "Analysts" (the corporate title). No data-analyst report could be read (IQ, Dataford, AmbitionBox, naukri refused). goldmansachs.com still 403. |
| Morgan Stanley | fintech | **2026-11-22** | low (nothing page-ready) | 49 / 2 | Only opened SQL-test report: GfG DE 2021 (2 h HackerRank with an SQL section). First-party: video interviews in screening, interview types generic. DA reports are Glassdoor/IQ, unreadable. |
| Bloomberg | fintech | **2026-11-23** | low (data roles thinly reported) | 1 / 0 | One DE screen (Jul 2025): 40 min, one SQL (Postgres; string extraction + weekday pivot + ties as a list) + one Python OOD. The page's DA stage rows rest on one guide (OphyAI) that names no sources; two of its six ranked topics came from unopened snippets. bloomberg.com 403. |
| Amazon | bigtech | **2026-12-08** | first-party (BIE stages, OA, loop) + **high** (two or three SQL problems per screen; visualisation beside SQL, 7 reports) | 121 / 2 (to 11-28) | 12-08: **Amazon's own BIE postings name Redshift in 75 of 96** (counts file `amazon-postings-2026-12-08.md`) — page FAQ "no source for what Amazon runs internally" is out of date (fix proposed). Seven relayed BIE reports (IQ via PracHub, Mar 2025 → Jul 2026): OA contents match Amazon's three parts; **medium:** MCQs that ask you to find a query's bug or predict its output; a screen can hold two SQL problems, not three. A1 re-read, unchanged. |
| Google | bigtech | **2026-11-22** | high (SQL early in analyst-type loops); no dialect | 75 / 2 | SQL sits in the first technical round of Engineering Analyst / product DS / BI analyst loops (3 reports); one 2026 report: five SQL questions per round in a shared Google Doc. Three 2026 DS loops had **no SQL**. "BigQuery" has no opened source. |
| Meta | bigtech | **2026-11-22** | high (DS screen: SQL + product case); DE count contested | 90 / 7 | First DS sources: 3 reports (Jun 2025, Aug 2025, Sep 2026) — one 45-min screen, 1–2 SQL questions, define the metric first. The page's DE "3 SQL + 2 Python" and "not runnable" are now contested by a 2026 guide (5 + 5, test cases). |
| Apple | bigtech | **2026-11-23** | medium (DS screen: SQL + Python) | 46 / 5 | Two 2026 DS reports: SQL + a Python task in the technical screen (one live on CoderPad with the HM); HM rounds can be metrics-only. Page's JSON-LD claims "every pattern asked in Apple … interviews" — unsourced. |
| Netflix | bigtech | **2026-11-25** | low (nothing page-ready) | 29 / 1 | One DS loop (Oct 2025): live SQL in technical round 1, SQL + case in round 2, onsite on ad frequency caps. DS intern OA (Mar 2026): CodeSignal, 75 min, causal inference in Python/R, no SQL. AE "4 SQL + 2 Python, 50 min, HackerRank" only retold (low). Page names DA/DE; reports are DS. |
| LinkedIn | bigtech | none | — | 20 / 0 | read 2026-09-13 (stale) |
| Microsoft | bigtech | none | — | 17 / 0 | read 2026-09-13 (stale) |
| Uber | consumer | none | — | 20 / 2 | no read |
| Airbnb | consumer | **2026-11-25** | medium (a live SQL round in the DS and DE technical stage); details low | 25 / 0 | Sr DS (Aug 2026): case + case-oriented SQL screen (define retention, then query). DE (Sep 2026): OA, then SQL / coding / behavioural / data-modelling onsite (top-N ties, dwell time with LEAD, 7-day streaks). BA (Apr 2026): no SQL. One more agreeing report → sourceable. |
| Shopify | consumer | **2026-11-22** | first-party (stages) + high (live SQL screen in DS loop) | 75 / 7 | Shopify's own DS posting: Life Story → OA + craft assessment → craft interviews that can include exploring a dataset with SQL. 3 DS reports (2026) with a live SQL screen; 3 reports where you explain results (PM, charts). The page can become sourced. |
| Spotify | consumer | none | — | 21 / 1 | no read |
| DoorDash | consumer | none | — | 10 / 1 | read 2026-09-13 (stale) |
| Walmart | consumer | none | — | 11 / 2 | read 2026-09-13 (stale) |
| TikTok | consumer | **2026-11-23** | high (SQL in the DS process); platform conflicting | 51 / 0 | Two reports (DS Jun 2026, DE Sep 2025): asked to **read or debug** an existing query. HackerRank (2025 guide) vs SQLPad (Prepfully). The page's "Data Analyst" role and HackerRank row each rest on one source; topic order has no counts. |
| NVIDIA | datainfra | **2026-11-25** | none (no data-role report readable) | 27 / 0 | PracHub 30 / aced: engineering, QA, PM only. First-party: DS postings name SQL + Python, Databricks, Spark. Page meta, JSON-LD and hero say what NVIDIA "screens for" — unsourced (Tesla pattern). |
| Databricks | datainfra | **2026-11-22** | first-party for SWE and SA (no SQL round named); none for DS/analyst | 84 / 4 | Databricks' April 2025 prep PDFs: SWE = CoderPad, 4–6 one-hour panels; SA = coding in Python/Scala DataFrames + presentation. No readable data-role report (1point3acres 403). Keep general; "Spark SQL" title is unsourced. |
| Snowflake | datainfra | **2026-12-02** | first-party for engineering + all-roles process (no SQL named); low for DS; none for analyst SQL | 132 / 10 (to 11-21) | 12-02: Snowflake's AI rule (careers blog 2026-01-20: no AI on assessments/take-homes, one coding interview in person) and all-roles process (2025-01-01). **Correction:** "consecutive days" is DataDriven's practice item, not a reported question. One DS report (Oct 2025, live Streamlit + SQL); PracHub has 0 DA/DE reports. |
| OpenAI | ailab | none | — | 22 / 4 | no read |
| Anthropic | ailab | **2026-11-25** | high (DS recruiter screen = why Anthropic); none for a SQL round | 26 / 2 | First-party, dated: take-homes and live interviews without AI unless told (candidate AI guidance, 2025-07-10) — page-ready. 3 DS reports: CodeSignal coding OA (1), conversion rate from a dataset (1), AI-safety round (2); none describes SQL. |
| Tesla | industrial | **2026-11-23** | low (nothing page-ready) | 74 / 3 | One DA report (Oct 2025): one SQL question (Fibonacci, recursive CTE), then a panel with a 10-min presentation. tesla.com 403, Glassdoor 403, IQ 429. Page meta/hero say what "Tesla screens for" with no source. |

Money-page refresh 2026-11-30 (weekly since 11-25): Monzo (first dossier), Revolut, Amazon. 2026-12-02: Capital One, Snowflake. 2026-12-06: Stripe, Wise (+ a Monzo spot-check: no change). 2026-12-08: Amazon, Revolut (Monzo spot-checked on 12-06, not repeated). **Next: Capital One and Snowflake** (12-02), then Monzo (11-30), Stripe and Wise (12-06).

Coverage on 2026-11-25: **23 of 34** with a dossier younger than 60 days (second batch: Plaid, Ramp, Morgan Stanley; third: Goldman Sachs, Amazon, Snowflake; fourth: Meta, Google, Shopify, Databricks; fifth: Tesla, TikTok, Apple, Bloomberg; sixth: Netflix, Airbnb, NVIDIA, Anthropic).

## Companies with search demand and no page

Checked 2026-11-22: gsc_daily query slice (90 days) for about 60 large
employers without a page (Deloitte, Accenture, Booking, Lyft, Instacart, Salesforce,
Adobe, Oracle, IBM, Citi, Bank of America, Wells Fargo, Amex, Visa,
Mastercard, Nubank, N26, Klarna, Adyen, Robinhood, Block, Affirm, SoFi,
Intuit, Pinterest, eBay, Expedia, Zillow, the Big Four, McKinsey, Optum,
Target, Barclays, HSBC, Citadel, Discover, Synchrony, Fidelity, BlackRock and
others), plus bing_stats (90 days). **None has an interview-intent query.**
The only hits are dialect or noise ("oracle cte", "visa chargeback reason
code 76"). Caveat: GSC shows only queries we already rank for, so it is
blind to a company we have no page for. C7's clusters are the other source;
re-check monthly.

## New-company candidates — first gated run (2026-12-12)

Founder's go in chat, 2026-12-12 (`docs/agent/fleet/orchestrator-decisions.md`;
gate in `R1-company-research.md` 1.2.0): five mid-size companies, to decide
which get a page. Each dossier ends with a "Page decision" (sourced facts, a
dated SERP read, a verdict). **Confidence counts the PracHub relay of
Interview Query accounts as one source** (orchestrator review of #680):
independent = first-party, each first-hand dated account, the relay family.

| company | sector | dossier | confidence of the format | SQL specialist page in the results (12-12) | verdict / what is new |
|---|---|---|---|---|---|
| Affirm | fintech (BNPL) | **2026-12-12** | high (a take-home; a lending case; recruiter → HM first — F1, F2 + relay); medium (panel presentation, ~2-day window); **low: the SQL round (relay only)** | DataLemur | **WRITE PAGE (sourced)** — process rows only, no SQL-round row. 9 data accounts (2 first-hand, 2026; 7 from one relay site); first-party: 3 of 10 R&A postings say one shared interview process, team match after; SQL in 10 of 10. Postings `affirm-postings-2026-12-12.md`. |
| Adyen | fintech (B2B payments) | **2026-12-12** | first-party six stages; medium (~a month; a case round); **low: the DA SQL + Python test, business-model questions, DE without SQL (relay only)** | DataLemur | **WRITE PAGE (general, topic-tagged only)** — downgraded from sourced after the re-rating: every candidate account is one relay site. Gate (ii) unverified: letsdatascience 403. Payments-ledger dataset fits. Postings `adyen-postings-2026-12-12.md` (3 data roles). |
| Booking.com | travel | **2026-12-12** | first-party stages and 3–6 weeks; low (DA SQL + Python test, 2 relay accounts from 2024–Jan 2025) | DataLemur | **WRITE PAGE (general, topic-tagged only).** No 2026 analyst account; only 4 open data roles (Snowflake 3 of 4). Postings `booking-postings-2026-12-12.md`. |
| Klarna | fintech (BNPL) | **2026-12-12** | none (no data-role report readable) | **none** (DataLemur, StrataScratch 404) | **WRITE PAGE (general, topic-tagged only).** The Revolut/Wise SERP shape; postings name SQL in 22 of 24 data roles (Databricks 5, Redshift 4). IQ, CleverPrep, Taro 429. Postings `klarna-postings-2026-12-12.md`. |
| Robinhood | fintech (brokerage) | **2026-12-12** | medium for DS only (SQL in the DS screen; experimentation round — one first-hand account + the relay each) | DataLemur + dev.to + letsdatascience + PracHub | **SKIP (this run).** Most crowded SERP (fails the gate: more than one SQL-specialist page); no analyst account; 5 open data roles; no trades table. Postings `robinhood-postings-2026-12-12.md`. |

## Queue (next runs, 2–3 companies each)

1. ~~Goldman Sachs, Amazon, Snowflake~~: done 2026-11-22 (batch 3).
2. ~~Meta, Google, Databricks~~ + Shopify: done 2026-11-22 (batch 4).
3. **PayPal, Coinbase, ~~Monzo~~ (done 2026-11-30), Chime** — convert the 11-20 / 11-22 reads into dossiers before they turn 60 days old (by 2027-01-19).
4. ~~Tesla, TikTok, Apple~~ + Bloomberg: done 2026-11-23 (batch 5). ~~Netflix, Airbnb, NVIDIA, Anthropic~~: done 2026-11-25 (batch 6). **Next (batch 7) by impressions: OpenAI (22), Spotify (21), Uber (20), LinkedIn (20, stale read)**; then Microsoft, Walmart, DoorDash (stale 09-13 reads).
9. **Re-tries for batch 6:** Interview Query (Netflix DA, Airbnb DA, Anthropic DS/DE — 429 this run), Dataford (Netflix AE experiences, NVIDIA DS — 429), explore.jobs.netflix.net (429); hand reads: 1point3acres 1107374 (Netflix analytics/DS SQL), one Glassdoor NVIDIA DS and one Airbnb DA review.
8. **Re-tries for batch 5:** 1point3acres Tesla Senior DA (1182004), Apple DS (920907), TikTok DS (1087310, 1151536) — hand reads; a Glassdoor Tesla DA and Bloomberg Global Data review each; Dataford Bloomberg Industry Group DA guide (429).
5. **Re-tries for batch 2** (when Interview Query stops answering 429): IQ Plaid DS/DA, IQ Morgan Stanley DA, Taro's Plaid DE report — each could lift a "low" dossier.
6. **Re-tries for batch 3:** a Goldman **data-analyst** report (IQ DA guide, Dataford, datainterview, Taro DE June 2025); Snowflake analyst / analytics-engineer reports (IQ Snowflake DA, datainterview). Until one opens, Goldman's DA row and Snowflake's analyst row stay empty.
7. **Re-tries for batch 4:** datainterview Google DA guide (429 ×2); 1point3acres Shopify and Databricks threads (403) — hand reads more likely to work.

## Run notes

- **2026-12-12, new-company run (Klarna, Adyen, Robinhood, Booking.com,
  Affirm; founder's go).** WebFetch and WebSearch for web pages; plain curl
  GETs of first-party job data: Greenhouse API for Adyen, Robinhood and
  Affirm (each board name read from the company's own careers page source,
  none guessed), Klarna's Deel board (`llms.txt`, `sitemap.xml` and 24
  job `.md` copies, 1 s apart; robots.txt allows them), Booking's
  `jobs.booking.com/api/jobs` (2 requests, crawl-delay 5 honoured). No
  Apify, no other fetcher.
  - **429:** interviewquery.com, cleverprep.com, jointaro.com (all on the
    Klarna read; IQ not tried again for the others).
  - **403:** 1point3acres (an Affirm analytics thread); letsdatascience.com
    company sets (curl, all five companies) — so Adyen's and Robinhood's
    possible second SQL-practice page is unverified.
  - **Empty:** interview.norahq.com Klarna DS guide returned only its title
    (script-rendered).
  - **Not attempted:** Glassdoor, Blind.
  - **Worked:** PracHub company lists (Adyen 5 pages, Affirm 4, Robinhood
    4, Booking 2, Klarna 1) and 29 report pages; careers.adyen.com/faqs;
    careers.booking.com/how-we-hire; cdo.som.yale.edu (Robinhood guide);
    4dayweek.io; DataLemur status checks by curl.
  - **Calibration (curl, 12-12):** DataLemur has a dedicated page for
    Stripe, Capital One, PayPal, Coinbase, Adyen, Robinhood, Booking.com
    and Affirm; none for Revolut, Wise, Monzo or Klarna. Our two best
    positions (Revolut, Wise) are both on the no-DataLemur side.
  - Lessons: Klarna's jobs moved to a Deel board that publishes a
    machine-readable `llms.txt` and per-job markdown — the fastest
    first-party read; Booking's careers site serves its search as JSON with
    `posted_date`; PracHub's 12-03/04 Interview Query relays dominate every
    company's data reports — count them as one family.

- **2026-12-08, weekly money-page refresh (Amazon, Revolut).** WebFetch for
  third-party pages; plain curl GETs of first-party data: Amazon's public
  job-search JSON (`amazon.jobs/en/search.json`, four requests 1.5 s apart;
  robots.txt disallows only `/internal`), Revolut's robots.txt and sitemap
  index. No Apify, no other fetcher.
  - **Not usable:** `revolut.com/sitemap-index.xml` answers 200 with an HTML
    page, not XML (robots.txt allows `/sitemap-*.xml`); no Revolut posting
    count is possible from it. The careers page was not fetched again (403
    on 11-30).
  - **Not attempted:** Glassdoor, Blind, Interview Query, 1point3acres,
    Dataford.
  - **Worked:** PracHub company and role lists (Revolut page 1 of 14;
    Amazon BIE 12), nine PracHub report pages, aced.io's Revolut list
    (filtered, 2 pages; page 1 read) and one report, atoz.amazon (A1),
    amazon.jobs search JSON.
  - **PracHub's 12-03/04 batch** relayed a large set of Interview Query
    accounts across companies (Amazon BIE 7, Revolut 6 opened). They show
    only a "reported" month and are AI-anonymised. Treat each batch as one
    family; check whether one is a candidate already counted through the
    IQ guide (Revolut R14 = R5a).
  - Lesson: `amazon.jobs/en/search.json` returns each posting's description
    and both qualification lists — the fastest first-party read for
    Amazon. Its BIE postings share boilerplate lines (Redshift / Oracle /
    NoSQL; EC2, DynamoDB, S3, Redshift); count those separately before
    reading Redshift as "the warehouse".

- **2026-12-06, weekly money-page refresh (Stripe, Wise; Monzo spot-check).**
  WebFetch only for third-party pages; plain curl GETs of first-party
  job-board data (Stripe's Greenhouse API; Wise's vacancy sitemap and 41
  posting pages on wise.jobs, 1 s apart, robots.txt allows `/job/`;
  Monzo's Greenhouse API). No Apify, no other fetcher.
  - **403:** prachub.com to a plain curl GET (two report pages WebFetch had
    already read with 200). Not retried by any other route; the quotes in
    the Stripe dossier are from the WebFetch reads.
  - **404:** aced.io `/guides/stripe-data-scientist-interview/experiences`
    (not guessed further).
  - **Not attempted:** Glassdoor, Blind, Interview Query, 1point3acres,
    Dataford.
  - **Worked:** PracHub company lists (Stripe 236 reports, page 1 read;
    Wise 5; Monzo 3 — no Wise or Monzo data role), four Stripe report
    pages, Stripe Greenhouse API, wise.jobs sitemap + postings.
  - **Trap:** `boards-api.greenhouse.io/v1/boards/wise` answers 200 but is
    Wise Benefits (Horace Mann field sales). Check the board's `name` before
    counting any Greenhouse board whose slug is a common word.
  - Lesson: wise.jobs postings carry full `JobPosting` JSON-LD
    (`description`, `datePosted`) — the fastest first-party read for Wise.
  - PracHub's newest Stripe data reports (published 2026-12-03) are all
    relayed from Interview Query and AI-anonymised. Treat them as possibly
    the same people as the IQ guide reports already counted; never add them
    to a count that is not already high.
  - Monzo: Greenhouse still has 2 data postings (Lead / Staff DS, unchanged
    since 11-30); PracHub has no Monzo data report. Dossier unchanged.

- **2026-12-02, weekly money-page refresh (Capital One, Snowflake).**
  WebFetch and WebSearch only, plus plain curl GETs of first-party pages
  that WebFetch had answered with 200 but rendered empty (Snowflake's
  careers blog, Phenom), of a page WebFetch had already read (DataDriven,
  to check wording), and of Snowflake's public Ashby job-board API. No
  Apify, no other fetcher.
  - **403:** support.codesignal.com (Help Center article 4407377178647) —
    final for the run. CodeSignal's two DAA PDFs on discover.codesignal.com
    (a different document set) answered 200 and carry more than the Help
    Center page did.
  - **429:** Interview Query (Snowflake data analyst guide; one fetch).
  - **Not attempted:** Glassdoor, Blind, datainterview.com, 1point3acres.
  - **Worked:** PracHub role filters (Capital One DA 4, DS 36, BA 8;
    Snowflake DA 0, DE 0, DS 1), aced.io experience pages (its company
    filter again lists other companies at the bottom), capitalonecareers.com,
    careers.snowflake.com, discover.codesignal.com PDFs (WebFetch saves the
    PDF; read it with Read).
  - Lesson: a prep guide's runnable "X-style" example can look like a
    reported question in a summary. Read the guide's own reported-question
    list before counting a shape (it cost a wrong count on 11-22).
  - Lesson: Phenom careers sites (Snowflake) put the article body and its
    `originalPublishedDate` in the page HTML even when the rendered page is
    empty.
  - aced.io dates disagree between the list card and the page ("Oct 2024"
    vs "2 years ago"); the dossier records both.

- **2026-11-30, weekly money-page refresh (Monzo, Revolut, Amazon).**
  WebFetch and WebSearch only; Monzo's Greenhouse job-board API by plain
  curl; gsc_daily read-only for demand. No Apify, no other fetcher.
  - **403:** Glassdoor (one fetch, a UK Monzo review; not retried);
    revolut.com/careers/team/data (11-22 read it through Apify — not used
    again).
  - **429:** Interview Query (Monzo DS guide; first fetch, not retried).
  - **Readable but empty:** Prepfully's Monzo DS bank (header and footer
    only; no question text).
  - **Worked:** monzo.com blog (four posts), Monzo Greenhouse API, atoz.amazon,
    PracHub experience pages and role filters, aced.io experience pages.
  - aced.io's company filter works for Revolut and Amazon but not for Monzo
    (`company=monzo` returns an unfiltered list).
  - PracHub published Revolut's Feb 2026 DA round twice (08-24 and 08-25,
    different titles); counted once, as in batch 5.
  - Lesson: for a company whose candidate reports are all on Glassdoor, the
    live job postings are the first-party source that moves — Monzo's carry a
    stage list and link its AI guidance.

- **2026-11-25, batch 6 (Netflix, Airbnb, NVIDIA, Anthropic).** WebFetch
  and WebSearch only; the Greenhouse job-board API and NVIDIA's Workday JSON
  search by plain curl. No Apify, no other fetcher, no cache or archive.
  - **429:** Interview Query (first fetch, Netflix DA; not retried for the
    other three companies); Dataford (Netflix AE experiences);
    explore.jobs.netflix.net (Netflix's job API).
  - **Not attempted:** Glassdoor, Blind, 1point3acres (earlier refusals).
    Search results for all four companies are mostly Glassdoor; their
    snippets (Netflix sign-up titles question, Airbnb "30-minute HackerRank",
    NVIDIA "SQL + probability + ML") are not sources and are not used.
  - **Worked:** PracHub experience pages, lists and resources (role filter
    `&role=Data%20Scientist`), aced.io experiences and guides, codemia.io,
    DataLemur, datadriven.io, anthropic.com, Greenhouse (Airbnb,
    Anthropic), NVIDIA Workday.
  - aced.io's role filter missed both Anthropic DS reports (slugs d3dfc1,
    05afb6); a web search found them. Their pages give relative dates only
    ("5 months ago", "a year ago"); the dossier converts them against the
    read date and says so.
  - PracHub resource articles sometimes retell a candidate post without
    linking it (Netflix AE, 2026-03-10). Count a retelling as secondhand and
    low; never as a report.
  - **Cross-company:** the readable Netflix and Airbnb reports are data
    scientist and data engineer, while both pages' descriptions name "data
    analyst". The NVIDIA and Anthropic pages repeat Tesla's "patterns X
    screens for" meta / JSON-LD wording (#237 fixed Tesla only).

- **2026-11-23, batch 5 (Tesla, TikTok, Apple, Bloomberg).** WebFetch and
  WebSearch only. No Apify, no other fetcher, no cache or archive.
  - **403:** tesla.com careers; bloomberg.com (two application-process
    pages); Glassdoor (first fetch of the run, not retried anywhere).
  - **429:** Interview Query (first fetch, not retried); Dataford.
  - **402:** Blind (a TikTok DS post).
  - **404:** aced.io Tesla DS experiences page.
  - **Not attempted:** 1point3acres (site-wide 403 in batch 4) — it holds a
    thread for each of Tesla DA, Apple DS and TikTok DS; Reddit.
  - **Worked:** PracHub (role filter `&role=Data%20Scientist` etc. works and
    is the fastest way to find data-role reports), aced.io experience pages
    and guides, DataLemur, Prepfully, OphyAI, datadriven.io,
    jobs.apple.com (loads, but surfaced no data role).
  - PracHub publishes some reports twice under different titles (TikTok DE
    Sep 2025, Bloomberg DE Jul/Sep 2025); count such pairs once. Several
    PracHub bodies are locked behind an XP unlock; only their titles were
    used, and never as a counted report.
  - **Cross-company B3 shape:** "read this query / fix this query" is now
    reported at Shopify (OA, Oct 2026) and TikTok (DS Jun 2026, DE Sep 2025).
    The bank has no such item.
  - **Site-wide copy issue for C1:** the Tesla and Apple FAQ say "the one
    page on this site that does carry dated public sources … is the Capital
    One page" — stale. The sentence is in **21** `src/*-sql-interview.html`
    pages (counted with grep, 2026-11-23), FAQ JSON-LD and visible FAQ.
  - Tesla was kept rather than swapped for Netflix/Uber: it is thin, not
    impossible (one dated report, and the page has unsourced claims worth
    flagging).

- **2026-11-22, batch 4 (Meta, Google, Shopify, Databricks).** WebFetch and
  WebSearch only; the Greenhouse job-board API by plain curl. No Apify, no
  other fetcher, no cache or archive.
  - **403:** 1point3acres (site-wide; it holds three Shopify DS threads and
    the only Databricks analyst thread).
  - **429:** datainterview.com (Google DA guide; second run in a row).
  - **404 / 410:** a dev.to Databricks DS post; one Shopify DS posting.
  - **Not reachable:** Reddit (the agent's fetcher is refused by the site).
  - **Not attempted:** Glassdoor, Blind (402 last run), Interview Query
    (429 last two runs).
  - **Worked:** PracHub interview-experience pages (the richest source this
    run: 14 reports opened), aced.io guides and experience lists,
    prepfully.com, datadriven.io, shopify.com careers postings,
    shopify.engineering, databricks.com careers and its prep PDFs,
    metacareers.com. google.com careers pages answer 200 but render their
    content client-side, so nothing was readable.
  - Lesson: aced.io's `/experiences?company=<x>&role=<y>` filter and
    PracHub's `/interview-experiences?company=<X>` list dated candidate
    reports by role. Start there.
  - Two B3 shapes now appear at two companies each: a calendar/date-spine
    report (Google, Shopify) and a survey/event-rate with two denominators
    (Meta; Google's metric-definition rounds).
  - FOUNDER hand reads that would lift a dossier: the three 1point3acres
    Shopify DS threads (1161331, 1059600, 1058101) and the Databricks
    "Finance and SQL Data Analyst" thread (1113750).

- **2026-11-22, batch 2 (Plaid, Ramp, Morgan Stanley).**
  - Interview Query answered 429 to WebFetch on every page. Two Ramp guides
    were read through the Apify fetcher. After that, the session's
    permission classifier refused Apify for any page that had answered 403
    or 429, so the fallback is closed: do not plan on it.
  - LeetCode Discuss, Medium and 1point3acres answered 403; Dataford and
    Taro answered 429; Glassdoor and Blind are unusable as before.
  - Job boards (the Ashby public API) and GeeksforGeeks worked.
    morganstanley.com timed out in WebFetch and was read with a plain curl
    GET.
  - Expect B2B fintech and bank dossiers to stay "low" until a readable
    candidate source appears.
- **2026-11-22, batch 3 (Goldman Sachs, Amazon, Snowflake).** WebFetch
  and WebSearch only, with no Apify and no other fetcher (brief rule: a
  refusal is final for the run).
  - **403:** goldmansachs.com (second run), LeetCode Discuss, naukri.com
    Code360, AmbitionBox, Medium, igotanoffer.
  - **429:** Interview Query, Dataford, datainterview.com, Taro.
  - **402:** Blind (paywall).
  - Glassdoor was not attempted.
  - **Worked:** atoz.amazon (amazon.jobs 301s there; first-party BIE and
    university pages), careers.snowflake.com, GeeksforGeeks,
    lets-code.co.in, PracHub, aced.io (tryexponent.com 301s there),
    interviewing.io, datadriven.io, customcareer.miami.edu, careers.wing.vc.
  - Lesson: the company's own careers domain is worth one fetch even when
    the old URL looks dead. Amazon's moved and answered.
  - FOUNDER hand reads that would lift a dossier: Goldman's HackerRank guide
    (goldmansachs.com/careers/blog/guide-to-hackerrank) and one Glassdoor
    Goldman data-analyst and Snowflake analyst review each.
