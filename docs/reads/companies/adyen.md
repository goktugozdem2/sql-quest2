# Adyen — SQL interview dossier

**Dossier date:** 2026-12-12 (R1, first dossier; R1 reopened for one run by
the founder's go in chat, 2026-12-12). **Refresh by:** 2027-02-10.
**Postings:** `adyen-postings-2026-12-12.md`.
**Page:** none yet. Earlier read: `docs/reads/company-research-2026-11-20.md`
(Adyen section, verdict DEFER: every concrete SQL fact was a Glassdoor or
Interview Query snippet). This run opens nine candidate accounts the 11-20
read could not reach.

## Demand

Not measured (no page, so `gsc_daily` is blind to it). Picked by the
founder's 2026-12-12 read: mid-size company pages rank top 3 (Revolut 1.7,
Wise 1.5, Stripe 2.9), giants do not. Adyen is B2B payments — the
2026-09-10 read measured B2B fintech pages (Ramp, Plaid) at about one click
a month; Stripe, also B2B, is the counter-example.

## Sources

Read 2026-12-12. WebFetch for web pages; plain curl GETs for the job board.
No Apify, no other fetcher.

| id | source | URL | publish date | interview date | first-hand? | fetched |
|---|---|---|---|---|---|---|
| A0 | careers.adyen.com — FAQs, "How we hire" | https://careers.adyen.com/faqs | none shown (© 2026) | — | first-party | 200 |
| A0b | Adyen's open data postings (Greenhouse board `adyen`, linked from careers.adyen.com vacancy pages), counts only | https://boards-api.greenhouse.io/v1/boards/adyen/jobs?content=true | updated 2026-12-08 | — | first-party | curl 200 — `adyen-postings-2026-12-12.md` |
| A1 | PracHub — Data Analyst, four rounds and an hour-long case | https://prachub.com/interview-experiences/adyen-data-analyst-interview-with-four-rounds-and-an-hour-long-case-study-26142 | 2026-12-03 ("reported Jun 2026") | not stated (about a month long) | retold: relayed from Interview Query, AI-anonymised | 200 |
| A2 | PracHub — Data Analyst, applied analytics and business fit | https://prachub.com/interview-experiences/adyen-data-analyst-interview-on-applied-analytics-and-business-fit-5030 | 2026-12-03 ("reported May 2026") | not stated | retold (IQ relay) | 200 |
| A3 | PracHub — Data Analyst (Amsterdam), SQL and Python HackerRank | https://prachub.com/interview-experiences/adyen-data-analyst-interview-with-a-sql-and-python-hackerrank-5031 | 2026-12-03 ("reported Mar 2026") | not stated | retold (IQ relay) | 200 |
| A4 | PracHub — Data Analyst, six rounds and a SQL + Python assessment | https://prachub.com/interview-experiences/adyen-data-analyst-interview-with-six-rounds-and-a-sql-and-python-assessment-12069 | 2026-12-04 ("reported Sep 2025") | not stated | retold (IQ relay) | 200 |
| A5 | PracHub — Data Engineer, live code review and system design | https://prachub.com/interview-experiences/adyen-data-engineer-interview-with-live-code-review-and-system-design-30115 | 2026-12-03 ("reported Aug 2026") | not stated (4–5 weeks) | retold (IQ relay) | 200 |
| A6 | PracHub — Data Engineer, recruiter phone screen → case take-home | https://prachub.com/interview-experiences/adyen-data-engineer-interview-starting-with-a-recruiter-phone-screen-13925 | 2026-12-03 ("reported Dec 2025") | not stated | retold (IQ relay) | 200 |
| A7 | PracHub — Data Engineer, light recruiter screen → HackerRank | https://prachub.com/interview-experiences/adyen-data-engineer-interview-with-a-light-recruiter-screen-2329 | 2026-12-04 ("reported Feb 2025") | not stated | retold (IQ relay) | 200 |
| A8 | PracHub — Data Scientist, take-home platform failure | https://prachub.com/interview-experiences/adyen-data-scientist-interview-with-a-take-home-platform-failure-31776 | 2026-12-03 ("reported Sep 2024") | not stated | retold (IQ relay) | 200 |
| A9 | PracHub — Reporting Specialist, technical assessment | https://prachub.com/interview-experiences/adyen-reporting-specialist-interview-with-a-technical-assessment-23467 | 2026-12-03 ("reported Sep 2026") | not stated | retold (IQ relay) | 200 |
| A10 | PracHub — Business Analyst, dataset analysis in person | https://prachub.com/interview-experiences/adyen-business-analyst-interview-on-dataset-analysis-and-business-context-18224 | 2026-12-03 ("reported May 2025") | not stated | retold (IQ relay) | 200 |
| L | PracHub Adyen list, pages 1–5 (85 stories; 9 data/reporting roles opened above, 4 BA titles) | https://prachub.com/interview-experiences?company=Adyen | Sep 2026 → Dec 2023 | — | list | 200 ×5 |

**Every candidate account here is one relay family** (Interview Query,
republished by PracHub 2026-12-03/04, AI-anonymised, "reported" month
only). Different candidates, one site. No first-hand dated account of an
Adyen data role was found.

**How confidence is counted (orchestrator review of #680, 2026-12-12):**
independent sources are first-party (A0 and A0b together = one) and the
relay family A1–A10 = one ("R"). So at most two independent sources exist
for any Adyen fact: nothing can be high this run, and a fact resting on
the relay alone is low.

**Not usable this run:** Glassdoor, letsdatascience (403 on 11-20) and
Interview Query (429 this run) not attempted. DataLemur's "9 Adyen SQL
Interview Questions (Updated 2025)" (200 on 12-12) has no candidate trail;
not used for a fact. The 11-20 snippet facts (HackerRank 2023, "3 SQL
questions … easy", Codility ~2019) stay unused.

## Format

| fact | sources | confidence |
|---|---|---|
| **Stages, all roles:** application review (reply within five business days) → recruiter screen → team interview → **skills assessment: a technical test or a case-study presentation, depending on the role** → leadership interview → final interview with a Management Board or Global Leadership member; the order may vary. | A0 | first-party, one undated page |
| **The process takes about a month.** | first-party (A0 "a little over a month" on average; A0b one posting: about four weeks), R (A1 close to a month, A5 4–5 weeks) — 2 independent | **medium** (was high) |
| Data Analyst: a SQL test, with Python, sits in the process. | R only (A1 an SQL test early on, A3 SQL + Python, A4 SQL + Python) — 3 of the 4 DA accounts (M includes 4 from one relay site); A2 describes conversations only | **low** (was medium–high) — **may not reach a page** |
| Its form: a timed HackerRank test of about 1.5–2 hours with no LLM help (A3) vs a take-home of "a few hours" (A4). | R (A3, A4) | **low** — do not state a platform or length |
| **A case round in analyst loops** (an hour-long case; a dataset analysed and presented in person; the role-dependent "case study presentation"). | first-party (A0), R (A1, A10; DE take-home case A6) — 2 independent | **medium** (was high) |
| Interviewers ask how Adyen's business works (business model, how its payments flow, "Adyen formula" values). | R only (A2, A4, A5, A9, A10) | **low** (was high) |
| The SQL test was described as basic / reasonable, not hard. | R (A3, A4) | low |
| Data Engineer: no SQL named — live code review (Python, PySpark, CI/CD), system design, a HackerRank test that was mostly PySpark, a payments case take-home. | R only (A5, A6, A7) | **low** (was high) |
| Data Scientist: HR → HM → a web-platform take-home. | A8 | low |
| Dialect. | No account names one. Postings (3 data roles): Spark 2, Airflow 2, Looker + Tableau 1, no warehouse named (A0b). | do not state |

## Topics reported

**None.** No opened account describes the SQL questions' content (A1, A3,
A4 give only "SQL test", "basic skills under time pressure", "reasonable").
M = 0 reports with topics. DataLemur's merchant-revenue questions have no
provenance and are not counted.

## Question shapes (paraphrased)

- **A6 (low, a case, not SQL):** a payments dataset from a four-party card
  model — find the routing decisions that cost more than they should and
  propose savings; presented to a panel.
- **A10 (low, a case):** a dataset handed over in the room; analyse it and
  present findings with the business context first.
- No SQL shape is sourced.

## Role variants

- **Data Analyst:** recruiter / HM → SQL + Python test → team and
  business-model conversations → leadership → senior leader (A1, A3, A4).
- **Data Engineer:** HR → live code review or HackerRank (PySpark, Python)
  → system design or a case take-home → leadership (A5, A6, A7).
- **Data Scientist:** one account, a take-home (A8).
- **Business Analyst / Reporting Specialist:** case with a dataset, or a
  technical assessment without stated SQL (A9, A10).

## Page decision

**(a) Enough for a SOURCED page: no** (changed 2026-12-12 after the
orchestrator's review: every candidate account is one relay site). What
is left above low: the first-party six stages and "technical test or
case-study presentation, depending on role" (A0); about a month (medium:
first-party + the relay); a case round (medium: first-party + the relay).
The SQL + Python test, the business-model questions and "DE names no SQL"
rest on the relay alone — low, off any page. A sourced page would only
restate Adyen's own FAQ and could say nothing about SQL.

**(b) SERP read, 2026-12-12** (WebSearch, US, "adyen sql interview
questions"): datalemur.com (dedicated, "9 Adyen SQL Interview Questions
(Updated 2025)", 200 on curl), glassdoor.* (many review and question
pages), letsdatascience.com (an Adyen problem set). **A specialist
SQL-interview site holds a dedicated page: yes, DataLemur.**
letsdatascience.com's Adyen set answered 403 to curl on 12-12 (not
opened); if it is a dedicated SQL page, this SERP has two and fails the
gate's "no more than one" (R1 brief 1.2.0) — check it before writing.

**(c) Verdict: WRITE PAGE (general, topic-tagged only)** — downgraded from
sourced on 2026-12-12 (orchestrator review). The page may quote Adyen's
own FAQ (stages, about a month) in its FAQ and practise tagged topics on
the payments-ledger dataset (charges with decline codes, disputes,
payouts), which fits Adyen's business honestly; it states no SQL format.
B2B plus a DataLemur page: expect Stripe's 2.9 at best. Lift to sourced
when one first-hand dated Adyen data-analyst account names the SQL test.
