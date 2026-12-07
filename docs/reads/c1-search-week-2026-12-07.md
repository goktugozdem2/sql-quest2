# C1 — the search week, 2026-12-07 (Monday)

Brief: `docs/agent/fleet/C1-search.md`. Loop: `SEO-loop.md`.

**Inputs:** S1 `seo-sentinel-2026-12.md` (12-05: Google GREEN, Bing RED
easing, amber A1 Revolut Google impressions, A2 Bing clicks);
`index-requests.json` (GSC 12-04, 12-05, 12-06); last run
`c1-search-week-2026-11-30.md` (#486, #487, #488, all merged 11-30). Data read
directly through the read-only MCP: `gsc_daily` (page slice for totals and
pages; query + page slice for per-query rows; never summed across),
`bing_site_daily`, `bing_stats` (page slice, weekly buckets ending on the
date), `bing_crawl_daily`, `gsc_index_status`. Google window: 28 days
11-08 → 12-05 (the table's last day).

**State: Google GREEN, Bing RED and easing (in_index 836 / sitemap 457 =
1.83; the line is 1.3).** No new page this week, per the brief.

## Organic clicks per week

| Week from | Google (page slice) | Bing (`bing_site_daily`) |
|---|---|---|
| 11-02 | 125 | 55 |
| 11-09 | 174 | 35 |
| 11-16 | 177 | 53 |
| 11-23 | 209 | 17 |
| 11-30 | **213 (6 days)** | 33 (5 days) |

- **Trailing 4 weeks: 773 Google + 138 Bing = 911** (last run 802 on the
  four weeks to 11-28, before the AI first opens it also added).
- Google is the best week on record and still a partial one. Impressions
  28,041 in 6 days; ~10,000 of the 28-day total is
  `/sql-rollup-interview-questions/` at 1.9 with 1 click (the AI-grounding
  shape; no action, as before).
- `bing_stats` weekly buckets: 30 (to 11-20) → **45 (to 11-27)**.

## Bing F1 — the root cause, easing

`bing_crawl_daily.blocked_by_robots`: 853 (11-25..11-27) → 850 (11-29) → 838
(11-30) → 822 (12-01..12-03) → **815 (12-05)**. Five falls in a week, the
first sustained ones since #138. `in_index` 857 → 836; `code_2xx` 465 → 549.
The traffic read's 12-12 test (below 800) is ~15 away. No code change; #65's
`/sql-exercises/` read stays on 12-12.

## The ranked list

| # | Item | Expected | Ease | Owner | Status |
|---|---|---|---|---|---|
| 1 | Bing F1: let `blocked_by_robots` age out | +15–25 first opens/wk if it holds | 5 | S1 | easing; 12-12 test |
| 2 | **Three blog snippets** (below) | +4–8 clicks/wk at the median | 4 | C1 | **shipped, this PR** |
| 3 | `/blog/row-number-vs-rank-vs-dense-rank/` (1,189 imp, 8.6, 0.17%) and `/blog/null-handling-mistakes/` (1,913, 11.5, 0.21%) | +3–6 clicks/wk | 3 | C1 | under the 11-20 claim, read 12-18; no second rewrite before it |
| 4 | Revolut amber (S1 A1) | — | — | S1 | Revolut requested 12-06; re-read 12-18 with #518 |
| 5 | `/datalemur-alternatives/` (554, 9.1, 0.72%), `/vs-sqlzoo/` (330, 7.8, 0.30%) | +1 click/wk | 3 | C1 | competitor-brand queries; see below |

### Shipped: three blog snippets

Pages at position 9.9–12.2 with searcher queries (not the AI-grounding
shape), CTR far below the site median at that position (0.75% at 7.4–9.9,
1.13% at 10.2–12.5, pages with ≥ 100 impressions), titles cut by Google:

| Page | Impr | Clicks | Pos | Top queries (query + page slice) | Old title |
|---|---|---|---|---|---|
| `/blog/left-join-vs-inner-join/` | 763 | 2 | 9.9 | "inner join vs left join" 113 @ 9.5; "left join vs inner join" 87 @ 9.0 | 86 chars |
| `/blog/is-null-vs-equals-null/` | 522 | 0 | 10.4 | "is null vs = null sql" 16 @ 6.0; "= null vs is null sql" 12 @ 5.8 | 73 |
| `/blog/sql-anti-join/` | 338 | 0 | 12.2 | "anti join sql" 22 @ 7.8; "sql anti join" 18 @ 8.5 | 81 |

New titles 66–69 characters, descriptions 159–167, each leading with the
searched words and stating only numbers the body runs. Ledger: "three blog
snippets that say the searched words" (read 2027-01-04).

### Ruled out

- **`/vs-datalemur/`** (5,967 imp, 6.3, 0.15%): the ledger closed it FLAT on
  11-19 ("navigational; no more title work"), and Bing's T2 claim MISSed the
  same way. Last week's "held to 12-06" item is dropped, not deferred.
- `/vs-sqlbolt/` (5,201, 6.3, 0.54%): #68's read on 12-17; hands off.
- `/datalemur-alternatives/`, `/vs-sqlzoo/`: the same competitor-brand shape
  that read FLAT/MISS twice; not worth a title on this evidence.
- No new-page case: Bing is RED, and every ≥ 150-impression query lands on a
  page that answers it.

## Index status

`gsc_index_status`: 445 of 445 "Submitted and indexed", last checked
**11-30** — the Monday inspection has not written today, so the 12 Stripe-set
question pages (sitemap 457) still have no row.

## FOUNDER: URLs to request in GSC (next batch, after 12-07 11:08 UTC)

None of these has a GSC request in the last 14 days (`index-requests.json`).
Company pages first (orchestrator 11-28), then the queue's order:

1. https://sqlquest.app/blog/revolut-data-analyst-sql-screen/ (changed 12-04; last request 11-23; Revolut amber)
2. https://sqlquest.app/meta-sql-interview/
3. https://sqlquest.app/google-sql-interview/
4. https://sqlquest.app/databricks-sql-interview/
5. https://sqlquest.app/microsoft-sql-interview/
6. https://sqlquest.app/linkedin-sql-interview/
7. https://sqlquest.app/nvidia-sql-interview/
8. https://sqlquest.app/openai-sql-interview/
9. https://sqlquest.app/tiktok-sql-interview/
10. https://sqlquest.app/uber-sql-interview/

Not on it: the three rewritten posts (requested 11-30 / 12-01, free from
12-14 / 12-15; this PR adds them to `index-tiers.json` `pending`, gated on
the new titles being live); Amazon (free 12-08); Stripe, Revolut, Capital
One, `/vs-sqlbolt/`, `/challenges/advanced/` (requested 12-06).
