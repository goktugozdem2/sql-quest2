# Monzo — SQL interview dossier

**Dossier date:** 2026-11-30 (R1, weekly money-page run; first dossier — the
earlier read is the Monzo section of `docs/reads/company-research-2026-11-20.md`).
**Refresh by:** 2027-01-29.
**Page:** `/monzo-sql-interview/` (template entry `monzo` in
`src/data/company-interviews.js`; sourced from four Monzo blog posts:
`monzo-ds-2026`, `monzo-ae-2026`, `monzo-data-2022`, `monzo-joiner-2022`).

## Demand (gsc_daily page slice, read 2026-11-30)

28 days to 2026-11-28: page 24 impressions / 1 click / position 10.9. Small,
but the page now has a position (the 11-20 read had none to give).

## Sources

Read 2026-11-30 with WebFetch, except the Greenhouse postings (plain `curl`
of Monzo's public job-board API, `boards-api.greenhouse.io/v1/boards/monzo/jobs`).

| id | source | URL | date shown | type | read |
|---|---|---|---|---|---|
| M1 | Monzo blog — Interviewing for Data Science at Monzo | https://monzo.com/blog/interviewing-for-data-science-at-monzo | 2026-04-27 | first-party | 2026-11-30, re-read; unchanged |
| M2 | Monzo blog — Interviewing for Analytics Engineering at Monzo | https://monzo.com/blog/interviewing-for-analytics-engineering-at-monzo | 2026-05-25 | first-party | 2026-11-30, re-read; unchanged |
| M3 | Monzo blog — Data hiring at Monzo: the interview process | https://monzo.com/blog/2022/03/21/data-hiring-at-monzo | 2022-03-21 | first-party | 2026-11-30, re-read; now carries a notice that it "was accurate when we published it" |
| M4 | Monzo blog — Joining Monzo as a data scientist | https://monzo.com/blog/2022/05/18/joining-monzo-as-a-data-scientist | 2022-05-17 | first-party, first-person | carried from 2026-11-20, not re-read |
| M5 | Monzo blog — Interviewing for Machine Learning at Monzo | https://monzo.com/blog/interviewing-for-machine-learning-at-monzo | 2026-06-30 | first-party | 2026-11-30, **new** |
| M6 | Monzo blog — The ultimate guide on using AI to ace an interview at Monzo (two technical recruiters) | https://monzo.com/blog/the-ultimate-guide-on-using-ai-to-ace-an-interview-at-monzo | 2024-07-30 | first-party; linked from the live Staff Data Scientist and Credit Model Validation postings | 2026-11-30, **new** |
| M7 | Greenhouse — Monzo, Staff Data Scientist | https://job-boards.greenhouse.io/monzo/jobs/8232732 | first published 2026-09-30; updated 2026-11-03 | first-party posting | 2026-11-30, **new** |
| M8 | Greenhouse — Monzo, Lead Data Scientist | https://job-boards.greenhouse.io/monzo/jobs/6369658 | first published 2024-11-04; updated 2026-11-03 | first-party posting | 2026-11-30, **new** |
| M9 | Greenhouse — Monzo, Credit Model Validation Manager (Machine Learning & NPV Models) | https://job-boards.greenhouse.io/monzo/jobs/8023162 | first published 2026-06-23; updated 2026-11-03 | first-party posting | 2026-11-30, **new** |
| M10 | Greenhouse — Monzo, Lead Machine Learning Scientist (Search / FinCrime / Customer Operations / Business Banking; one template) | https://job-boards.greenhouse.io/monzo/jobs/8041029 | updated 2026-11-18 | first-party postings | 2026-11-30, **new** |

**Not usable this run.** Glassdoor: 403 on the one fetch (a UK Monzo
interview review), not retried. Interview Query (Monzo DS guide): 429.
Prepfully's Monzo Data Scientist bank: loads, says "1 to 10 of 253 results",
"submitted by recent Monzo Data Scientist candidates" and verified by Monzo
data scientists, but no question text renders, so nothing is used. PracHub
has one Monzo report (Backend Engineer, Jun 2025, off-role); aced.io has none.
Search snippets again describe a BigQuery take-home, "two datasets and basic
SQL questions" and a query-optimisation follow-up (Glassdoor) — **snippets
only, not used**.

Monzo's open roles on 2026-11-30 (58 on Greenhouse) include no Data Analyst,
Analytics Engineer or non-senior Data Scientist posting; the data postings
are Staff/Lead DS, Lead ML Scientist, Data Director and credit-model roles.

## Format

| fact | sources | confidence |
|---|---|---|
| **Data Science stages, live postings (Nov 2026):** recruiter call → initial call → technical assessment → final interviews (business fit/collaboration, case study, technical interview); "average process takes around 2–3 weeks". | M7, M8 | **first-party**; **new, not on the page** |
| Data Science stages, the blog (2026): recruiter 15 min → initial call 45 min (senior/lead DS) → technical screen "1 hour" → final interviews 2–3 h (case study + behavioural); leadership interview for senior/lead. | M1 | first-party (unchanged) |
| The SQL sits in the DS technical screen as a **take-home**: "clear, sensible SQL or Python" answering business questions, in the candidate's own time, not live; then a technical interview with a DS manager or lead on the submission. No time limit and no tool named. | M1 | first-party (unchanged) |
| Where the postings and the blog differ: the postings list the **technical interview inside the final interviews**; the blog puts it in the technical screen, right after the take-home. Both are Monzo's; say both or neither. | M1, M7, M8 | first-party, disagreeing |
| Analytics Engineering: recruiter 30 min → initial call 45 min → **take-home, 1 week** → case study 1 h → behavioural 1 h. Stack: dbt, BigQuery, Looker, SQL, some Python. | M2 | first-party (unchanged) |
| **AI rule:** "do not use AI live in the interview" (notes are fine); on take-home and live tasks, AI may "refine, not replace" your own work, be transparent, and check with the recruiter if unsure; tell the recruiter in advance about an AI note-taker. | M6 | **first-party**; **new, page-ready** |
| **Machine Learning Scientist roles have no SQL round:** recruiter 30 min → initial 45–60 min → ML solution design (60 min, "without the live coding") → product solution design (60 min) → behavioural (60 min) (+ project deep-dive at Staff+). The postings list the same loop. | M5, M10 | **first-party**; new |
| Monzo's data stack as its postings state it: "dbt and BigQuery SQL for our data modelling and warehousing", Google Cloud for analytics. Still **no source says the take-home is done in BigQuery.** | M9 (+ M2) | first-party for the stack; the take-home tool stays unsourced |
| Credit-model roles (one posting): up to four stages over Google Hangouts; a short case study shared in advance, discussed in the interview, no written submission. "Strong SQL and Python skills are essential." | M9 | first-party, one role, off the page's scope |
| 2022 data process: no time limit on the take-home, output usually a deck; finals are a case study ("don't focus on live coding") and business fit. The post now says it was accurate when published. | M3 | first-party, dated 2022 |

## Topics reported

No readable source lists SQL topics. Candidate-side topic counts: **0 readable
reports** (unchanged since 11-20). What Monzo names: turning a business
question into a metric and code (M1, M4), trade-offs and testing (M1),
experimentation and success metrics (M1), data modelling (M2).

## Question shapes (paraphrased)

Unchanged — task shapes from Monzo's own posts, no candidate question:
1. A plain-language data request → choose the metric → SQL or Python → present
   to a non-technical reader (M1).
2. Formulate a metric for a product area, compute it in SQL, chart it (M4).
3. Defend your submission in the follow-up: joins, filters, assumptions,
   checks (M1).
4. AE: model raw data into tables others query, pragmatically (M2).

## Role variants

- **Data Scientist:** take-home (SQL or Python) + review; case study; behavioural.
- **Analytics Engineer:** one-week take-home; 1 h case; 1 h behavioural. No
  open AE posting on 2026-11-30.
- **ML Scientist:** no SQL round (M5, M10) — new.
- **Credit model validation:** case discussed, nothing written (M9).

## What changed since the 2026-11-20 read

1. **First dossier** for Monzo; the four blog sources re-read and unchanged
   (M3 gained an "accurate when we published it" notice).
2. **Live postings give the current DS stage list** (Nov 2026) and a 2–3 week
   average — first-party, not on the page.
3. **Monzo's AI rule for interviews** (2024-07-30, linked from live postings)
   — first-party, page-ready, same kind of line as Wise's and Anthropic's.
4. **ML Scientist loops have no SQL round** — lets the page say which data
   roles meet SQL and which do not.
5. Still **no readable candidate report**: Glassdoor 403, Interview Query 429,
   Prepfully renders no text. The BigQuery take-home and the optimisation
   follow-up stay snippet-only and off the page.

## Ready for C1 / C5

- **Page-ready (first-party):** the AI rule (M6); the current DS stage list
  and "2–3 weeks" (M7, M8), worded as "Monzo's Data Science postings
  (November 2026)" next to the blog's version; "Machine Learning Scientist
  loops have no SQL round" (M5) as a scope line; "dbt and BigQuery SQL" as
  Monzo's stated stack (M9) — strengthens the Environment row without
  claiming the take-home's tool.
- **Not page-ready:** anything from Glassdoor or Prepfully; a take-home tool.
