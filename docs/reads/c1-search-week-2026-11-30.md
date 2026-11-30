# C1 — the search week, 2026-11-30 (Monday)

Brief: `docs/agent/fleet/C1-search.md`. Loop: `SEO-loop.md`.

**Inputs:**
- C8: `traffic-drop-2026-11-28.md` (≥ 90% of the drop is real; 60% is the
  Bing family through `/sql-exercises/`, 25% homepage brand demand, 11%
  `/best-sql-practice-sites/` at 6.5 → 8.3 on Google).
- `segment-profiles-2026-11-28.md`; `orchestrator-decisions.md` 2026-11-28
  (company pages first until 2027-01-15: Amazon / Stripe / Meta for depth,
  Revolut / Wise / Snowflake for first-run).
- S1: `seo-sentinel-2026-11.md` (run 5, 11-27: F1 RED goes to C1).
- No `weekly-seo-dashboard` read for today, so the data is read directly
  (read-only MCP): `gsc_daily` (page slice; query and query+page slices for
  the per-query rows, never summed across), `bing_site_daily`, `bing_stats`
  (page slice, weekly buckets to 11-27), `bing_crawl_daily`,
  `gsc_index_status`.
- Window: 28 days 11-01 → 11-28 for Google (the table's last day).

**State: RED (Bing index 856 / 445 sitemap = 1.92). Google GREEN.**
Under rule 1, no new page ships and the first item is the root cause.

## The number C1 is judged by: organic clicks per week

| Week from | Google | Bing | `ai:*` first opens (C8) |
|---|---|---|---|
| 11-02 | 125 | 55 | 16 |
| 11-09 | 174 | 35 | 12 |
| 11-16 | 177 | 53 | 7 |
| 11-23 | 168 (6 days) | 15 (5 days) | 12 (6 days) |

- **Trailing 4 weeks: 644 Google + 158 Bing + 47 AI = 849** (last run: 929
  on the four weeks to 11-22; most of the gap is the partial last week).
- Google impressions doubled in the week of 11-23 (8,935 → 17,920 in 6
  days). 4,222 of them are `/sql-rollup-interview-questions/` at position
  1.8 with 0 clicks: the "rollup interview questions" query, the
  AI-grounding shape (~840 a day, S1). Not a snippet problem; no action.
- `/vs-sqlbolt/` is working: 12 clicks in the 6 days to 11-28 against 21 in
  the whole month (#68's snippet, read 12-04/12-17). Hands off.

## Root cause first: Bing F1

`bing_crawl_daily`: `blocked_by_robots` 833 (11-22) → 853 (11-25, 11-26,
11-27) → **852 (11-28)**: flat for three days and the first fall since #138.
`in_index` 856, `code_2xx` 461. This reads as "Bing has the new robots.txt
and the counter ages out", but one point is not a trend.
- No code change. The traffic read's own 12-12 test stands: below 800 →
  the hypothesis holds; still rising on 12-12 → it is wrong.
- FOUNDER (S1's item, still open): Bing's robots.txt tester for `bingbot`
  on `https://sqlquest.app/app/?challenge=91&src=sql-exercises`. If it says
  "Blocked", ask Bing to re-fetch robots.txt.
- `/sql-exercises/` stays untouched until #65's 12-12 read.

## The ranked list (expected clicks a week × ease, 1–5)

| # | Item | Expected | Ease | Owner | Status | Ledger |
|---|---|---|---|---|---|---|
| 1 | Bing F1: wait for `blocked_by_robots` to age out; founder's robots tester | +15–25 first opens/wk in 4–8 wks if right | 5 (no code) | S1 + founder | open | #138's claim; traffic read's 12-12 test |
| 2 | **Company pages linked from the gaining Google pages** (CodeSignal post, `/challenges/aggregation/`, `/challenges/subqueries/` → Amazon, Stripe, Meta, Revolut, Wise) | +0–3 clicks/wk | 4 | C1 | **shipped, this run** | "Company pages linked from the gaining Google pages" (read 12-28) |
| 3 | **Stripe page states 35 (4/14/17); bank has 36 (4/14/18)** + a guard over every company page | ~0 clicks; correctness on a depth page | 5 | C1 | **shipped, #486** | "The Stripe page states its own set at the bank's size" (read 12-28) |
| 4 | `/best-sql-practice-sites/` refresh (Google 6.5 → 9.7 in Nov; 2,181 imp, 25 clk, 1.15%) | +5–10 first opens/wk if it regains 6.5 | 2 | C2 (page), G1 (panel) | handed over, per the traffic read's action 3 | C2 writes it with the change |
| 5 | `/vs-datalemur/` snippet (4,849 imp, position 6.5, **0.08%** CTR) | ~+6 clicks/wk at the median | 4 | C1 | held by rule 4 until **12-06** (#142, 11-22) | next run |
| 6 | `/blog/null-handling-mistakes/` (1,248 imp, 10.4, 0.40%) and `/blog/row-number-vs-rank-vs-dense-rank/` (466 imp, 8.3, 0.21%) | +1–2 clicks/wk each | 3 | C1 | #74 and #163 changed them; read their claims before a second rewrite | next run, after the reads |
| 7 | `/datalemur-alternatives/` (566 imp, 7.9, 0.88%; "datalemur" 226 imp at 9.1, "dataford alternatives" 46 at 1.0) | +1 click/wk | 3 | C1 | B6's competitor read (#484) lands first; facts only from it | after #484 |
| 8 | Index the 10 "unknown to Google" URLs (`gsc_index_status`, last inspected 11-23) | indexing, not clicks | 5 | S1 queue + founder | the inspector has not written since 11-23 (papercut) | — |

**Ruled out this week:**
- Company-page snippets. The targets rank 8–20 on 92–233 impressions; the
  constraint is rank, not CTR (Wise is 24.9% at 3.9, Revolut 13.4% at 8.0).
- `/sql-rollup-interview-questions/` and the `/questions/` pages showing
  for the rollup query: AI grounding, not a searcher (CLAUDE.md memory).
- `/learn-sql/`, `/practice-sql-no-setup/`: brand sitelinks.
- **No new-page case.** Every ≥ 150-impression query lands on a page that
  answers it. And the state is RED.

## FOUNDER: URLs to request indexing for

S1's queue (`scripts/index-queue.mjs`) owns the order. This run adds four
`pending` lines to `src/data/index-tiers.json`: `/stripe-sql-interview/`
(#486), `/challenges/aggregation/`, `/challenges/subqueries/` and
`/blog/capital-one-codesignal-data-analyst-assessment/` (this PR; each gated
on a live marker that only the new links carry). Cooldowns: Stripe was
requested 11-25 (free from 12-09); the CodeSignal post 11-30 00:05 UTC,
before this change (free from 12-14). The two topic pages have no request
on record.
