# Competitor and market watch — 2026-12-07 (B6, run 6, weekly)

Agent B6, cloud session. Deep dives so far: Interview Query (run 2),
DataLemur (run 3), StrataScratch (run 4), Dataford (run 5). Run 6 rotates to
**LearnSQL.com (deep dive)**, **Interview Query** (pricing page re-read) and
**Boot.dev** (a new entrant on the list queries). It records SERP notes for
the seven money pages' queries, the "sql practice questions" Bing-door
query and the "best SQL practice sites" list query, and marks S1–S9.

Docs only. No page changes here.

## How this was read

- Pages fetched through the Apify web-fetch connector on **2026-12-07,
  06:51–06:53 UTC**, public pages only, no login.
- **No 403 or 429 from any competitor.** The session's own proxy refused
  `sql-quest2.vercel.app` (our alias, not a competitor); it was fetched once
  through the connector to check the redirect. Interview Query's `/pricing`
  returned 200 with prices client-rendered ("Loading pricing options"),
  recorded as not read.
- SERP notes: the session's WebSearch tool (US engine, **not Bing, not
  Google**). Order is indicative, never a rank. Bing positions stay a laptop
  read (`bing_stats`).
- Sentiment: search summaries and what a fetched page itself reports. No
  usernames, no quotes.
- A competitor's statement about another competitor is recorded as what that
  site publishes, never as a fact about the one described.
- No per-page business numbers from our side are in this file.

---

## 1. LearnSQL.com (deep dive)

| Fact | Source, read 2026-12-07 |
|---|---|
| Pricing: **Individual $39** (lifetime access to one course); **All Forever $149, shown struck from $599 ("75% OFF")**, lifetime access to "all 82 present and future courses". One-time charge, no subscription. Free plan = the free section of every course, no card. Prices shown in USD, EUR, CAD, AUD, GBP | [learnsql.com/pricing/](https://learnsql.com/pricing/), 200 |
| **Holds the first result on "Amazon SQL interview"** with a post published **2024-12-19**, `dateModified` the same day. Nine questions on two generic tables (`salesperson`, `product`): self-joins, non-equi joins, window functions, DENSE_RANK top-N. **No Amazon data, no format source**; the "how the interview works" part is generic (recruiter call, then technical). Every section links to a paid LearnSQL course | [learnsql.com/blog/amazon-sql-interview-questions/](https://learnsql.com/blog/amazon-sql-interview-questions/), 200 |
| **Holds the first result on "sql practice questions"** with "18 SQL Questions for Beginners", published **2024-01-18**, not modified since. The page carries ~100 links into its own cluster (blog posts, cookbook entries, practice courses, cheat sheets) and an affiliate-programme link | [learnsql.com/blog/sql-practice-questions/](https://learnsql.com/blog/sql-practice-questions/), 200 (`links` format) |
| A second LearnSQL post ("20 SQL Practice Problems") is also on the first page of the same query | WebSearch 2026-12-07 (§4) |

**Read.** LearnSQL wins two queries we care about with old pages: a
two-year-old Amazon post with no Amazon content at all, and a three-year-old
beginner list. What they have is a dense internal-link cluster on an old
domain, not freshness or sourcing. Our Amazon page has a sourced section and
real tagged challenges; it does not show. Same lesson as Capital One last
week: **on these queries the gap is links and authority, not content.**
LearnSQL's price shape (one $149 lifetime, "75% off" a $599 anchor) is a
course-library model, not an interview-prep one; it is B4 context only.

## 2. Interview Query (pricing page re-read)

| Fact | Source, read 2026-12-07 |
|---|---|
| Prices did not render in the static page ("Loading pricing options"); **not read** | [interviewquery.com/pricing](https://www.interviewquery.com/pricing), 200 |
| The pricing page now **leads with outcomes**: "917 members told us where they went next", median total comp of the roles they landed ($206k), employer counts (Meta 128, Amazon 108, Google 56 … **Capital One 12**), three named member quotes with role and comp | same |
| New feature line: **"Step-by-step practice"** — "Break 120+ real interview questions into guided multiple-choice steps, with an explanation at every step, then write the answer yourself" | same |
| Claims: "1000+" questions, "6000+" company guides, 9 learning paths / 350+ lessons, coaching, peer mock interviews, job board | same |
| An A/B cookie on the page: `iq-variant-signup_tree_picker_v1=tree` (they are testing the signup flow) | same, `set-cookie` |
| `/guides/revolut-data-analyst` and `/guides/stripe-data-analyst` still rank; a 2023-style `/p/amazon-sql-interview` post ranks second on Amazon | WebSearch 2026-12-07 (§4) |

**Read.** IQ sells the outcome, not the bank: where members landed and what
it pays, on the page where the price sits. We collect `interview_outcome`
(the after-the-date ask) and have never shown it. Its "step-by-step
practice" is the same idea as our Socratic ladder, sold as a headline
feature.

## 3. Boot.dev (new on the list query)

| Fact | Source, read 2026-12-07 |
|---|---|
| "11 Best Sites to Practice SQL Online in 2026 (Free and Paid)", published **2026-09-08**, "prices and problem counts verified September 2026". Names: Boot.dev (its own, disclosed), SQLBolt, PostgreSQL Exercises, SQLZoo, DataLemur, LeetCode SQL 50, HackerRank SQL, StrataScratch, sql-practice.com, SQL Murder Mystery, Codewars; mentions Select Star SQL, W3Schools, DB Fiddle. **SQL Quest is not named** | [boot.dev/blog/backend/best-sql-practice-sites](https://www.boot.dev/blog/backend/best-sql-practice-sites), 200 |
| Its ranking criteria, in order: **does it check your query**, **how fast can you start** (no install, no account, no card), **who it is for** | same |
| Boot.dev's own price on the page: free to start, then **$59/month or $399/year**, 30-day refund | same |
| Second-hand on that page (not used as a fact about anyone): DataLemur "45 of the 100 SQL questions … locked"; StrataScratch "$19/month, $97.30/year, $202.30 lifetime" as a 30%-off promo in September | same |

**Read.** A dated, criteria-led list from a large education brand, and we
meet its first two criteria better than most entries (every query graded in
the browser, no account to start). It is the right shape for one addition
request, and the kind of page assistants cite.

## 4. SERP notes (WebSearch, US, 2026-12-07)

**`sqlquest.app` appeared in none of the seven money-query lists.** It
appeared once, on the list query, and only under the old alias (below).

| Query | Who shows, in order seen | Change since 11-30 |
|---|---|---|
| Capital One SQL interview | Glassdoor ×10+, **DataLemur** "9 … (Updated 2025)", **letsdatascience** company page, dev.to (DE guide), 1point3acres, **Exponent** "Top 25 SQL Data Science Interview Questions" | Exponent's generic list joins; Aced blog not seen. DataLemur and LDS hold |
| Revolut SQL interview | Glassdoor ×18, **IQ** `/guides/revolut-data-analyst` ×2, **PracHub ×2** (the DA "four-question SQL round" page and a new **backend-engineer** experience page: SQL + DSA OA, ledger round) | PracHub adds a second Revolut page |
| Wise SQL interview | Glassdoor ×16, **DataLemur WiseTech** (a different company), **Dataford ×2** (company page now shows "difficulty 5.2 / 10 from 606 interview reports" in the summary), a thin blog, jointaro, Exponent, IQ, DataCamp | Unchanged shape. Dataford still the only prep site on Wise itself |
| Monzo SQL interview | Greenhouse job posts ×2, **Prepfully** (deep pages 129–130), **Monzo's own blog ×2** ("Interviewing for Analytics Engineering at Monzo", 25 May 2026; "Interviewing for Data Leadership Roles"), euremotejobs ×2, Glassdoor ×6, a gist, Exponent | **Monzo's own posts now rank.** Our page already cites the AE and DS posts (accessed 20 Nov) |
| Amazon SQL interview | **LearnSQL** (§1), **IQ ×2**, **StrataScratch ×2**, dev.to, Internshala ×2, VisualCV, **DataLemur** (Updated 2025), Glassdoor, Interview Kickstart ×2, Medium (bigtechinterviews), PracHub category page, **letsdatascience** company page | LearnSQL first; LDS and PracHub join |
| Stripe SQL interview | **DataLemur** (Aug 2024 per the summary), Glassdoor ×3, **IQ ×2**, devgenius, **letsdatascience**, Blind ×2, dev.to, **PracHub ×2**, **DataDriven ×2**, datavidhya, mockquestions, codemia | Unchanged. Still the most competitors of the seven |
| Snowflake SQL interview | **DataCamp ×9 locales**, dev.to ×2, **DataLemur**, Naukri ×2, TestGorilla, Scribd ×2, upGrad | Unchanged: product-feature Q&A |
| sql practice questions (Bing door) | **LearnSQL ×2**, W3Schools ×2, LinkedIn Learning, a gist, Scribd ×2, UBC PDFs ×2, Exponent, SQLShack ×2, CodeSignal blog, GitHub notes, mygreatlearning, AlgoDaily, PDFs | Same holders as 11-30. No new competitor |
| best SQL interview practice sites 2026 | **boot.dev** (§3), **sql-quest2.vercel.app/best-sql-practice-sites/** and **/sql-practice-comparison/** (snippet "Updated May 2026"), DataCamp, dev.to, IQ (2025), KDnuggets (2023), **Analytics Insight** "Top 10 … 2026" (15 Feb 2026: HackerRank, LeetCode, CodeChef, DataCamp, Coursera, Kaggle, W3Schools, Mode, StrataScratch, SQLZoo; **SQL Quest not named**), DataLemur | Our pages show, **under the old alias with a May snippet** |

**The alias.** The fetch of `https://sql-quest2.vercel.app/best-sql-practice-sites/`
loaded `https://sqlquest.app/best-sql-practice-sites/` (the connector follows
the 301; canonical `sqlquest.app`, page text "Updated September 2026"). So
the redirect from R1-3 works. The engine still holds a stale copy of the
alias URL with the May text. That is an index lag, not a leak.

## 5. What changed since run 5 on competitors already read

| Competitor | Change since 2026-11-30 | Source |
|---|---|---|
| PracHub | A second Revolut experience page ranks (backend engineer; SQL + DSA online assessment, ledger round) | WebSearch 2026-12-07 |
| Let's Data Science | Its Amazon company page now ranks on "Amazon SQL interview" (it held Capital One and Stripe on 11-30) | WebSearch 2026-12-07 |
| Dataford | The Wise company page's search summary shows "difficulty 5.2 / 10 based on 606 interview reports" | WebSearch 2026-12-07 (summary only, not fetched) |
| Exponent (Aced) | "Top 25 SQL Data Science Interview Questions" shows on the Capital One, Wise and Monzo queries — one generic post, three company queries | WebSearch 2026-12-07 |
| DataLemur, StrataScratch, LeetCode, HackerRank | Not re-fetched; their pages last read 11-25 | — |

## 6. What users say (public pages and search summaries only)

- **LearnSQL** (Trustpilot pages, search summary): TrustScore about 4.5 from
  about 56 reviews. Praise: practice-first, hands-on exercises. Complaints:
  exercises that are badly worded; doubt that it is worth the money next to
  free options. No Reddit thread surfaced.
- **"Badly worded questions" recurs across platforms.** Boot.dev's list
  (§3) reports it for HackerRank's older problems and SQLZoo, and uneven
  quality for Codewars' community kata. Third platform-family this month
  where wording, not difficulty, is the complaint.
- **Boot.dev's list reports a recurring r/SQL view**: after 50–100 drills,
  move to real, messy data. That is a page-level observation, not ours to
  quote.
- **Candidates (Monzo, Glassdoor summaries):** a BigQuery take-home graded
  on readable, maintainable SQL; a final round with live SQL debugging.
  Monzo's own AE post (25 May 2026, fetched): recruiter call 30 min → initial
  call 45 min → take-home (1 week) → case study 1 h → behavioural 1 h. Our
  Monzo page already carries this source.

## 7. S1–S9 from 11-30, checked on `main` 347daee (2026-12-07)

| Item | Lane | State |
|---|---|---|
| S1 — refresh `/best-sql-practice-sites/` | C2 | **Open.** Page still names five sites, no Dataford / LDS / IQ, `dateModified` 2026-09-07. Two more dated lists this week omit us (§3, §4) |
| S2 — Capital One title + rank read | C1 / C5 | **Done.** Title is "Capital One SQL: Data Analyst CodeSignal Prep (2026)" |
| S3 — Revolut cites PracHub | C5 | **Done.** Sources line cites the PracHub report (read 2 Dec) and IQ's The Loop |
| S4 — Wise sourced section | C5 | **Done.** "How the interview runs" is on the page |
| S5 — human mocks at ~$139–209 (Dataford) | B4 | **Open.** No B4 or plan file picks it up yet |
| S6 — Stripe dated report first | C5 | **Done.** Stripe page carries the sourced section |
| S7 — Snowflake intent mismatch | C5 / C1 | **Done** (per the orchestrator's brief). The page has no QUALIFY FAQ, so it closed on the read, not on a page change |
| S8 — no competitor explains the Bing drop | — | **Closed, still true.** "sql practice questions" holders unchanged |
| S9 — `/dataford-alternatives/` after S1 | C2 | **Waiting** on S1 and the A09 content freeze |

---

## 8. Routing table — new items, ranked by expected money per hour

| # | Finding | Concrete next step | Lane |
|---|---|---|---|
| S10 | On Capital One, Amazon and Stripe the prep pages that rank are old or unsourced: LearnSQL's Amazon post (2024-12, no Amazon data), DataLemur (2024–2025), LDS (no format), and Exponent's one generic post shows on three company queries. On Revolut and Wise the rankers are sourced (IQ, PracHub, Dataford), but so are we. Our pages carry dated sources and show on none of them. Content is not the gap; links are | C3 points this week's link work at the money pages only: `/capital-one-sql-interview/`, `/amazon-sql-interview/`, `/revolut-sql-interview/`, `/stripe-sql-interview/`, `/wise-sql-interview/`. C1 reads GSC/Bing impressions for each page's own query (laptop) to see whether any is close to page one before C3 spends on it | **C3** / C1 |
| S11 | Boot.dev's "11 Best Sites to Practice SQL Online in 2026" (Sept 2026) ranks first on the list query, ranks by "does it check your query" and "no account to start", and does not name us. Analytics Insight's 2026 top 10 (Feb) does not either | C3 drafts one addition request to the Boot.dev author: what SQL Quest checks, that it starts without an account, the free-tier sentence from `freeTierSentence`. **The founder sends it** (outward). Analytics Insight: skip (no criteria, no author contact path read) | **C3** (founder sends) |
| S12 | S1 is a week older and the case is stronger: three dated 2026 lists (Dataford 10-15, Boot.dev 09-08, Analytics Insight 02-15) and none names us; our own list page shows under the stale alias with a May snippet | C2 ships S1 now, adding a visible "checked <date>" line and Boot.dev's criteria framing (graded queries, no account) in our own words. Bump `dateModified` and the sitemap lastmod in the same commit, so the fresh date replaces the May snippet | **C2** |
| S13 | The search engine still lists `sql-quest2.vercel.app/best-sql-practice-sites/` and `/sql-practice-comparison/`; the 301 to `sqlquest.app` works today (§4) | C1 checks GSC and Bing for any URL on the alias host still indexed, and asks for removal of the alias URLs in Bing if listed. No code change; `vercel.json` is right | **C1** |
| S14 | Interview Query's pricing page sells outcomes (917 members, where they landed, median comp, Capital One 12) next to the price | B4 input: when `interview_outcome` (the after-the-date ask) has enough `passed` rows, one honest line on the Pro modal ("N people who used SQL Quest told us they passed"), counted, never estimated. Laptop read of the count first; any modal copy change needs the founder's go | **B4** / E1 |
| S15 | "Badly worded questions" is the recurring complaint about LearnSQL, HackerRank and SQLZoo (§6) | C5 / C2: say what we do, not what they don't — every challenge's reference solution is run against its dataset in the test suite. One sentence on the comparison pages, only if a test-backed claim can be written plainly. No competitor named in that sentence | **C2** |
| S16 | Monzo's own blog now ranks on "Monzo SQL interview", next to job posts; no prep site except Prepfully | No content action (our page already cites both Monzo posts). C1 confirms `/monzo-sql-interview/` is indexed and gets impressions on the query | **C1** (check only) |

Not routed:
- Second-hand prices on Boot.dev's page (DataLemur lock count, StrataScratch
  promo). If C2 needs them, B6 fetches the competitors' own pricing pages
  next run; nothing on our pages changes from a third party's numbers.
- LearnSQL's $149 / "$599" anchor: course-library pricing, no action for us.
- Dataford's Wise difficulty score: search summary only, not fetched.

## 9. Not read, and why

- **Interview Query prices**: client-rendered; not re-fetched with a render.
- **Dataford Wise company page** (`/interview-guides/wise`): summary only.
- **DataLemur, StrataScratch, LeetCode, HackerRank pricing**: not re-fetched
  this run; run 4 (11-25) and the 11-22 facts read are current for our pages.
- **Glassdoor, Blind, 1point3acres, Greenhouse, Trustpilot**: search
  summaries only.
- **Bing's own order** for every query: laptop read (`bing_stats`).
