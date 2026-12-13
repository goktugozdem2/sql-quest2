# Analytics — December 2026 (AN, daily)

One file a month; each run appends a dated section, newest last. Lane brief:
`docs/agent/fleet/AN-analytics.md`. Queries: `scripts/analytics/daily.sql`
(Query 1 `segment_funnel`, Query 2 the exclusion audit), read-only Supabase.
Aggregate counts only. Per-segment money (checkout clicks, trials,
purchases) stays off this public repo; money appears as site totals.

---

## 2026-12-10 — third read (the first since 11-24)

Windows end 2026-12-10 ~16:00 UTC. **28 days** = people who entered from
2026-11-12; **7 days** = people who entered from 2026-12-03. The lane did
not run between 11-25 and 12-09 (15 days without a section), so nothing
here is a day-over-day change; the comparison column is the 11-24 read,
whose 28-day window overlaps this one by 12 days.

Query 1 and 2 of `scripts/analytics/daily.sql`, plus every hand rule README
rule 2 lists that the script does not carry yet, added to `per` /
`hand_rules` for this run only (`daily.sql` is not changed in a docs PR,
rule 6b):

```sql
-- per:
bool_or(m->>'viewport' = 'desktop:1024x1024') AS vp1024,
bool_or(m->>'tz' = 'Europe/Istanbul' AND m->>'viewport' = 'mobile:375x812'
        AND created_at >= '2026-11-24 11:00+00' AND created_at < '2026-11-24 11:08+00') AS walk,
bool_or(event = 'landing_view' AND m->>'ua' ~ 'GoogleOther|Google-NotebookLM') AS gfetch,
-- hand_rules, after the four existing WHENs:
WHEN walk THEN 'walk_1124'
WHEN pid LIKE 'a2a2%' OR pid = '<the 11-26 walk aid, README rule 2>'
  OR pid LIKE '363dfb2b%' OR pid LIKE 'e5fcbad1a022%' THEN 'walk_aids'
WHEN vp1024 THEN 'vp1024'
WHEN gfetch AND NOT any_open THEN 'google_fetchers'
WHEN first_open_m->>'tz' = 'UTC' AND first_open_m->>'viewport' = 'desktop:1280x720'
     AND NOT any_landing THEN 'utc1280'
WHEN first_open_m IS NOT NULL AND COALESCE(first_open_m->>'landingSrc','') = ''
     AND first_open_m->>'tz' IN ('Asia/Shanghai','Asia/Hong_Kong','Asia/Singapore')
     AND NOT any_landing THEN 'cn_app'
WHEN first_open_m->>'landingSrc' ~ '^ref:(.+\.)?baidu\.com$' AND NOT any_landing THEN 'baidu_app'
WHEN first_open_m IS NOT NULL AND COALESCE(first_open_m->>'landingSrc','') = ''
     AND first_open_m->>'langs' = '1' AND NOT any_landing THEN 'app1lang'
```

"No `landing_view` ever" is read inside the 28-day window here, not over all
time. The LA / 1920x1080 pre-stamp shape of `human_visitors` is not applied
(its definition is in `scripts/scorecard-weekly.sql`, and it predates this
window).

### Site funnel

| Window | Landed | Opened app | First run | First solve | Signup | Pro modal | Checkout click | Paid (webhook) |
|---|---|---|---|---|---|---|---|---|
| 28 d | 1,460 | 748 (51.2%) | 348 (23.8%) | 263 (18.0%) | 85 | 124 | 21 | 9 |
| 7 d | 413 | 201 (48.7%) | 92 (22.3%) | 70 (16.9%) | 31 | 36 | 3 | 2 |

- Against 11-24 (1,286 → 657 → 226, 17.6%; 5 paid): landers +174, landed →
  first solve 18.0% against 17.6%. Flat on the rate, larger on the count.
- 7-day landed → first solve 16.9%, z −0.56 against the 28 days: flat.
- Paid in the 28-day cohort is 9 (5 on 11-24), 2 of them people who entered
  in the last 7 days. Site totals only; `paid` counts trial starts and
  purchases alike, so it is not revenue.

### Countries (proxy: IANA `tz` → country; PR #277 is still open, 0 of 1,460 people carry a real `country`)

| Country | 28 d landed | Opened | First solve | Rate | 7 d landed | 7 d solve | 7 d rate | z | Flag |
|---|---|---|---|---|---|---|---|---|---|
| IN | 416 | 256 (62%) | 89 | 21.4% | 123 | 24 | 19.5% | −0.51 | |
| US | 330 | 125 (38%) | 42 | 12.7% | 97 | 14 | 14.4% | +0.50 | |
| GB | 85 | 50 | 17 | 20.0% | 18 | 1 | 5.6% | −1.53 | n<30 (7 d) |
| (other zones) | 75 | 38 | 9 | 12.0% | 24 | 5 | 20.8% | +1.33 | n<30 (7 d) |
| TR | 50 | 27 | 10 | 20.0% | 10 | 1 | | | n<30 (7 d) |
| CA | 43 | 23 | 6 | 14.0% | 16 | 2 | | | n<30 (7 d) |
| DE | 37 | 14 | 12 | 32.4% | 8 | 1 | | | n<30 (7 d) |
| PL | 23 | 17 | 4 | 17.4% | | | | | n<30 |
| BR | 22 | 13 | 6 | 27.3% | | | | | n<30 |
| AU | 21 | 9 | 3 | 14.3% | | | | | n<30 |
| SG | 21 | 6 | 3 | 14.3% | | | | | n<30 |

No country moved by the rule (only IN and US have n7 ≥ 30; both inside one
standard error).

- India is 28% of landers and 34% of first solves; the US is 23% of landers
  and 16% of first solves. The gap is at the first step: 62% of Indian-zone
  landers open the app, 38% of US-zone landers do (61% / 39% on 11-24). In
  the last 7 days the US reads 43% (42 of 97) and India 52% (64 of 123).
  Without the real `country` this cannot be told from crawler residue in US
  zones; #277 is what settles it.
- Watch: GB, 7 days, 18 landed → 1 solve (n<30). HK 14 landed, 2 opened, 0
  ran (crawler-shaped, n<30).

### Devices (the window starts 11-12; landing rows before 11-22 have no viewport, so those people are banded by the landing `ua`)

| Device | Window | Landed | Opened | First run | First solve | Signup | Pro modal | Rate | z (7 vs 28) |
|---|---|---|---|---|---|---|---|---|---|
| desktop | 28 d | 1,185 | 657 (55%) | 326 | 248 | 84 | 119 | 20.9% | |
| mobile | 28 d | 252 | 80 (32%) | 17 | 12 | 1 | 5 | 4.8% | |
| tablet | 28 d | 22 | 11 | 5 | 3 | 0 | 0 | n<30 | |
| desktop | 7 d | 329 | 169 (51%) | 85 | 66 | 30 | 35 | 20.1% | −0.39 |
| mobile | 7 d | 74 | 28 (38%) | 4 | 2 | 1 | 1 | 2.7% | −0.83 |
| tablet | 7 d | 10 | 4 | 3 | 2 | 0 | 0 | n<30 | |

- **The device gap is 4.4×** (20.9% against 4.8%); it was 6.3× on 11-24
  (20.1% against 3.2%). Mobile's 28-day rate rose on 12 solvers (6 on
  11-24), and mobile is now 17% of landers (14% on 11-24).
- Where mobile loses people: landed → opened 32% (desktop 55%), then
  opened → first run **21% (17 of 80)** against desktop's 50% (326 of
  657). The second step is the one `mobileRunBar` was built for; this read
  does not split its arms, B1 / B5 own that read (12-21).
- The last 7 days are weaker on mobile after the open (28 opened → 4 ran →
  2 solved), z −0.83: no rule fires. Watch line.
- Desktop landed → opened is 51% in the 7 days against 55% over 28. Watch.

### Landing pages (28 days, top 20 by people; 7-day column where n ≥ 8)

Site median (10 pages with n ≥ 30, `(app only)` out): **24.9%** (19.8% on
11-24); CONVERTS needs ≥ 37.4%. DEAD needs ≥ 100 landers and 0 opens.

| # | Page | Landed | Opened | First run | First solve | Signup | Pro modal | Rate | 7 d (landed → solve) | Flag |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | / (home) | 189 | 107 | 69 | 48 | 16 | 27 | 25.4% | 48 → 10 | |
| 2 | /sql-exercises/ | 123 | 76 | 41 | 30 | 10 | 15 | 24.4% | 36 → 7 | |
| 3 | /blog/capital-one-codesignal-data-analyst-assessment/ | 70 | 9 | 2 | 1 | 0 | 2 | 1.4% | 14 → 0 | |
| 4 | /challenges/cte/ | 56 | 47 | 22 | 15 | 5 | 7 | 26.8% | 20 → 6 | |
| 5 | /wise-sql-interview/ | 55 | 33 | 17 | 15 | 5 | 10 | 27.3% | | |
| 6 | /best-sql-practice-sites/ | 50 | 14 | 5 | 4 | 2 | 2 | 8.0% | 10 → 1 | |
| 7 | /vs-sqlbolt/ | 47 | 11 | 5 | 5 | 2 | 1 | 10.6% | 20 → 3 | |
| 8 | /challenges/window-functions/ | 41 | 23 | 12 | 8 | 1 | 2 | 19.5% | 11 → 1 | |
| 9 | /snowflake-sql-interview/ | 39 | 30 | 17 | 12 | 4 | 9 | 30.8% | 15 → 4 | |
| 10 | /challenges/aggregation/ | 33 | 27 | 17 | 10 | 2 | 3 | 30.3% | 10 → 5 | |
| 11 | /shopify-sql-interview/ | 25 | 16 | 3 | 3 | 1 | 0 | 12.0% | 8 → 1 | n<30 |
| 12 | /challenges/subqueries/ | 24 | 22 | 8 | 6 | 3 | 3 | 25.0% | 8 → 3 | n<30 |
| 13 | /challenges/ | 24 | 20 | 13 | 12 | 3 | 2 | 50.0% | 8 → 4 | n<30 |
| 14 | /sql-practice-comparison/ | 18 | 5 | 1 | 1 | 0 | 1 | 5.6% | | n<30 |
| 15 | /vs-datalemur/ | 18 | 4 | 3 | 3 | 3 | 1 | 16.7% | | n<30 |
| 16 | /stripe-sql-interview/ | 17 | 8 | 4 | 4 | 3 | 1 | 23.5% | | n<30 |
| 17 | /sql-quiz/ | 16 | 3 | 2 | 1 | 0 | 0 | 6.3% | | n<30 |
| 18 | /blog/sql-for-fraud-analytics/ | 16 | 3 | 0 | 0 | 0 | 0 | 0% | | n<30 |
| 19 | /revolut-sql-interview/ | 16 | 10 | 4 | 4 | 0 | 1 | 25.0% | | n<30 |
| 20 | /capital-one-sql-interview/ | 15 | 6 | 2 | 2 | 1 | 1 | 13.3% | | n<30 |
| — | (app only) | 102 | 102 | 18 | 14 | 3 | 9 | 13.7% | 27 → 3 | |

(`/sql-query-explainer/` ties rank 20 at 15 landed: 1 opened, 1 solved.)

- **No page CONVERTS.** The best page with n ≥ 30 is
  `/snowflake-sql-interview/` at 30.8% (1.24 × the median), then
  `/challenges/aggregation/` at 30.3%.
- **The 11-23 CONVERTS signal has lapsed.** `/challenges/window-functions/`
  is at 19.5% (8 of 41), below the median; it was 38.9% (14 of 36) on
  11-24. In the last 7 days 11 landed, 2 opened the app, 1 solved. The
  page did not get the extra people the signal asked for (36 → 41), so the
  fall is the rate, on a small n: the earlier hit may have been noise. The
  `signals.md` row of 11-23 stays (rows are not deleted); anyone picking
  that bet should read this line first.
- **Worst with n ≥ 30:** the Capital One CodeSignal blog guide, 1.4% (1 of
  70); 9 opened the app. Third read in a row at the bottom (4.1% on 11-24).
  No rule covers it (it has app opens, and it is under 100 landers); the
  action sits with C5 (`content_funnel`). The Capital One page itself is 15
  landed → 2 solved (n<30).
- The comparison pages hold their shape: `/best-sql-practice-sites/` 8.0%,
  `/vs-sqlbolt/` 10.6% (n 21 → 47 since 11-24). They land readers, not
  practisers (the 11-23 verdict row says the same).
- `/sql-exercises/` fell from the first door to the second: 123 landers
  against 194 on 11-24, at an unchanged rate (24.4% / 24.2%). Search is
  S1 / C1's read; here it is only the people count.
- No DEAD page: no page has ≥ 100 landers and 0 opens (the only two pages
  over 100 are the home page and `/sql-exercises/`).

### Signals raised

**None.** No CONVERTS, no DEAD, no MOVED. `docs/agent/signals.md` is not
changed by this run.

### Exclusion audit (Query 2 with the added rules; browsers with any event, 28 days)

| Bucket | Browsers | First seen in the 7 days | Ran a query | Solved |
|---|---|---|---|---|
| kept | 2,164 | 561 | 350 | 265 |
| rule 2 stamps and internal accounts | 1,307 | 526 | 1 | 1 |
| Asia/Shanghai scroll reader | 651 | 127 | 0 | 0 |
| Google's unstamped fetchers (`GoogleOther`, NotebookLM) | 361 | 0 | 0 | 0 |
| `app1lang` | 345 | 6 | 1 | 1 |
| UTC landing crawler | 315 | 72 | 0 | 0 |
| `langs = 2` no-landing group | 220 | 102 | 5 | 3 |
| `topic1lang` | 206 | 2 | 2 | 1 |
| `cn_app` | 95 | 0 | 0 | 0 |
| walk aids (A2's `a2a2…`, the 11-26 random aid, the founder's two) | 88 | 42 | 28 | 24 |
| `baidu_app` | 6 | 6 | 0 | 0 |
| founder's walk guests, 11-24 | 2 | 0 | 2 | 2 |
| `desktop:1024x1024` crawler | 1 | 0 | 0 | 0 |

A browser that matches both a stamp and a hand rule is counted under the
stamp here (on 11-24 the hand rule came first), so the hand-rule rows are
what the stamps still miss.

- **The stamps are taking over.** Rule 2 stamps went 453 → 1,307, 526 of
  them first seen in the last 7 days; `topic1lang` and `app1lang` have 2
  and 6 unstamped newcomers in the 7 days (288 and 95 on 11-24), the Google
  fetchers and `cn_app` 0. Those four hand rules are close to retirable
  once their old rows leave the window.
- **Still growing unstamped (lines for C8 / B2):** the `langs = 2`
  no-landing group, 102 new browsers in the 7 days against 38 in the 7 days
  to 11-24; the UTC landing crawler, 315 (192 on 11-24), 72 new; the
  Asia/Shanghai scroll reader, 127 new. `baidu_app` is new since 11-24 (6,
  all in the 7 days; C8 found it on 12-08).
- The `langs = 2` rule costs 5 runs / 3 solves in 28 days, the most of any
  hand rule: as it grows, so does the number of real people it may hide.
- 38% of the browsers with any event in the 28 days pass every filter
  (2,164 of 5,761; the buckets do not overlap).

### Vercel hand-read

Not done: 12-10 is a Thursday, and the Monday reads of 11-30 and 12-07 were
never taken (no run on either day). Next due Monday 12-14; it needs the
founder's browser or Claude in Chrome.
