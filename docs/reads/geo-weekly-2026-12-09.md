# GEO read — 2026-12-09 (G1, Wednesday run 4)

**Share of voice, against 2026-12-02 (`docs/reads/geo-weekly-2026-12-02.md`).**

| engine / proxy | 2026-12-02 | 2026-12-09 | change |
|---|---|---|---|
| **Perplexity** | not read: monthly, founder | **not read**: monthly, founder (the December check is not in yet) | — |
| **Search proxy top 10** (WebSearch; the ChatGPT / Copilot pool) | 2 of 15 (#8, #14), both on the Vercel host | **2 of 15** (#8, #14), **still on the Vercel host**, 13 days after the 301 | flat |
| **Google top 10** (`gsc_daily` [date,query], 28 d to 12-07; the Gemini pool) | 5 of 15 direct (#1, #3, #5, #6, #9) | **5 of 15 direct** (same five; #1 sits at exactly 10.0) | flat |
| **`ai:*` landings** (people by `aid`, bots out) | 99 in 30 d · 20 in 7 d | **106 in 30 d · 41 in 7 d** (people with any `ai:*` event); **36 new** in 7 d against 19 | **7 d doubled** |

- **Assistant traffic is the week's mover, not the panel.** 41 people arrived with an `ai:*` stamp in 12-02 → 12-08, against 20 the week before. ChatGPT went 17 → 31 and Gemini 3 → 9. C8's lander count on calendar weeks (22 → 35) is the same signal under a stricter definition (human landers).
- **The search proxy did not move, and the proxy now repeats a stale price.**
  - #8 (AI tutor that explains my mistakes): SQL Quest is again named first. It cites `sql-quest2.vercel.app/llms.txt`, which has answered 301 since 11-26, so the index has not re-crawled it in 13 days.
  - The same summary now also cites the founder's own dev.to post (`dev.to/cgozdemm/i-built-a-browser-only-sql-practice-tool-…`). From it, it states Pro is "$19/month for unlimited AI tutor". Both halves are wrong: the price is $29/mo or $99/yr, and "unlimited" is never claimed. The live `llms.txt` is correct (generated 2026-12-08: $29 / $99, "without the free tier's daily cap"). The post is the only source of the $19. It has been in C3's founder queue since November (`docs/reads/backlinks-2026-11.md` item 2). This is the first time it has been seen inside an answer to a panel prompt.
  - #14 (after a bootcamp): `sql-quest2.vercel.app/after-bootcamp/` is still the 4th result. The summary uses its advice and calls it "one vendor page" without naming us.
- **Gemini now sends people to the page for panel #6.** 3 of Gemini's 8 new people this week landed first on `/challenges/window-functions/` (0 in the three weeks before). That is the page `llms.txt` lists for "How do I practice SQL window functions for interviews?". Google ranks "window functions in sql practice" at 5.2 (28 d).

## How it was measured

- **Search proxy:** WebSearch (the session's US search tool), one query per prompt, 2026-12-09. A prompt counts if a sqlquest.app URL (or our Vercel host) is in the result list. It is not literally Bing.
- **Google:** `gsc_daily`, the [date,query] slice only (`page IS NULL`), 28 d = 11-10 → 12-07 (the newest date). Positions are impression-weighted. 7 d = 12-01 → 12-07; prior 7 d = 11-24 → 11-30. The matched queries are the ones used since 11-25, kept so the weeks compare.
- **Landings:** `pro_events`, people by `coalesce(metadata.aid, username)`, any event with an `ai:*` `landingSrc` in 11-09 → 12-08. 7 d = 12-02 → 12-08; prior = 11-25 → 12-01. Every README rule-2 exclusion was applied per person: bot flags, bot viewports (incl. `desktop:1024x1024`), `ref:aocr.org`, internal usernames, `a2a2*` walk aids, GoogleOther/NotebookLM fetchers, and the UTC landing crawler. **None of the 106 matched one.** The app-only rules (`utc1280`, `cn_app`, `app1lang`, `baidu_app`) need an empty or non-`ai:` `landingSrc`, so they cannot catch an `ai:*` person. The funnel uses `challenge_first_run` for "ran" and `challenge_solved` for "solved". Aggregates only; no rows were read into this file.

## Per prompt

Google positions are 28 d, with [last 7 d / prior 7 d] in brackets. "—" means no impressions in that window.

| # | prompt | in search top 10 | competitors in the search proxy | Google, matched query (28 d) [7 d / prior 7 d] | change since 12-02 |
|---|---|---|---|---|---|
| 1 | best website to practice SQL for data analyst interviews | no | StrataScratch, DataLemur, Interview Query, LeetCode, HackerRank, SQLBolt, SQLZoo; lists: kdnuggets, interviewquery, positioniseverything (×2), boot.dev, marktechpost, designgurus, datacamp, a Medium list, a dev.to comparison | "best sql practice website" **10.0** (22 imp) [11.0 / 7.3] | at the top-10 edge |
| 2 | SQL interview practice like LeetCode but for data analysts | no | Interview Query, DataLemur, Dataquest; question lists (Coursera, Exponent, LearnSQL, DataCamp, kdnuggets) | near: "stratascratch vs datalemur" 3.5, "datalemur vs stratascratch" 4.6; "stratascratch vs leetcode" 10.5 [**5.3** / 6.5] | near match holds |
| 3 | how to prepare for the Capital One data analyst SQL assessment | no | Interview Query, DataLemur, Dataford; Glassdoor, Blind, 1point3acres, a dev.to guide | "capital one data analytics assessment" **3.8** [— / 2.5]; "capital one codesignal" 8.6 [10.2 / 7.8]; "capital one data analyst assessment" 3.7 [— / 2.0] | flat |
| 4 | DataLemur alternatives | no (alternativeto, Semrush, unrelated products) | LeetCode, HackerRank, SQL Noir, InterviewBit (alternativeto); Mode, StrataScratch (Semrush) | no "datalemur alternatives" query; near "datalemur vs stratascratch" 4.6. Head "datalemur" 6.1 (4,307 imp) [5.8 / 5.4] | flat |
| 5 | StrataScratch alternatives | no (all unrelated products) | — | "stratascratch alternatives" **2.0** (9 imp) [— / 5.5] | flat |
| 6 | how to practice SQL window functions for interviews | no | DataDriven (×2), DataLemur, Educative, Exponent, LearnSQL; Substack, TDS, Medium, dev.to, kdnuggets | "window functions in sql practice" **5.2** [5.8 / 3.0]; "sql window functions practice" 12.4 [14.9 / 8.5] | flat; **3 Gemini arrivals** on the page this week |
| 7 | free SQL practice with real interview-style questions | no | egrosman1.github.io (a free 135-question set), DataLemur, Exponent, Toptal, DataCamp, roadmap.sh, LearnSQL, CodeSignal, Udemy | "sql practice questions" 41.3 [34.3 / 31.2]; "free sql practice platform" 9.6 [— / 8.0] | Google miss |
| 8 | SQL practice site with an AI tutor that explains my mistakes | **yes**: `sql-quest2.vercel.app/llms.txt`, named first; also cites the founder's dev.to post, with the **$19 / "unlimited"** line | DataCamp, ExplainS (research), preslaff/sql-tutor (GitHub), Enterprise DNA error evaluator | none | same hit, still on the 301 host; stale price now in the answer |
| 9 | how to prepare for a Revolut data analyst SQL interview | no | Interview Query; Glassdoor, AmbitionBox, Scribd | "revolut sql interview questions" **2.9** (7 imp) [— / —] | flat |
| 10 | where to practice SQL for a Meta data scientist interview | no | DataLemur, StrataScratch, Interview Query, LearnSQL, Exponent, PracHub (via dev.to); Blind, a GitHub handbook | "meta sql interview questions" 17.9 [16.0 / 20.5] | slightly better, still page 2 |
| 11 | timed SQL mock interview online | no | dbSyntax (×3), DataDriven (×3), Exponent, Dataford, InterviewBit, codingshuttle, igotanoffer, Coddykit, 365 Data Science, MentorCruise | no matching query | flat in search; 2 ChatGPT arrivals on `/sql-mock-interview/` again |
| 12 | how do I find my weak areas in SQL | no | LearnSQL (assessment), JobCannon, The Pivot Wave, Coursera | "sql assessment platform" 32.1 [53.0 / 33.0] | worse, noisy (15 imp) |
| 13 | 2-week SQL interview prep plan | no | Exponent (×3), Coursera, HackerNoon, TDS, Educative, zerotomastery, DataDriven, practicetestgeeks | no matching query | flat |
| 14 | SQL practice after a bootcamp, to get interview-ready | **yes**: `sql-quest2.vercel.app/after-bootcamp/`, #4; used, not named | Udemy, zerotomastery, Exponent, Educative, LearnSQL, DataCamp | none | same hit, still on the 301 host |
| 15 | (TR) SQL mülakatına hazırlanmak için en iyi site | no | DataCamp TR, Techcareer, Guru99 TR, JobCannon TR, aceround; the summary names LeetCode, HackerRank, StrataScratch, Codewars, Interview Query, DataLemur | "sql öğren" 6.5 (2 imp, not the intent) | flat |

**New in the proxy since 12-02:** egrosman1.github.io (a free, no-signup 135-question set aimed at analyst interviews, #7), SQL Noir in alternativeto's DataLemur list (#4), Enterprise DNA's SQL error evaluator (#8), and MentorCruise (paid live mocks, #11). For #8 there is still no competitor product page built for the intent.

## What assistants send (first-party, `ai_landings_month`)

| source (first `ai:*` stamp) | 30 d | new in 7 d | new prior 7 d | 30 d: opened app | ran a query | solved | signed up | saw Pro modal | plan/checkout click | trial/paid |
|---|---|---|---|---|---|---|---|---|---|---|
| ai:chatgpt | 80 | 27 | 16 | 43 | 15 | 12 | 4 | 4 | 0 | 0 |
| ai:gemini | 24 | 8 | 3 | 9 | 4 | 3 | 3 | 2 | 0 | 0 |
| ai:perplexity | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ai:claude | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **total** | **106** | **36** | **19** | **52** | **19** | **15** | **7** | **6** | **0** | **0** |

- **The rise is spread, not one page.** First pages of the 36 new people (7 d): `/sql-exercises/` 6 (all ChatGPT), `/sql-quiz/` 4 (ChatGPT), home 3, `/challenges/window-functions/` 3 (all Gemini), `/sql-mock-interview/` 2, `/questions/` pages 4, and 14 other pages with 1 each (company pages, `/sql-debugging-practice/`, `/challenges/advanced/`, `/vs-datalemur/`, `/datalemur-alternatives/`, `/best-sql-practice-sites/`, `/sql-practice-comparison/`, `/vs-sqlbolt/`, `/sql-cheat-sheet/`).
- **Opening the app is up, money is not.** In 30 d, 52 of 106 opened the app (39 of 99 a week ago), and 19 ran a query. Nobody clicked a plan, against 1 a week ago. That is n = 6 modal views, so it is not a finding.
- **Still a floor.** Gemini often strips the referrer, and Copilot is not stamped.

## Bing (the index ChatGPT and Copilot retrieve through)

`bing_crawl_daily`, fetched 12-08 18:58 UTC, newest day 12-07 (12-04 missing).

| date | blocked_by_robots | in_index | code_2xx | crawled |
|---|---|---|---|---|
| 11-30 | 838 | 847 | 479 | 49 |
| 12-01 | 822 | 839 | 508 | 65 |
| 12-03 | 822 | 841 | 533 | 22 |
| 12-05 | 815 | 836 | 549 | 29 |
| 12-06 | 813 | 829 | 559 | 35 |
| 12-07 | **810** | **824** | **571** | 31 |

- **The fall continues, slowly.** blocked_by_robots went 838 → 810 in a week (−28) and in_index 847 → 824. code_2xx grew 479 → 571. This fits Bing reading the `/app/` noindex and dropping the parameter URLs. At ~4 a day, C8's "below 800 by 12-12" is reachable but close.
- **The Vercel-host citations have not moved in 13 days.** The pages Bing fetches with a 200 grow every day, but the proxy still shows the old host for #8 and #14. Nothing to do from the site (the 301 is live, checked again today). It is a watch item until the index turns over.

### Assistant-shaped queries in `bing_stats` (new signal)

- In the weekly bucket ending 11-27, 6 queries carry a fixed suffix of search operators (`-filetype:pdf -site:reddit.com -site:quora.com -site:facebook.com -site:youtube.com -site:instagram.com -site:wikipedia.org`), 9 impressions in total. People do not type that. It looks like an assistant's search step. It is the first bucket that has them, so it is one sighting, not a trend. Which assistant sends it is not known, so it is not attributed to one.
- Two of the six are about Capital One SQL **and Excel** ("what kind of sql and excel questions do capital one data analysts get", "capital one data analyst sql excel questions"). That fits the candidate reports in the #3 proxy answer, which describe the screen as SQL plus Excel/CSV work. The others are "sql interview assessment preparation guide" and three SQL-concept questions (CASE predicates, chains of joins, PIVOT vs conditional aggregation).
- Other chat-shaped Bing queries in the 12-04 bucket: "which one is better to learn sql concepts intermediate to high..data lemur or stratascratch or hacker rank" (1 click at position 4), "best sql practice platforms like leetcode daily sql challenge" (position 3), and several "what is wrong with this query: …" pastes. The last are the debugging intent `/sql-debugging-practice/` serves.

## Input for the founder's two new pieces

The founder is starting (a) a verified public SQL profile and (b) a data-analyst roadmap page ("what to learn after SQL: Excel, Tableau/Power BI, Python, dbt, by role"). What this read found in that space:

- **First-party demand is thin so far.** Over 90 days of `gsc_daily`, queries naming Excel, Tableau, Power BI, Python, dbt, "roadmap" or "after SQL" are small: "recursive cte dbt" 28 imp at 67.9, "datalemur python" 10 imp at 8.5, "dbt cte" 7 imp. There is no "what to learn after sql" query at all yet. `bing_stats` has "best website to practice python" (9 imp, position 17.5) and pricing comparisons that pair SQL with Python/pandas ("datalemur sql python free questions pricing", "stratascratch pricing free tier sql python pandas questions", both at 6.0). The page would be built for intent we do not yet rank for. It is not following demand we already see.
- **Assistants do ask SQL + Excel for Capital One.** The two assistant-shaped Bing queries above are the strongest roadmap-adjacent signal, and Capital One is the sharpest buyer signal (CLAUDE.md). A roadmap page's analyst row could link `/capital-one-sql-interview/` with the Excel part named. Any statement about the format needs a dated source (`docs/reads/companies/capital-one.md`).
- **Who the search proxy cites for "what to learn after SQL"** (one query, 2026-12-09): Noble Desktop (three URLs for "what to learn after sql"), Maven Analytics, Dataquest (×2), Coursera, DataCamp, Santa Clara University, Dice, Simplilearn's roadmap. The summary's order was Excel → Python/pandas → one BI tool, with dbt as a later, analytics-engineering step. All are course vendors or career blogs. No practice product owns the query, so a page that ends in "prove the SQL part" has an opening. Any job-posting share quoted there (the summary repeats a 365 Data Science Power BI figure) needs its own dated read in `docs/reads/` before it goes on a page.
- **"Verified SQL profile":** the proxy's answer is HackerRank's SQL certification, LearnSQL's Certificate of Competency, and Coddy's certificates with a public verification URL, plus LinkedIn "Licenses & Certifications" placement. Our `/u/:handle` profile is not in that set. Coddy's angle (unique ID, public URL, "no single body certifies SQL") is the one the profile would compete with.

## Plumbing check (no code change this run)

- **Crawler access** (2026-12-09): GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, bingbot and Google-Extended get 200 on `/sql-quiz/` and `/challenges/window-functions/`, the two pages with new assistant traffic. `robots.txt` keeps every AI group `Allow: /` on content. `/app/` answers `x-robots-tag: noindex, follow`.
- **llms.txt** (live, generated 2026-12-08): $29 / $99, no "unlimited". The "Questions people ask" block still covers all 15 prompts. `/sql-quiz/`, `/sql-exercises/`, `/sql-mock-interview/` and `/after-bootcamp/` are all listed.
- **One host:** `sql-quest2.vercel.app/llms.txt` and `/after-bootcamp/` answer 301 to `sqlquest.app`.
- Nothing site-wide to fix, so there is no code PR.

## The top three gaps

1. **The only wrong fact in an answer comes from our own post.** For #8, the one prompt where the proxy names us first, the answer now says "$19/month for unlimited AI tutor" from the founder's dev.to post. Only the founder can edit it. One line ($29/mo or $99/yr; "AI tutor without the free tier's daily cap") removes the wrong price and the never-claimed "unlimited". FOUNDER below.
2. **#8 still has no sqlquest.app page** (fourth raise). Once re-crawled, the citation lands on a text file. C2's BACKLOG item stands as written on 12-02 (a first-solve door: a runnable wrong query and its diagnosis). It is not repeated.
3. **Assistant traffic doubled, and the Pro step stayed at zero.** 36 new people in a week, 0 plan clicks in 30 d. This is not G1's lever, but it is the number the lever is for. It goes to B1/C8 as context, with no new claim.

## FOUNDER

- **Edit one line in your dev.to post** "I built a browser-only SQL practice tool…": replace "Pro is $19/month for unlimited AI tutor and extra challenges" with the current price ($29/month or $99/year) and "AI tutor without the free tier's daily cap". A search summary for panel #8 quotes that line today. The edit is yours; the agent never posts.
- **The December signed-in check** (list in `docs/reads/geo-weekly-2026-12-02.md`, record in `docs/reads/geo-2026-12-founder.md`) is not in yet. November's was never run. If December's is also skipped, the 11-25 decision drops Perplexity from the panel with a dated note at the first January run (01-06).
- **Copilot's November citation count** (Bing Webmaster → AI Performance) is still unread.
