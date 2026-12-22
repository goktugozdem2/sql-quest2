# Amazon BIE technical screen — a candidate's report (2026-12-15)

**Source:** a SQL Quest member, by email to the founder on 2026-12-15, the
same day as the screen, with screenshots of their own answers in the
interview editor. **Name withheld.** This is the same person whose earlier
reports are in `amazon-bie-candidate-report-2026-10-21.md`. They agreed then
that their questions and insights could be shared as long as their name and
personal details stay out. The 12-15 email does not repeat that consent; we
apply the same terms. Nothing in this repository identifies them, and
nothing should.

This is one candidate's account of one round. Amazon has not verified it.
Pages cite it as "reported to us", never as Amazon's format.

## What they reported

- **Role:** Business Intelligence Engineer I, a finance-operations team.
- **SQL:** conditional aggregation. The input was an event log with one row
  per order and event (payment, shipped, delivered, each with a date). The
  output was one row per customer, with each event and its date in its own
  columns: a long-to-wide pivot of values, not counts.
- **SQL concept questions:** ROW_NUMBER vs RANK vs DENSE_RANK; UNION vs
  UNION ALL.
- **Python, no pandas:** clean a list holding None, blanks, zeros and
  repeats. Remove None and blanks, remove zeros, then remove duplicates
  while keeping the order.
- **Dashboard design:** a dashboard for a delivery-operations manager to
  track late deliveries (KPIs, charts).
- **Grading:** the interviewer said typos did not matter; they were checking
  whether the concepts were understood.
- **Next round:** the recruiter advised preparing behavioural answers in
  STAR form with quantified results.
- **Editor:** the same Amazon-branded web editor with a "Legacy mode" toggle
  as in the October report. Their screenshots do not show whether queries
  could be run.

## What we did with it

- The pivot shape was not in the bank. The bank had only the counting pivot,
  14 "Pivot: Order Status by Country" (`SUM(CASE … THEN 1 …)`). New card: 380
  "One Row per Order From an Event Log", on our own synthetic table
  `ecommerce.order_events`, tagged Amazon. It uses our wording and our data,
  and the card does not name the company. The data holds the slips a learner
  makes on this shape:
  - the CASE returns the event, not its time;
  - a case-sensitive comparison;
  - the last scan taken instead of the first;
  - inner self-joins that drop the orders that have not shipped or arrived.

  Each of these gives a different result from the pinned answer
  (`tests/challenge-380.test.js`).
- The ranking-function and UNION questions already have cards and concept
  warm-ups. The Python and dashboard parts are outside the bank's scope.

## What this does not support

- No claim about how often Amazon asks this, or that every BIE screen has a
  pivot question. It is one report.
- No claim about the outcome of this candidate's interview.
