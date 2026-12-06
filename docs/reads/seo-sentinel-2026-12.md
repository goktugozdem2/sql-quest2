# SEO sentinel (S1) — December 2026

One file a month (brief: `docs/agent/fleet/S1-seo-sentinel.md`). November's
runs are in `seo-sentinel-2026-11.md`.

## Daily lines

| Date | State | Clicks G / B (7 d vs 7 d before) | Index : sitemap G / B | Note |
|---|---|---|---|---|
| 2026-12-05 | Google GREEN · Bing RED (standing, F1, easing) | 243 vs 187 / 25 vs 46 | 445 : 457 = 0.97 / 841 : 457 = 1.84 | no new anomaly; 2 amber watches (Revolut impressions, Bing clicks under the rule's floor) |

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
