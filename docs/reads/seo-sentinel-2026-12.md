# SEO sentinel (S1) — December 2026

One file a month (brief: `docs/agent/fleet/S1-seo-sentinel.md`). November's
runs are in `seo-sentinel-2026-11.md`.

## Daily lines

| Date | State | Clicks G / B (7 d vs 7 d before) | Index : sitemap G / B | Note |
|---|---|---|---|---|
| 2026-12-05 | Google GREEN · Bing RED (standing, F1, easing) | 243 vs 187 / 25 vs 46 | 445 : 457 = 0.97 / 841 : 457 = 1.84 | no new anomaly; 2 amber watches (Revolut impressions, Bing clicks under the rule's floor) |
| 2026-12-07 | Google GREEN · Bing RED (standing, F1, easing) | 254 vs 195 / 35 vs 40 | 445 : 457 = 0.97 / 836 : 457 = 1.83 | no new anomaly; new amber A3 (Bing has not crawled the Capital One page since 09-20); A1 holds, A2 eased |

### Run 6, 2026-12-05 (covers the gap since 11-27)

S1 did not run on 11-28 through 12-04. The daily GSC indexing requests went
on without it (orchestrator, #475 → #563), but `docs/agent/index-queue.md`
stayed on its 11-27 version until today.

**Data as read.**
- `gsc_daily`: up to 12-04, fetched 12-05 14:51 UTC. The last two or three
  days are still provisional in GSC.
- `bing_site_daily`: up to 12-02.
- `bing_crawl_daily`: up to 12-03.
- `bing_stats`: up to the bucket ending 11-27.
- `gsc_index_status`: last inspected 11-30 (Monday run).
- `bing_url_status`: last checked 12-04.

#### Check 1: clicks and impressions

**Google** (page slice, `query IS NULL`):

| Week | Clicks | Impressions |
|---|---|---|
| 11-21 → 11-27 | 187 | 17,064 |
| 11-28 → 12-04 | **243 (+30%)** | **30,406 (+78%)** |

| Day | 11-28 | 11-29 | 11-30 | 12-01 | 12-02 | 12-03 | 12-04 |
|---|---|---|---|---|---|---|---|
| Clicks | 23 | 41 | 46 | 24 | 34 | 40 | 35 |
| Impressions | 2,630 | 2,489 | 3,193 | 3,465 | 3,737 | **10,281** | 4,611 |

- **12-03 is a one-day impression spike, not growth to bank.** About 6,500
  impressions came in that day and left the next.
  - They landed on `/sql-exercises/` (55 → 776 → 69), `/challenges/`,
    `/challenges/aggregation/`, `/challenges/window-functions/`, and the
    GROUP BY, CTE and window-function blog posts.
  - The query slice shows none of it. The top named queries moved by tens,
    not thousands. So the impressions sat on anonymised queries.
  - Clicks did not move with it (40).
  - Read the impression line around 12-03, never across it. It is not an
    alarm, because the rules fire on drops.
- **Rollup is still the single biggest query.** `rollup interview questions`
  shows ~800–960 impressions a day at position 1.3–1.7, with 0 clicks. That
  has not changed since November.

**Bing** (`bing_site_daily`):

| Week | Clicks | Impressions |
|---|---|---|
| 11-19 → 11-25 | 46 | 1,575 |
| 11-26 → 12-02 | **25** | 1,435 |

- Clicks fell 46%, but the earlier week is under 50. The rule's floor keeps
  this blind, and that earlier week holds the one-day 17 of 11-22.
- Amber watch (A2 below), not red.

#### Check 2: index vs sitemap

- **Google: 445 of 445 inspected URLs are "Submitted and indexed", PASS**
  (inspection of 11-30). Against the live sitemap's 457 URLs, the ratio is
  0.97.
  - The 12 URLs added since have no row yet. Monday 12-07's inspection
    gives them one.
- **Bing: still RED on the ratio, and F1 is easing.**

| `bing_crawl_daily` | 11-25 | 11-28 | 11-30 | 12-01 | 12-03 |
|---|---|---|---|---|---|
| `in_index` | 858 | 856 | 847 | 839 | **841** |
| `blocked_by_robots` | 853 | 852 | 838 | 822 | **822** |
| `in_index − blocked_by_robots` | 5 | 4 | 9 | 17 | **19** |
| `code_2xx` | 440 | 461 | 479 | 508 | **533** |
| sitemap URLs (live) | 445 | 445 | 445 | 457 | 457 |
| ratio | 1.93 | 1.92 | 1.90 | 1.84 | **1.84** |

- **F1's question is answered by the data.** `blocked_by_robots` stopped
  rising after 11-25 (853), then fell by 31 between 11-28 and 12-01. That
  is what Bing reading the current `robots.txt` and ageing the blocked
  `/app/?` URLs out looks like.
  - The robots tester check for the founder (11-27) is no longer needed to
    tell the two causes apart.
  - RED ends when the ratio is under 1.3. At the pace of 11-28 → 12-03,
    that is weeks away, not days.
- **`code_2xx` (533) is now above the sitemap (457).** It counts every 2xx
  URL Bing has fetched, not only sitemap pages. It started climbing as
  `blocked_by_robots` fell, so Bing is now fetching `/app/?…` URLs it was
  blocked from before.
  - Those URLs carry `X-Robots-Tag: noindex, follow` since #488 (11-30),
    so they should not stay in `in_index`.
  - Read `in_index` and `code_2xx` together on the next runs. A rising
    `in_index` with a rising `code_2xx` would mean the noindex is not being
    honoured.

#### Check 3: crawl health

- **Bing crawl errors:** `crawl_errors`, `code_4xx` and `code_5xx` are 0 on
  every day from 11-20 to 12-03.
  - `bing_url_status` has no URL with an `http_status` other than 0.
  - 36 URLs were never crawled, all of them `/questions/` (bingbot
    `noindex`, #72).
- **Top 20 Google pages by clicks (28 days), fetched live:** all 200 with a
  self-canonical and `index, follow`. None has an `X-Robots-Tag` and none
  redirects. The list is `/`, the Capital One CodeSignal blog post, Wise,
  `/sql-exercises/`, `/challenges/` with CTE, window functions, aggregation
  and subqueries, best-sql-practice-sites, vs-sqlbolt, Shopify, Snowflake,
  Revolut, the fraud blog post, Capital One, fraud-analytics-sql,
  turkce-sql-ogren, vs-datalemur and sql-practice-comparison. The rollup
  page was also checked.
- **App shell:** `/app/` answers 200 with `X-Robots-Tag: noindex, follow`
  and a meta robots `noindex, follow`, as #488 intends.
  - `gsc_daily` holds one `/app/?…` URL after 11-27:
    `?company=Snowflake&goal=interview`, 12 impressions on 11-28, before
    #488 went live. It has none since 12-01.
- **Hosts:**
  - `www.sqlquest.app/` gives one 308 to the bare host.
  - `sql-quest2.vercel.app/<page>/` gives one 301 to `sqlquest.app/<page>/`.
    #414 is live, so the November open thread is closed.
  - `gsc_daily` has one non-canonical row since 11-28: `www.sqlquest.app/`
    with 1 impression. It has no `vercel.app` rows.

#### Check 4: robots.txt and sitemap

- The live `robots.txt` is byte-equal to main. The only changes since 11-27
  are #414 (`vercel.json`, the host redirect) and #488 (`vercel.json`, the
  X-Robots-Tag on the app shell). Neither touches a content page.
  `src/data/seo-prune.json` is unchanged.
- The live `sitemap.xml` is byte-equal to main: **457 URLs, against 445 on
  11-27**.
  - Added: 12 URLs, all `/questions/`, the Stripe set (below).
  - Dropped: 0.

#### Check 5: position moves

Of the top 50 queries by impressions (28 days), 42 have rows in both weeks.
Six moved more than three places, three up and three down. All six have at
most 25 impressions a week, so none is flagged.

| Query | Position (11-21 → 11-27 to 11-28 → 12-04) | Impressions |
|---|---|---|
| `stratascratch vs leetcode` | 8.7 → 4.4 | 7 → 17 |
| `sql interview questions for data analyst` | 40.3 → 34.8 | 3 → 9 |
| `sql cte` | 31.2 → 26.4 | 24 → 14 |
| `sql exercises` | 24.2 → 20.4 | 6 → 12 |
| `sql cte example` | 22.3 → 29.1 | 10 → 8 |
| `sql window functions practice` | 10.5 → 15.7 | 6 → 17 |

`sql window functions practice` is the only one near page one, and it still
went from 0 clicks to 2.

#### The pages that changed on 12-04 and 12-05

| Page | Live = main | Status · canonical · robots | Sitemap `lastmod` | Index |
|---|---|---|---|---|
| `/stripe-sql-interview/` | yes | 200 · self · `index, follow` | 2026-12-05, matching #561 (12-05 09:34). Before that: #554 (flip), #549 and #533 on 12-04 | GSC: indexed, crawled 11-25 · Bing: crawled 12-01 |
| `/revolut-sql-interview/` | yes | 200 · self · `index, follow` | 2026-12-04, matching #552 and #518 (12-04) | GSC: indexed, crawled 11-24 · Bing: crawled 11-28 |
| `/amazon-sql-interview/` | yes | 200 · self · `index, follow` | 2026-12-05, matching #562 (12-05 13:53) | GSC: indexed, crawled 11-29 · Bing: crawled 12-01 |
| 12 × `/questions/` (challenges 360–371) | yes, all 12 | 200 · self · `index, follow`; `bingbot: noindex, follow` (#72, as designed) | 2026-12-04, all 12 | GSC: no row until 12-07 · Bing: not crawled (expected) |

- **The Stripe first screen opens 360 live.** The hero's
  `cta_first_question` link is `/app/?challenge=360&src=company-stripe` on
  the served page.
  - C8's papercut of today (the CTA "still points at 280") describes the
    page before #561. Re-read the page's own events from 12-05 09:34 on,
    not across it.
- **The 12 new question pages are not orphans.** Each has 8–11 internal
  links in the build, one of them from the Stripe page.
- **Search numbers on the three company pages** (Google, 11-21 → 11-27
  against 11-28 → 12-04):

  | Page | Clicks | Impressions | Mean position |
  |---|---|---|---|
  | Stripe | 0 → 5 | 35 → 66 | 20.7 → 19.7 |
  | Amazon | 1 → 3 | 24 → 103 | 16.2 → 12.5 |
  | Revolut | 4 → 0 | 48 → 16 | 14.2 → 22.6 |

  Revolut is amber watch A1 below. Stripe and Amazon are up, but the
  12-04/05 changes are too recent to show: GSC's last day is 12-04.

#### Amber watches (C1, no action yet)

- **A1 — Revolut's Google impressions fell from ~7 a day to ~2 a day from
  11-26.**
  - Clicks went from 4 to 0 week on week. Mean position wobbles, with
    50–64 on 11-26, 11-27 and 12-03.
  - It began a week before #518 (12-04 00:28), so #518 is not the cause.
  - No change to the page's robots, canonical or status was found, and
    GSC last crawled it 11-24.
  - The numbers are small: 17 clicks in 28 days.
  - Read it again with #518's day-14 read (12-18). Flag it if it is still
    at ~2 a day after Google re-crawls the 12-04 version.
- **A2 — Bing clicks were 25 against 46.** The earlier week is under the
  rule's 50-click floor and holds the single 17 of 11-22. Bing's
  impressions held (1,435 against 1,575). Watch it; it is not a trigger.

#### Daily indexing step, 2026-12-05

- **GSC: 0 of cap 0.** The day's batch was already sent: the orchestrator
  logged 8 requests at ~09:37–09:43 UTC (#563). S1 requested nothing and
  added no rows to `docs/agent/index-requests.json`.
  `tests/index-queue.test.js` passes (28/28).
- **Index status input.** No service key in this session, so the script
  read a `--status` snapshot built from the MCP: `gsc_index_status` of
  11-30 (445 rows) and `bing_url_status` of 12-04 (457 rows).
- **The three changed company pages are in the 14-day cooldown.**
  - Revolut and Amazon were requested 11-24, so they queue on 12-08.
  - Stripe was requested 11-25, so it queues on 12-09.
- **The 12 Stripe-set question pages are queued as T5**, behind the T4
  backlog. They fall outside the 7-day view, and Monday's inspection
  gives them a row first.
- **Bing by hand: 0.**
  - Stripe is T2, which goes to the API submitter, not by hand.
  - Amazon is T4, paused while Bing is RED.
  - Revolut's `lastmod` (12-04) is not today.
  - `/questions/` pages never go to Bing (#72).
- `docs/agent/index-queue.md` was regenerated for 12-05 → 12-11. It had
  stood on its 11-27 version.

#### Open threads carried

- Bing ratio under 1.3 ends RED. F1 is now easing, and the founder's
  robots-tester check is no longer needed.
- Read `in_index` against `code_2xx` (above) on the next runs.
- #72's read on `in_index − blocked_by_robots`: it is now 19, against 5 on
  11-25. Question pages leaving Bing's index would push this number down,
  so #72 does not show yet.
- F3 watch until #65's read on 12-12.
- A1 (Revolut) on 12-18.

### Run 7, 2026-12-07 (Monday; S1 now runs Mon + Thu, #568)

C1 ran this morning (#588, not merged) and read the week's search
numbers. This run does not repeat that read. It covers the sentinel checks
only.

**Data as read (07:50 UTC).**
- `gsc_daily`: up to 12-05, fetched 12-06 14:50 UTC.
- `bing_site_daily`: up to 12-04.
- `bing_crawl_daily`: up to 12-05. **There is no 12-04 row**, though 12-03
  and 12-05 are both there. It is a one-day gap in the table, not in Bing.
- `bing_stats`: up to the bucket ending 12-04.
- `gsc_index_status`: still 11-30 (445 rows). See "gsc-weekly" below.
- `bing_url_status`: checked 12-06 (457 rows).

#### gsc-weekly: not failed, not started yet

- `gh run list --workflow gsc-weekly.yml` at 07:48 UTC shows no run today.
  The last runs are 11-30: inspect at 16:40 UTC (9 m 59 s, success) and
  report at 19:47 UTC (success).
- The crons are `0 5 * * 1` (inspect) and `0 7 * * 1` (report). On this
  repo GitHub starts scheduled runs 8–11 hours late: 11-16 13:25, 11-23
  15:45, 11-30 16:40 for the 05:00 cron. The daily `GSC fetch` (06:00 cron)
  also runs at ~14:50.
- So the 11-30 → 12-07 gap in `gsc_index_status` is the weekly cadence,
  not a failure. Today's inspect should land around 14:00–17:00 UTC.
  - If no run shows by 23:59 UTC, it is a dropped schedule. Start it by
    hand with `gh workflow run gsc-weekly.yml -f job=inspect`.
  - The 12 Stripe-set question pages and the 12-06 Capital One page get
    their first fresh row from that run.

#### Check 1: clicks and impressions

| Engine | Week | Clicks | Impressions |
|---|---|---|---|
| Google (page slice) | 11-22 → 11-28 | 195 | 18,895 |
| Google | 11-29 → 12-05 | **254 (+30%)** | 30,530 (+62%, holds the 12-03 spike) |
| Bing (`bing_site_daily`) | 11-21 → 11-27 | 40 | 1,541 |
| Bing | 11-28 → 12-04 | **35 (−12%)** | 1,468 (−5%) |

- No drop rule fires. Google is up.
- Bing's earlier week is under the 50-click floor. 12-04 had 11 clicks,
  the best Bing day since 11-22. **A2 eases**: 35 vs 40, against 25 vs 46
  on 12-05.

#### Check 2: index vs sitemap

- **Google: 445 of 445 inspected URLs are "Submitted and indexed".** This is
  the 11-30 inspection. Against the live 457, the ratio is 0.97. No change
  until today's run.
- **Bing: still RED on the ratio. F1 keeps easing.**

| `bing_crawl_daily` | 11-25 | 12-01 | 12-03 | 12-05 |
|---|---|---|---|---|
| `in_index` | 858 | 839 | 841 | **836** |
| `blocked_by_robots` | 853 | 822 | 822 | **815** |
| `in_index − blocked_by_robots` | 5 | 17 | 19 | **21** |
| `code_2xx` | 440 | 508 | 533 | **549** |
| ratio to the 457-URL sitemap | 1.93 | 1.84 | 1.84 | **1.83** |

- **The 12-05 question is answered for now: #488's noindex is being
  honoured.**
  - `code_2xx` rose by 16. Bing is fetching more of the `/app/?` URLs it
    used to be blocked from.
  - Over the same days `in_index` fell by 5.
  - If the noindex were ignored, the two would rise together.
- At ~3 a day off `in_index`, RED (a ratio under 1.3, `in_index` ≤ 594)
  is still weeks out.

#### Check 3: crawl health

- **Bing:** `crawl_errors`, `code_4xx` and `code_5xx` are 0 every day from
  11-20 to 12-05.
  - `bing_url_status` has no `http_status` other than 0.
  - 33 URLs were never crawled, all `/questions/` (36 on 12-05; bingbot
    `noindex`, #72).
- **Top 20 Google pages by clicks (28 days), fetched live:** all 200,
  self-canonical, `index, follow`, no `X-Robots-Tag`, no redirect. Same
  list as 12-05, plus `/stripe-sql-interview/` (10 clicks) and
  `/vs-datalemur/` (9), which replace two pages from the tail.
  `/sql-rollup-interview-questions/` is also clean.
- **App shell:** `/app/` gives 200 with `X-Robots-Tag: noindex, follow`
  and meta `noindex, follow`.
  - `gsc_daily` shows one new `/app/?` row:
    `?challenge=168&src=vs-sqlbolt`, 1 impression on 12-05.
  - That is under #488. Google has to re-crawl a URL before it sees the
    noindex, and one impression is noise. If it is still there on
    Thursday, it goes to C1.
- **Hosts:**
  - `www.sqlquest.app/` gives one 308 to the bare host.
  - `sql-quest2.vercel.app/wise-sql-interview/` gives one 301.
  - A missing trailing slash gives one 308.
  - Since 11-28, `gsc_daily` has no `vercel.app` row. Its one `www` row
    is the 1 impression on 12-01 already read on 12-05; there is none
    after it.

#### Check 4: robots.txt and sitemap

Both were diffed against the 12-05 copies in the scratchpad.

- `robots.txt`: byte-equal to 12-05 and to main.
- `sitemap.xml`: byte-equal to main. It has the same 457 URLs as 12-05,
  with 0 added and 0 dropped.
  - One `lastmod` changed: `/capital-one-sql-interview/` went from
    2026-12-01 to 2026-12-06, matching #578.
- Since 12-05 15:00 UTC, main changed in `public/` only through #578: the
  Capital One page, `llms.txt` and the sitemap.
  - The other 12-06 merges are docs-only, plus app code with no head or
    robots change (#569, #573, #575, #577).
  - `vercel.json`, `public/robots.txt` and `src/data/seo-prune.json` are
    unchanged.

#### Check 5: position moves

Of the top 50 queries by impressions (28 days), eight moved more than three
places, comparing 11-22 → 11-28 with 11-29 → 12-05. Each has 39 or fewer
impressions a week. None is flagged:

| Query | Position | Impressions | Read |
|---|---|---|---|
| `sql join` | 8.1 → 12.3 | 36 → 39 | **Not a demotion.** `/blog/sql-join-nedir/` held (8.1 → 7.9). `/blog/sql-joins-explained/` began to rank at 22.4 (12 impressions) and pulls the mean down. |
| `cte sql` | 34.3 → 29.7 | 27 → 26 | up |
| `dense_rank vs row_number` | 1.0 → 6.7 | 1 → 18 | the first week had one impression |
| `sql window functions practice` | 10.5 → 15.8 | 6 → 17 | down, though clicks went 0 → 2; 12-05 read it too |
| `sql cte` | 29.8 → 26.1 | 24 → 16 | up |
| `stratascratch vs leetcode` | 7.8 → 4.5 | 9 → 15 | up |
| `sql interview questions for data analyst` | 40.3 → 34.8 | 3 → 9 | up |
| `how to govern ai-generated sql …` | 11.0 → 1.0 | 1 → 2 | noise |

#### #578, the Capital One first screen (merged 12-06 10:57 UTC)

| Check | Result |
|---|---|
| Live = main | yes, byte-equal |
| Status · canonical · robots | 200 · self · `index, follow`, no `X-Robots-Tag` |
| `<title>` | "Capital One SQL: Data Analyst CodeSignal Prep (2026) \| SQLQuest.app" |
| JSON-LD blocks | 3 |
| First-screen links | `?challenge=275`, `?challenge=333`, both mocks, `?company=Capital%20One`. All are `/app/` links, which carry the app's noindex. |
| Sitemap `lastmod` | 2026-12-06 |
| GSC | requested 12-06 11:05 (#580). The 11-30 row: indexed, crawled 11-27. |
| Bing | **last crawled 2026-09-20.** This is A3 below. |

A2 walked the page itself on 12-06 (#583). This run checked only the
search side.

#### Amber watches

- **A3 (new): Bing has not crawled the Capital One pair in 11 weeks.**
  - `/capital-one-sql-interview/` was last crawled 2026-09-20.
    `/blog/capital-one-codesignal-data-analyst-assessment/` was last
    crawled 2026-09-07.
  - The API submitter sent both on 10-19, 11-02 and 11-23 (`stale`).
    Bing has not come back after any of them.
  - `bing_stats` has had no row for either page since the bucket ending
    10-02. There, the two had 3 and 2 impressions and 0 clicks.
  - On Google the same pair took 13 + 59 clicks in 28 days. Capital One
    is the sharpest buyer signal we have (CLAUDE.md), so the Bing door is
    closed for the pages that convert.
  - The rule-1 checks do not see it, because it is one page pair and not
    a ratio or a drop.
  - Today's Monday submit (`bing.yml`, ~16:00 UTC) is past the 14-day
    cooldown and should send both again.
  - **If `last_crawled` has not moved by Thursday 12-10,** a by-hand Bing
    URL Inspection request for the two is the next step. A Bing quota is
    100 a day, and these are not `/questions/` pages. That is a console
    action, so it goes to the founder.
- **A1 (holds): `/revolut-sql-interview/` on Google.**
  - Impressions were 2, 2, 2, 2, 5 and 1 from 11-29 to 12-04, and 0 on
    12-05 (no row). There were 0 clicks.
  - The page was requested in GSC on 12-06 (#580).
  - Re-read on 12-18 as planned.
- **A2 (eased):** Bing clicks were 35 vs 40.

#### Daily indexing step, 2026-12-07

- **GSC: 0 now.** The 24-hour gate after the 12-06 batch (#580, last
  request 11:08 UTC) holds until 11:08 UTC today.
  - The orchestrator sends the daily batch, as it did on 12-05 and 12-06.
    S1 requested nothing and added no rows to `index-requests.json`.
  - `--live --now 11:10` gives the list for when the gate opens. All 8
    pass the live check:
    1. `/blog/revolut-data-analyst-sql-screen/` (T3)
    2. `/databricks-sql-interview/` (T4)
    3. `/datalemur-karsilastirma/` (T4)
    4. `/fraud-analytics-sql/` (T4)
    5. `/google-sql-interview/` (T4)
    6. `/linkedin-sql-interview/` (T4)
    7. `/meta-sql-interview/` (T4)
    8. `/microsoft-sql-interview/` (T4)
  - C1's #588 carries its own 10-URL list for the founder. If both are
    sent, the cap and the 14-day cooldown decide; nothing should be sent
    twice.
- **Bing by hand: 0 of cap 10.**
  - No T1 page changed today.
  - Capital One changed on 12-06, not today, and the API submitter covers
    it (A3).
- **Status input.** The script read the 12-05 MCP snapshot.
  `gsc_index_status` has not changed since 11-30, so the GSC side is
  current. The Bing side is two days old. It only feeds the Bing list,
  which is empty either way.
- `docs/agent/index-queue.md` was regenerated for 12-07 → 12-13.

#### Open threads carried

- RED ends when the Bing ratio is under 1.3. F1 is easing at ~3 a day.
- Watch `in_index` against `code_2xx`. On 12-07 #488 is honoured; re-check
  on Thursday.
- The `bing_crawl_daily` 12-04 row is missing. If gaps repeat, they go to
  C1 (`scripts/bing/fetch.mjs`).
- `gsc-weekly` should run today, 14:00–17:00 UTC.
- A3 re-reads Thursday 12-10. A1 re-reads 12-18. F3 runs until #65's read
  on 12-12.
