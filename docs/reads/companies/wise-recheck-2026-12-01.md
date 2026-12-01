# Wise — source re-check for the sourced rows (Q1 item 9)

**Read:** 2026-12-01 (C5). **For:** PR #489, `SOURCED_FORMATS.wise`.
**Why:** A0 held #489 on 2026-11-30: Q1 item 9 needs every format row traced
to a fetched page that states it, with two sources re-fetched. The R1 dossier
(`wise.md`, read 2026-11-22) summarised; this file holds the quotes.

**How fetched:** the cloud network blocks every host below. All ten pages were
fetched through Apify web-fetch on 2026-12-01, HTTP 200. On wise.jobs the
`markdown`, `text` and `html` formats return only the blog carousel; the
`raw` format carries the full body, read up to the "Join us" footer. Every
quote is copied from the fetched text.

## Pages

| key | dossier id | URL | date on the page | body |
|---|---|---|---|---|
| wise-step2 | W1 | https://wise.jobs/step-2-interview | none | raw, full |
| wise-process | W2 | https://wise.jobs/interviews-and-application-process | none | raw, full |
| wise-case | W3 | https://wise.jobs/analytics-case-study | none | raw, full |
| wise-ai | W4 | https://wise.jobs/using-ai-in-our-wise-recruitment-process | none | raw, full |
| tw-pa-post | W7 | https://startup.jobs/product-analyst-transferwise-71219 | og:datePublished 2017-02-23; "This job is no longer available" | markdown, full |
| iq-da-wise | W9 | https://www.interviewquery.com/prep-guides/transferwise-data-analyst | published 2026-03-06, modified 2026-03-27 | markdown, full |
| dataford-da-wise | W11 | https://dataford.io/interview-guides/wise/data-analyst | updated 2026-10-08 | markdown, paywalled past the intro |
| dataford-pa-wise | W12 | https://dataford.io/interview-guides/wise/product-analyst | updated 2026-11-20 | markdown, paywalled past the intro |
| prachub-ds-wise | W13 | https://prachub.com/interview-guide/wise-data-scientist-interview-questions-guide-2026 | updated 2026-09-24 | markdown, full |
| ophyai-wise | W15 | https://ophyai.com/blog/company-guides/wise-interview-guide | updated 2026-10-09 | markdown, full |

## Quotes per row

One line per (row, source) the page cites. `tests/wise-sourced.test.js`
binds the rows' source lists to this table.

| row | key | quote |
|---|---|---|
| Stages (Wise's own words) | wise-step2 | "Your first touchpoint will be one of our friendly Recruiters. This will be a phone conversation where we will ask a few questions about your experience and motivations." · "Our interviews mostly take place over Zoom, however, some interviewers will request in-person interviews. If you'd prefer to come and meet our teams in person just ask your Recruiter" · "Depending on what role you have applied for, in some cases you might be asked to complete a case study, take home challenge or technical test. Your Recruiter will prepare you with all the information you need to know and share a detailed brief for you to follow." |
| Stages (Wise's own words) | wise-process | "This will be your first touch point with our team at Wise. You'll have a conversation with one of our friendly Recruiters to get to know you better." |
| The analytics case study | wise-case | "Important details: You have 7 days to complete this task." · "We recommend spending around 2 hours on it," · "and ask that you don't exceed a total of 3 hours." · "Ensure the data is free of nulls, duplicates, and outliers" · "Exploratory data analysis (EDA)" · "Create 2-3 clear visualisations" · "Keep in mind the audience, as technical and non-technical stakeholders may be reviewing your report" · "Prioritise recommendations based on impact, ease of implementation, and relevance to Wise's business context" · "Here is what we will be assessing:" "Analysis: Quality and depth of insights, as well as your technical approach" "Problem solving: Customer-centric recommendations with clear, well-reasoned methods" "Presentation and communication: …" · No SQL, Python, Excel or Tableau anywhere on the page; the closest line is "If coding is required, ensure your code is clean, well-commented". The page calls it a "Data Analyst take-home assignment for Wise". |
| After the case | wise-ai | "We will ask you to present your task or take us through a Q&A session in the following round to understand the "how" and "why" behind your approach." |
| After the case | tw-pa-post | "3. Case study (1-week take home)" · "4. Interview 1 (case study review)" |
| Using AI | wise-ai | "We encourage you to use AI tools for data analysis, rapid prototyping, or structuring your work." · "Be transparent about how you used AI to arrive at your solution." · "Submitting fully AI-generated work or using uncredited AI solutions for take-home assessments." (under "What's prohibited") · "Deploying live AI assistants/prompters during video interviews is prohibited." |
| What the SQL covers | dataford-da-wise | "Writing complex joins, window functions, and subqueries, as well as debugging inefficient or broken queries under live observation." · "Here is a slow-performing SQL query; identify the bottlenecks and rewrite it for optimal execution." · candidate-reported: "I was given an sql query and asked to say what problem was in the query" |
| What the SQL covers | dataford-pa-wise | "Expect complex joins, window functions, and optimization techniques." · "How would you structure a SQL query to identify drops in conversion rates during the onboarding funnel?" · "Optimize this SQL query for execution time." |
| What the SQL covers | prachub-ds-wise | "The working bar is usually window functions, correct deduplication, and joins that do not silently fan out rows, rather than obscure syntax." |
| What the SQL covers | tw-pa-post | "You'll need to be equally comfortable writing an ad hoc SQL query, wrangling data in a google sheet, or pulling data from a restful api." |
| The 30-minute call | tw-pa-post | "2. Phone interview (30min)" |
| The 30-minute call | ophyai-wise | "\| Recruiter screen \| Video call \| 30 minutes \| Week 1 \|" |

## What changed on the page, and why

- **Zoom.** The row said "on Zoom by default, in person if you ask". W1 says
  "mostly", and in person on request. Now: "Most interviews run on Zoom, and
  you can ask your recruiter to meet in person."
- **AI.** The row said "you may use AI on a take-home if you say so". W4 says
  AI is encouraged, "be transparent", and uncredited work is prohibited. Now
  in those terms.
- **Interview Query (W9) dropped.** Cited on "After the case" and "What the
  SQL covers"; the page states neither. It says candidates report "questions
  tied to the take home", not a presentation round, and names no joins,
  window functions, funnels or debugging in its body (only question titles).
- **SQL topics re-counted.** "Four guides … three of the four … funnel or
  cohort (two)" became three guides that name joins and window functions
  (W11, W12, W13); funnel only where a guide asks it as SQL (W12); debugging or
  optimising a given query in both Dataford guides. PracHub's funnel line is
  its own practice advice and OphyAI's is a metrics-round line, so neither
  counts.
- **The case row** now says "Data Analyst take-home" (the page's own words)
  and "technical and non-technical" readers instead of "a mixed audience".
- **W7's date.** The startup.jobs mirror carries og:datePublished 2017-02-23;
  the source line now says so instead of "no date shown".

## Not changed

No new fact. The "Not stated here" row stays: no fetched page names a
separate SQL test's tool, length or format for analysts. No page states a
30-minute SQL round; both 30-minute rounds are recruiter or phone screens.
