# Competitor and market watch — 2026-12-14 (B6, run 7, weekly)

Agent B6, cloud session. Deep dives so far: Interview Query (run 2),
DataLemur (run 3), StrataScratch (run 4), Dataford (run 5), LearnSQL (run 6).
Run 7: **PracHub (deep dive)**, **Let's Data Science** (pricing page, first
full read) and **Aced, formerly Exponent** (the rebrand). SERP notes for the
seven money pages' queries. S1, S5, S10–S16 checked on `main` 614cc77.

Not repeated here: the practice-sites facts of 12-12
(`practice-sites-facts-2026-12-12.md`: DataLemur, StrataScratch, LeetCode,
HackerRank, SQLBolt and the rest), the search landscape of 12-13
(`seo-landscape-2026-12-13.md`) and C1's off-page-one read of 12-13
(`company-pages-off-page-one-2026-12-13.md`).

Docs only. No page changes here.

## How this was read

- Pages fetched through the Apify web-fetch connector on **2026-12-14,
  06:52–06:55 UTC**, public pages only, no login, no forms.
- **One page not read:** `aced.io/upgrade` (Aced's pricing) timed out once
  after 60 s. Not retried. `aced.io/courses/sql-interviews` answered 200 but
  its body is client-rendered; nothing on it was read.
- **No 403 or 429 from any site this run.**
- SERP notes: the session's WebSearch tool (US engine, **not Google, not
  Bing**). It shows who surfaces, never a rank. Positions stay a laptop read
  (`gsc_daily`, `bing_stats`).
- Review patterns: search summaries and what a fetched page shows about
  itself. No usernames, no quotes on our pages.
- No per-page business numbers from our side are in this file.

---

## 1. PracHub (deep dive)

| Fact | Source, read 2026-12-14 |
|---|---|
| Homepage plan cards: **Monthly $27.99/mo (struck from $34.99, "Save 20%")**, **Yearly $119.99 billed yearly ("$10.00/mo", struck from "$39.99/mo", "Save 75%")**, **Lifetime $399 one-time** | [prachub.com](https://prachub.com/), 200 |
| Pricing page, same morning: **Monthly $20.99 (from $27.99)**, **Yearly $89.99 billed yearly (from $10.00/mo)**, **Lifetime $299.25 (from $399.00)**, each "25% off" under a **"72-Hour Offer"** with a countdown, "auto-applied at checkout", "discounted price on every renewal". Lifetime shows "4 left this week" | [prachub.com/pricing](https://prachub.com/pricing), 200 (rendered) |
| The FAQ says the 72-Hour Offer is "a time-limited discount for new accounts that starts when you sign up"; no student pricing, no coupon codes, no seasonal sales | same |
| **No free trial.** "Most questions are free to browse and practice", plus discussion and the in-browser console. Premium unlocks full solutions on locked questions, model solutions and the AI Mentor | same |
| Refund: first-time subscribers, within 3 days, and only with **fewer than 3 premium questions and fewer than 5 premium course lessons viewed**. Renewals not refundable | same |
| **New on every paid plan: "Practice in Claude Code & Codex"** through PracHub's MCP server ("your assistant pulls real questions … and grades your answers against the rubric"), 25 questions a day on Monthly, 60 on Yearly and Lifetime. Using an assistant to browse the site with a signed-in account "counts as automated access" | same |
| AI Mentor: "50 sessions/day" on every plan | same |
| Scale claims: "27,500+ candidate-reported interview questions from 1,000+ companies"; "Browse all 1,120 companies"; "35,321 candidates who found their question here" | homepage |
| Source of the questions, in its own words: candidate submissions, and reports collected "from communities like 1point3acres, Reddit, and Glassdoor", "verified, translated where needed, rewritten" | homepage FAQ |
| Revolut company page: **46 questions**, `dateModified` 2026-11-25, roles SWE / PM / DS / DA, "All 277 Revolut interview experiences". SQL items carry a "N people solved" count and a report date. A "SQL for Data Interviews" course is linked | [prachub.com/companies/revolut](https://prachub.com/companies/revolut), 200 |
| Every page read carries a wall of named Reddit / Discord / X testimonials about seeing "the exact question" in the real interview | homepage, pricing, Revolut page |

**Read.** PracHub sells one promise: the question you will be asked. Its
proof is the count of people who "found their question here" and testimonial
walls, its price is a new-account countdown locked in at renewal, and its
newest feature lives outside its site, inside the AI coding assistants its
buyers already use. Two of those are B4 context, never something we copy:
we do not claim to have anyone's real question (the founder's rule on
company pages is a dated source or nothing), and a countdown timer is a
price-presentation change only the founder can make. The third is a product
question: candidates are starting to practise *inside* their assistant.

## 2. Let's Data Science (pricing page)

| Fact | Source, read 2026-12-14 |
|---|---|
| **Free $0 "forever", no card:** **250 graded problems (126 SQL, 124 Python)**, 7 complete courses plus module 1 of 15 Pro courses, 9 guided AI projects, **10 Mentor messages a day**, 5 code visualizations a day, 556 recall cards | [letsdatascience.com/pricing](https://letsdatascience.com/pricing), 200 |
| **Pro $14.99/month or $119.99/year (USD)**; JSON-LD also lists **INR 999 / 8,499**. Checkout through Razorpay | same |
| Pro: **all 1,634 graded problems (820 SQL, 814 Python)**, 15 industry domains, 22 courses with certificates, **1M Mentor tokens a day** (20M a month), 831 "Arcade" levels | same |
| The mentor has two modes: **Learn Mode** ("uses the Socratic method to guide you to the answer") and **Interview Mode** ("direct patterns, code skeletons, and strategies") | same, JSON-LD and FAQ |
| Mentor only for members 18 and over | same |

**Read.** LDS's free tier states a *number of graded SQL problems* (126) and
its paid tier a number (820). Ours states solves (10) and "300+". On count
alone LDS gives more away free and sells a larger bank for half our monthly
price. What it does not show on any page we read is a company-specific
sourced format; its company pages (Capital One, Stripe, Amazon on earlier
reads) are topic-tagged. The two-mode mentor is our Socratic ladder plus the
"bypass" button, named as two products. B4 context; no price action.

## 3. Aced (formerly Exponent)

| Fact | Source, read 2026-12-14 |
|---|---|
| `tryexponent.com/pricing` loads `aced.io/pricing` (404, "Page Not Found - Aced (formerly Exponent)"). The footer's Pricing link is `aced.io/upgrade` | [tryexponent.com/pricing](https://www.tryexponent.com/pricing) → aced.io, read 2026-12-14 |
| `tryexponent.com/guides/walmart-data-analyst-interview` and `/guides/doordash-data-scientist-interview` load the same guides on **aced.io** (200). Walmart `dateModified` 2026-11-19, DoorDash 2026-11-19; both shown as "Updated 25 days ago" | both fetched 2026-12-14 |
| Publisher name in JSON-LD: "Aced", `alternateName` "Exponent"; © "Exponent Labs, LLC" | same |
| Footer lists an "SQL Interviews" course, 1:1 coaching, mock interviews, peer mocks, job referrals | same |
| Pages carry `Link: rel="mcp"` to `aced.io/agents/mcp/public` and an "Agents: ask Aced" page | response headers, same pages |

**Read.** The redirects work, so no citation of ours is broken. But two of
our company pages (Walmart, DoorDash) still cite "Exponent" at
`tryexponent.com/…` while every other page cites "Aced (formerly Exponent)"
at aced.io. And the search engine still lists Aced's generic post under the
old domain on three of our money queries (§4). Like PracHub, Aced now
advertises an MCP endpoint for assistants.

## 4. SERP notes (WebSearch, US, 2026-12-14)

**`sqlquest.app` appeared in none of the seven lists.** Same as 12-07. C1's
read of 12-13 (GSC) puts Stripe and Capital One on Google's page one on a
typical day; this tool does not see them. Treat this tool as a "who else is
there" read only.

| Query | Who shows, in order seen | Change since 12-07 |
|---|---|---|
| Capital One SQL interview questions | **DataLemur** "9 … (Updated 2025)", Glassdoor (most results), **letsdatascience** company page, dev.to (DE guide), **Exponent** (`tryexponent.com/blog/top-sql-data-science-interview-questions`) | 1point3acres not seen. Same prep sites |
| Revolut SQL interview questions | Glassdoor (most results), **AmbitionBox** (DA interviews), **PracHub** DA "four-question SQL round", **IQ** `/guides/revolut-data-analyst` ×2 | AmbitionBox new; PracHub's backend-engineer page not seen |
| Wise SQL interview questions data analyst | Glassdoor ×8, Indeed (generic), Coursera ×3, **DataLemur WiseTech** (a different company), Rochester career blog, **Exponent** ×2, Dataquest ×2 | **Dataford not seen** on this wording (it showed on 12-07 for "Wise SQL interview"). Query wording differs, so not a like-for-like change |
| Monzo SQL interview questions | **Prepfully** ×3, Glassdoor ×5, interviewpal, jointaro ×2, **Monzo's own blog** ×2 (AE post; 2022 backend post), Exponent ×2, Rochester | Monzo's own posts still rank; job posts not seen |
| Amazon SQL interview questions | **LearnSQL** first, Internshala ×2, dev.to ×2, VisualCV, Medium, Scribd ×2, **DataLemur** "6 REAL … (Updated 2025)", Interview Kickstart ×2, Glassdoor ×2, **StrataScratch**, **IQ ×2**, LeetCode Discuss | LDS and PracHub not seen; LearnSQL still first |
| Stripe SQL interview questions | **DataLemur**, Glassdoor ×3, **letsdatascience**, dev.to, Blind ×2, **IQ** (now `/interview-guides/stripe`), devgenius, mockquestions, **PracHub** category page, codemia, **DataDriven** | IQ URL moved from `/guides/` form; otherwise unchanged |
| Snowflake SQL interview questions | **DataCamp ×10 locales**, dev.to ×2, **DataLemur**, Naukri ×2, TestGorilla, Scribd ×2, upGrad | Unchanged: product-feature Q&A |

Format of the top prep results, unchanged across the seven: numbered
listicles with a year in the title ("9 … (Updated 2025)", "Top 45 … [2026]"),
or a company hub page that is a list of tagged questions. Candidate
review sites (Glassdoor, AmbitionBox, Prepfully, Blind) fill the rest.

## 5. What changed since run 6 on competitors already read

| Competitor | Change since 2026-12-07 | Source |
|---|---|---|
| PracHub | MCP "Practice in Claude Code & Codex" on every paid plan; a 72-hour new-account offer on the pricing page; homepage and pricing page show different prices the same morning (§1). Not seen on 12-07 because its pricing was client-rendered then | §1 |
| Interview Query | Stripe guide URL is now `/interview-guides/stripe` | WebSearch 2026-12-14 |
| Exponent | Rebranded Aced; old domain redirects (§3) | §3 |
| LearnSQL, DataLemur, StrataScratch | No change seen on the money queries | §4 |

## 6. What users say (public pages and search summaries only)

- **PracHub:** a search for independent reviews returned a G2 listing with 0
  reviews (founded 2025 per G2) and no Reddit thread. The only praise
  visible is PracHub's own testimonial wall; its own homepage also shows a
  post calling it "cheating" and one saying it "looked like a shady site
  initially". **Pattern: trust is the objection** for a new interview-prep
  site, and PracHub answers it with volume of social proof. No independent
  complaint pattern found this week.
- **Glassdoor summaries for Capital One, Revolut and Wise** keep describing
  the SQL as practical and timed (four questions in about an hour on
  Revolut and Wise reports; a quiz-plus-one-query screen on a Capital One
  report). Already reflected on our sourced pages; no new action.
- **Let's Data Science, Aced:** no review pages read this run.

## 7. S-items from 11-30 and 12-07, checked on `main` 614cc77 (2026-12-14)

| Item | Lane | State |
|---|---|---|
| S1 / S12 — refresh `/best-sql-practice-sites/` with a checked date | C2 | **Done** (#684, 12-12): ten sites, three criteria, `dateModified` 2026-12-12, facts from `practice-sites-facts-2026-12-12.md` |
| S5 — human mocks sell at ~$139–209 (Dataford) | B4 | **Partly picked up.** #711 (12-13) ships `tutoringDoor` dark: a 1:1 session door with no price, measuring who asks. No price decision; stays founder-held |
| S9 — `/dataford-alternatives/` after S1 | C2 | **Unblocked, open.** S1 shipped; A09 freeze status not checked here |
| S10 — money pages need links, not content | C3 / C1 | **Open, refined.** C1's 12-13 read shows Stripe and Capital One *are* on Google page one on a typical day (median 6 and 7.8); the gap is the lower half of page one and the result text, not absence. C3's December sweep exists (`backlinks-2026-12.md`) but no link aimed at the five money pages is recorded |
| S11 — Boot.dev addition request | C3 | **Done before it was routed.** `backlinks-2026-12.md`: boot.dev was contacted 11-23, no reply after 10 days; its list still does not name us. Do not re-send |
| S13 — alias URLs still listed | C1 | **Open.** No GSC/Bing alias check on main |
| S14 — counted outcome line on the modal | B4 / E1 | **Open.** No plan or ledger claim on main |
| S15 — one test-backed sentence on "every reference solution runs" | C2 | **Open.** Not on `/best-sql-practice-sites/` or `/sql-practice-comparison/` |
| S16 — confirm `/monzo-sql-interview/` indexed | C1 | **Open** (no read on main). #707 (12-13) changed the page's topic list |

---

## 8. Routing table — new items, ranked by expected money per hour

| # | Finding | Concrete next step | Lane |
|---|---|---|---|
| S17 | Two interview-prep sites now ship practice *inside* AI assistants: PracHub sells it on every paid plan through an MCP server, Aced exposes a public MCP endpoint (§1, §3). Our buyers already ask assistants (CLAUDE.md: Gemini sent a payer "straight to" us). An assistant that can pull a SQL Quest challenge and grade the answer is a door competitors are opening now | BACKLOG, product decision by the orchestrator: is a read-only, free-tier MCP endpoint (one challenge by id or topic, graded by result rows, a link back to `/app/`) worth a plan? Measure first: C8 / AN read how many arrivals carry `ai:*` `landingSrc` today (laptop). No build before the plan | **orchestrator** / C8 |
| S18 | PracHub's whole pitch is "35,321 candidates who found their question here" next to the price; IQ's is "917 members told us where they went". Third site in a month selling counted outcomes. Same as S14, stronger | Merge into S14: B4 asks E1 for the counted `interview_outcome` `passed` rows (laptop). One honest, counted line on the modal only when n is worth stating; founder's go | **B4** / E1 |
| S19 | LDS's free tier is a number of graded SQL problems (126), its Pro $14.99/mo; PracHub's yearly is $89.99 with a new-account offer, no trial, refund only before 3 premium views. Ours: 10 free solves, $29 / $99, 7-day trial | B4 context for the monthly plan read: we are the only one of the three with a free trial; our monthly is the highest. **No price change by an agent.** If B4 writes a comparison line, it comes from this file | **B4** |
| S20 | Walmart and DoorDash pages cite "Exponent" at `tryexponent.com/guides/…`; the URLs redirect to aced.io (200) and every other page of ours says "Aced (formerly Exponent)" | C5: in the company data, rename the two sources to "Aced (formerly Exponent)" and point them at the aced.io URLs, `npm run build`. Both guides show `dateModified` 2026-11-19; keep our "read" date honest (re-read date = this file) | **C5** |
| S21 | Wise: on "Wise SQL interview questions data analyst" no prep site shows Wise itself; the only prep result is DataLemur's **WiseTech** page (a different company) | C1 (check only): read GSC for `/wise-sql-interview/` on the "wise … data analyst" wording; if impressions sit in 4–20, C5 puts "Wise (the money-transfer company)" or "Wise plc" in the title or description to separate it from WiseTech | **C1** / C5 |
| S22 | The listicle-with-a-year format ("9 … (Updated 2025)", "Top 45 … [2026]") holds the prep slots on six of seven queries; C1's 12-13 read made the same point for Stripe's title | No new item: C1's row-3 changes (Stripe, Capital One titles) already cover it. B6 marks it confirmed on 12-14 | **C1** (already queued) |

Not routed:
- PracHub's countdown and "4 left this week": a price-presentation pattern.
  Recorded for B4; we do not copy urgency devices.
- PracHub's "real questions" promise: we do not make it. Our company pages
  state sourced formats and say our questions are our own.
- AmbitionBox on Revolut: a review site, no action.

## 9. Not read, and why

- **Aced pricing** (`aced.io/upgrade`): timed out once, not retried.
- **Aced SQL Interviews course**: client-rendered body.
- **PracHub's MCP terms** (`prachub.com/mcp`): not fetched; the plan facts
  above come from the pricing page.
- **Dataford Wise page, Prepfully Monzo pages, AmbitionBox**: search results
  only.
- **Google's and Bing's own order** for every query: laptop read.
