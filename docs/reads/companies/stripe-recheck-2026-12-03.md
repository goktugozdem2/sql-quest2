# Stripe — source re-check, 2026-12-03 (C5)

The dossier `stripe.md` (R1, 2026-11-22) stands. This file records the re-read
of every source the page now cites, made on **2026-12-03** before the page
became sourced (B6 routing item S6, `competitors-2026-11-30.md` §8).

**How:** Apify `web-fetch` (HTTP 200 on all seven). The cloud session's own
fetcher could not resolve prachub.com, interviewquery.com or aced.io, so
nothing here comes from a search snippet.

| key on the page | dossier id | URL | date the page shows | interview date the page states | re-read 2026-12-03 |
|---|---|---|---|---|---|
| prachub-etl-st | S1 | prachub.com/interview-experiences/stripe-data-scientist-interview-experience-sql-etl-case-study-under-time-pressure | Published Aug 25, 2026 | Oct 2025 | 200 |
| prachub-takehome-st | S2 | prachub.com/interview-experiences/stripe-data-scientist-interview-experience-phone-screen-then-a-three-question-take-home-under-a-week | Published Aug 25, 2026 | Oct 2025 | 200 |
| prachub-onsite-st | S3 | prachub.com/interview-experiences/stripe-data-scientist-interview-experience-rejected-for-not-detailed-enough-after-a-full-onsite-loop | Published Aug 25, 2026 | Oct 2025 | 200 |
| prachub-terrific-st | S4 | prachub.com/interview-experiences/stripe-data-scientist-interview-experience-the-interviewer-kept-calling-it-terrific-then-came-the-rejection | Published Aug 25, 2026 | Nov 2025 | 200 |
| aced-st | S6 | aced.io/blog/stripe-interview-process | "Last updated 2 months ago" | — (prep guide) | 200 |
| iq-da-st | S8 | interviewquery.com/interview-guides/stripe-data-analyst | "Updated 13 days ago (Nov 20, 2026)"; 13 candidate reports | report "Data Analyst · Interviewed Q4 2026" | 200 |
| iq-ds-st | S9 | interviewquery.com/interview-guides/stripe-data-scientist | "Updated 11 days ago (Nov 22, 2026)"; 14 candidate reports | reports "Data Scientist · Interviewed Q4 2026" | 200 |

The interview dates above are the dates each page states for the interview.
The publish dates are listed separately and are never used as an interview
date.

## What each row on the page rests on (short quotes, as read today)

- **Live SQL in the data loops.** S1: "It was a Zoom video interview, and I
  wrote SQL code on the whiteboard." S3: "The SQL question itself was simple,
  but it was embedded inside a case". S8 (Q4 2026): "The second was Data
  Manipulation … 4 SQL and metrics questions".
- **First round.** S3: "The first round was with a hiring manager talking
  about whether my background was a fit." S4: "First I went through an HM
  interview. It went smoothly, thirty minutes, mostly about my background."
  S9: "One candidate put this round at 30-45 minutes and said it included no
  coding." S8: "The first was Experience & Goals, which was more of a
  conversation around my background".
- **The metric comes first.** S3: "80% of the time went into designing the
  metric and analyzing why the metric looked abnormal." S8: "the SQL itself
  wasnt really the difficult part. It was figuring out what metric actually
  makes sense for the business problem and explaining why."
- **Data-scientist take-home.** S2: "a one-week time limit", "three questions
  total", "the analysis could be done in SQL or Python", "The recommended time
  was not to exceed 4-6 hours". S3: "a take-home that was supposed to be under
  6 hours … predicting the target users of a product", and "a presentation
  round, where you present the results of your take-home". S4: the process HR
  sent: "HM interview - case study 45 mins - take home - final round & take
  home presentation". S6: "Data roles often include a take-home data analysis
  assignment before the on-site."
- **One analyst round, worded as one report.** S8 (Q4 2026): "Its a 45 min
  HackerRank interview, with about 25 mins for 4 SQL and metrics questions,
  followed by data intuition questions." The guide's synthesis now says other
  reports in its set also mention HackerRank, but we read only this one in
  full, so the page states it as one report, not as the format.
- **The debug block's frame.** S8 (Q4 2026), in its examples: "Join payments
  and disputes tables to identify merchants with the highest chargeback rates
  over the last 30 days."

## Still not on the page

- The SQL dialect: no source states it.
- S5 (body behind a sign-in), S7 (engineering-only, provenance unverified),
  S10 (data engineer), the "bug squash" round (Blind snippet only), and S11
  (the reconciliation round reported to us privately, n = 1).

## Changed since 2026-11-22

- S8's guide now synthesises 13 candidate reports (was read as one full
  report); its update date is Nov 20, 2026.
- S9's guide now states the no-coding first round in its own synthesis.
- Nothing contradicts a dossier row.
