# Competitor and market watch — 2026-12-21 (B6, run 8, weekly)

Agent B6, cloud session. Deep dives so far: Interview Query (run 2),
DataLemur (run 3), StrataScratch (run 4), Dataford (run 5), LearnSQL (run 6),
PracHub (run 7). Run 8: **Prepfully (deep dive)**, **Aced pricing** (the
12-14 timeout, retried once: it answered), **PracHub re-read** and
**Big Tech Interviews** (light). SERP notes for the seven money pages'
queries. S9, S10, S13–S21 checked on `main` fc31392.

Not repeated here: `practice-sites-facts-2026-12-12.md`,
`seo-landscape-2026-12-13.md`, `company-pages-off-page-one-2026-12-13.md`,
and the 12-14 read's PracHub and Let's Data Science facts where unchanged.

Docs only. No page changes here.

## How this was read

- Pages fetched through the Apify web-fetch connector on **2026-12-21,
  06:51–06:54 UTC**, public pages only, no login, no forms.
- `prachub.com/pricing` returned "Loading..." on a plain fetch and was read
  rendered (8 s wait).
- **`aced.io/upgrade` answered 200** on the one retry (it timed out 12-14).
- `prepfully.com/pricing` is a **404**; Prepfully has no pricing page. Its
  prices were read where it shows them: the coach list and the AI-mock page.
- **No 403 or 429 from any site this run.**
- SERP notes: the session's WebSearch tool (US engine, **not Google, not
  Bing**). It shows who surfaces, never a rank. Positions stay a laptop read
  (`gsc_daily`, `bing_stats`).
- Review patterns: search summaries and what a fetched page shows about
  itself. No usernames, no quotes for our pages.
- No per-page business numbers from our side are in this file.

---

## 1. Prepfully (deep dive)

| Fact | Source, read 2026-12-21 |
|---|---|
| Homepage pitch: "Aiming for a $300k–$800k+ tech offer?" Claims **20K+ sessions completed, 4.8 on Trustpilot, 2,068+ verified coaches, 15K+ candidates**; "2068 coaches across 1679 companies … 20404 coaching sessions completed" | [prepfully.com](https://prepfully.com/), 200 |
| `/pricing` is a 404 page ("Oops! Looks like we couldn't find…") | [prepfully.com/pricing](https://prepfully.com/pricing), 404 |
| **Coach marketplace, per-session prices on the list page: $169 to $499** for the ten coaches shown. Most carry "First Session, $20 off" (e.g. $299 → $279); some carry "Bulk discount: Upto 6% / 16% Off"; one shows "10% off (2 spots remaining only)". Header: "2068 coaches. 15167 candidates coached. 4.85 average rating." Holiday banner on availability | [prepfully.com/coaches](https://prepfully.com/coaches), 200 |
| **AI mock interviewer: one free AI mock, then Basic $49 for five 15-minute simulations, 30-day validity, "No auto-renewals".** Standard and Premium tiers named, prices not in the static body. Roles listed include Data Scientist and Data Engineer; **no Data Analyst role in the list**. Scorecard "across 20+ hiring criteria". Referral: tag them on social for a free session | [prepfully.com/ai-interview](https://prepfully.com/ai-interview), 200 |
| Site-wide banner: "Ace Interviews with AI … Try for Free \| Offer Ends 31st December" | question-bank pages below |
| **Monzo question bank: "Showing 1 to 10 of 1763 results"**, title "Monzo: 2026 interview questions", every role (CX, PM, TPM, account manager, ML engineer, DS). Footnote: questions "submitted by recent Monzo candidates … published after verification by current and ex-Monzo employees" | [prepfully.com/interview-questions/monzo](https://prepfully.com/interview-questions/monzo), 200 |
| **Monzo Data Scientist bank: 253 results.** Category counts on the page: Behavioral 84, ML Knowledge 53, Statistical 37, Coding 24, DS Technical Skills 23, ML/Modeling 12, Problem Solving 11, Metrics and Experimentation 10, "+15 more". The first ten shown carry **no SQL query item**; one is a star-vs-snowflake schema question. Each item has "Get answer reviewed by AI" and an inline "Book Your Mock Interview" coach card with "Only 1 slot available for this week!" | [prepfully.com/interview-questions/monzo/data-scientist](https://prepfully.com/interview-questions/monzo/data-scientist), 200 |
| Page-number URLs (`?page=129`, `?page=130`, `/data-scientist?page=3`, `?page=8`) are what the search tool returned on the Monzo query (§5) | WebSearch 2026-12-21 |

**Read.** Prepfully is a human-coach marketplace with a question bank as its
search door. It does not sell SQL practice: no editor, no runnable data, no
Data Analyst role in the AI interviewer. What it sells is a session with a
person at $169–$499, and a **one-off, non-renewing AI pack ($49, 30 days)**.
Two things matter to us:

1. **Human mock prices corroborate S5.** Dataford's $139–209 (run 5) and now
   Prepfully's $169–499 per session. The `tutoringDoor` (#711, dark) is the
   right shape to measure demand. Still no price by an agent.
2. **A non-renewing, dated pack is a second competitor pattern for people
   with a date** (Prepfully's 30-day pack; PracHub's Lifetime). Ours is a
   monthly or annual subscription with a 7-day trial. B4 context only.

The Monzo bank is broad and mostly non-SQL. It holds Monzo SERP slots by
volume (paginated listing URLs), not by an answer to the SQL question. That
is a gap our sourced page already fills; the problem there is ranking.

## 2. Aced (formerly Exponent) — pricing, retried

| Fact | Source, read 2026-12-21 |
|---|---|
| Title "Membership and Pricing - Aced (formerly Exponent)"; Monthly / Annually toggle. **Body as served shows the annual view:** | [aced.io/upgrade](https://www.aced.io/upgrade), 200 |
| **Basic $0** "no credit card required": sample lessons, **5 peer mocks a month**, sample questions, basic job referrals | same |
| **Pro "Save 70%", $79/month struck, $12/month**: all courses, video and written solutions, company-specific guides, real interview experiences, unlimited peer mocks, full question database, priority referrals, Discord | same |
| **Expert (AI) $99/month struck, $20/month**: everything in Pro plus AI mock interviews, AI interview feedback, chat with AI coach | same |
| Monthly-toggle prices: not in the served body, not read | same |
| Refund: "full refunds within 5 days of purchase". Auto-renews. "Our 600,000+ happy users". Coaching sold separately | same, FAQ + JSON-LD |
| `Link` header still advertises `aced.io/agents/mcp/public` (rel="mcp") and a markdown alternate of the page for agents | response headers |

**Read.** Aced's AI tier is a paid step above its content tier ($20 vs $12
a month on annual). Ours bundles the tutor into Pro and gives the Coach free.
The struck "$79/month" beside "$12/month" is the same anchor device PracHub
uses. B4 context; we do not copy anchors.

## 3. PracHub — what changed since 12-14

| Fact | Source, read 2026-12-21 |
|---|---|
| Prices unchanged: Monthly $20.99 (from $27.99), Yearly $89.99 ($7.50/mo, from $10.00/mo), Lifetime $299.25 (from $399.00), all "25% off" under the 72-Hour Offer | [prachub.com/pricing](https://prachub.com/pricing), 200 (rendered) |
| The countdown read **71:59:48 and "ends 12/24/2026"** on an anonymous fetch at 06:53 UTC. The FAQ says it "starts when you sign up" | same |
| **New: monthly caps on "Practice in Claude Code & Codex"**: Monthly 25/day "up to 100/month"; Yearly and Lifetime 60/day "up to 250/month". On 12-14 only daily caps were shown. After cancellation, the MCP practice "continues until then, at a reduced daily limit" | same |
| **New on the pricing page: offer counts per company** ("Read how candidates got offers at": Amazon 278, Microsoft 113, Google 101, Meta 96 … Stripe 24, Databricks 17, OpenAI 13) linking to interview-experience lists | same |
| **New: a live purchase toast** ("Someone in Jersey City, NJ subscribed · 2 hours ago · Verified purchase · payments by Stripe") | same |
| Lifetime still shows "4 left this week" | same |

**Read.** PracHub is now selling counted outcomes per company *and* putting
a usage cap on its assistant channel, which says the channel is being used.
Both feed existing items (S14, S17), not new ones.

## 4. Big Tech Interviews (light)

| Fact | Source, read 2026-12-21 |
|---|---|
| "Master your SQL Interview"; "reviewed over 50,000 interviews"; subscription lists **100+ hand-picked SQL questions, 100+ step-by-step video explanations, peer-to-peer mocks, live instructor support** | [bigtechinterviews.com](https://www.bigtechinterviews.com/), 200 |
| Two tiers named in the FAQ: **Essentials** (tutorials, questions, weekly accountability check-ins, peer mocks) and **Premium** (adds a 30-minute monthly session with an ex-FAANG data scientist, resume makeover, on-demand support). Prices are on `app.bigtechinterviews.com/premium`, not fetched | same |
| `dateModified` 2026-01-25; featured articles carry "2025" in their titles | same, JSON-LD |
| The homepage carries an unrelated outbound text-link block for a third-party site | same |

**Read.** Not seen on any of the seven money queries this week. Its offer is
the 2023 shape (curated list + video solutions + a monthly human call). No
action. Not a site to seek a link from (the outbound block).

## 5. SERP notes (WebSearch, US, 2026-12-21)

**`sqlquest.app` appeared in none of the seven lists**, same as 12-07 and
12-14. This tool is a "who else is there" read only; positions are C1's.

| Query | Who shows, in order seen | Change since 12-14 |
|---|---|---|
| Capital One SQL interview questions | **DataLemur** "9 … (Updated 2025)", Glassdoor (most results), **letsdatascience** company page, dev.to (DE guide), **Exponent** blog (still the `tryexponent.com` URL) | Unchanged |
| Revolut SQL interview questions | **Glassdoor "Revolut SQL Analyst" page first**, Glassdoor (most results), **PracHub** DA "four-question SQL round", **AmbitionBox** DA, **IQ** `/guides/revolut-data-analyst` ×3 (`exp_page` variants) | IQ now ×3; Glassdoor's SQL Analyst page leads |
| Wise SQL interview questions data analyst | Glassdoor ×5, Indeed ×2, Coursera ×4, **DataLemur WiseTech**, a GitHub gist, Rochester, **Exponent** ×2, Dataquest ×2 | Unchanged: still no prep site about Wise itself |
| Monzo SQL interview questions | **Prepfully ×4** (paginated bank + DS), Glassdoor ×5, interviewpal, jointaro ×2, **Monzo's own blog ×3** (AE, **Credit — new**, 2022 backend), Exponent ×2, Rochester | Monzo's **"Interviewing for Credit at Monzo"** (published 9 Sep 2026) now shows; Prepfully up from ×3 to ×4 |
| Amazon SQL interview questions | **LearnSQL** first, dev.to, Internshala ×2, VisualCV, Medium, Glassdoor ×2, **DataLemur** "6 REAL …", Interview Kickstart ×2, Scribd ×3, **StrataScratch**, **IQ ×2**, LeetCode Discuss | Unchanged |
| Stripe SQL interview questions | **DataLemur** ×2 (company + "advanced"), Glassdoor ×4, **letsdatascience**, dev.to, Blind ×3, **IQ** ×2 (`/interview-guides/stripe`, `/guides/stripe-data-analyst`), devgenius, **PracHub** category, **DataDriven**, codemia | IQ's data-analyst guide now also shows |
| Snowflake SQL interview questions | **DataCamp** ×3 locales, dev.to ×2, **DataLemur**, Naukri ×2, TestGorilla, Scribd ×2, upGrad, Analytics Vidhya ×2, InterviewBit, Teal, igmguru | Still product-feature Q&A; Analytics Vidhya, InterviewBit, Teal new names |

Format of the top prep results: unchanged from 12-14 (listicles with a year,
or a company hub that lists tagged questions; review sites fill the rest).

### The Monzo Credit post (read in full, 2026-12-21)

[monzo.com/blog/interviewing-for-credit-at-monzo](https://monzo.com/blog/interviewing-for-credit-at-monzo),
200, "Published on: 9 September 2026", Monzo's own post. Stages: recruiter
call (30 min), initial call (30–45 min), case study (60 min, four
progressive sections, "typically set outside traditional banking"), role
specific interview (60 min; for credit risk and analytics roles: portfolio
scenarios on entry, roll and cure rates, IFRS 9 forecasting), values and
collaboration (60 min); leadership (60 min) at L50+. SQL and Python are
named only as tools to discuss in the project deep dive; **no SQL test is
described.** Our Monzo page does not cite it (`src/data/company-interviews.js`
cites the DS, AE, 2022 data-hiring, 2022 joiner and 2024 AI posts).

## 6. What users say (public pages and search summaries only)

- **Prepfully:** the search summary of its Trustpilot pages reports a high
  score (one regional page: 149 reviews, 4.8) and few, mostly old
  complaints; the patterns named are value for money (2022) and a follow-up
  request that went unanswered (2020). Recent praise pattern: coach quality
  and price relative to other coaching platforms. **Pattern: buyers judge
  human coaching on the coach, not the bank.** No action for us beyond S5.
- **PracHub:** its own pricing page still carries a post saying it "looked
  like a shady site initially". Trust stays the objection for new
  interview-prep sites; no independent review found this week.
- **Aced, Big Tech Interviews:** no review pages read this run.

## 7. S-items checked on `main` fc31392 (2026-12-21)

| Item | Lane | State |
|---|---|---|
| S5 — human mock prices | B4 | **Corroborated** (Prepfully $169–499, §1). `tutoringDoor` still dark; no price decision; founder-held |
| S9 — `/dataford-alternatives/` | C2 | **Open.** No page in `src/` |
| S10 — money pages need links | C3 / C1 | **Open.** Content work landed on four money pages this week (Capital One #730/#744, Revolut #746, Stripe #764, Monzo #769); no link aimed at them is recorded |
| S13 — alias URLs listed | C1 | **Open.** No read on main |
| S14 / S18 — counted outcome line | B4 / E1 | **Open.** PracHub added per-company offer counts this week (§3). No plan or ledger claim on main |
| S15 — "every reference solution runs" sentence | C2 | **Open.** Not on `/best-sql-practice-sites/` or `/sql-practice-comparison/` |
| S16 — `/monzo-sql-interview/` indexed | C1 | **Open** (no read on main). #769 (12-19) changed the page again |
| S17 — practice inside the assistant | orchestrator / C8 | **Open, no decision logged** in `orchestrator-decisions.md`. PracHub now caps the channel monthly (§3), Aced still advertises its endpoint |
| S19 — price context | B4 | Context only; unchanged prices at PracHub |
| S20 — "Exponent" at tryexponent.com | C5 | **Open and wider than routed.** Four pages, not two: `exponent-dd` (DoorDash), `exponent-wm` (Walmart), `exponent-li` (LinkedIn), `exponent-ms` (Microsoft) still cite `tryexponent.com`; `exponent-gs` (Goldman Sachs) is named "Exponent" with no URL |
| S21 — Wise vs WiseTech | C1 / C5 | **Open.** `/wise-sql-interview/` title is "Wise SQL Interview Questions — Practice Cross-Border SQL"; DataLemur's WiseTech page still shows on the query (§5) |

---

## 8. Routing table — new items, ranked by expected money per hour

| # | Finding | Concrete next step | Lane |
|---|---|---|---|
| S23 | Monzo's own **"Interviewing for Credit at Monzo"** (9 Sep 2026) now shows on the Monzo SQL query, and our Monzo page does not cite it. It names the credit-risk role interview's topics (entry, roll, cure rates; IFRS 9) and **no SQL test** | C5: re-read the post, add one sourced stages row ("Credit and credit-risk roles") to the Monzo entry in `src/data/company-interviews.js`, saying in our words that the post describes a case study and a role interview and names SQL only as a tool. Do not imply a SQL round. `npm run build`, stage `sitemap-lastmod.json` | **C5** |
| S20+ | S20 covers four pages, not two (§7) | C5: rename all four sources to "Aced (formerly Exponent)", point them at the aced.io URLs (the old ones redirect, 12-14), re-read each guide and date it; check whether `exponent-gs` has an aced.io URL to add. One commit | **C5** |
| S24 | Prepfully holds four Monzo SERP slots with paginated listing pages of a mostly non-SQL bank; Monzo's own posts take three more. Our Monzo page answers the SQL question those don't | C1 (check only): read GSC for `/monzo-sql-interview/` on "monzo sql interview" and "monzo data analyst interview"; if impressions exist at 11–30, C3 aims one link at it. Folds into S10/S16 | **C1** / C3 |
| S25 | Two competitors sell a **dated, non-renewing pack** to people with an interview date (Prepfully $49 for 30 days, no auto-renew; PracHub Lifetime). We sell subscriptions only | B4 context for the monthly plan read: note the pattern beside our 7-day trial and the `prepTarget.date` population. **No plan or price change by an agent.** Founder-held | **B4** |
| S26 | Human mock pricing: Prepfully $169–499 per session with $20 off the first; Dataford $139–209 (run 5) | Attach to S5 as evidence when `tutoringDoor`'s demand read comes due. No price | **B4** |
| S27 | Prepfully's AI interviewer lists no Data Analyst role; Aced charges $8/month more for its AI tier than for content | C2 context only: our comparison pages may say what *we* include (the tutor in Pro, the Coach free) from our own modal; never a claim about theirs beyond this dated read | **C2** |

Not routed:
- PracHub's live purchase toast, struck anchors at Aced and PracHub, the
  countdown: price-presentation devices. Recorded; we do not copy them.
- Big Tech Interviews: absent from the money queries; not a link target.
- Glassdoor's "Revolut SQL Analyst" page leading the Revolut query: a review
  site, no action.

## 9. Not read, and why

- **Aced monthly-toggle prices**: not in the served body.
- **Prepfully AI tiers Standard and Premium**: prices not in the static body.
- **Big Tech Interviews prices** (`app.bigtechinterviews.com/premium`): not
  fetched (app subdomain).
- **Prepfully Trustpilot pages**: search summaries only.
- **PracHub `/mcp` terms**: not fetched; plan caps come from the pricing page.
- **Google's and Bing's own order** for every query: laptop read.
