# Monzo — source re-read, 2026-12-19 (C5)

Five monzo.com posts read for `/monzo-sql-interview/`: the four the page
already cites, plus M6 from the dossier (`monzo.md`, 2026-11-30), which the
page did not cite until today. The dossier stands; this file records what was
read today and what moved onto the page.

**How:** Apify `web-fetch`, HTTP 200 on all five, 2026-12-19 08:12–08:13 UTC.
A plain `curl` to monzo.com was refused by this session's network proxy (403),
as on 12-13.

| key on the page | dossier id | URL | date the post shows | read today |
|---|---|---|---|---|
| monzo-ds-2026 | M1 | monzo.com/blog/interviewing-for-data-science-at-monzo | "Published on: 27 April 2026" | 200, unchanged against the page's rows |
| monzo-ae-2026 | M2 | monzo.com/blog/interviewing-for-analytics-engineering-at-monzo | "Published on: 25 May 2026" | 200, unchanged |
| monzo-data-2022 | M3 | monzo.com/blog/2022/03/21/data-hiring-at-monzo | "Published on: 21 March 2022" | 200, unchanged |
| monzo-joiner-2022 | M4 | monzo.com/blog/2022/05/18/joining-monzo-as-a-data-scientist | "Published on: 17 May 2022" | 200, unchanged |
| monzo-ai-2024 | M6 | monzo.com/blog/the-ultimate-guide-on-using-ai-to-ace-an-interview-at-monzo | "Published on: 30 July 2024" | 200, **new on the page** |

## Short quotes, as read today

**monzo-ae-2026 (M2)**, the loop as listed:
- "Recruiter call (30 mins)", "Initial call (45 mins)", "Take-home task (1 week)",
  "Case study (1 hour)", "Behavioural interview (1 hour)".
- Take-home: "Strong submissions are clear, well-reasoned, and pragmatic—not
  over-engineered." What they look at: "How you structure your work", "How you
  think about modelling and trade-offs", "How you communicate your decisions".

**monzo-ai-2024 (M6)**, "Guidance on AI use for take home tasks, live tasks
and interviews":
- "If you follow the principle of using AI to refine and not replace your own
  work then you're doing it right".
- "You can always check with your recruiter if there's any specific guidance
  for the process you're in when it comes to the use of AI."
- "Having a few notes to support you is fine, but please do not use AI live in
  the interview."
- "If you plan to use AI tools, for example to take notes during the call,
  please raise this with your recruiter before the interview".

**monzo-ds-2026 (M1)**, checked against the page's rows: "Recruiter call - 15
minutes", "Initial call - 45 minutes", "Technical screen - 1 hour", "Final
interviews - 2-3 hours"; the screen has "A take-home coding task" and "A
technical interview"; "clear, sensible SQL or Python to answer business
questions using data". No time limit and no tool named.

**monzo-data-2022 (M3):** "We don't set a time limit"; output "usually something
like a slide deck or presentation"; "30 minute recruiter call".

**monzo-joiner-2022 (M4):** "an in-depth take-home test on metric formulation
(which included extensive SQL and data visualisation)"; "We use BigQuery and dbt".

## What moved onto the page

Two rows in "The Monzo SQL interview, as Monzo describes it" (data entry
`monzo` in `src/data/company-interviews.js`):
1. **Stages (Analytics Engineering, 2026)** from M2: the five stages with their
   lengths, and what the take-home is judged on. #707 (12-13) queued this row
   and could not fetch the post that day.
2. **AI in the take-home and the interview** from M6: refine, not replace; ask
   the recruiter; no AI live in the interview; raise an AI note-taker first.

The page's "Accessed" date moves from 20 Nov 2026 to 19 Dec 2026: every source
it cites was read today.

## Not used, and why

- The Data Science postings' stage list and "2–3 weeks" (dossier M7, M8):
  Greenhouse was not re-read today, so no posting row.
- ML Scientist loops with no SQL round (M5): not re-read today; a scope line
  for a role the page does not cover can wait.
- Anything candidate-side (Glassdoor, Prepfully, Interview Query): none readable
  on 11-30, not retried. No SQL topic or question is attributed to Monzo.
