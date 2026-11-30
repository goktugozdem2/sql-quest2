# Competitor and market watch — 2026-11-30 (B6, run 5, weekly)

Agent B6, cloud session. First weekly run (cadence reduced 2026-11-25).
The last two reads covered DataLemur, DataDriven, HackerRank (11-24) and
StrataScratch, Aced, LeetCode (11-25). Run 5 rotates to the three none of
them read as a page: **Dataford (deep dive)**, **PracHub** and
**Let's Data Science**. It records SERP notes for the seven money pages'
queries, plus the two Bing-door queries behind the traffic drop
(`docs/reads/traffic-drop-2026-11-28.md`).

Docs only. No page changes here.

## How this was read

- Pages fetched through the Apify web-fetch connector on **2026-11-30,
  06:53–06:55 UTC**, public pages only, no login.
- **No 403 or 429.** PracHub `/pricing` returned 200 with a "Loading..."
  body (client-rendered); not retried with a render, recorded as not read.
- SERP notes: the session's WebSearch tool (US engine, **not Bing, not
  Google**). Order is indicative, never a rank. Bing's own positions come
  only from `bing_stats` on the laptop.
- Sentiment: search titles and summaries only. No usernames, no quotes.
  Glassdoor, Blind, 1point3acres appear only as SERP shape.
- Competitor-authored "reviews" of other competitors are recorded as what
  that competitor publishes, never as a fact about the one reviewed.
- No per-page business numbers from our side are in this file.

---

## 1. Dataford (deep dive)

| Fact | Source, read 2026-11-30 |
|---|---|
| Pricing page: "One plan. Pick your timeline." Monthly / Annual / Lifetime, **same features on every plan**. Annual **$99 a year** list; **Black Friday 30% off "until Nov 30"**: $69.30 for the first year ("$5.78/mo"), then $99. Monthly and Lifetime figures did not render in the static page | [dataford.io/pricing](https://dataford.io/pricing), 200 |
| Every plan lists: "Unlimited AI mock interviews with feedback on every answer", "Prep plan personalized to your target role and company", "86,000+ company interview guides", SQL & coding playground, courses and quizzes, "80+ data & tech roles". "48,000+ professionals" | same page |
| Founder's own comparison post (2026-10-05, "checked Oct 15"): **Dataford $39/month or $99/year**. Names eight platforms: Dataford, DataLemur, StrataScratch, Interview Query, LeetCode SQL 50, Analyst Builder, Revarta, Aced. **SQL Quest is not named** | [dataford.io/blog/best-interview-prep-platforms-data-analysts](https://dataford.io/blog/best-interview-prep-platforms-data-analysts), 200 |
| Same post, FAQ: **1:1 coaching launched 2026-10-17**, 40+ coaches, 60-minute mocks or strategy calls, "about $109 to $339 per session (most are $139 to $209)", run inside Dataford | same |
| Same post names its own weakness: "Some company guides are built from a small number of reports, so treat their offer rates and salary figures as rough" | same |
| **Wise DA guide**: "Updated Oct 8, 2026"; 4 rounds, "≈ 3-5 weeks" (HR screen → technical evaluation, take-home or virtual coding test → multi-stage technical → final panel). JSON-LD marks the body `isAccessibleForFree: false` behind a `.paywall` selector | [dataford.io/interview-guides/wise/data-analyst](https://dataford.io/interview-guides/wise/data-analyst), 200 |
| Wise guide's free part: reported question shapes incl. **"given an SQL query, say what is wrong with it"**, dbt/Airflow questions, a time-series take-home; two linked practice items (a PostgreSQL "explain this query" item on transfer completion by recipient country; a time-series pipeline case); "offer rate 17%" from candidate reports; "Typically 5+ years" experience | same |
| The guide's FAQ states total comp "up to $976,698" for Wise DA, beside a median of $105k from 36 reports. An outlier printed as a fact | same |
| A/B cookie on the guide: `company_questions_gate: control`, `company_role_bar: control`, `gate_system_v2: dseal` — they are testing how much of a company page is gated | same, `set-cookie` |
| A competitor's review (PracHub, 2026-08-23, modified 10-14) prices Dataford at $29/month and $89/year "as of August 23". **Older than Dataford's own Oct 15 figures; not used** | [prachub.com/resources/dataford-review-2026-…](https://prachub.com/resources/dataford-review-2026-are-19-000-interview-questions-worth-29-a-month), 200 |

**Read.** Dataford is the closest shape to ours: company × role first, then
a plan, then AI mocks. It runs at 86,000 generated guides, so its Wise page
is broad and thin. The rounds are generic, the body is paywalled, the facts
are dated 10-08, and one FAQ prints a comp outlier as a fact. Still, it is
the only prep site that ranks for Wise. It moved price twice in three months
($29/$89 per PracHub in August, $39/$99 in October, $69.30 first year this
week) and added paid human coaching at $109–339 a session. That sets the
ceiling for A06/A08 thinking: **a human mock sells at ~$140–210 elsewhere.**
Its own comparison list omits us, and those lists are what assistants cite.

## 2. PracHub

| Fact | Source, read 2026-11-30 |
|---|---|
| "18,000+ questions from top companies, validated by real candidates" (meta) | [prachub.com/pricing](https://prachub.com/pricing), 200, body client-rendered ("Loading...") |
| **Interview-experience pages rank on the Revolut query.** Two titles in today's list: "A Brutal Four-Question SQL Round" and "Recruiter Call, Then a Four-Question SQL Screen" | WebSearch 2026-11-30 (§4) |
| The first one (published **2026-08-25**, interview dated **Feb 2026**): Revolut DA, HR screen → technical screen, hard. **Shape only:** four SQL questions over three tables (users with an opening date, transactions with status, product activity); two are computed questions, two are open-ended ("define success for a new subscription tier, then write it", "turn 'suspicious' into rules for FinCrime, then write it"). Next round: a case interview. Each page links to PracHub practice items built from it | [prachub.com/interview-experiences/revolut-data-analyst-…-four-question-sql-round](https://prachub.com/interview-experiences/revolut-data-analyst-interview-experience-a-brutal-four-question-sql-round), 200 |
| PracHub publishes **competitor reviews and comparisons** as SEO content: "Dataford Review 2026", "Is DataLemur enough…", "LeetCode SQL vs DataLemur", "Best Dataford Alternatives (2026)", each ending in a PracHub recommendation | WebSearch 2026-11-30; the Dataford review fetched, 200 |
| Ranks for Stripe with an experience page ("SQL ETL Case Study Under Time Pressure") and a question page | WebSearch 2026-11-30 (§4) |

**Read.** PracHub wins long-tail company queries with one page per reported
interview, each linked to practice items. On Revolut that is a format we
already model (signed archetype, mock, sourced rounds). The two open-ended
"define the metric, then write the SQL" questions are the part our Revolut
mock does not drill as written questions today. We learn the shape and never
copy the questions.

## 3. Let's Data Science (letsdatascience.com)

| Fact | Source, read 2026-11-30 |
|---|---|
| Prices: **Free** (250 graded problems: 126 SQL, 124 Python; 10 "LDS Mentor" messages a day); **Pro $14.99/month or $119.99/year** (USD), **₹999 / ₹8,499** (INR), via Razorpay. Pro: 1,634 problems (820 SQL), "1M tokens / day" of Mentor, 22 courses, an "Arcade" of 831 levels | [letsdatascience.com/pricing](https://letsdatascience.com/pricing), 200 |
| **LDS Mentor**: Learn Mode (Socratic, "tracks your attempt history and escalates guidance") and Interview Mode ("direct patterns, code skeletons"). Under-18s get no Mentor | same, JSON-LD |
| **Capital One company page ranks** on "Capital One SQL interview" (9th in today's list). 10 problems: 5 SQL + 5 Python, all marked Pro, on cards/accounts/loans data. It says plainly: "Our team wrote every one of them on our own datasets, and none is a real Capital One interview question." **No word on the assessment format** | [letsdatascience.com/problems/companies/capitalone](https://letsdatascience.com/problems/companies/capitalone), 200 |
| A Stripe company page ranks on "Stripe SQL interview" | WebSearch 2026-11-30 |
| Founded 2024, Indian parent company (JSON-LD) | pricing page JSON-LD |

**Read.** It is a cheap, India-priced, AI-tutored bank that now ranks
company hubs on two of our seven money queries by having a page at all. Its
Capital One page has the same honest "modelled, not real" framing our
company-set rule uses, but nothing about the assessment candidates sit.
Our Capital One page carries the sourced format and a mock. Theirs ranks
anyway. That is a rank problem, not a content problem.

## 4. SERP notes — the seven money queries (WebSearch, US, 2026-11-30)

**`sqlquest.app` appeared in none of the nine lists below.**

| Query | Who shows, in order seen | Format | What we lack |
|---|---|---|---|
| Capital One SQL interview | Glassdoor ×11 (questions, reviews), **DataLemur** "9 … (Updated 2025)", 1point3acres (SDA onsite), **letsdatascience** company page, dev.to (DE guide), Aced blog | Candidate reports; one 2025 list post; one Pro-gated problem hub | Rank only. Content already beats DataLemur (dated Feb 2025) and LDS (no format) |
| Revolut SQL interview | Glassdoor ×20, **IQ** `/guides/revolut-data-analyst` + old URL, **PracHub ×2** experience pages | Reports and experience pages | No experience-shaped page; our page is a practice hub |
| Wise SQL interview | Glassdoor ×16, **DataLemur WiseTech** (wrong company), **Dataford ×2** (company + DA guide), a thin blog, jointaro, IQ tips | Reports; Dataford guide | Our page has no "How the interview runs (sourced)" section (open since R1-2) |
| Monzo SQL interview | Greenhouse job posts ×2, euremotejobs ×2, **Prepfully** (deep pages 129–130), Glassdoor ×6, a gist, Aced blog | Jobs and reports. No prep site holds it | Rank only; our page is the only sourced prep page we know of |
| Amazon SQL interview | Internshala ×2, VisualCV, **IQ ×2**, **LearnSQL**, **DataLemur**, dev.to, Medium, Glassdoor, **StrataScratch**, Interview Kickstart ×2, Scribd ×3 (one a StrataScratch copy), LeetCode discuss | "Top N questions" list posts dated 2025–2026 | Crowded; list-post format wins |
| Stripe SQL interview | **DataLemur**, Glassdoor ×3, Blind ×2, **letsdatascience**, **IQ ×2**, Medium, **PracHub ×2**, **DataDriven ×2**, dev.to, mockquestions, datavidhya, codemia | Mixed; the most competitors of the seven | No sourced section on our page; a blog reports a "SQL Bug Squash" round (unverified, single source) |
| Snowflake SQL interview | **DataLemur**, dev.to, **DataCamp ×7 locales**, TestGorilla, Naukri ×2, **IQ**, upGrad, igmguru, Analytics Vidhya, InterviewBit | Platform-feature Q&A (Time Travel, cloning, QUALIFY) | The query reads as "Snowflake the product". Our page is a SQL practice hub; intent mismatch |

**Bing-door queries** (context: Bing-family first opens via `/sql-exercises/`
fell 425 → 67, four weeks on four weeks, per the 11-28 traffic read):

| Query | Who shows | Note |
|---|---|---|
| sql exercises | **W3Schools ×2**, UZH course page, **LearnSQL ×2**, **w3resource ×2** ("2605 SQL problems", "1246 main exercises"), GitHub ×2, university PDFs ×4, Wise Owl, Scribd ×2, Educative | Big reference sites, then PDFs. **No interview platform at all** |
| sql practice questions | **LearnSQL ×2**, archive.org PDF, LinkedIn Learning, Scribd ×2, gist, university PDFs ×3, **DataCamp**, W3Schools, GitHub notes ×3, SQLShack, CodeSignal blog, Aced course page, WashU, mygreatlearning, AlgoDaily | Same shape. LearnSQL holds both queries with blog posts |

**What explains the lost Bing position.** Nothing a competitor shipped this
month shows up on these two queries. They are held by the same reference
sites (W3Schools, w3resource, LearnSQL) and PDFs as before, not by a new
entrant. That fits the 11-28 read: Bing re-ranked the site, and the page did
not get worse. **No competitor action explains the drop.** One caveat: this
engine is not Bing, so the Bing order itself stays a laptop read
(`bing_stats`, query slice).

## 5. What changed since run 4 on competitors already read

| Competitor | Change since 2026-11-25 | Source |
|---|---|---|
| DataLemur | Its Capital One post still says "(Updated 2025)" and still ranks top-2 on the Capital One query | WebSearch 2026-11-30 |
| StrataScratch | Its Amazon post ranks for "Amazon SQL interview". A **Scribd copy of a StrataScratch PDF** ranks beside it | WebSearch 2026-11-30 |
| DataDriven | Now ranks on "Stripe SQL interview" with a discussion page and a "principal data engineer" guide. Run 3 saw it only on "sql mock interview" | WebSearch 2026-11-30 |
| Interview Query | `/guides/revolut-data-analyst` and `/guides/stripe-data-analyst` both rank (the new URL shape, as in run 3) | WebSearch 2026-11-30 |
| LeetCode, Aced, HackerRank | Not re-read | — |

## 6. What users say (public pages and search summaries only)

- **Independent reviews are scarce for all three rotated sites.** The search
  returned mostly competitor-authored pages: PracHub reviews Dataford and
  DataLemur; Dataford ranks the field with itself first. One Medium post by
  Dataford's founder ("I tried the 6 data interview prep platforms") is
  first-party too.
- **Pattern in competitor-written reviews** (what they say buyers worry about,
  not a fact about anyone): headline question counts don't decide fit; ask
  whether the 50 questions picked for your target are relevant; AI feedback
  is a training signal and misses subtle errors; no-refund annual plans raise
  the cost of a bad fit.
- **Candidates (Revolut, PracHub and Glassdoor summaries):** the SQL screen is
  timed and "hard"; it mixes computed questions with "define the metric,
  then write it" questions; a case round follows.
- **Candidates (Wise, Glassdoor summary and Dataford's free part):** "say what
  is wrong with this query" recurs (third read in a row that shows it).
- Repeated: paywalled company content. Dataford gates the guide body,
  LetsDataScience gates every Capital One problem.

## 7. Progress on earlier routed items (checked on `main` c0d1349, 2026-11-30)

| Item | Lane | State |
|---|---|---|
| R1-3 / P4 — 301 `sql-quest2.vercel.app` | C1 | **Done.** `vercel.json` now carries the host rule |
| P3 / N5 — Debug hub linked from Monzo and Wise | C5 | **Done.** Both pages link `/sql-debugging-practice/` |
| R1-2 — Wise sourced format section | C5 | **Open** (0 "How the interview runs" on the page). Dataford still the only prep site on the query |
| P1 — Capital One title targets "Data Analyst" | C5 | **Open.** Title unchanged |
| R1-5 — Revolut cites PracHub reports | C5 | **Open.** Today's fetch gives C5 a dated report (§2) |
| Stripe, Snowflake sourced sections | C5 | Neither page has one |
| Q2 — DML practice hub | C6 | Open (no DML hub in `src/`); C6 paused under A09 |
| Q4 — Black Friday | B4 | Dataford joined (30% off annual, ends today) |

---

## 8. Routing table — new items only, ranked by expected money per hour

| # | Finding | Concrete next step | Lane |
|---|---|---|---|
| S1 | `/best-sql-practice-sites/` lost Google rank (6.5 → 8.3, 11-28 read) and was last modified 2026-09-07. It names only DataLemur, LeetCode and StrataScratch. Dataford's competing list (dated "checked Oct 15") names eight sites, and lists like these are what assistants cite | C2 refreshes the page from dated reads only: add Dataford ($39 / $99, §1), Let's Data Science ($14.99 / $119.99, §3) and Interview Query; put a visible "checked <date>" line on the table; bump `dateModified` and the sitemap lastmod in the same commit. No disparagement | **C2** |
| S2 | "Capital One SQL interview": DataLemur (dated Feb 2025) and LDS (no format, Pro-gated) rank; we don't. Our page is better and invisible | C1 reads `gsc_daily` / `bing_stats` for `/capital-one-sql-interview/` on this exact query (laptop) and requests indexing if impressions are near zero. C5 ships P1 (the title names "Data Analyst" and "CodeSignal assessment", sourced) in the same PR | **C1** / C5 |
| S3 | Revolut: PracHub ranks with experience pages. The 2026-08-25 report shows a four-question timed SQL screen on three tables, half of it "define the metric, then write it" | C5 adds one sourced line to the Revolut format section citing that page (URL + date) and closes R1-5. B3 (backlog): one written mock question in our own words on `finans_neobank` that asks the candidate to define a success metric, then query it. No PracHub text or question reused | **C5** / B3 |
| S4 | Wise: Dataford's guide (Oct 8) holds the query alone; its body is paywalled and its rounds are generic | C5 ships R1-2 now: a "How the interview runs (sourced)" section on `/wise-sql-interview/` from fetched, dated reports, with the "say what is wrong with this query" round linked to the Debug hub that is already on the page | **C5** |
| S5 | Dataford sells human 1:1 mocks at ~$109–339 a session (most $139–209), launched 10-17 | Dated input for A06 (Interview Pass) and the parked A08 ($149 live mock): $149 sits inside the market band. Founder-held; no agent sets a price | **B4** |
| S6 | Stripe has the most competitors of the seven (DataLemur, IQ, PracHub, DataDriven, LDS); our page has no sourced section | C5 fetches one dated Stripe report (IQ guide or Blind summary page) before writing anything; until then no format claim. Low priority behind S2–S4 | **C5** |
| S7 | "Snowflake SQL interview" reads as Snowflake-the-product (Time Travel, cloning, QUALIFY); DataCamp holds 7 locales | C5 checks GSC queries for `/snowflake-sql-interview/`; if impressions are product-feature queries, add one FAQ answer on QUALIFY in our own words, or accept the mismatch and drop it from the money set | **C5** / C1 |
| S8 | Bing-door queries ("sql exercises", "sql practice questions") show no new competitor: W3Schools, w3resource, LearnSQL and PDFs hold them as before | Recorded so nobody chases a competitor cause for the Bing drop. C1's Bing work (11-28 read) stays the lever | **C1** (no action from B6) |
| S9 | PracHub and Dataford publish competitor reviews and "alternatives" lists that rank and get cited; ours (`/datalemur-alternatives/`, `/stratascratch-alternatives/`) cover two names | Backlog only, no new thin pages under A09: a `/dataford-alternatives/` page waits until C2 has refreshed S1 and the A09 content freeze lifts | **C2** (later) |

Not routed:
- Dataford's comp outlier ("up to $976,698") and DataLemur's WiseTech/Wise
  name collision: their errors, not ours to point out.
- PracHub pricing: not read (client-rendered page).

## 9. Not read, and why

- **PracHub /pricing**: 200 with an empty client-rendered body; not re-fetched
  with a browser render this run.
- **Dataford monthly and lifetime prices on today's page**: not in the static
  render. The $39/month figure is from Dataford's own post, "checked Oct 15".
- **Glassdoor, Blind, 1point3acres, Greenhouse**: search summaries only.
- **Bing's own order** for the two Bing-door queries: laptop read
  (`bing_stats`), not visible from this engine.
- **LeetCode, Aced, HackerRank, StrataScratch, DataLemur pages**: not
  re-fetched; run 4 is current for prices.
