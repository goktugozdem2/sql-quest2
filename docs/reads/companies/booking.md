# Booking.com (Booking Holdings) — SQL interview dossier

**Dossier date:** 2026-12-12 (R1, first dossier; R1 reopened for one run by
the founder's go in chat, 2026-12-12). **Refresh by:** 2027-02-10.
**Postings:** `booking-postings-2026-12-12.md`.
**Page:** none. No earlier read beyond the 2026-11-22 demand check (no
interview-intent query; GSC is blind to a company we have no page for).

## Demand

Not measured. Picked by the founder's 2026-12-12 mid-size thesis (Revolut
1.7, Wise 1.5, Stripe 2.9 vs Amazon ~32–36). Booking is larger than the
fintech winners; whether it behaves like a mid-size SERP is what (b) below
reads.

## Sources

Read 2026-12-12. WebFetch for web pages; plain curl GETs for Booking's own
jobs feed (robots.txt `Allow: /`, crawl-delay 5 honoured). No Apify, no
other fetcher.

| id | source | URL | publish date | interview date | first-hand? | fetched |
|---|---|---|---|---|---|---|
| B0 | careers.booking.com — How we hire (stages, FAQ, interview tips) | https://careers.booking.com/how-we-hire/ | none shown (© 1996–2026) | — | first-party | 200 (two reads) |
| B0b | Booking's open data postings (jobs.booking.com JSON feed), counts only | https://jobs.booking.com/api/jobs?limit=100&page=1 | posted 2025-11-02 → 2026-12-04 | — | first-party | curl 200 ×2 — `booking-postings-2026-12-12.md` |
| B1 | PracHub — Data Analyst, one-week reply from HR | https://prachub.com/interview-experiences/booking-com-data-analyst-interview-with-a-one-week-reply-from-hr-14292 | 2026-12-03 ("reported Jan 2025") | not stated | retold: relayed from Interview Query, AI-anonymised | 200 |
| B2 | PracHub — Data Analyst, SQL optimisation | https://prachub.com/interview-experiences/booking-com-data-analyst-interview-with-sql-optimization-28937 | 2026-12-03 ("reported Jun 2024") | not stated | retold (IQ relay) | 200 |
| B3 | PracHub — Data Engineer, HR résumé screen → live coding | https://prachub.com/interview-experiences/booking-com-data-engineer-interview-starting-with-an-hr-r-sum-screen-14430 | 2026-12-03 ("reported Dec 2024") | not stated | retold (IQ relay) | 200 |
| B4 | PracHub — Data Engineer, role withdrawn | https://prachub.com/interview-experiences/booking-com-data-engineer-interview-for-a-role-that-was-withdrawn-32620 | 2026-12-03 ("reported May 2024") | not stated | retold (IQ relay) | 200 |
| B5 | PracHub — Business Analyst, rushed skills assessment | https://prachub.com/interview-experiences/booking-com-business-analyst-interview-with-a-rushed-skills-assessment-6409 | 2026-12-03 ("reported Apr 2026") | not stated | retold (IQ relay) | 200 |
| B8 | 4dayweek.io — Booking.com interview process | https://4dayweek.io/interview-process/booking-com | 2022-12-04, updated 2026-08-17 | — | prep guide, no sources | 200 |
| L | PracHub Booking.com list, pages 1–2 (33 stories: DA 2, DE 2, BA 3, ML engineer 1, the rest engineering / PM) | https://prachub.com/interview-experiences?company=Booking.com | Nov 2026 → Apr 2024 | — | list | 200 ×2 |

B1–B5 are one relay family (Interview Query via PracHub, 12-03). The two
data-analyst accounts were reported in June 2024 and January 2025 — the
newest analyst account is eleven months old. Not opened: two BA reports
(Jan 2025, Apr 2024; titles only).

**How confidence is counted (orchestrator review of #680, 2026-12-12):**
independent sources are first-party (B0, B0b), the relay family B1–B5 as
**one** ("R"), and the 4dayweek guide (B8) as one unsourced prep source.
No first-hand dated account exists, so a candidate-side fact resting on
the relay alone is low.

**Not usable this run:** Glassdoor (many Booking.com and Booking Holdings
reviews in the results; not attempted), Interview Query (429 this run).
DataLemur's "10 Booking.com SQL Interview Questions (Updated 2025)" (200 on
12-12) says Booking uses MySQL; it cites nothing, so the claim is not used.

## Format

| fact | sources | confidence |
|---|---|---|
| **Stages:** application (an AI reads the CV and ranks matching roles) → a first call → "Business": several rounds with the manager and team that may test technical expertise, by department and seniority → feedback, usually within a week. | B0 | first-party, one undated page |
| **3–6 weeks; some technical roles add technical tests and coding interviews**, which can make them slightly longer. A technical assessment is partly a communication exercise. | B0 (FAQ + tips) | first-party |
| Data Analyst: a SQL + Python assessment. | R only (B1, B2) — 2 of 2 DA accounts (M includes 2 from one relay site) | **low** (was medium), ageing (Jun 2024, Jan 2025) |
| Its platform: HackerRank, about five timed questions. | R (B2); B8 (a 75-minute HackerRank test for technical roles, engineering-shaped, no SQL) | low |
| A business case round in the DA loop (a Black Friday campaign; trust-and-safety / fraud scenarios). | R only (B1, B2) | **low** (was medium) |
| A take-home dataset, an Excel round (pivots, lookups), a SQL + Python technical round with query optimisation. | R (B2) | low |
| Business Analyst: a timed online skills assessment first. | R (B5; content not stated) | low |
| Data Engineer: live coding; SQL not named. | R only (B3, B4: a coding round; a recommender-system design prompt) | **low** (was medium) |
| Dialect. | No account names one. Postings (4 data roles): Snowflake 3, dbt 2, Spark 2, MySQL 1, SQL 3, Python 3 (B0b). | do not state |

## Topics reported

M = 2 DA accounts (B1, B2) (M includes 2 from one relay site):

- Data manipulation and analysis, unspecified — 1 of 2 (B1)
- Query optimisation — 1 of 2 (B2)
- Difficulty: "not overly complex, solid fundamentals" (B2)

## Question shapes (paraphrased)

- **B1 (low, a case):** design a Black Friday promotion for the platform —
  the strategy and the metrics that would show it worked.
- **B2 (low, a case):** fraud and trust-and-safety scenarios on bookings.
- No SQL shape is sourced. (A "hotel with the most child hotels" question
  appears only in a Glassdoor snippet; not opened, not used.)

## Role variants

- **Data Analyst:** background → case → SQL + Python assessment (B1); or
  HackerRank → take-home → technical → Excel → case → behavioural (B2).
- **Data Engineer:** HR → live coding / coding round → technical design
  (B3, B4).
- **Business Analyst:** timed assessment → recruiter (B5).
- Note: on 12 Dec 2026 the jobs feed lists 113 roles, 4 of them data roles
  and none titled data analyst (B0b).

## Page decision

**(a) Enough for a SOURCED page: no.** First-party lines exist (stages,
3–6 weeks, technical tests for some technical roles) but say nothing about
SQL. The SQL facts are two analyst accounts from one relay site — low
(re-rated 2026-12-12, relay family = one source) — from June 2024 and
January 2025; nothing from 2026 for an analyst role.

**(b) SERP read, 2026-12-12** (WebSearch, US, "booking.com sql interview
questions"): datalemur.com (dedicated, "10 Booking.com SQL Interview
Questions (Updated 2025)", 200 on curl), then glassdoor.* only — Booking.com
and Booking Holdings review pages across six country domains. **A
specialist SQL-interview site holds a dedicated page: yes, DataLemur**; no
other prep site in the results.

**(c) Verdict: WRITE PAGE (general, topic-tagged only).** One specialist
and a page of Glassdoor reviews is a thinner SERP than Robinhood's, and the
first-party process lines can sit in the FAQ; but the analyst SQL facts are
too old and too few for sourced format rows, and the bank has no bookings
or hotel table. Re-open as sourced when a 2026 analyst account appears.
