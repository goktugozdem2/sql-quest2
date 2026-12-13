# AI visibility — 2026-12-05 (C2, laptop)

Lane C2, run of 2026-12-05 (UTC). The last C2 run was 2026-11-22/23 (#209, #237),
so this one is overdue by a week. G1's GEO read of 2026-12-02
(`docs/reads/geo-weekly-2026-12-02.md`) covers the prompt panel and the
search proxy. This read does not repeat that panel. It adds three things:
the `ai_landings_month` number, which pages assistants send people to, and
a dated check of how the open web describes SQL Quest.

Production was read only, through the Supabase MCP. The read used aggregates
only: no rows, no usernames, no aids.

## 1. Assistant-referred traffic

**`ai_landings_month` (metrics.md: people whose first `app_opened` carries
an `ai:*` `landingSrc`, any door, bots out) is 44 for the 30 days 11-05 → 12-04,
against 39 for 10-06 → 11-04.**

| window | people (first app open, `ai:*`) | ChatGPT | Gemini | door `home` |
|---|---|---|---|---|
| 30 d, 11-05 → 12-04 | **44** | 34 | 10 | 6 |
| previous 30 d, 10-06 → 11-04 | 39 | 32 | 6 | 4 |
| since the last C2 run, 11-22 → 12-04 (13 d) | **22** | 18 | 4 | 2 |
| the 13 d before, 11-09 → 11-21 | 16 | 12 | 4 | 3 |
| 7 d, 11-28 → 12-04 | 11 | 9 | 2 | 1 |
| prior 7 d, 11-21 → 11-27 | 12 | 10 | 2 | 1 |

On the wider definition G1 uses (any person with any `ai:*`-stamped event in
the window, landing-only visits included), the count is **97 in 30 d**. G1
had 99 on 12-02. It is 40 for 11-22 → 12-04 against 44 for the 13 days
before, and 23 in each of the last two 7-day windows. Two people so far on
12-05 (partial).

- **The trend is flat to slightly up.** At these counts, 22 against 16
  people is noise, not a trend.
- **Exclusions.** Every README rule was applied: bot stamps, bot viewports,
  internal usernames, `a2a2*` walk aids, GoogleOther/NotebookLM fetchers, the
  UTC landing crawler and `utc1280`. **None of the `ai:*` people matched one**,
  the same as G1 found on 12-02.
- **Perplexity 1, Claude 0 in 30 d. Copilot sends no `ai:*` stamp.** Copilot
  citations are a hand read (FOUNDER, below).

**Funnel of the 97 who landed from an assistant (30 d):** 44 opened the app,
12 ran a query, 10 solved, 5 saw the Pro modal, 1 clicked checkout, 0 paid or
started a trial.

### Where assistants send people (first `ai:*` landing page, 30 d, 97 people)

| page | people | ChatGPT | Gemini | opened the app | ran a query |
|---|---|---|---|---|---|
| `/` (home) | 20 | 18 | 1 | 10 | 2 |
| `/sql-exercises/` | 11 | 9 | 2 | 6 | 2 |
| `/sql-quiz/` | 7 | 7 | 0 | **1** | 0 |
| `/challenges/advanced/` | 4 | 4 | 0 | 1 | 0 |
| `/sql-practice-comparison/` | 3 | 0 | **3** | 1 | 0 |
| `/capital-one-sql-interview/` | 3 | 2 | 1 | **0** | 0 |
| `/snowflake-sql-interview/`, `/amazon-sql-interview/`, `/challenges/window-functions/`, `/sql-tutorial/`, `/turkce-sql-ogren/` | 3 each | | | | |
| `/best-sql-practice-sites/` | 2 | 0 | **2** | 1 | 1 |
| `/vs-sqlbolt/` | 2 | 0 | **2** | 0 | 0 |
| `/stratascratch-alternatives/`, `/datalemur-alternatives/` | 1 each | 1 | 0 | 0 | 0 |
| `/wise-sql-interview/` | 1 | 0 | 1 | 0 | 0 |
| 26 other pages (17 of them `/questions/<slug>/`) | 1–2 each | | | | |

What the table shows:
- **Gemini lands on comparison pages and ChatGPT does not.** 7 of Gemini's
  23 landers came in on `/sql-practice-comparison/`, `/best-sql-practice-sites/`
  or `/vs-sqlbolt/`. ChatGPT sent no one to any of the three; it sends people
  to `/`, `/sql-exercises/` and `/sql-quiz/`. These are the pages
  CLAUDE.md says assistants cite, and the citing assistant is Gemini, which
  is also the one that sent a payer. Only 2 of those 7 opened the app.
- **`/sql-quiz/` takes 7 ChatGPT landers, and 1 opened the app.** This is the
  weakest page → app step for assistant traffic. It is not a comparison page,
  so it is outside this lane's two changes. It is handed to C1/B1 (below).
- **Signed company sets:** Capital One 3 landers, 0 opened. Stripe and Revolut:
  0 assistant landers in 30 d. The Stripe set went live 12-04, so it is too
  early to read.

## 2. How SQL Quest is described: probes, 2026-12-05

### 2a. Chat-shaped Google queries per page (`gsc_daily`, [date,query,page], 28 d to the newest date)

"Chat-shaped" here means 7 or more words, or a question opener, or a
non-ASCII script. This is the brief's step-1 retrieval signal.

| page | chat queries | impressions | clicks | position | top queries |
|---|---|---|---|---|---|
| `/blog/sql-joins-explained/` | 25 | 67 | 0 | 15.8 | pasted quiz items ("when you add two tables to a query window…") |
| `/blog/sql-cte-tutorial/` | 21 | 54 | 0 | 39.4 | "what is cte in sql" |
| **`/vs-sqlbolt/`** | 19 | **118** | 1 | **5.2** | "how many lessons does sqlbolt have", "is sqlbolt free" |
| `/blog/left-join-vs-inner-join/` | 17 | 48 | 0 | 8.5 | "difference between inner join and left join" |
| `/sql-find-duplicates/` | 14 | 74 | 2 | 12.5 | "write a sql query to find duplicate rows" |
| **`/best-sql-practice-sites/`** | 8 | 25 | 0 | 16.5 | "best platform to practice sql for free", "best place to practice sql for interview" |
| `/vs-stratascratch/` | 6 | 24 | 0 | 5.3 | "is stratascratch free", "is stratascratch worth it" |
| `/vs-datalemur/` | 5 | 29 | 0 | 5.8 | "is datalemur free" |
| **`/sql-practice-comparison/`** | 4 | 5 | 1 | 9.6 | "is stratascratch worth it", "is datalemur good" |

The comparison pages pull "is X free / worth it" questions at positions
5–6. An assistant grounding on Google gets these pages for exactly those
turns. Every sentence on them is therefore a candidate answer, so it must
be true and dated.

### 2b. Open-web description (WebSearch, US, standard mode, 2026-12-05)

| query | SQL Quest in the results? | what the summary says |
|---|---|---|
| "best SQL practice sites for data analyst interviews 2026" | yes: `/best-sql-practice-sites/` **on `sql-quest2.vercel.app`** (title "Updated May 2026") | the summary names StrataScratch, DataLemur, LeetCode SQL 50, Interview Query, HackerRank, SQLBolt/SQLZoo/W3Schools. SQL Quest is not named |
| "SQL Quest sqlquest.app review" | yes, three own sources | "no independent reviews of sqlquest.app"; the facts are taken from the founder's dev.to post and the AlternativeTo listing (below), and it flags our own ranking page as promotional |
| "Stripe data analyst SQL interview practice questions" | **no** | DataLemur, Interview Query, Let's Data Science, Dataford, datainterview, Glassdoor, Blind |
| "Revolut data analyst SQL interview how to prepare" | **no** | Glassdoor, Interview Query, AmbitionBox, Scribd |
| "is sqlbolt free how many lessons" | no | "SQLBolt is free … its lesson count at 18": the same facts as our page, but taken from other sources |

**Exact quotes from the two off-site sources an assistant uses to describe
us (both fetched 2026-12-05):**
- dev.to, the founder's own post (shows "Posted on Apr 23 • Edited on
  Apr 23"): "126 SQL challenges spanning Easy → Hard." and "Free to start,
  Pro is $19/month for unlimited AI tutor and extra challenges."
  **Three facts are stale:** the bank is 335 ("300+"), Pro is $29/mo · $99/yr,
  and "unlimited" is never claimed (CLAUDE.md, pricing).
- AlternativeTo (added and last updated 2026-09-09): "250+ challenges from
  your first SELECT to interview-grade Hard problems"; pricing "One time
  purchase and / or subscription + free version with limited functionality".
  **Two facts are stale:** the bank is "300+", and the one-time (lifetime)
  plan was removed 2026-09-12.

So a "what is SQL Quest" answer built from the open web today gives a
$19 price, an "unlimited" tutor and a 126-challenge bank. In-repo,
`/llms.txt` is current: it gives 300+, $29/$99, the three signed sets with
"the first 3 free to try", and the timed mocks as Pro. The stale copies
are the off-site ones, and only the founder's accounts can edit them
(FOUNDER, below).

`sql-quest2.vercel.app` answers 301 → `sqlquest.app` (checked 2026-12-05 on
`/best-sql-practice-sites/`). The stale host in the result list is the index
lagging, the same as G1 found for #8 and #14.

### 2c. Facts on the comparison pages, against the dated reads

- **DataLemur** $15/mo · $60/yr · $300 lifetime: matches
  `docs/reads/competitors-2026-11-24.md` §1 ("no change").
- **StrataScratch** $24/mo · $139/yr · $289 lifetime "as listed 2026-11-22":
  matches `docs/reads/competitor-facts-2026-11-22.md`.
- **SQLBolt** free, 18 lessons, 53 tasks: matches
  `docs/reads/sqlbolt-2026-11-19.md`.
- **No price fact is stale.** Each of these reads is under 14 days old, so
  no new competitor read was needed this run.
- **Three unsourced sentences are not competitor facts but claims of
  ours.** They are the subject of the two changes below.

## 3. Two content changes, proposed and not implemented

The run rule allows an implemented change only if it is generator-driven
and source-only. `/sql-practice-comparison/`, `/best-sql-practice-sites/`
and `/vs-sqlbolt/` are hand-written: no `scripts/build-*` owns their body.
So both changes are proposals. Two pages also changed on 2026-12-04 (#549's
bank-count edit). Under the one-change-per-page-per-two-weeks rule, the
earliest date for either change is **2026-12-18**. Neither change adds a
page, so S1's Bing RED does not block them.

### Change 1: comparison pages say only true things about SQL Quest, and name the signed sets (`/sql-practice-comparison/` + `/best-sql-practice-sites/`)

- **Why:** Gemini, the payer-sending assistant, lands people here (5 of 23
  Gemini landers in 30 d across the two pages, 2 opened the app). Google
  ranks the pages for "is datalemur good / is stratascratch worth it" and
  "best place to practice sql for interview".
- **The edit:**
  1. `/sql-practice-comparison/` hero: replace "Five platforms cover most SQL
     learning and interview-prep traffic in 2026", an unsourced market claim,
     with the neutral form `/best-sql-practice-sites/` already uses: "This
     page compares five SQL practice sites: …".
  2. `/sql-practice-comparison/` SQL Quest card: delete "Free tier covers
     90% of most prep journeys." It is unsourced, and it contradicts the
     10-solve quota that `freeTierSentence` states.
  3. Both pages, SQL Quest's card and row: one sentence on the interview
     sets, with the wording taken from `llms.txt` (generated from the
     registry): "For Capital One, Revolut and Stripe: a set authored for
     that company (the first 3 free to try) and a timed mock screen (Pro)."
     The sentence makes no claim about competitors.
- **Guard:** add `/covers? \d{1,3}% of/i` and `/cover most .{0,40}traffic/i`
  to `FREQUENCY` (or a sibling list) in `tests/seo-consistency.test.js`.
  Deliberate break: restore sentence 2 and watch the test fail by name. The
  three-set sentence binds to the `llms.txt` registry wording, so a fourth
  signed company forces the update.
- **Claim (for the ledger when it ships):** `ai_landings_month`, door split.
  The comparison-page landers' open rate is 2 of 7 in 30 d. Target: ≥ 4 of
  the next ~8 open the app by 2027-01-15. Falsified if ≤ 2 of 8.
  Counts, not rates.

### Change 2: `/vs-sqlbolt/` loses its frequency claim

- **Why:** this is the comparison page with the most chat-shaped Google
  demand (19 queries, 118 impressions, position 5.2: "is sqlbolt free",
  "how many lessons does sqlbolt have"). Gemini sent 2 people in 30 d. The
  page already answers first, and correctly ("Is SQLBolt free? Yes…", 18
  lessons, 53 tasks, dated). Its hero, though, says the tutorial ends before
  window functions and CTEs, "the two things SQL interviews test most".
  That is an interview-frequency claim with no dated source (CLAUDE.md, SEO
  rules). The existing `FREQUENCY` guard misses it, because it matches
  "most-tested" and not "test most".
- **The edit:** end the sentence at "…ends before window functions and CTEs."
  If a reason is wanted, add one we can count: "where most of the Hard
  questions in our bank sit". Verify that count against `challengeMatchesSkill`
  before writing it.
- **Guard:** add `/interviews? (?:test|ask) most/i` to `FREQUENCY`. Deliberate
  break: the current hero fails it by name.
- **Claim:** none. This is a truth fix, not a lever. Read only that the
  position holds at ≤ 6 for the "is sqlbolt free" cluster in the 12-30 C2 run.

## Handed to other lanes (not C2 changes)

- **`/sql-quiz/` → app:** 7 ChatGPT landers in 30 d, 1 opened the app (C1/B1).
- **Off-site stale facts** (dev.to, AlternativeTo): C3 owns off-site work,
  but only the founder's accounts can edit them (FOUNDER).
- **The Stripe and Revolut sets have no assistant landers and no
  search-proxy presence** for "Stripe/Revolut data analyst SQL interview".
  G1's panel has the Revolut prompt (#9) and no Stripe prompt. G1 could add
  "how to prepare for a Stripe data analyst SQL interview" now that the set
  is live.

## FOUNDER

1. **Edit the dev.to post** ("I built a browser-only SQL practice tool…"):
   "126 SQL challenges" → "300+"; "Pro is $19/month for unlimited AI tutor
   and extra challenges" → "Pro is $29/month or $99/year: every challenge
   past the 10 free solves, the timed company mocks, and AI-tutor access
   without the free daily cap." This is the source a search summary quotes
   for our price today.
2. **Edit the AlternativeTo listing:** "250+" → "300+"; pricing → "Freemium
   (subscription)". The one-time plan ended 2026-09-12.
3. **Copilot's November citation count** (Bing Webmaster → AI Performance).
   It is still unread, and it is the same ask as G1's 12-02 monthly check.
