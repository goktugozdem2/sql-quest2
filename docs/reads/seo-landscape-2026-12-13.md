# The SQL interview-prep search landscape — web read, 2026-12-13

Read for `docs/plans/seo-roadmap-2026-12-13.md`. A research agent with no
access to our data searched and fetched public pages.

**Limits.** "Who surfaces" comes from one web search per query (US): it shows
which domains and page types appear, not Google's exact top-10 order. Semrush
pages, Interview Query (HTTP 429) and the StrataScratch / DataLemur sitemaps
could not be fetched. Anything marked unverified was seen only in a search
snippet or not checked.

## 1. Who ranks, with what

| Query | Who surfaces | Page type |
|---|---|---|
| sql interview questions / … for data analyst | Indeed, Toptal, DataCamp, Coursera, Dataquest, Educative, roadmap.sh, CodeSignal, LearnSQL, DataLemur blog, university career blogs | Long listicle guides. No practice platform ranks with an app page. |
| sql practice / sql exercises with solutions | W3Schools, w3resource, LearnSQL blog, Scribd PDFs, GitHub repos, university course pages | Exercise hubs with visible solutions. |
| sql window functions practice | LearnSQL, Mode/ThoughtSpot tutorial, vendor docs, Toptal | Tutorials with embedded exercises. |
| second highest salary sql | GeeksforGeeks, Naukri, Simplilearn, TutorialsPoint, Intellipaat, DataLemur `/questions/` | Multi-method solution articles; DataLemur is the only interactive question page. |
| capital one / stripe / revolut sql interview | DataLemur blog, Glassdoor, Interview Query, Blind, 1point3acres, letsdatascience, datainterview, dataford, prachub, dev.to | Company guides and candidate reports. Small specialists rank here. |
| datalemur alternatives | AlternativeTo, a Semrush competitor page, then noise | Near-empty. AlternativeTo's DataLemur page lists SQL Quest (https://alternativeto.net/software/datalemur/). |
| best sql practice sites | boot.dev (Sept 2026), LearnSQL, databasestar (2020), KDnuggets, Analytics Vidhya, StrataScratch blog (Oct 2026), Medium | Roundups, often by a listed vendor. |
| sql cte tutorial / row_number vs rank | DataCamp, Baeldung, Redgate, freeCodeCamp, LearnSQL, Microsoft / Databricks docs, jOOQ blog | Giants and vendor docs. |
| sql query checker online | Aiven, StrongDM, Teleport, Beekeeper Studio, extendsclass, ai2sql | Free tools on higher-authority SaaS domains. |

What their pages contain:
- **DataLemur question page:** statement, typed schema, example input and
  output, hint, Question / Solution / Discussion / Submissions tabs,
  PostgreSQL and MySQL, company and difficulty tags, in-page editor. The
  solution text is in the HTML
  (https://datalemur.com/questions/sql-second-highest-salary).
- **DataLemur company post (Capital One):** nine questions, about 2,000
  words, "Updated Feb 2025", templated, no source for its interview claims
  (https://datalemur.com/blog/capital-one-sql-interview-questions).
- **Bank sizes** (boot.dev, Sept 2026,
  https://www.boot.dev/blog/backend/best-sql-practice-sites): DataLemur 100
  (45 locked), LeetCode SQL 50, HackerRank 58, sql-practice.com 69, Codewars
  395, StrataScratch 1,000+ across languages. StrataScratch says "600+" SQL
  and about 85 companies
  (https://www.stratascratch.com/blog/a-comprehensive-review-of-online-platforms-for-sql-practice,
  Oct 2026).
- DataLemur traffic: about 370K visits in Nov 2025 by Semrush's estimate,
  mostly direct — unverified (search snippet only).

## 2. What works for a small site, 2025–2026

- **Scaled content.** Google's spam policy targets pages generated "for the
  primary purpose of manipulating search rankings", whatever the method
  (https://developers.google.com/search/docs/essentials/spam-policies). Glenn
  Gabe's August 2026 spam-update cases were all programmatic or AI-templated
  sections; one site was hit site-wide with 85% of URLs programmatic
  (https://gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies/).
- **Near-duplicates.** Google's AI guide warns against many near-duplicate
  pages for query variations
  (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **Core updates.** Commodity content and self-serving listicles hit in
  January 2026 had not recovered by May
  (https://www.gsqi.com/marketing-blog/core-roars-back-google-may-2026-core-update-analysis/).
- **Pruning.** Evidence is old or anecdotal; no 2025–26 Google statement
  found.
- **AI Overviews.** Position-one CTR down 58% where an Overview shows (Ahrefs,
  data Dec 2025, https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/).
  Seer, 24 Apr 2026, 53 brands: Overviews on about 95% of comparison and 86%
  of question queries; cited brands got about twice the CTR of uncited ones
  (https://www.seerinteractive.com/blog/aio-impact-on-google-ctr-2026-update).
- **Assistant citations.** About 12% of URLs cited by ChatGPT, Gemini, Copilot
  and Perplexity rank in Google's top 10 for the prompt, against 76% for AI
  Overviews (Ahrefs, 11 Aug 2025, https://ahrefs.com/blog/ai-search-overlap/).
  Brand visibility correlates with YouTube mentions (~0.74) and branded web
  mentions (~0.66–0.71), weakly with Domain Rating; DR > 40 sample,
  correlation only (Ahrefs, 12 Dec 2025,
  https://ahrefs.com/blog/ai-brand-visibility-correlations/).
- **Hype.** Google says llms.txt, chunking and special markup are not needed;
  Ahrefs found 97% of llms.txt files are never read
  (https://ahrefs.com/blog/llmstxt-study/).
- **Bing.** Guidelines rewritten Feb 2026: one topic per URL, directly stated
  facts, a `data-snippet` attribute, and "large-scale content generated
  without oversight" as a target
  (https://www.searchenginejournal.com/bing-adds-geo-to-official-guidelines-expands-ai-abuse-definitions/568442/,
  27 Feb 2026). No documented recovery case found.
- **Structured data.** FAQ rich results ended 7 May 2026
  (https://www.seroundtable.com/google-drops-faq-rich-results-41298.html);
  practice-problem, HowTo, Course info and Learning video markup are gone.
  Eligibility rules of what remains were not checked.
- **Titles.** Google rewrote about 76% of titles in Q1 2025 (Search Engine
  Land); neither study measured CTR.
- **Core Web Vitals.** Mueller: "not giant factors".

## 3. Links

- Roundups that list competitors: boot.dev (refreshed yearly, lists small
  sites), LearnSQL, KDnuggets, Analytics Vidhya; databasestar's "17 sites" is
  from 2020; the StrataScratch review is a competitor's.
- Northwestern's Research Computing SQL guide lists DataLemur (updated 24 Jul
  2025, https://rcdsdocs.it.northwestern.edu/guides/other/sql.html).
- GitHub lists: rbhatia46/Data-Science-Interview-Resources (3.5k stars);
  several awesome-sql lists (small; contents partly unverified). Links are
  nofollow; the value is discovery.
- Show HN: SQL Noir, a solo SQL game, 463 points on 13 Feb 2025
  (https://news.ycombinator.com/item?id=43041827); backlink yield unmeasured.
- Expert-quote services (Featured, Source of Sources, Qwoted): no independent
  success data. Free tools as link magnets: no study found.

## 4. Demand (seodata.dev, Google Ads data, US monthly, Aug–Dec 2026, bucketed)

| Keyword | Volume |
|---|---|
| questions for sql interview | 9,900 |
| sql window functions | 8,100 |
| sql interview questions | 6,600 |
| sql practice | 6,600 |
| cte sql / sql cte | 6,600 / 3,600 |
| online sql query practice | 2,900 |
| datalemur | 2,900 |
| sql query interview questions | 1,300 |
| sql practice questions | 1,000 |
| datalemur sql | 590 |
| sql exercises | 480 |

No public volume was found for company-specific or "X vs Y" queries. The
same source shows "common table expression" at 201,000, which looks wrong and
is not used.
