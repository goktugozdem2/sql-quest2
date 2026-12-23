# The company door — three reads (laptop, 2026-12-24)

Read-only Supabase MCP, 2026-12-23 ~21:30 UTC. People are
`COALESCE(aid, username)`. Out: every person the exclusion block of
`scripts/scorecard-weekly.sql` marks. Aggregates only.

## 1. Banner: "a company arrival gets a first question to press" (due 12-18)

First `app_opened` from a company page through search (`arrivalSrc`
`company:*` or `*-sql-interview`, `landingSrc` `search:*`).

| | people | opened ≤ 30 min | solved | plan click |
|---|---|---|---|---|
| Before, 10-16 → 11-19 | 147 | 73 (50%) | 42 (29%) | 4 |
| After, 11-20 → 12-18, `list` arm + not in the A/B | 64 | 50 (78%) | 23 (36%) | 1 |
| of which `list` | 31 | 21 | 11 | 1 |
| of which not in the A/B | 33 | 29 | 12 | 0 |

`company_banner` was the `openedFrom` of at least one open for 12 of the 50.
**MOVED:** both rates pass, "the banner opens most of them" does not.

## 2. M-02: "company pages name question 1 in the hero" (due 12-20)

Landing people on company pages (Capital One out) → `app_opened` within 1 h.

| | people | opened | share |
|---|---|---|---|
| Baseline as claimed, 10-08 → 11-22 | 1,290 | 247 | 19.1% |
| Same window, exclusion block applied | 465 | 181 | 38.9% |
| After, 11-23 → 12-20 | 355 | 126 | 35.5% |
| After, without Wise, Amazon, Monzo | 284 | 102 | 35.9% |

**UNREADABLE** (355 < 600). The claimed baseline counted crawlers, so the
35.5% must not be read as a rise from 19.1%.

## 3. `company_direct_v1` (interim)

| arm | people | solve ≤ 10 min | run ≤ 10 min | 3 solves ≤ 24 h | plan click | trial or paid |
|---|---|---|---|---|---|---|
| `direct` | 58 | 13 (22%) | 19 | 12 | 3 | 1 |
| `list` | 46 | 8 (17%) | 13 | 10 | 4 | 2 |

The harm check (60 per arm) and the verdict (120 per arm) are both ahead.

## The trap, again

Without the exclusion block the A/B reads 112 vs 92 people at 12.5% vs
12.0%, which looks like a harm check already passed and a flat result. Both
are crawler artefacts. `company_direct_split`'s SQL in metrics.md still
filters only `metadata.bot` and internal names: use the block.
