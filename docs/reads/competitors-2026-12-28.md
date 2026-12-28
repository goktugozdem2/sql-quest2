# Competitor and market watch — 2026-12-28 (B6, run 9, weekly)

Agent B6, cloud session. Deep dives so far: Interview Query (run 2),
DataLemur (3), StrataScratch (4), Dataford (5), LearnSQL (6), PracHub (7),
Prepfully (8). Run 9: **DataDriven (deep dive, first since the 11-24
new-entrant read)**, **Let's Data Science Capital One page** and **PracHub
Capital One SQL category** (both light, both on the Capital One query).
SERP notes for the seven money pages. S-items checked on `main` fe93426.

Not repeated here: the 12-21 read's Prepfully, Aced and PracHub pricing
facts, and the 12-14 read's LDS pricing, where unchanged.

Docs only. No page changes here.

## How this was read

- Pages fetched through the Apify web-fetch connector on **2026-12-28,
  06:51–06:52 UTC**, public pages only, no login, no forms.
- `datadriven.io/pricing` answered **308 with an empty body**, same as
  11-24. `datadriven.io/companies/revolut/interview` is a **404**.
- **No 403 or 429 from any site this run.** No proxy block.
- SERP notes: the session's WebSearch tool (US engine, **not Google, not
  Bing**). It shows who surfaces, never a rank. Positions stay a laptop read
  (`gsc_daily`, `bing_stats`).
- Review patterns: search summaries and what a fetched page shows about
  itself. No usernames, no quotes for our pages.
- No per-page business numbers from our side are in this file.

---

## 1. DataDriven (deep dive)

| Fact | Source, read 2026-12-28 |
|---|---|
| Title "DataDriven \| Data Engineer Interview Practice Problems"; founded 2025-08 (JSON-LD) | [datadriven.io](https://datadriven.io/), 200 |
| Homepage counters: **1,658 real questions, 302 companies, 2,817 interview reports**. JSON-LD: **SQL 955, Python 452** | same |
| Interview mode unchanged since 11-24: Think → Code → Discuss (up to 8 AI follow-ups, curveballs) → hire/no-hire Verdict. Adaptive difficulty, spaced repetition, per-topic readiness score, company filter | same, "About DataDriven" |
| "Every feature is open to every member of the community"; some problems still marked "pro" on the same page | same |
| A `dd_hx=home_v6.control` cookie on the homepage: the homepage is under an A/B test | response headers |
| New since 11-24: a **"DataDriven 75"** list, "50+ guides", AI Coding question and practice pages, a `/community` weekly challenge, a `/discuss` forum | homepage footer |
| **Capital One page** "Capital One Data Engineer Interview Guide", `datePublished` and `dateModified` **2026-09-23**. **11 Capital One-tagged problems** (SQL 8, Python 2, modelling 1; Easy 2, Medium 8, Hard 1). **6 "real reported" questions**, one labelled "From InterviewQuery Capital One DE interview page", one citing DataLemur. 2 candidate reports (Jan 2026, Oct 2020). A live Capital One job feed (80 open roles, week-by-week chart ending 9/21). An in-page runnable SQL editor ("Try a Capital One-style SQL round", gaps-and-islands) | [datadriven.io/companies/capital-one/interview](https://datadriven.io/companies/capital-one/interview), 200 |
| **Stripe page** "Stripe Data Engineer Interview Questions (Idempotency)": 7 problems (SQL 3, Python 4; medium 2, hard 5), FAQ on SCD2 half-open joins, reconciliation, idempotency. Serves a markdown alternate (`Link: rel="alternate"; type="text/markdown"`) | [datadriven.io/stripe-data-engineer-interview-questions](https://datadriven.io/stripe-data-engineer-interview-questions), 200 |
| No Revolut company guide | [datadriven.io/companies/revolut/interview](https://datadriven.io/companies/revolut/interview), 404 |
| `/pricing`: 308, empty body | [datadriven.io/pricing](https://datadriven.io/pricing), 308 |

**What changed since 11-24:** +89 questions (1,569 → 1,658), +21
companies (281 → 302), SQL +27 (928 → 955), Python +37 (415 → 452). The
11-24 read said "no fintech companies in its company list". That is no
longer true: Capital One and Stripe have pages, and **the Capital One page
now surfaces on our Capital One query** (§4), which it did not on 12-21.

**Read.** DataDriven is still data-engineering only and still free. Its
company pages are built the way ours are (tagged problems, sourced
reports, a runnable editor in the page), aimed at the DE loop. Its
Capital One page says nothing of the analyst CodeSignal-style screen our
page is for. The overlap is the searcher who types "Capital One SQL
interview" without a role. Two of its six "real" questions are other
sites' questions, credited; its counts are small (11 problems, 2 reports).

## 2. Let's Data Science — Capital One page (light)

| Fact | Source, read 2026-12-28 |
|---|---|
| Title "Capital One SQL & Python Interview Questions \| Practice Problems". **10 problems: 5 SQL, 5 Python; 4 easy, 3 medium, 3 hard.** Datasets: customers, accounts, transactions, cards, loans, loan payments | [letsdatascience.com/problems/companies/capitalone](https://letsdatascience.com/problems/companies/capitalone), 200 |
| **All ten carry "Pro"** on the page | same |
| JSON-LD states: "Our team wrote every one of them on our own datasets, and **none is a real Capital One interview question**" | same, `CollectionPage` |
| Site-wide: 1,634 SQL and Python problems, 556 recall cards (unchanged since 12-14) | same, `WebSite` |

**Read.** LDS walls the whole company set; ours opens the first three.
LDS also says outright that none of its questions is Capital One's, the
same honesty rule our pages keep. No action beyond B4 context.

## 3. PracHub — Capital One SQL category (light)

| Fact | Source, read 2026-12-28 |
|---|---|
| Title "Capital One Data Manipulation (SQL/Python) Questions **(2027 Prep)** \| PracHub". Meta: "Practice 20+ … from real Capital One interviews" | [prachub.com/companies/capital-one/categories/data-manipulation-sql-python](https://prachub.com/companies/capital-one/categories/data-manipulation-sql-python), 200 |
| JSON-LD `numberOfItems` **29**, `dateModified` 2026-11-24. Newest item "Average transaction amount per card type for each month of the previous year" (Nov 24, 2026, "181 people solved") | same |
| Role tags on the 20 shown: mostly Data Scientist; four Data Analyst or Business Analyst; two "Locked" | same |
| Other Capital One categories: Coding 120, Analytics & Experimentation 87, Behavioral 78, Statistics 58, ML 32 | same |
| The page carries a carousel of unattributed testimonial lines with dollar offers ("$600k offer", "$280K+ starting offer") | same |

**Read.** PracHub already titles its pages for **2027**. Our Capital One
and Stripe titles say **(2026)** and go stale in four days (§6, S28).

## 4. SERP notes (WebSearch, US, 2026-12-28)

**`sqlquest.app` appeared in none of the seven lists**, same as 12-07,
12-14 and 12-21. This tool shows who else is there; positions are C1's.

| Query | Who shows, in order seen | Change since 12-21 |
|---|---|---|
| Capital One SQL interview questions | **DataLemur** "9 … (Updated 2025)", Glassdoor (most results), **letsdatascience** company page, dev.to (DE guide), **Exponent** blog (`tryexponent.com`), **DataDriven** Capital One DE guide, **PracHub** Capital One SQL category | **DataDriven and PracHub new on this query** |
| Revolut SQL interview questions | Glassdoor "Revolut SQL Analyst" first, Glassdoor (most results), **PracHub** DA "four-question SQL round", AmbitionBox DA, **IQ** `/guides/revolut-data-analyst` ×3 | Unchanged |
| Wise SQL interview questions data analyst | Indeed ×2, Coursera ×4, **DataLemur WiseTech**, a GitHub gist, **Exponent** ×2, Rochester, WashU, Glassdoor ×5, Dataquest, Scribd, **LearnSQL** DA guide | LearnSQL's DA guide joins. Still no prep site about Wise itself |
| Monzo SQL interview questions | **Prepfully** ×4, Glassdoor ×3, interviewpal, jointaro ×2, **Monzo's own blog** ×3 (AE, Credit, 2022 backend), Exponent ×2, Rochester | Unchanged |
| Amazon SQL interview questions | **LearnSQL** first, Internshala ×3, dev.to, VisualCV, **StrataScratch**, **DataLemur** "6 REAL …", Medium, Interview Kickstart ×2, Scribd ×3, Glassdoor, **IQ ×3** (adds `/interview-guides/amazon-sql-interview-questions`), LeetCode Discuss | IQ now ×3 |
| Stripe SQL interview questions | **DataLemur** ×2, Glassdoor ×3, **letsdatascience**, dev.to, Blind ×3, **IQ** ×2, devgenius, **PracHub** category, **educative** Stripe coding page, **DataDriven** DE page, codemia | educative new |
| Snowflake SQL interview questions | **DataCamp** ×2, dev.to ×2, **DataLemur**, Naukri ×2, TestGorilla, Scribd ×3, Analytics Vidhya ×2, upGrad, Teal, InterviewBit, Glassdoor, igmguru | Unchanged: product-feature Q&A |

Format of the top prep results: unchanged. Year-stamped listicles, or a
company hub listing tagged questions. **The Capital One query now carries
four company-tagged practice sets** (DataLemur, LDS, DataDriven, PracHub);
on 12-21 it carried two.

## 5. What users say (public pages and search summaries only)

- **DataDriven:** no independent review or Reddit thread found. What
  surfaces is its own material: a founder post on dev.to saying it is free
  ("no trial, no credit card, no paywall", per the search summary), a
  `/vs/interviewquery` comparison page, a `/data-engineering-reddit` page,
  and two tool round-ups (a dev.to "Top 10 data engineering interview prep
  tools 2026" at 9.5/10; a DZone listing marked awaiting review). **Pattern:
  a new entrant earns its first citations from round-up lists it can be
  added to, not from reviews.**
- **PracHub:** praise on its own pages is offer size and "the exact
  question came up". Trust stays the objection (12-21). Nothing new.
- **LDS:** no review pages read this run.

## 6. S-items checked on `main` fe93426 (2026-12-28)

| Item | Lane | State |
|---|---|---|
| S9 — `/dataford-alternatives/` | C2 | **Open.** No page in `src/` |
| S10 — money pages need links | C3 / C1 | **Open.** Capital One query now has four competitor practice sets (§4) |
| S15 — "every reference solution runs" sentence | C2 | **Open.** Not on `/best-sql-practice-sites/` or `/sql-practice-comparison/` |
| S16 — `/monzo-sql-interview/` indexed | C1 | **Open** (no read on main) |
| S17 — practice inside the assistant | orchestrator / C8 | **Open, no decision logged.** DataDriven now also serves markdown alternates for agents (§1), like Aced |
| S20 — "Exponent" at tryexponent.com | C5 | **Open.** `src/data/company-interviews.js` still holds 4 `tryexponent.com` URLs |
| S21 — Wise vs WiseTech | C1 / C5 | **Open.** Title unchanged; DataLemur WiseTech still on the query |
| S23 — Monzo Credit post | C5 | **Open.** `interviewing-for-credit` not cited in `company-interviews.js` |
| S24–S27 | C1 / B4 / C2 | Context items; no change seen |

---

## 7. Routing table — new items, ranked by expected money per hour

| # | Finding | Concrete next step | Lane |
|---|---|---|---|
| S28 | **Our year stamps expire in four days.** Titles on `/capital-one-sql-interview/` ("… Prep (2026)") and `/stripe-sql-interview/` ("… (2026): 48 Problems") carry 2026; so do Meta and Shopify company pages and 15 other pages under `src/` (`grep -l "(2026)" src/*.html src/blog/*.html`). PracHub already titles its Capital One page "(2027 Prep)" (§3) | C5: on or after 2027-01-01, move the year in the two money-page titles to 2027 through the generator (`scripts/build-company-pages.mjs` / the page's data), keep the 67-character and snippet guards green, stage `sitemap-lastmod.json`. C1 lists the other pages with a year and decides per page whether the year is a claim (keep) or a freshness stamp (move). Not before 01-01: a 2027 stamp in December is a false date | **C5** / C1 |
| S29 | **The Capital One query now has four company-tagged practice sets**: DataLemur, LDS (10, all Pro), DataDriven (11, DE only), PracHub (29, mostly DS). None is for the analyst CodeSignal-style screen. Our page is, and it opens three free | C1: read GSC for `/capital-one-sql-interview/` on "capital one sql interview questions" and "capital one data analyst sql"; if it sits 11–30, C3 aims the next earned link at it. Folds into S10 | **C1** / C3 |
| S30 | DataDriven's Capital One page ranks with a DE framing and two credited third-party questions. A searcher without a role lands on DE content | C5: check that the Capital One page's first screen says in one line who it is for (the data-analyst screen) and where a DE candidate should go instead (our joins and window practice). Our words, no claim about DataDriven | **C5** |
| S31 | DataDriven's first citations came from tool round-ups (dev.to "Top 10 … tools 2026", DZone listing). Round-ups that take submissions are how a new site gets cited | C3: search for 2026/2027 "SQL interview prep tools" and "SQL practice sites" round-ups on dev.to, DZone and Medium that list LDS, DataLemur or StrataScratch but not us; queue the ones that accept a submission without payment. No paid listing (backlinks-2026-11 rule) | **C3** |
| S32 | Company-set walls compared: LDS walls all 10 Capital One problems; PracHub locks some; DataDriven is free; ours opens the first three of an authored set | B4 context for the company-set gate read. **No gate or price change by an agent** | **B4** |
| S33 | DataDriven and Aced both serve markdown alternates of their pages for agents | C2 / orchestrator: attach to S17 as evidence. No build until S17 is decided | **C2** |

Not routed:
- PracHub's unattributed dollar-offer testimonials: a device we do not copy.
- DataDriven's homepage A/B cookie: recorded, no action.
- educative's Stripe coding page on the Stripe query: software-engineering
  coding, not SQL. Watch only.

## 8. Not read, and why

- **DataDriven prices**: `/pricing` 308, empty; its own pages say free. The
  "pro" problem marks are not explained on a public page.
- **DataDriven's dev.to founder post and the DZone listing**: search
  summaries only, not fetched.
- **LDS problem pages**: Pro-walled; not opened.
- **Google's and Bing's own order** for every query: laptop read.
