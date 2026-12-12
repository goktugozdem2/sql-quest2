# SEO roadmap — proposal for review (2026-12-13)

Asked by the founder: "research the best SEO roadmap for us, let's review it."
This is a proposal, not a decision. Numbers are ours unless a source is named;
outside facts come from `docs/reads/seo-landscape-2026-12-13.md` (web read,
same day).

## 1. Where we are

Google, 28 days to 2026-12-10 (page slice of `gsc_daily`): about 860 clicks.

| Page type | Pages shown | Impressions | Clicks | Avg position |
|---|---|---|---|---|
| Company pages | 34 | 3,248 | 209 | 11 |
| Topic pages (`/challenges/…`) | 12 | 7,356 | 156 | 23 |
| Blog | 59 | 20,204 | 124 | 16 |
| Comparison (`vs-…`, best sites) | 10 | 17,777 | 83 | 7 |
| Question pages | 266 | 5,147 | 46 | 14 |
| `/sql-exercises/` | 1 | 2,329 | 42 | 28 |
| Homepage | — | 675 | 96 | 10 |

By month (clicks): company 171 → 189 → 181 (Sept → Nov, flat); topic pages
38 → 90 → 114 (rising); blog 55 → 74 → 106 (rising); question pages 27 → 41 →
44 (flat); comparison 121 → 74 → 83 (falling).

By what people searched (non-brand queries, same 28 days; Google hides rare
queries, so these are smaller than the page totals):

| Cluster | Impressions | Clicks | CTR | Avg position |
|---|---|---|---|---|
| Concept tutorial (cte, joins, window…) | 2,931 | 4 | 0.1% | 23 |
| Concept vs concept (rank vs row_number…) | 1,292 | 4 | 0.3% | 8 |
| Practice / exercises | 1,018 | 38 | 3.7% | 18 |
| Company interview | 492 | 21 | 4.3% | 10 |
| Generic "sql interview questions" | 186 | 2 | 1.1% | 23 |
| Tools (checker, explainer) | 183 | 2 | 1.1% | 20 |

Bing: 17–35 clicks a week, down from 280 in September
(`docs/reads/bing-drop-2026-12-12.md`).

## 2. What the numbers and the landscape say

1. **Concept content does not pay, even on page one.** "X vs Y" queries sit at
   position 8 and return 0.3%. The landscape read gives the reason: AI
   Overviews show on roughly 86–95% of question and comparison queries, and
   the tutorial results are DataCamp, freeCodeCamp, vendor docs. More tutorials
   or more snippet rewrites there buy nothing.
2. **Company and practice queries pay ten times better per impression**
   (4.3% and 3.7%), and they are where small specialist sites rank: the
   company SERPs hold DataLemur's blog, Glassdoor, and several sites our size.
   Company pages are also our buyer signal (Capital One).
3. **DataLemur's company posts are unsourced templates** ("Updated Feb 2025",
   nine questions, no source for the interview claims). Our dated, sourced
   format rows are a real difference, and nobody else in those results has
   them.
4. **Practice queries are won by pages that show the solution.** W3Schools,
   w3resource, GeeksforGeeks and DataLemur's question pages all carry the
   answer in the HTML. We shipped this on 133 pages on 12-12; `/sql-exercises/`
   is the same model and already our best practice page.
5. **Our page mix is a risk.** About 340 of 470 sitemap URLs are templated
   question pages. The August 2026 spam-update cases Glenn Gabe published were
   sites with a large templated share, one hit site-wide at 85%. Bing's
   February 2026 guidelines target the same thing, and Bing has already
   demoted us. We should not add templated page families, and the question
   pages that earn nothing should leave the index.
6. **Alternatives queries are nearly empty.** "datalemur" is searched about
   2,900 times a month (US, Google Ads data via seodata.dev); the
   "datalemur alternatives" results are AlternativeTo and noise. Assistants
   cite comparison and roundup pages, and assistant-sent visitors are our
   one growing source (20 → 38 a week, C8 12-10).
7. **Authority is the ceiling on everything else.** Bing counts 57 backlinks.
   Position 20–30 on topic and practice head terms will not move on content
   alone.

## 3. The roadmap

### Bet A — company interview pages (the money cluster)

- Keep the weekly R1 pipeline (founder's standing go, 12-12): refresh due
  money pages, add 3–5 sourced candidates a week under its existing gates.
- Give the eight company pages with the most clicks the Capital One
  treatment in order of clicks: first screen, a dated "how the interview
  runs" block, one guide post where a real format exists, links from the hub.
- No company × role × level variants. That is the near-duplicate pattern.
- **Measure:** `gsc_page_clicks` per page and `company_page_door` (solves and
  checkouts from those landings). **Target:** company clicks 209 → 400 per 28
  days by 2027-02-08. **Kill:** a new page with fewer than 1 click at position
  > 10 after six weeks gets no further work (the R1 rule).

### Bet B — practice with solutions

- Read the 133 solution pages on 2027-01-16 (ledger). If the claim holds,
  extend solutions to the next eligible set; if it fails, stop.
- Grow `/sql-exercises/` from five worked solutions toward one per topic
  (nine), each linking to its question page.
- Topic pages are the one type rising on their own (38 → 114 clicks a
  month): add worked examples and the trap links to the four with the most
  impressions (aggregation, window functions, subqueries, CTE).
- **Shrink the index.** On 2027-01-16, any question page with no solution, no
  company-set role and under 5 impressions in 28 days goes to `noindex` via
  `seo-prune.json` (founder's go needed; the page stays for people and
  links). This cuts the templated share that point 5 of section 2 describes.
- **Measure:** clicks on question + exercises + topic pages, 244 → 500 per 28
  days by 2027-02-08; app clicks per landing person must not halve.

### Bet C — comparisons, roundups and assistant visibility

- Finish the alternatives set: DataLemur and StrataScratch exist; add
  LeetCode SQL, HackerRank SQL and Interview Query, each from a dated read of
  the competitor's own pages (existing rule).
- Get listed where roundups already list competitors: boot.dev,
  LearnSQL, KDnuggets, Analytics Vidhya, Northwestern's SQL guide,
  AlternativeTo (listing exists; complete it and add it under LeetCode and
  StrataScratch). Four such notes went out on 12-12; track replies before
  writing more.
- One launch moment: Show HN with a single distinctive artefact (the trap
  pages or the readiness test, not the homepage). SQL Noir, a solo SQL game,
  got 463 points this way in February 2025 and ended up in DataLemur
  alternatives lists.
- Read Bing's AI Performance panel monthly (it now reports citation share).
- **Measure:** `home_door` AI-assistant landers (38 a week), referring
  domains, comparison-page clicks. **Target:** 10 new referring domains and
  assistant landers at 60 a week by 2027-02-08.

### Bet D — one piece of original data

- Publish "the SQL mistakes people actually make", from our own error-pattern
  counts by skill (aggregated, no person identifiable). It is the one asset
  no competitor can copy and the natural thing for a roundup or newsletter
  to cite.
- **Kill:** no link or mention within six weeks of publishing → no second
  study.

### Bing — hold and read

- The nofollow step and the hand submissions are in. Submit the remaining
  app URLs as the daily quota allows. Read on 2027-01-09 (ledger). No new
  Bing work before that read.

## 4. What we stop

- New concept tutorials and "X vs Y" posts, and snippet rewrites on them.
- New templated page families of any kind.
- FAQ or HowTo markup for rich results (Google ended FAQ rich results in May
  2026), llms.txt tuning, Core Web Vitals work (Lighthouse is already 100).
- Reddit seeding, bought links, manufactured mentions.

## 5. Order and dates

| When | What |
|---|---|
| 12-15 | Read the 11-13 snippet claim. Last snippet read on question pages. |
| to 01-09 | Bet A on the top eight pages; alternatives set; roundup follow-ups; AlternativeTo. |
| 01-09 | Bing read. |
| 01-16 | Solution-pages read; the noindex decision; extend or stop Bet B. |
| late Jan | The data study, then Show HN in the same week. |
| 02-08 | Roadmap read against the three targets (O2's own date). |

## 6. What this does not claim

- Search alone is unlikely to deliver O2 (10 payers per 30 days). Even
  doubling clicks adds roughly 900 visits a month; what those are worth
  depends on visitor-to-payer, which this document did not read.
- The cluster table rests on Google's visible queries only.
- Demand figures are one public source, US only, bucketed.
- Whether Bing restores rank after the cleanup is unknown.

## 7. Decisions for the founder

1. The noindex rule for question pages on 01-16 (yes / no / different rule).
2. Stopping concept tutorials (this ends a content line the blog has had
   since summer).
3. Show HN: which artefact, and whether you post it yourself.
4. The data study: comfortable publishing aggregated error counts?
