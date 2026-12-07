# GEO read — 2026-12-02 (G1, Wednesday run 3)

**Share of voice, against 2026-11-25 (`docs/reads/geo-weekly-2026-11-25.md`).**

| engine / proxy | 2026-11-25 | 2026-12-02 | change |
|---|---|---|---|
| **Perplexity** | unread (sign-in wall) | **not read**: monthly, founder (decision 2026-11-25) | — |
| **Search proxy top 10** (WebSearch; ChatGPT / Copilot pool) | 1 of 15 (#8), Vercel host | **2 of 15** (#8, #14), both on the Vercel host | +1 |
| **Google top 10** (`gsc_daily` [date,query], 28 d to 12-01; Gemini pool) | 5 of 15 direct (#1, #3, #5, #6, #9), + #2 and #4 near | **5 of 15 direct** (same five), + #2 and #4 near | flat |
| **`ai:*` landings** (people by `aid`, bots out) | 100 in 30 d | **99 in 30 d · 86 in 28 d · 20 in 7 d** (18 the 7 d before) | flat |

- **Both proxy hits cite `sql-quest2.vercel.app`, and that host now answers 301.**
  - #8 (AI tutor that explains my mistakes) cites `/llms.txt` again. The summary names SQL Quest first and quotes our "explains WHY your query is wrong" line.
  - #14 (SQL practice after a bootcamp) cites `/after-bootcamp/` as the second result. The summary uses its advice but calls it "one vendor page" and does not name us.
  - The host redirect (#352, merged 2026-11-26) is live. `/`, `/llms.txt` and `/after-bootcamp/` all answer 301 to `sqlquest.app`, checked 2026-12-02. The search index has not re-crawled them in 6 days. The citations should move to `sqlquest.app` or drop as Bing re-crawls. No action from G1, so the next run reads it again.
- **Google is flat**, as expected with 23 of 28 days shared. The 7-day columns are below.
- **ChatGPT, Gemini, Claude and Copilot themselves were not measured.** They need the founder's sign-in. This is the first Wednesday of December, so the monthly founder check is listed at the end.

## How it was measured

- **Search proxy:** WebSearch (the session's US search tool), one query per prompt, 2026-12-02. A prompt counts if a sqlquest.app URL (or our Vercel host) is in the result list. It is not literally Bing.
- **Google:** `gsc_daily`, [date,query] slice only (`page IS NULL`), 28 d to 2026-12-01 (the newest date). Impression-weighted position. 7 d = 11-25 → 12-01; prior 7 d = 11-18 → 11-24. The matched queries are last week's, kept so the weeks compare.
- **Landings:** `pro_events`, people by `metadata.aid`, any event with an `ai:*` `landingSrc` in the window. Every README exclusion applied (bot flags, bot viewports, `ref:aocr.org`, internal usernames, `a2a2*` walk aids, GoogleOther/NotebookLM fetchers, the UTC landing crawler, `utc1280`). **None of the 99 matched an exclusion.** Aggregates only; no rows were read in this run.

## Per prompt

Google positions are 28 d, with [last 7 d / prior 7 d] in brackets.

| # | prompt | in search top 10 | competitors in the search proxy | Google, matched query (28 d) [7 d / prior 7 d] | change since 11-25 |
|---|---|---|---|---|---|
| 1 | best website to practice SQL for data analyst interviews | no | StrataScratch, DataLemur, Interview Query, LeetCode, HackerRank, SQLBolt, SQLZoo, Mode; lists: kdnuggets, interviewquery, boot.dev, positioniseverything (×2), analyticsinsight, marktechpost, designgurus | "best sql practice website" **9.6** (24 imp) [7.3 / 6.0] | flat; marktechpost and designgurus are new list citations |
| 2 | SQL interview practice like LeetCode but for data analysts | no | DataLemur, Interview Query, StrataScratch, LeetCode, HackerRank, Exponent; a free 103-question Substack build | near: "stratascratch vs datalemur" 3.6, "datalemur vs stratascratch" 4.2; "stratascratch vs leetcode" 12.9 [**3.1** / 11.3] | near match climbing |
| 3 | how to prepare for the Capital One data analyst SQL assessment | no | DataLemur, Interview Query, Dataford, Prepfully, linkjob.ai, LearnSQL; Blind, 1point3acres, Glassdoor | "capital one data analytics assessment" **4.7** [2.5 / 4.7]; "capital one codesignal" 8.2 [8.2 / 6.6]; "capital one data analyst assessment" 5.2 [2.0 / 3.0] | flat to better |
| 4 | DataLemur alternatives | no (unrelated products, Semrush, alternativeto) | StrataScratch, Mode (Semrush) | no "datalemur alternatives" query; near "datalemur vs stratascratch" 4.2. Head "datalemur" 6.3 (3,537 imp) [5.4 / 6.2] | flat |
| 5 | StrataScratch alternatives | no (all unrelated products) | — | "stratascratch alternatives" **1.9** (10 imp) [5.5 / —] | flat (was 1.0; small n) |
| 6 | how to practice SQL window functions for interviews | no | DataLemur, DataDriven (×2), Educative, Coddy, Exponent, letsdatascience; dev.to, Medium, TDS | "window functions in sql practice" **4.8** [3.0 / 10.0]; "sql window functions practice" 15.3 [19.2 / 6.3] | head query slipped this week |
| 7 | free SQL practice with real interview-style questions | no | DataLemur, Exponent, LearnSQL, DataCamp, Toptal, roadmap.sh, Dataquest, CodeSignal, a GitHub Pages set | "sql practice questions" 48.7 [36.8 / 9.0]; "free sql practice platform" 9.6 [8.0 / 8.0] | Google miss |
| 8 | SQL practice site with an AI tutor that explains my mistakes | **yes**: `sql-quest2.vercel.app/llms.txt`, named first in the summary | DataCamp, preslaff/sql-tutor (GitHub), ExplainS (research), DBeaver | none | same hit, host now 301s |
| 9 | how to prepare for a Revolut data analyst SQL interview | no | Interview Query; Glassdoor, AmbitionBox, Scribd | "revolut sql interview questions" **2.9** [— / 5.3] | flat |
| 10 | where to practice SQL for a Meta data scientist interview | no | DataLemur, StrataScratch, Interview Query, LeetCode, LearnSQL, Exponent; Blind, a GitHub handbook | "meta sql interview questions" **20.3** [20.5 / 23.5] | no better |
| 11 | timed SQL mock interview online | no | dbSyntax (×3), DataDriven (×2), Exponent, Dataford, InterviewBit, igotanoffer, codingshuttle, Coddykit, 365 Data Science | no matching query | flat in search; **2 ChatGPT arrivals landed on `/sql-mock-interview/` this week** (below) |
| 12 | how do I find my weak areas in SQL | no | LearnSQL (assessment), The Pivot Wave, JobCannon, Coursera | "sql assessment platform" 23.6 [43.5 / 24.0] | flat, noisy (13 imp) |
| 13 | 2-week SQL interview prep plan | no | Exponent (×3), Coursera, DataDriven, Educative, HackerNoon, TDS, zerotomastery | no matching query | flat |
| 14 | SQL practice after a bootcamp, to get interview-ready | **yes**: `sql-quest2.vercel.app/after-bootcamp/`, #2; used in the summary, not named | LearnSQL, Exponent, Educative, DataCamp, Udemy, CodeSignal, zerotomastery | none | **new hit**, wrong host |
| 15 | (TR) SQL mülakatına hazırlanmak için en iyi site | no | DataCamp TR, Guru99 TR, Techcareer; the summary names StrataScratch, LeetCode, HackerRank, Codewars, Interview Query | "sql öğren" 6.5 (2 imp, not the intent) | flat |

**New in the proxy since 11-25:** letsdatascience.com (window-function problems with a visualizer, #6), Prepfully and linkjob.ai (Capital One prep, #3), codingshuttle (mock tests, #11). The AI-tutor intent (#8) still has no competitor product page. The slot holds DataCamp's blog, a GitHub repo and research papers.

## What assistants send (first-party, `ai_landings_month`)

| source | 30 d | 28 d | 7 d | prior 7 d | first seen in 7 d | 28 d: opened app | ran a query | solved | signed up | saw Pro modal | plan/checkout click |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ai:chatgpt | 77 | 65 | 17 | 14 | 16 | 30 | 7 | 6 | 3 | 4 | 1 |
| ai:gemini | 20 | 19 | 3 | 4 | 3 | 8 | 4 | 3 | 3 | 1 | 0 |
| ai:perplexity | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 1 | 0 |
| ai:claude | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **total** | **99** | **86** | **20** | **18** | **19** | 39 | 12 | 10 | 7 | 6 | 1 |

- **Flat: 99 in 30 d against 100 a week ago.** The 7-day count is 20 against 18. New people by week of first `ai:*` landing (raw): 30, 24, 20 and 19 in the four weeks from 11-02, so it is easing slowly, not falling off.
- **First pages in 28 d.** ChatGPT: home 17, `/sql-exercises/` 8, `/sql-quiz/` 4, `/amazon-sql-interview/`, `/challenges/advanced/`, `/sql-tutorial/` and `/turkce-sql-ogren/` 3 each. In the last 7 days, `/sql-mock-interview/` and `/sql-debugging-practice/` got 2 each. Gemini: comparison and list pages (`/sql-practice-comparison/`, `/best-sql-practice-sites/`, `/vs-sqlbolt/`), company and topic pages, 1–2 each.
- **`/sql-mock-interview/` is the first G1-raised page to receive assistant traffic.** C2 built it on 11-22 for panel #11. Google shows no query for it yet, so an assistant is reaching it before search does.
- **Still a floor.** Gemini often strips the referrer, and Copilot is not stamped.

## Bing (ChatGPT and Copilot retrieve through it)

`bing_crawl_daily`, newest day 11-30 (fetched 12-01 16:50 UTC); 12-01 is not in yet.

| date | blocked_by_robots | in_index | code_2xx | crawled |
|---|---|---|---|---|
| 11-24 | 850 | 847 | 422 | 41 |
| 11-27 | 853 | 857 | 451 | 34 |
| 11-29 | 850 | 857 | 465 | 17 |
| 11-30 | **838** | **847** | **479** | 49 |

- **One day of movement after the 11-30 IndexNow ping.** blocked_by_robots went 850 → 838 (−12), in_index 857 → 847 (−10), and 2xx 465 → 479. The three moved together, which fits Bing dropping blocked parameter URLs once it can read the `/app/` noindex. One day is not a trend; read 12-01 to 12-03 next.
- **The blocking holds live** (2026-12-02): `/app/` and `/app/?challenge=91` answer `x-robots-tag: noindex, follow`. bingbot has its own robots group without the `/app/?` disallow. GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot and Google-Extended are `Allow: /` on content pages. `/sql-mock-interview/` answers 200 to the GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot and bingbot user agents.
- **Bing clicks are still falling.** `bing_site_daily` shows 17 clicks in 11-23 → 11-29 against 53 in 11-16 → 11-22 (11-22 alone had 17). Impressions were 1,463 against 1,358, so impressions held and clicks fell. In the query slice (weekly buckets ending 11-27, never read as days), "sql practice questions" fell to 19 impressions at position 9, from 64 at 9 the week before and 133 at 5 in the week ending 11-06. C1 owns this; it is context here, because it is the pool the ChatGPT and Copilot answers draw from.

## Plumbing check (no code change this run)

- **llms.txt** (live, generated 2026-12-01): the "Questions people ask" block covers all 15 panel prompts, each with a sqlquest.app URL. #8 points at `/` and `/vs-chatgpt/` because no AI-tutor page exists yet.
- **One host.** The 301 is live, so the duplicate-host gap from 11-25 is closed at the source. What is left is the search index catching up.
- **Nothing to fix site-wide this week.** Under the 11-30 fleet focus (#498), G1 opens no code PR when nothing on a lever needs it.

## Off-site (for C3)

The new list citations for #1 this week are marktechpost.com (`/2023/12/07/best-platforms-to-practice-sql/`), designgurus.io (`/answers/detail/where-to-practice-sql-questions-for-interview`) and a second positioniseverything.net list (`/6-platforms-to-practice-your-sql-skills/`). They appear in the result list as titles; their bodies were not fetched in this run. C3 checks them for "SQL Quest" before drafting. The lists of 11-22 and 11-25 are unchanged as citations.

## The top three gaps

1. **#8 (AI tutor that explains my mistakes) is the one prompt where a search summary names us first, and it still has no sqlquest.app page.** The citation is `llms.txt` on a host that now redirects. When Bing re-crawls, the best case is `sqlquest.app/llms.txt`, a plain-text file and not a page a person lands on. C2's page (BACKLOG since 11-22) is the fix. It belongs to the first-solve lever only if it opens on a runnable wrong query. Raised again, not new.
2. **#14 (after a bootcamp) is a second Vercel-host citation, used unnamed.** The summary takes `/after-bootcamp/`'s advice as "one vendor page". This needs no work, since the host 301 is live, so it is a watch item for the next run: once re-crawled under sqlquest.app, does the summary name us?
3. **`/meta-sql-interview/` is still at 20.3 (#10).** Unchanged C2 item; not repeated in BACKLOG.

## FOUNDER — the monthly signed-in check (first Wednesday of December)

Run each prompt once, signed in, in your own sessions, and note per answer: named (yes/no), any sqlquest.app URL cited, and the competitors named. Record it in `docs/reads/geo-2026-12-founder.md`, or paste it in chat and the orchestrator files it. The November check was never run, so this is the first one.

- **Perplexity** (the 5 it has never answered, #6–#10):
  1. how to practice SQL window functions for interviews
  2. free SQL practice with real interview-style questions
  3. SQL practice site with an AI tutor that explains my mistakes
  4. how to prepare for a Revolut data analyst SQL interview
  5. where to practice SQL for a Meta data scientist interview
- **ChatGPT, Gemini, Claude and Copilot** (the 11-22 set):
  1. best website to practice SQL for data analyst interviews
  2. how to prepare for the Capital One data analyst SQL assessment
  3. StrataScratch alternatives
  4. SQL practice site with an AI tutor that explains my mistakes
  5. SQL mülakatına hazırlanmak için en iyi site
- **Copilot's November citation count:** Bing Webmaster → AI Performance (there is no API for it).

Per the 11-25 decision, if the monthly check is skipped twice running, Perplexity leaves the panel with a dated note.
