# Live SQL mock interview — the 45-minute session kit

**Written** 2026-12-02 · **Run by** the founder, on a video call · **Status**
docs only: no code, no flag, no price, no Stripe object, no ledger edit.

**Why this exists.** On 2026-12-02 a learner (here: *the first participant*;
no name, email or username goes in the repo) accepted a free first session.
In her own words, paraphrased: knowing SQL and showing it in an interview are
different things. The hard parts are understanding a schema you have never
seen in the first few minutes, saying your thinking out loud, weighing
alternatives, and handling follow-ups under pressure. She also suggested,
speaking as a candidate in India, $15–20 a session, and packages.

**The offer, as the founder made it:** 45 minutes on video, a schema she has
not seen, SQL she cannot run, the follow-up questions an interviewer would
ask, and written notes afterwards. In return: her honest opinion of whether
it was worth the hour. **This is a test of a possible paid product, not a
sale.** Nothing in the session mentions Pro, a price or a discount unless
she brings it up.

Her four hard parts map onto the session and onto the rubric (§4):

| what she said is hard | where the session rehearses it | rubric row |
|---|---|---|
| an unfamiliar schema in the first minutes | the 5-minute schema walk (§2), and a trap in every schema | R1 |
| saying the thought process out loud | the founder asks for the plan before any SQL | R2, R4 |
| exploring alternatives | at least one follow-up per question asks "what else could it be / which version is right when" | R5 |
| follow-ups under pressure | 2–3 scripted follow-ups per question, asked only after she says "done" | R5, R6 |

Contents: §1 before the call · §2 the run sheet · §3 three company variants ·
§4 the rubric · §5 the notes template · §6 how to tell whether this is a
product · Appendix A fixtures · Appendix B reference solutions (collapsed) ·
Appendix C how the solutions were checked.

---

## 1. Before the call (15 minutes)

1. **Pick the variant from the company she names** (§3). Amazon (BIE or
   data analyst) → Variant A. Stripe → Variant B. Capital One data analyst →
   Variant C. Anyone else → the table at the end of §3.
2. **Make a share document** with only the variant's *Show this* block
   (schema + the three questions, one at a time — paste each question when
   you reach it, not all three up front). Never screen-share this file: its
   appendices hold the answers.
3. **Make a blank, editable document for her SQL** (a plain Google Doc or
   any shared text pad with no Run button). That is the "SQL she can't run".
4. **Open, on your side only:** the variant's *answer card* (what you say
   when she asks a clarifying question), the follow-ups, the rubric sheet
   (§4) and a timer.
5. **Ask once, at the start, for permission to take notes.** Do not record
   video or audio unless she says yes. No AI tools open on either side
   during the 45 minutes.
6. **After the call, not during it:** paste her queries into the fixture
   (Appendix A) and run them. That is how you score R3 honestly and how the
   notes can say "your query returned 476 where the right answer is 318"
   instead of "I think there was a bug".

---

## 2. The run sheet (45 minutes)

| min | segment | what the founder says | what the founder watches and writes down |
|---|---|---|---|
| 0–3 | **Setup** | "Thanks for doing this. Here's how it'll go: I'll show you a small schema you haven't seen, then three questions that get harder. You write SQL in this doc — you can't run it, which is how a lot of live rounds work. Talk me through what you're thinking; I'll answer questions about the data the way an interviewer would. After each question I'll ask a couple of follow-ups. The last five minutes are for feedback, and I'll send written notes within a day. Is it OK if I take notes?" Then: "Which role and which stage are you preparing for — and when is it?" | Company, role, stage, date (for the notes, not the repo). |
| 3–8 | **Schema walk** (5 min) | Share the schema. "Take a couple of minutes to read it. When you're ready, tell me in your own words what one row of each table is and how they connect." Then stay quiet. If she asks a question, answer from the answer card — only what was asked. | R1: did she name the grain of each table? the keys? did she notice the variant's schema trap (A: the two-column product key; B: retries and duplicate dispute events; C: several cards per customer, nullable `paid_amount`)? Count her questions. |
| 8–17 | **Q1** (warm-up, 9 min) | Paste Q1. Read it aloud, word for word. "Before you write anything, tell me what the result looks like — one row per what?" When she says done: 2 follow-ups. | R2: clarifying questions before writing (tally). R4: did the plan come before the SQL? Time to first line of SQL. |
| 17–28 | **Q2** (11 min) | Paste Q2, read it aloud. Same opener. Follow-ups after "done". | Same, plus R6: edge cases she raises unprompted (write each one down verbatim). |
| 28–39 | **Q3** (11 min) | Paste Q3, read it aloud. If she is at minute 35 without a full query: "Let's say you have five minutes. Write down the structure — the CTEs and what each returns — and we'll talk through the rest." Then the follow-ups. | R3 (provisional — confirm on the fixture later), R5: how she handles the follow-up that breaks her query. |
| 39–40 | **Buffer** | If time remains: the one follow-up you skipped. If behind: skip straight to the debrief. | — |
| 40–45 | **Debrief** (5 min) | (1) "Before I say anything: what would you do differently if this were the real thing?" (2 min, her first.) (2) "Two things I saw:" one strength and the one habit that cost the most, each with the moment it happened (2 min). (3) "Last thing — was this worth the hour for you? Honest answer, 'no' is useful." Write her answer down word for word. "I'll send the notes with three short questions at the bottom." | Her self-assessment (does it match yours?). Her verbatim worth-it answer. |

**Never, during the 45 minutes:**

- **Never give a hint that contains the answer.** Not the function name
  ("have you thought about DENSE_RANK?"), not the line ("look at your join
  on line 4"), not the trap ("what about NULLs?") while she is still writing.
  Edge-case questions are *follow-ups*: asked after she says "done", never as
  rescue.
- **Never run her SQL during the session**, and never say whether it would
  run or what it returns. If she asks "would this work?", answer: "Walk me
  through what it returns for one category" — that is what an interviewer
  would do.
- **Never type in her document.**
- **Never tell her "this is how Amazon / Stripe / Capital One does it."** Say
  what §3 lets you say, with "candidates report" where the dossier does.
- **Never answer a clarifying question she did not ask.** The answer card is
  for when she asks; its unasked items are R2's evidence.
- **Never fill silence for her.** Ten seconds of silence while she reads is
  normal in a real round.

**Allowed, neutral prompts** (use any time):

- "What does one row of your result represent?"
- "Talk me through what this returns for [one category / one merchant / one card]."
- "What would you check before handing this to the [ops lead / finance]?"
- "Are you happy with it, or is there anything you'd change?"

**If she is stuck for more than three minutes,** climb this ladder one rung
at a time and note which rung she needed (it goes in the notes, not in the
score as a failure):

1. "Say in plain words what the answer should look like — one row per what, which columns."
2. "What would your first step produce, if you wrote it as its own query?"
3. "Let's park this one and come back if there's time." (Move on. A real
   interviewer would.)

---

## 3. Three company variants

Each variant is a **fresh** schema and three **fresh** questions, written for
this kit. Shapes borrow from the app's datasets (the card ledger of
`finans_fraud`, the order tables of `ecommerce`), but no question, table or
answer comes from a Pro mock. Checked on 2026-12-02 against all 18 questions
of the two Capital One mocks in `src/data/mock-interviews.js`
(`capital-one-codesignal`, 14; the live-round practice mock, 4) and the
Revolut mock: no overlap in question, table or answer.

**What every variant may say about the real interview** comes from the
dated dossier lines quoted under it. Where the dossier has nothing, the kit
says the format is a **generic live analytics format**, and the founder says
so out loud.

### Variant A — Amazon BIE / data analyst style (retail orders and delivery)

**Why this format is plausible** — `docs/reads/companies/amazon.md`, dossier
dated 2026-11-30:

- "Three SQL problems in a ~60-minute round, each with follow-ups" —
  **high** (3 reports, 2026): the BIE round reported to us (Oct 2026), a
  Business Analyst screen (A5, PracHub, Jul 2026), a BIE phone screen (A6,
  PracHub, Aug 2026). This is why the session has three questions with
  follow-ups.
- "A shared editor where queries often cannot be run" — **medium** (Blind
  2025; the report to us). This is why she writes without running.
- Topics in candidate reports: joins and join semantics 5 of 5 (A6: a join
  only correct on **two columns**, Aug 2026 — Q1's product key is built on
  it); window functions / ranking 3 of 5 (Q3); grouped aggregates against a
  company average 2 of 5 (Q2); shares by segment 2 of 5 (Q3); edge cases and
  duplicates as follow-ups 2 of 5.
- "Data-visualisation questions sit beside the SQL in BIE rounds" —
  **high** (A4 Sep 2026, A6 Aug 2026, A7 Oct 2025, plus Amazon's own BIE
  competency list, A1). Hence follow-up A2-c.
- **Not sourced, so not said:** a 45-minute length (Amazon's own BIE page
  says the phone screen is 60 minutes with a senior leader and includes
  Leadership Principles questions — A1, first-party; this session is the
  SQL part only), and any SQL dialect ("not stated by any source").

What the founder may say: *"Candidates report three SQL problems in about an
hour, each with follow-ups, often in an editor where you can't run the
query. Amazon's own page says the BIE phone screen also has Leadership
Principles questions; today is the SQL part only."*

#### Show this (Variant A)

```
products     (asin, marketplace_id, category, launch_date)
             -- marketplace 1 = US, 3 = UK
orders       (order_id, customer_id, marketplace_id, order_date, status)
             -- status: 'shipped' | 'cancelled'. order_date 'YYYY-MM-DD'.
order_items  (order_id, asin, qty, unit_price)
             -- one row per product in an order
shipments    (order_id, asin, promised_date, delivered_date)
             -- one row per shipped order line; delivered_date NULL = not delivered
The data was extracted on 2026-11-05.
```

- **Q1.** What did each category sell in October 2026 — units and revenue?
- **Q2.** What share of October's order lines were delivered late, by
  category? Show only the categories that do worse than the business overall.
- **Q3.** For each category, which are the top two products by October
  revenue, and what share of the category's revenue does each one take?

#### Answer card (Variant A) — say only what she asks

| if she asks… | answer |
|---|---|
| Is `asin` unique in `products`? | No. The key is `(asin, marketplace_id)`; the same product can be listed in both marketplaces. |
| Which orders count? | Shipped only; cancelled orders are out. October by `order_date`. |
| Are prices in one currency? | No, each marketplace's own — "treat them as one currency for now." (It is follow-up A1-c.) |
| What counts as late? (Q2) | Delivered after the promised date, or not delivered and the promised date has passed. |
| What about lines not yet due on the extract date? | Leave them out of both sides. |
| "Overall" — how? | All due lines together, as one rate. |
| Ties in Q3? | "What would you do?" — let her choose and say why. The reference keeps ties. |
| Share of what? | Of the whole category's October revenue. |

#### Follow-ups (Variant A) — ask after she says "done"

**Q1**
- **a. Explain an anomaly.** "A colleague's query says Toys did 476 in
  October; finance says 318. What's the likely cause?" *Strong answer:* a
  join to `products` on `asin` alone duplicates every line whose product is
  listed in two marketplaces (B01, B03). On the fixture that query returns
  Toys 476 and Kitchen 354 against 318 and 257.
- **b. Change the grain.** "Now per marketplace and category, and show
  categories with no October sales as 0." *Strong answer:* start from the
  category list and LEFT JOIN the sales to it; COALESCE to 0 (Garden shows 0).
- **c. Add a business constraint.** "UK prices are in pounds. What changes?"
  *Strong answer:* a rates table by date, converted per order date before
  summing; never one rate for the month after summing.

**Q2**
- **a. NULLs.** "What does your query do with a line that was never
  delivered?" *Strong answer:* `delivered_date > promised_date` is NULL for
  it, so it silently counts as on time. On the fixture that makes Books 0%
  late instead of 50%, and the overall rate 33.3% instead of 50%.
- **b. Which benchmark.** "Someone computes 'overall' as the average of the
  three category rates. Which categories pass then?" *Strong answer:* the
  average of rates (47.2%) weights a 2-line category like a 6-line one; with
  it Books (50%) passes too. The right benchmark is all due lines together
  (50%), where only Toys passes — and Books at exactly 50% is the `>` vs
  `>=` question.
- **c. Visualisation (sourced for BIE, see above).** "What one chart would
  you show the ops lead, and what else goes on that page?" *Strong answer:*
  late rate by week with the line count beside it (a rate on 2 lines is
  noise), a split by marketplace, and the not-yet-delivered count.

**Q3**
- **a. Ties.** "Books has two products tied at 40. What does your query
  return, and what would RANK and ROW_NUMBER return?" *Strong answer:*
  DENSE_RANK keeps B05, B06 (rank 1) and B09 (rank 2); RANK skips to 3, so
  only the two tied rows; ROW_NUMBER keeps two rows and drops one tied
  product arbitrarily — say which one you want and why.
- **b. Order of operations.** "Is your share computed before or after you
  keep the top two?" *Strong answer:* before; a window SUM in the same step
  as the rank, then filter. Computed after the filter, the shares of the top
  two add up to 100% and mean nothing.
- **c. Performance.** "`order_items` has two billion rows. What would you
  change?" *Strong answer:* filter `orders` to the month first and join the
  items to that; a daily product-revenue table rebuilt incrementally; the
  window functions then run on thousands of rows, not billions.

### Variant B — Stripe style (payments, refunds, disputes)

**Why this format is plausible** — `docs/reads/companies/stripe.md`, dossier
dated 2026-11-22:

- "SQL is tested live in Data Scientist and Data Analyst loops" — **high**
  (S1 Oct 2025, S3 Oct 2025, S8 Q4 2026; two sites).
- "The SQL sits inside a metric / business question, and choosing the
  metric was the hard part" — **medium** (S3, S8). This is why Q2 is
  deliberately vague ("the worst dispute problem") and the answer card
  defines the metric only when she asks.
- Question shapes, one report each (S8): each day's approval and decline
  share from a payments table (Q1 borrows the shape); merchants ranked by
  chargeback rate over a recent window (Q2 borrows the shape).
- Reconciliation: one data-engineer report (S10, synthesis) and one private
  report (S11, **low**, never stated as a format fact). Used only as the
  discussion follow-up B3-c; the app's own card for it is challenge 330.
- **Not sourced, so not said:** the platform, the round length, the number
  of questions, the dialect. One report (S8) names a platform and a length;
  the dossier rates it **low**, so the founder does not repeat it.

What the founder may say: *"Candidate reports put live SQL in Stripe's data
loops, often inside a metric question where picking the metric is the hard
part. How long the round is and what tool it's in, I don't have a reliable
source for — so today is a generic 45-minute format."*

#### Show this (Variant B)

```
merchants (merchant_id, name, country, category)
charges   (charge_id, payment_intent_id, merchant_id, created_at, amount_usd,
           card_country, status)
          -- status: 'succeeded' | 'failed'. created_at is UTC.
refunds   (refund_id, charge_id, created_at, amount_usd)
          -- a charge can be refunded in several parts
disputes  (dispute_id, charge_id, created_at, reason, status)
          -- loaded from an event feed
```

- **Q1.** How is our authorization rate doing, day by day, from 2 to 4
  November 2026?
- **Q2.** Which merchants had the worst dispute problem on their October
  2026 charges? Rank them.
- **Q3.** Finance wants each merchant's net volume per month for September
  to November 2026 — successful charges minus refunds — and the merchants
  whose net volume fell two months in a row.

#### Answer card (Variant B)

| if she asks… | answer |
|---|---|
| What is a row of `charges`? What is `payment_intent_id`? | One attempt to charge a card. A payment intent is one purchase; a retry after a decline is a new charge on the same intent. |
| Authorization rate = ? (Q1) | Succeeded ÷ attempts, where each `charges` row is an attempt. UTC days. |
| Is `dispute_id` unique? | "It should be." (It is not: one event was loaded twice. Let her find it or not; follow-up B2-a.) |
| "Worst dispute problem" — measured how? (Q2) | Disputed successful charges ÷ successful charges, for charges created in October; any dispute so far counts. |
| Small merchants? | Only merchants with at least 3 successful October charges. (A real threshold would be far higher; the fixture is small.) |
| Ties in the rank? | Tied merchants share a rank. |
| Which month does a refund belong to? (Q3) | The month the refund happened. |
| A merchant with no activity in a month? | That month's net volume is 0. |
| "Fell two months in a row"? | October below September, and November below October. |

#### Follow-ups (Variant B)

**Q1**
- **a. Explain an anomaly.** "3 November drops to 50%. What would you check
  before telling anyone the rate fell?" *Strong answer:* retries — one
  payment can fail several times before it succeeds or is abandoned; group by
  `payment_intent_id`. On the fixture one payment at one merchant failed
  three times in two minutes; per payment, every day is 75%.
- **b. Change the grain.** "Write it per payment instead of per attempt."
  *Strong answer:* one row per `payment_intent_id`, success if any attempt
  succeeded, dated by its first attempt.
- **c. Boundaries.** "A colleague wrote `created_at BETWEEN '2026-11-02' AND
  '2026-11-04'`. What do they lose?" *Strong answer:* all of 4 November after
  midnight — a timestamp string on 4 November sorts after '2026-11-04'. Also:
  whose day — UTC or the merchant's local day?

**Q2**
- **a. Duplicate events.** "The dispute feed sometimes delivers the same
  dispute twice. Does your query survive it?" *Strong answer:* count disputed
  *charges* (DISTINCT), never joined rows. Joining the raw feed onto Kite
  Tickets' successful charges gives 3 disputes over 5 rows — 60% — where the
  answer is 2 of 4, 50%.
- **b. Time.** "Disputes arrive weeks after the charge — Pine Studio's
  October charge was disputed on 20 November. Count by charge date or by
  dispute date?" *Strong answer:* by charge date for a rate (each charge gets
  its own chance to be disputed), with the caveat that recent months are
  immature; by dispute date for this month's operational workload. Different
  questions, different numbers.
- **c. A business constraint.** "Risk cares about dollars, not counts. What
  changes?" *Strong answer:* disputed amount ÷ successful amount; one large
  disputed charge can reorder the ranking; keep the volume threshold.

**Q3**
- **a. A month with nothing in it.** "Orbit Gear had no successful charges
  in November. Does your query flag it?" *Strong answer:* only if the months
  are generated (merchants × months) and empty months are 0. Built from the
  charges alone, November has no row for Orbit Gear and only Harbor Coffee
  comes back; with the month list both do.
- **b. Fan-out.** "Someone joined refunds to charges and summed both
  columns. What happens to Kite Tickets' October?" *Strong answer:* the charge
  with two partial refunds is counted twice: 460 instead of 350. Aggregate
  each table on its own, then join the totals.
- **c. Alternatives (discussion only).** "Finance's payout ledger disagrees
  with this table. How would you find the records missing on either side?"
  *Strong answer:* check the key is unique on both sides first, then an
  anti-join in each direction (or a FULL OUTER JOIN and filter the
  one-sided rows), and compare amounts where both sides exist.

### Variant C — Capital One style (cards, statements, payments)

**Be plain with her about the format first.** `docs/reads/companies/capital-one.md`,
dossier dated 2026-11-22:

- The data-analyst screen, **as candidates report it**: a ~70-minute
  CodeSignal assessment — about 14 multiple-choice items on CSV data plus
  written SQL — **high** for the shape (Blind threads Dec 2021 – Jun 2025;
  CodeSignal's own help page describes its Data Analytics Assessment as 70
  minutes, 14 quiz + 1 coding question, V1 — the vendor page does not name
  Capital One).
- Capital One's own careers page describes a Power Day of job-fit,
  behavioural and case interviews (C1, first-party, generic, undated).
- **No opened source describes a live SQL interview for the data-analyst
  role.** So this variant is a **generic live analytics format on
  card-shaped data**. What it rehearses that the timed screen does not:
  explaining a number and defending it under follow-ups, which is what a
  case round asks for.
- Topics: joins, GROUP BY with aggregates, window functions — 4 of 4
  sources, **all prep guides that repeat each other** (the dossier's own
  caveat). Not a candidate-reported topic list.

What the founder may say: *"From what candidates report, Capital One's
analyst screen is a timed CodeSignal assessment — multiple choice on data
files plus written SQL — not a live interview. Today rehearses the part a
timed test can't: explaining your numbers and handling follow-ups, on
card data."* If she asks how to rehearse the timed part, answer the
question she asked; do not pitch.

#### Show this (Variant C)

```
customers  (customer_id, joined_date, state)
cards      (card_id, customer_id, product, opened_date, credit_limit)
           -- product: 'cashback' | 'travel' | 'secured'
card_txns  (txn_id, card_id, txn_ts, amount, merchant_category, status)
           -- status: 'posted' | 'reversed'
statements (card_id, statement_month, balance, min_due, paid_amount, due_date)
           -- one row per card per month the card had a statement ('YYYY-MM')
           -- paid_amount NULL = no payment received by the due date
```

- **Q1.** Of the cards we opened in Q3 2026, what share activated within
  30 days of opening — by product?
- **Q2.** Risk wants the customers who are running close to their limit:
  balance above 90% of the credit limit on at least two of the September to
  November 2026 statements.
- **Q3.** Collections wants every card that missed its minimum payment on
  two statements in a row, and the month that run started.

#### Answer card (Variant C)

| if she asks… | answer |
|---|---|
| Can a customer have more than one card? | Yes. |
| Q3 2026 = ? | Opened 1 July to 30 September 2026. |
| "Activated" = ? (Q1) | At least one **posted** (not reversed) transaction dated on or before the opening date plus 30 calendar days. |
| Per card or per customer? (Q2) | Per customer, across all their cards that had a statement that month: total balance ÷ total limit. |
| Did limits change? | "`credit_limit` is today's limit; there's no history table." (Follow-up C2-b.) |
| Above 90% — strictly? | Strictly above. |
| "Missed" = ? (Q3) | A minimum was due (`min_due > 0`) and the payment is missing or below it. |
| "In a row"? | Consecutive calendar months. A month with no statement breaks the run. |
| Which month if a card has two runs? | The first. |

#### Follow-ups (Variant C)

**Q1**
- **a. Edge case.** "Card 4's only purchase was reversed. Activated?"
  *Strong answer:* no — and say how the query guarantees it. The common slip
  (inner join, count rows, any status) reports secured cards at 2 of 2, 100%;
  the answer is 1 of 3. The inner join also drops card 5, which never
  transacted.
- **b. Explain an anomaly.** "Secured activates at 33% against travel at
  100%. Before blaming customers, what in the data could cause it?" *Strong
  answer:* what `opened_date` means (approval vs card in hand — a secured card
  may wait for its deposit), reversed transactions, and n = 3 cards.
- **c. Boundary.** "Card 2's first purchase came 30 days and 14 hours after
  opening. In or out?" *Strong answer:* in, by the calendar-day rule; a
  timestamp difference (`julianday(txn_ts) - julianday(opened_date) <= 30`)
  says out and drops cashback to 1 of 3. Name the rule, then write it.

**Q2**
- **a. Change the grain.** "Per card instead of per customer — who changes?"
  *Strong answer:* customer 101 enters — card 1 is above 90% on all three
  statements, but the customer's second card brings their total down. Which
  grain Risk wants is a question to ask, not to guess.
- **b. A business constraint.** "Customer 103's limit was raised in
  October. What's wrong with your query now?" *Strong answer:* every month is
  measured against today's limit; ask for a limit history table and join the
  limit in force on each statement date.
- **c. Boundary.** "`>` or `>=`?" *Strong answer:* customer 104 sits at
  exactly 90% in October; with `>=` they join the list.

**Q3**
- **a. NULLs.** "What does `paid_amount < min_due` return for a card that
  paid nothing?" *Strong answer:* NULL, so not counted as missed. A query
  built on that comparison alone returns **no cards at all** on the fixture;
  the answer is cards 1, 4 and 6.
- **b. A gap.** "Card 9 has no October statement. Are September and
  November 'in a row'?" *Strong answer:* no — LAG looks at the previous *row*,
  not the previous *month*; check that the previous row is the previous
  month. A query that treats a missing payment as missed but skips both the
  gap check and the `min_due > 0` condition also flags card 9 and card 5
  (a card with nothing due).
- **c. Running it for real.** "`statements` has 300 million rows and this
  runs every month. What would you change?" *Strong answer:* only the last
  two months are needed per card; an index or partition on
  `(card_id, statement_month)`; materialise each month's `missed` flag once.

### If she names another company

| company | what the dossier supports (date) | use |
|---|---|---|
| Revolut | A four-question SQL round on users / transactions / activity tables — **medium** (`revolut.md`, 2026-11-30); a case round follows — high | Variant B's schema; say "candidates report a four-question SQL round"; never use the Revolut Pro mock's questions. |
| Monzo | First-party: the DS SQL is a **take-home**, then a technical interview on the submission (`monzo.md`, 2026-11-30) | Variant B; rehearse defending a query already written — after each "done", she explains it as if it were her take-home. |
| Wise | First-party: an analyst **take-home case** (7 days, ~2 h, ≤ 3 h); no opened source describes a live SQL round (`wise.md`, 2026-11-22, re-checked 2026-12-01) | Say a live SQL round is not what Wise's own pages describe. Offer Variant B as generic practice. |
| anyone else | — | Variant A or B as a **generic live analytics format**, said as such. |

---

## 4. The rubric (score right after the call; R3 after running her SQL)

1 = not yet · 2 = with help · 3 = interview-ready · 4 = stands out.
Each anchor is something you can point to in your notes.

| row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **R1. Schema comprehension, first 5 minutes** | Starts writing without saying what a row is; mis-states a key. | Names the grain of one or two tables when asked. | Says unprompted what one row of each table is and how they join. | Also names the variant's trap before writing (A: the two-column key; B: retries or duplicate events; C: several cards per customer, nullable payment) and asks about it. |
| **R2. Clarifying questions** | None before writing, on any question. | Asks only after a neutral prompt. | 1–2 relevant questions per question (definition, window, ties, NULLs). | Asks the question that changes the answer (A: "late if never delivered?"; B: "per attempt or per payment?"; C: "per card or per customer?"), and states an assumption out loud when the answer card says "what would you do?". |
| **R3. Correctness** (on the fixture, after the call) | Wrong grain or wrong result on Q1. | Q1 right; Q2 or Q3 wrong in structure. | Q1 and Q2 right; Q3's structure right with one defect. | All three match the reference, or one cosmetic defect (rounding, column order). |
| **R4. Communicating the approach** | Writes in silence; explains only when asked. | Narrates syntax ("now I join…") rather than intent. | States the plan in a sentence or two before writing ("one row per category; first the due lines, then…"). | Plan, then a sanity check out loud ("these should add up to the October total"), and revises out loud when something doesn't fit. |
| **R5. Handling follow-ups** | Freezes, or rewrites from scratch. | Gets there with a neutral prompt. | Changes the query with one targeted edit. | Explains the trade-off and when each version is right (e.g., charge date vs dispute date). |
| **R6. Edge cases** (NULLs, ties, duplicates, boundaries) | None mentioned. | Handles them when a follow-up raises them. | Raises one unprompted. | Raises two or more unprompted and walks one row through her query to check ("for a line never delivered this gives NULL, so…"). |

Score sheet, one per session (kept privately; only the totals go to §6's
table):

```
Session P_ · date ____ · variant A/B/C · company/role/stage (private)
R1 _  R2 _ (tally of clarifying questions: Q1 _ Q2 _ Q3 _)  R3 _  R4 _  R5 _  R6 _   total __/24
Ladder rungs used: Q1 _ Q2 _ Q3 _
Edge cases she raised unprompted (verbatim):
Her self-assessment (verbatim):
Worth the hour? (verbatim):
```

---

## 5. The written notes (send within 24 hours)

The founder's email rules apply (CLAUDE.md, "Email voice"): the **subject
says the founder is writing**, the body says it was written by hand, the
sign-off is `Göktuğ` / `Founder, SQL Quest`, and there is no pitch and no
follow-up sequence.

```
Subject: From SQL Quest's founder — your mock interview notes

Hi <first name>,

Thanks for the hour. I'm writing these notes myself, from what I wrote down
during the session and from running your queries afterwards on the data
behind the schema.

What you did well
- <strength 1, with the moment: "In the first two minutes you said one row
  of order_items is one product in one order, and asked whether asin was
  unique — that question is the whole of Q1.">
- <strength 2, with the moment>

Two habits to change
1. <habit> — what I saw: <the moment>. Why it costs in an interview: <one
   sentence>. What to do instead: <one concrete behaviour, e.g. "before any
   SQL, say 'one row per ___' out loud">.
2. <habit> — same three parts.

Your queries on the data
- Q1: <matched the answer / returned X where the answer is Y, because …>
- Q2: <…>
- Q3: <…>

Three questions to practise next (in the app)
- <title> — <why: which habit it trains> — https://sqlquest.app/app/?challenge=<id>&src=live_mock_notes
- <title> — <why> — <link>
- <title> — <why> — <link>

Three short questions, if you have a minute — a one-line answer is plenty:
1. Was this worth the hour? Why or why not?
2. If it had cost money, would you have booked it — and what price would
   have felt fair for one session?
3. Would you want another one? Before which interview?

Göktuğ
Founder, SQL Quest
```

Ask question 2 **without naming a number**; she has already named $15–20 once,
and quoting it back anchors the answer.

**Picking the three questions.** Pick from the row that matches each habit;
real titles from `src/data/challenges.js` (difficulty in brackets). Under the
free quota a free account gets 10 challenge solves of any Easy or Medium
(`FREE_SOLVE_QUOTA`), then the unsolved rest is Pro; a Hard is Pro beyond
its preview. So prefer Easy and Medium, and say so if you pick a Hard. (A
browser first opened 2026-11-28 → 12-25 may sit in the quota holdout arm,
with no wall at all — `freeQuotaHoldout` in `src/data/feature-flags.js`.)

| habit seen | practise | why this one |
|---|---|---|
| A join that duplicates rows (fan-out, wrong grain) | 291 *Spend and Disputes Per Cardholder — Without the Fan-Out* [Medium] · 115 *Subquery in FROM (Derived Table)* [Medium] · 86 *Multi-CTE Revenue Pipeline* [Hard] | aggregate each table first, then join |
| Keys and join semantics (joining on part of a key, losing rows in an inner join) | 106 *LEFT JOIN: Keep Everyone* [Medium] · 34 *LEFT JOIN NULL Semantics: Inactive Customers* [Medium] · 124 *Inactive Customers by Tier* [Medium] | what each join keeps and drops |
| NULLs read as values (`NULL < x`, `COUNT(col)`) | 315 *Out-Earning the Boss: What COUNT Counts* [Medium] · 287 *Chargeback Reason Codes: Resolved and Still Open* [Easy] · 316 *Blank Is Not NULL: A Port Data-Quality Report* [Hard] | where NULL silently drops a row |
| Ties and ranking | 292 *Busiest Merchants, and What a Tie Does to the Rank* [Medium] · 160 *RANK vs DENSE_RANK Side-by-Side* [Medium] · 67 *RANK vs DENSE_RANK: Rating Gaps* [Hard] | choose the ranking function on purpose |
| The wrong benchmark (average of averages, group vs overall) | 131 *Above-Department-Average Earners* [Medium] · 33 *Above-Average Departments (Derived Table)* [Medium] · 171 *Salary vs Department Average (PARTITION BY)* [Medium] | which average the question means |
| Rates and metric definitions | 280 *Chargeback Rate Per Merchant* [Medium] · 305 *Card Decline Rate by Plan* [Hard] · 113 *Conditional Counting with CASE* [Medium] | numerator and denominator on the same rows |
| Consecutive periods and LAG | 282 *Month-over-Month Spend Growth by Category* [Medium] · 318 *Three-Day Login Streaks* [Hard] · 84 *Month-over-Month Revenue Growth* [Hard] | previous row vs previous period |
| Date windows and boundaries | 289 *The Ledger's First Week, Day by Day* [Easy] · 303 *Signup Cohort Activation Within 30 Days* [Medium] · 278 *Dormant Cards — No Transactions in the Last 14 Days* [Medium] | half-open ranges on timestamps |
| Finding what is missing (anti-join, reconciliation) | 290 *Cardholders Who Have Never Disputed a Charge* [Medium] · 74 *Anti-Join Pipeline: Unmatched Records* [Hard] · 330 *Reconcile Two Payment Partners' Reports* [Hard] | both directions, keys checked first |
| Share of a total | 293 *Each Merchant's Share of Its Category* [Medium] · 61 *Revenue Share by Category (Window %)* [Hard] | window SUM before the filter |
| Duplicate events | 41 *Find Duplicate Emails* [Medium] · 73 *Deduplicate Orders with ROW_NUMBER* [Hard] | count entities, not rows |

The communication habits (R2, R4) have no challenge; the practice is
behavioural — "say 'one row per ___' before writing", "say one assumption
out loud per question" — and the note says so in those words.

---

## 6. How to tell whether this is a product

### The claim (ledger-style; **not** in `docs/agent/ledger.md` yet)

> ### live SQL mock sessions with the founder: would anyone pay for one? (2026-12-02)
>
> - **Claimed** 2026-12-02 · **Docs only** (this kit) · **Read** when the
>   fifth free session's 14-day window closes; if fewer than five sessions
>   have run by 2027-01-31, read what exists then.
> - **Change.** A 45-minute live SQL mock on video, run by the founder from
>   `docs/plans/live-mock-session-kit.md`: an unseen schema, SQL that cannot
>   be run, scripted follow-ups, written notes within 24 hours. Free for the
>   first five people. No price shown, no Pro mention.
> - **Why.** The first participant (2026-12-02) named the gap the app does
>   not fill — reading a schema cold, thinking out loud, follow-ups under
>   pressure — and suggested $15–20 a session, and packages. Payers so far
>   are interview-shaped and decide on day one (`interview-pass-test-2026-11-25.md` §1).
> - **Metric** `live_mock_session` — **not in `docs/agent/metrics.md`**; a
>   verdict before it is registered is `UNDEFINED`. Proposed definition
>   below. Per person: (1) the worth-it answer (yes / no / unsure), (2) a
>   price named for one session (USD, or "would not pay"), (3) rebook intent
>   (asked for or accepted another session: yes / no), (4) distinct
>   challenges solved in the 14 days after the session vs the 14 days before.
> - **Baseline** none — no live session has run.
> - **Continue** (write a paid offer and bring it to the founder for a go)
>   if, of five: **≥ 3 say it was worth the hour, ≥ 3 name a price of $15 or
>   more, and ≥ 2 ask for another session.**
> - **Kill, stated before any data:** **≤ 1 of 5 would pay at any price, or
>   the median named price is under $10, or no one asks for a second
>   session** → stop offering sessions; keep the kit's questions and
>   follow-ups as app content (follow-ups after a solve), which is the part
>   that scales.
> - **Revise** (anything between): worth it but priced under $15, or worth it
>   with no rebook → test it as part of an existing paid plan (the annual
>   plan or the Interview Pass design), not as a standalone price.
> - **Practice echo** (reported, not part of the rule): people with more
>   distinct solves in the 14 days after than before. Fewer than three
>   participants with a known app account → `UNREADABLE` for this line.

### Reading it honestly

- **Stated price is a weak signal.** The sessions are free, the founder is
  in the room, and people are kind. The only strong signal is a *paid*
  second session. Offering one needs a payment link and the founder's written
  go (money rule); it is outside this PR. If three or more people ask to
  rebook, that is the moment to ask for it.
- **The founder's hour is the cost.** Prep 15 + call 45 + notes 30 ≈ 1.5
  hours a session. At $15–20 that is $10–13 an hour before fees, and it does
  not scale. For a sense of size: the regional price for India is $9 a month
  or $39 a year (`src/utils/regional-price.js`), so one $15–20 session costs
  more than two months of Pro there. A "yes" here is most useful as evidence
  for the Interview Pass or a package, not as a business on its own.
- **n = 5 is a direction, not a rate.** The rule above is written so that
  five people can decide it; no percentage from it goes on a page.
- **Keep participants out of other reads.** A participant's practice after
  a session is not the product's doing: list their usernames (privately) as
  exclusions for any read whose window holds their session — the
  free-quota holdout (read 2027-01-02) first.

### The proposed metric (to register in `metrics.md` before the claim lands)

- **Source.** The worth-it, price and rebook answers come from the founder
  (the debrief and the replies to the notes email), recorded the same day in
  his private sheet. Provenance in the verdict: "founder-reported", like
  `outreach_replies`. The repo holds only the anonymised table below.
- **Practice echo**, for a participant with an app account:

```sql
-- :username from the founder's private sheet; :session_at = session start (UTC)
SELECT
  count(DISTINCT CASE WHEN created_at >= :session_at - interval '14 days'
                       AND created_at <  :session_at
                      THEN ((metadata #>> '{}')::jsonb)->>'challengeId' END) AS solved_14d_before,
  count(DISTINCT CASE WHEN created_at >= :session_at
                       AND created_at <  :session_at + interval '14 days'
                      THEN ((metadata #>> '{}')::jsonb)->>'challengeId' END) AS solved_14d_after
FROM pro_events
WHERE username = :username
  AND event = 'challenge_solved';
```

  Links in the notes carry `src=live_mock_notes`, so a solve that came
  through the notes is visible as that arrival source.

### The record (anonymised; filled in as sessions happen)

| id | date | variant | rubric /24 | worth it | price named (USD) | rebook | solves 14d before → after |
|---|---|---|---|---|---|---|---|
| P1 | 2026-12-__ | | | | | | |
| P2 | | | | | | | |
| P3 | | | | | | | |
| P4 | | | | | | | |
| P5 | | | | | | | |

---

## Appendix A — the fixtures

Small on purpose: every trap in the follow-ups is present in a few rows, and
every number quoted in §3 comes from these rows. Load one with
`sqlite3 :memory: -cmd ".read a.sql"`.

<!-- check:A:fixture -->
```sql
CREATE TABLE products (
  asin           TEXT    NOT NULL,
  marketplace_id INTEGER NOT NULL,   -- 1 = US, 3 = UK
  category       TEXT    NOT NULL,
  launch_date    TEXT    NOT NULL,
  PRIMARY KEY (asin, marketplace_id)
);
CREATE TABLE orders (
  order_id       INTEGER PRIMARY KEY,
  customer_id    INTEGER NOT NULL,
  marketplace_id INTEGER NOT NULL,
  order_date     TEXT    NOT NULL,   -- 'YYYY-MM-DD'
  status         TEXT    NOT NULL    -- 'shipped' | 'cancelled'
);
CREATE TABLE order_items (
  order_id   INTEGER NOT NULL,
  asin       TEXT    NOT NULL,
  qty        INTEGER NOT NULL,
  unit_price REAL    NOT NULL,       -- in the marketplace's currency
  PRIMARY KEY (order_id, asin)
);
CREATE TABLE shipments (
  order_id       INTEGER NOT NULL,
  asin           TEXT    NOT NULL,
  promised_date  TEXT    NOT NULL,
  delivered_date TEXT,               -- NULL = not delivered yet
  PRIMARY KEY (order_id, asin)
);

INSERT INTO products VALUES
 ('B01',1,'Kitchen','2025-03-01'), ('B01',3,'Kitchen','2025-06-01'),
 ('B02',1,'Kitchen','2025-01-15'),
 ('B03',1,'Toys','2024-11-01'),    ('B03',3,'Toys','2025-02-01'),
 ('B04',1,'Toys','2025-08-01'),
 ('B08',1,'Toys','2026-05-01'),
 ('B05',1,'Books','2023-09-01'),
 ('B06',3,'Books','2024-04-01'),
 ('B09',1,'Books','2026-01-10'),
 ('B07',1,'Garden','2026-09-01');

INSERT INTO orders VALUES
 (1001,1,1,'2026-10-02','shipped'),
 (1002,2,1,'2026-10-05','shipped'),
 (1003,3,3,'2026-10-07','shipped'),
 (1004,1,1,'2026-10-12','cancelled'),
 (1005,4,1,'2026-10-15','shipped'),
 (1006,5,3,'2026-10-20','shipped'),
 (1007,2,1,'2026-10-28','shipped'),
 (1008,6,1,'2026-10-31','shipped'),
 (1009,3,1,'2026-11-01','shipped'),
 (1010,7,1,'2026-09-30','shipped');

INSERT INTO order_items VALUES
 (1001,'B01',2,25.00), (1001,'B03',1,40.00),
 (1002,'B02',1,80.00), (1002,'B05',3,10.00), (1002,'B08',2,40.00),
 (1003,'B01',1,22.00), (1003,'B06',2,20.00),
 (1004,'B04',5,20.00),
 (1005,'B03',2,40.00), (1005,'B04',1,20.00),
 (1006,'B03',1,38.00),
 (1007,'B01',1,25.00), (1007,'B04',3,20.00),
 (1008,'B05',1,10.00), (1008,'B02',1,80.00), (1008,'B09',1,30.00),
 (1009,'B02',1,80.00),
 (1010,'B05',1,10.00);

INSERT INTO shipments VALUES
 (1001,'B01','2026-10-05','2026-10-04'), (1001,'B03','2026-10-05','2026-10-07'),
 (1002,'B02','2026-10-08','2026-10-08'), (1002,'B05','2026-10-08','2026-10-08'),
 (1002,'B08','2026-10-08','2026-10-10'),
 (1003,'B01','2026-10-11','2026-10-10'), (1003,'B06','2026-10-11',NULL),
 (1005,'B03','2026-10-18','2026-10-18'), (1005,'B04','2026-10-18','2026-10-21'),
 (1006,'B03','2026-10-24','2026-10-23'),
 (1007,'B01','2026-11-01','2026-11-03'), (1007,'B04','2026-11-01',NULL),
 (1008,'B05','2026-11-06',NULL), (1008,'B02','2026-11-06',NULL), (1008,'B09','2026-11-06',NULL),
 (1009,'B02','2026-11-04','2026-11-04'),
 (1010,'B05','2026-10-03','2026-10-02');
```

<!-- check:B:fixture -->
```sql
CREATE TABLE merchants (
  merchant_id INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  country     TEXT NOT NULL,
  category    TEXT NOT NULL
);
CREATE TABLE charges (
  charge_id         TEXT PRIMARY KEY,
  payment_intent_id TEXT NOT NULL,    -- one purchase; a retry is a new charge on the same intent
  merchant_id       INTEGER NOT NULL,
  created_at        TEXT NOT NULL,    -- UTC, 'YYYY-MM-DDTHH:MM:SSZ'
  amount_usd        REAL NOT NULL,
  card_country      TEXT NOT NULL,
  status            TEXT NOT NULL     -- 'succeeded' | 'failed'
);
CREATE TABLE refunds (
  refund_id  TEXT PRIMARY KEY,
  charge_id  TEXT NOT NULL,           -- a charge can have several partial refunds
  created_at TEXT NOT NULL,
  amount_usd REAL NOT NULL
);
CREATE TABLE disputes (               -- loaded from an event feed; no key enforced
  dispute_id TEXT NOT NULL,
  charge_id  TEXT NOT NULL,
  created_at TEXT NOT NULL,
  reason     TEXT NOT NULL,
  status     TEXT NOT NULL            -- 'open' | 'won' | 'lost'
);

INSERT INTO merchants VALUES
 (1,'Harbor Coffee','US','food'),
 (2,'Kite Tickets','GB','events'),
 (3,'Cedar Apps','US','software'),
 (4,'Orbit Gear','DE','retail'),
 (5,'Pine Studio','IN','services');

INSERT INTO charges VALUES
 -- September
 ('ch_301','pi_301',1,'2026-09-10T10:00:00Z',120,'US','succeeded'),
 ('ch_302','pi_302',1,'2026-09-15T11:00:00Z',180,'US','succeeded'),
 ('ch_303','pi_303',2,'2026-09-12T09:30:00Z',200,'GB','succeeded'),
 ('ch_304','pi_304',3,'2026-09-20T15:00:00Z', 90,'US','succeeded'),
 ('ch_305','pi_305',5,'2026-09-25T08:00:00Z', 60,'IN','succeeded'),
 ('ch_306','pi_306',4,'2026-09-05T12:00:00Z', 80,'DE','succeeded'),
 -- October
 ('ch_201','pi_201',1,'2026-10-03T09:00:00Z', 50,'US','succeeded'),
 ('ch_202','pi_202',1,'2026-10-08T09:00:00Z', 60,'US','succeeded'),
 ('ch_203','pi_203',1,'2026-10-15T09:00:00Z', 40,'CA','succeeded'),
 ('ch_204','pi_204',1,'2026-10-22T09:00:00Z', 50,'US','succeeded'),
 ('ch_205','pi_205',2,'2026-10-02T18:00:00Z',100,'GB','succeeded'),
 ('ch_206','pi_206',2,'2026-10-09T18:00:00Z',100,'GB','succeeded'),
 ('ch_207','pi_207',2,'2026-10-16T18:00:00Z',150,'FR','succeeded'),
 ('ch_208','pi_208',2,'2026-10-23T18:00:00Z', 50,'GB','succeeded'),
 ('ch_209','pi_209',2,'2026-10-24T18:00:00Z', 70,'GB','failed'),
 ('ch_210','pi_210',3,'2026-10-05T07:00:00Z', 30,'US','succeeded'),
 ('ch_211','pi_211',3,'2026-10-12T07:00:00Z', 30,'US','succeeded'),
 ('ch_212','pi_212',3,'2026-10-19T07:00:00Z', 40,'US','succeeded'),
 ('ch_213','pi_213',4,'2026-10-06T13:00:00Z', 25,'DE','succeeded'),
 ('ch_214','pi_214',4,'2026-10-13T13:00:00Z', 25,'DE','succeeded'),
 ('ch_215','pi_215',5,'2026-10-07T06:00:00Z', 20,'IN','succeeded'),
 ('ch_216','pi_216',5,'2026-10-14T06:00:00Z', 30,'IN','succeeded'),
 ('ch_217','pi_217',5,'2026-10-21T06:00:00Z', 25,'IN','succeeded'),
 -- November
 ('ch_100','pi_100',3,'2026-11-01T23:59:00Z', 20,'US','succeeded'),
 ('ch_101','pi_a',  1,'2026-11-02T08:00:00Z', 40,'US','succeeded'),
 ('ch_102','pi_b',  2,'2026-11-02T09:00:00Z', 80,'GB','failed'),
 ('ch_103','pi_b',  2,'2026-11-02T09:01:00Z', 80,'GB','succeeded'),
 ('ch_104','pi_c',  3,'2026-11-02T12:00:00Z', 60,'US','succeeded'),
 ('ch_105','pi_d',  1,'2026-11-02T20:00:00Z', 30,'BR','failed'),
 ('ch_106','pi_e',  2,'2026-11-03T10:00:00Z',150,'GB','succeeded'),
 ('ch_107','pi_f',  4,'2026-11-03T11:00:00Z', 99,'DE','failed'),
 ('ch_108','pi_f',  4,'2026-11-03T11:01:00Z', 99,'DE','failed'),
 ('ch_109','pi_f',  4,'2026-11-03T11:02:00Z', 99,'DE','failed'),
 ('ch_110','pi_g',  1,'2026-11-03T14:00:00Z', 35,'US','succeeded'),
 ('ch_111','pi_h',  3,'2026-11-03T16:00:00Z', 70,'US','succeeded'),
 ('ch_112','pi_i',  1,'2026-11-04T07:00:00Z', 45,'US','succeeded'),
 ('ch_113','pi_j',  2,'2026-11-04T09:00:00Z',120,'GB','succeeded'),
 ('ch_114','pi_k',  5,'2026-11-04T11:00:00Z', 40,'IN','failed'),
 ('ch_115','pi_l',  3,'2026-11-04T23:30:00Z', 55,'US','succeeded'),
 ('ch_116','pi_m',  2,'2026-11-05T00:10:00Z', 30,'GB','succeeded');

INSERT INTO refunds VALUES
 ('re_1','ch_302','2026-10-02T10:00:00Z',80),
 ('re_2','ch_207','2026-10-20T10:00:00Z',50),
 ('re_3','ch_207','2026-11-03T10:00:00Z',40),
 ('re_4','ch_201','2026-11-10T10:00:00Z',50),
 ('re_5','ch_210','2026-10-25T10:00:00Z',30);

INSERT INTO disputes VALUES
 ('dp_4','ch_301','2026-10-03T12:00:00Z','fraudulent','lost'),
 ('dp_1','ch_202','2026-10-20T12:00:00Z','fraudulent','lost'),
 ('dp_2','ch_205','2026-10-25T12:00:00Z','product_not_received','open'),
 ('dp_3','ch_207','2026-10-28T12:00:00Z','fraudulent','open'),
 ('dp_3','ch_207','2026-10-28T12:00:00Z','fraudulent','open'),   -- the same event loaded twice
 ('dp_5','ch_214','2026-10-30T12:00:00Z','duplicate','open'),
 ('dp_6','ch_216','2026-11-20T12:00:00Z','fraudulent','open');
```

<!-- check:C:fixture -->
```sql
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  joined_date TEXT NOT NULL,
  state       TEXT NOT NULL
);
CREATE TABLE cards (
  card_id      INTEGER PRIMARY KEY,
  customer_id  INTEGER NOT NULL,     -- a customer can hold several cards
  product      TEXT    NOT NULL,     -- 'cashback' | 'travel' | 'secured'
  opened_date  TEXT    NOT NULL,
  credit_limit REAL    NOT NULL      -- today's limit, not history
);
CREATE TABLE card_txns (
  txn_id            INTEGER PRIMARY KEY,
  card_id           INTEGER NOT NULL,
  txn_ts            TEXT    NOT NULL,  -- 'YYYY-MM-DD HH:MM:SS'
  amount            REAL    NOT NULL,
  merchant_category TEXT    NOT NULL,
  status            TEXT    NOT NULL   -- 'posted' | 'reversed'
);
CREATE TABLE statements (
  card_id         INTEGER NOT NULL,
  statement_month TEXT    NOT NULL,  -- 'YYYY-MM'
  balance         REAL    NOT NULL,
  min_due         REAL    NOT NULL,
  paid_amount     REAL,              -- NULL = no payment received by the due date
  due_date        TEXT    NOT NULL,
  PRIMARY KEY (card_id, statement_month)
);

INSERT INTO customers VALUES
 (101,'2024-02-01','VA'), (102,'2026-07-20','TX'), (103,'2023-05-10','NY'),
 (104,'2026-08-10','GA'), (105,'2026-08-25','CA'), (106,'2026-09-15','IL'),
 (107,'2026-09-05','FL'), (108,'2026-03-01','WA');

INSERT INTO cards VALUES
 (1, 101,'cashback','2026-07-05', 5000),
 (2, 102,'cashback','2026-07-20', 3000),
 (3, 103,'travel',  '2026-08-01',10000),
 (4, 104,'secured', '2026-08-10',  500),
 (5, 105,'secured', '2026-08-25',  500),
 (6, 106,'cashback','2026-09-15', 2000),
 (7, 101,'travel',  '2026-09-30', 8000),
 (8, 107,'secured', '2026-09-05',  300),
 (9, 108,'cashback','2026-03-01', 4000),
 (10,103,'cashback','2025-11-01', 6000);

INSERT INTO card_txns VALUES
 (1, 1,'2026-07-10 12:00:00', 42.10,'grocery','posted'),
 (2, 2,'2026-08-25 09:00:00', 19.99,'dining','posted'),
 (3, 2,'2026-08-19 14:00:00', 64.00,'fuel','posted'),
 (4, 3,'2026-08-02 08:00:00',310.00,'airline','posted'),
 (5, 3,'2026-08-02 08:05:00', 45.00,'dining','posted'),
 (6, 4,'2026-08-12 17:00:00', 25.00,'grocery','reversed'),
 (7, 6,'2026-10-20 10:00:00', 80.00,'retail','posted'),
 (8, 7,'2026-10-15 19:00:00',120.00,'hotel','posted'),
 (9, 8,'2026-09-07 11:00:00', 15.00,'grocery','posted'),
 (10,9,'2026-08-01 13:00:00', 55.00,'fuel','posted'),
 (11,10,'2026-07-03 16:00:00', 72.00,'dining','posted');

INSERT INTO statements VALUES
 (1,'2026-09',4700,140,140,'2026-10-25'),
 (1,'2026-10',4800,145, 50,'2026-11-25'),
 (1,'2026-11',4900,150,NULL,'2026-12-25'),
 (2,'2026-09',2850, 85,NULL,'2026-10-25'),
 (2,'2026-10',1000, 30, 30,'2026-11-25'),
 (2,'2026-11',2900, 87,NULL,'2026-12-25'),
 (3,'2026-09',9500,285,9500,'2026-10-25'),
 (3,'2026-10',9800,294, 294,'2026-11-25'),
 (3,'2026-11',2000, 60,  60,'2026-12-25'),
 (10,'2026-09',5800,174,174,'2026-10-25'),
 (10,'2026-10',5900,177,  0,'2026-11-25'),
 (10,'2026-11',1000, 30, 30,'2026-12-25'),
 (4,'2026-09', 460, 25, 25,'2026-10-25'),
 (4,'2026-10', 450, 25,NULL,'2026-11-25'),
 (4,'2026-11', 400, 25, 10,'2026-12-25'),
 (5,'2026-09',   0,  0,NULL,'2026-10-25'),
 (5,'2026-10',   0,  0,NULL,'2026-11-25'),
 (5,'2026-11',   0,  0,NULL,'2026-12-25'),
 (6,'2026-10',1900, 57,NULL,'2026-11-25'),
 (6,'2026-11',1950, 58,NULL,'2026-12-25'),
 (7,'2026-10', 500, 15, 15,'2026-11-25'),
 (7,'2026-11',1000, 30, 30,'2026-12-25'),
 (8,'2026-09', 100, 25, 25,'2026-10-25'),
 (8,'2026-10', 290, 29,NULL,'2026-11-25'),
 (9,'2026-09',1000, 30,NULL,'2026-10-25'),
 (9,'2026-11',1100, 33,   5,'2026-12-25');
```

---

## Appendix B — reference solutions (collapsed; never on the shared screen)

Each solution is one correct answer, not the only one: a different query that
returns the same rows on the fixture, for the reasons the answer card gives,
is right. Below each, the rows it returns on the fixture, and the common
slips the follow-ups are built on, with what they return.

### Variant A

<details>
<summary>A1 — units and revenue by category, October 2026</summary>

<!-- check:A:A1 -->
```sql
SELECT p.category,
       SUM(oi.qty)                           AS units,
       ROUND(SUM(oi.qty * oi.unit_price), 2) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
JOIN products p     ON p.asin = oi.asin
                   AND p.marketplace_id = o.marketplace_id
WHERE o.status = 'shipped'
  AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
GROUP BY p.category
ORDER BY revenue DESC;
```

| category | units | revenue |
|---|---|---|
| Toys | 10 | 318 |
| Kitchen | 6 | 257 |
| Books | 7 | 110 |

Slip (follow-up A1-a): joining `products` on `asin` alone.

<!-- check:A:A1-slip-asin-only -->
```sql
SELECT p.category, ROUND(SUM(oi.qty * oi.unit_price), 2) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
JOIN products p     ON p.asin = oi.asin
WHERE o.status = 'shipped'
  AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
GROUP BY p.category
ORDER BY revenue DESC;
```

| category | revenue |
|---|---|
| Toys | 476 |
| Kitchen | 354 |
| Books | 110 |

Follow-up A1-b, categories with no sales as 0 (per marketplace is the same
query with `o.marketplace_id` added to the inner select and the grouping):

<!-- check:A:A1-zero-categories -->
```sql
SELECT c.category,
       COALESCE(ROUND(SUM(s.qty * s.unit_price), 2), 0) AS revenue
FROM (SELECT DISTINCT category FROM products) c
LEFT JOIN (
  SELECT p.category, oi.qty, oi.unit_price
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  JOIN products p     ON p.asin = oi.asin AND p.marketplace_id = o.marketplace_id
  WHERE o.status = 'shipped'
    AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
) s ON s.category = c.category
GROUP BY c.category
ORDER BY revenue DESC;
```

| category | revenue |
|---|---|
| Toys | 318 |
| Kitchen | 257 |
| Books | 110 |
| Garden | 0 |

</details>

<details>
<summary>A2 — late-delivery rate by category, worse than overall</summary>

<!-- check:A:A2 -->
```sql
WITH due AS (
  SELECT p.category,
         CASE WHEN s.delivered_date > s.promised_date
                OR (s.delivered_date IS NULL AND s.promised_date < '2026-11-05')
              THEN 1 ELSE 0 END AS is_late
  FROM shipments s
  JOIN orders o   ON o.order_id = s.order_id
  JOIN products p ON p.asin = s.asin AND p.marketplace_id = o.marketplace_id
  WHERE o.status = 'shipped'
    AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
    AND (s.delivered_date IS NOT NULL OR s.promised_date < '2026-11-05')
),
overall AS (SELECT AVG(is_late) AS late_rate FROM due)
SELECT d.category,
       COUNT(*)                                           AS due_lines,
       SUM(d.is_late)                                     AS late_lines,
       ROUND(100.0 * AVG(d.is_late), 1)                   AS late_pct,
       ROUND(100.0 * (SELECT late_rate FROM overall), 1)  AS overall_pct
FROM due d
GROUP BY d.category
HAVING AVG(d.is_late) > (SELECT late_rate FROM overall)
ORDER BY late_pct DESC;
```

| category | due_lines | late_lines | late_pct | overall_pct |
|---|---|---|---|---|
| Toys | 6 | 4 | 66.7 | 50 |

Every category, with the slip of follow-up A2-a beside it (`naive_pct`
counts late only when `delivered_date > promised_date`):

<!-- check:A:A2-all-and-naive -->
```sql
WITH due AS (
  SELECT p.category,
         CASE WHEN s.delivered_date > s.promised_date
                OR (s.delivered_date IS NULL AND s.promised_date < '2026-11-05')
              THEN 1 ELSE 0 END AS is_late,
         CASE WHEN s.delivered_date > s.promised_date THEN 1 ELSE 0 END AS naive_late
  FROM shipments s
  JOIN orders o   ON o.order_id = s.order_id
  JOIN products p ON p.asin = s.asin AND p.marketplace_id = o.marketplace_id
  WHERE o.status = 'shipped'
    AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
    AND (s.delivered_date IS NOT NULL OR s.promised_date < '2026-11-05')
)
SELECT category, COUNT(*) AS due_lines, SUM(is_late) AS late_lines,
       ROUND(100.0 * AVG(is_late), 1) AS late_pct,
       ROUND(100.0 * AVG(naive_late), 1) AS naive_pct
FROM due GROUP BY category
UNION ALL
SELECT 'ALL', COUNT(*), SUM(is_late),
       ROUND(100.0 * AVG(is_late), 1), ROUND(100.0 * AVG(naive_late), 1)
FROM due;
```

| category | due_lines | late_lines | late_pct | naive_pct |
|---|---|---|---|---|
| Books | 2 | 1 | 50 | 0 |
| Kitchen | 4 | 1 | 25 | 25 |
| Toys | 6 | 4 | 66.7 | 50 |
| ALL | 12 | 6 | 50 | 33.3 |

Slip (follow-up A2-b): the average of the category rates as the benchmark.

<!-- check:A:A2-slip-average-of-rates -->
```sql
WITH due AS (
  SELECT p.category,
         CASE WHEN s.delivered_date > s.promised_date
                OR (s.delivered_date IS NULL AND s.promised_date < '2026-11-05')
              THEN 1 ELSE 0 END AS is_late
  FROM shipments s
  JOIN orders o   ON o.order_id = s.order_id
  JOIN products p ON p.asin = s.asin AND p.marketplace_id = o.marketplace_id
  WHERE o.status = 'shipped'
    AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
    AND (s.delivered_date IS NOT NULL OR s.promised_date < '2026-11-05')
),
by_cat AS (SELECT category, AVG(is_late) AS late_rate FROM due GROUP BY category)
SELECT category,
       ROUND(100.0 * late_rate, 1)                            AS late_pct,
       ROUND(100.0 * (SELECT AVG(late_rate) FROM by_cat), 1)  AS avg_of_rates_pct
FROM by_cat
WHERE late_rate > (SELECT AVG(late_rate) FROM by_cat)
ORDER BY late_pct DESC;
```

| category | late_pct | avg_of_rates_pct |
|---|---|---|
| Toys | 66.7 | 47.2 |
| Books | 50 | 47.2 |

</details>

<details>
<summary>A3 — top two products per category, with their share</summary>

<!-- check:A:A3 -->
```sql
WITH rev AS (
  SELECT p.category, oi.asin, SUM(oi.qty * oi.unit_price) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  JOIN products p     ON p.asin = oi.asin AND p.marketplace_id = o.marketplace_id
  WHERE o.status = 'shipped'
    AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
  GROUP BY p.category, oi.asin
),
ranked AS (
  SELECT category, asin, revenue,
         DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk,
         ROUND(100.0 * revenue / SUM(revenue) OVER (PARTITION BY category), 1) AS share_pct
  FROM rev
)
SELECT category, asin, revenue, rnk, share_pct
FROM ranked
WHERE rnk <= 2
ORDER BY category, rnk, asin;
```

| category | asin | revenue | rnk | share_pct |
|---|---|---|---|---|
| Books | B05 | 40 | 1 | 36.4 |
| Books | B06 | 40 | 1 | 36.4 |
| Books | B09 | 30 | 2 | 27.3 |
| Kitchen | B02 | 160 | 1 | 62.3 |
| Kitchen | B01 | 97 | 2 | 37.7 |
| Toys | B03 | 158 | 1 | 49.7 |
| Toys | B04 | 80 | 2 | 25.2 |
| Toys | B08 | 80 | 2 | 25.2 |

The three ranking functions side by side (follow-up A3-a). ROW_NUMBER's
order between tied rows is not guaranteed; read `rn` for the tied pairs as
"one of them gets 2, the other 3":

<!-- check:A:A3-ranking-functions -->
```sql
WITH rev AS (
  SELECT p.category, oi.asin, SUM(oi.qty * oi.unit_price) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  JOIN products p     ON p.asin = oi.asin AND p.marketplace_id = o.marketplace_id
  WHERE o.status = 'shipped'
    AND o.order_date >= '2026-10-01' AND o.order_date < '2026-11-01'
  GROUP BY p.category, oi.asin
)
SELECT category, asin, revenue,
       RANK()       OVER (PARTITION BY category ORDER BY revenue DESC) AS rank_,
       DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS dense_rank_
FROM rev
ORDER BY category, revenue DESC, asin;
```

| category | asin | revenue | rank_ | dense_rank_ |
|---|---|---|---|---|
| Books | B05 | 40 | 1 | 1 |
| Books | B06 | 40 | 1 | 1 |
| Books | B09 | 30 | 3 | 2 |
| Kitchen | B02 | 160 | 1 | 1 |
| Kitchen | B01 | 97 | 2 | 2 |
| Toys | B03 | 158 | 1 | 1 |
| Toys | B04 | 80 | 2 | 2 |
| Toys | B08 | 80 | 2 | 2 |

</details>

### Variant B

<details>
<summary>B1 — daily authorization rate, 2–4 November 2026</summary>

<!-- check:B:B1 -->
```sql
SELECT substr(created_at, 1, 10)                              AS day,
       COUNT(*)                                               AS attempts,
       SUM(CASE WHEN status = 'succeeded' THEN 1 ELSE 0 END)  AS succeeded,
       ROUND(100.0 * SUM(CASE WHEN status = 'succeeded' THEN 1 ELSE 0 END)
             / COUNT(*), 1)                                   AS auth_rate_pct
FROM charges
WHERE created_at >= '2026-11-02' AND created_at < '2026-11-05'
GROUP BY day
ORDER BY day;
```

| day | attempts | succeeded | auth_rate_pct |
|---|---|---|---|
| 2026-11-02 | 5 | 3 | 60 |
| 2026-11-03 | 6 | 3 | 50 |
| 2026-11-04 | 4 | 3 | 75 |

Follow-up B1-b, per payment:

<!-- check:B:B1-per-payment -->
```sql
WITH intents AS (
  SELECT payment_intent_id,
         MIN(created_at)                                        AS first_attempt_at,
         MAX(CASE WHEN status = 'succeeded' THEN 1 ELSE 0 END)  AS ok
  FROM charges
  GROUP BY payment_intent_id
)
SELECT substr(first_attempt_at, 1, 10)  AS day,
       COUNT(*)                         AS payments,
       SUM(ok)                          AS succeeded_payments,
       ROUND(100.0 * AVG(ok), 1)        AS payment_success_pct
FROM intents
WHERE first_attempt_at >= '2026-11-02' AND first_attempt_at < '2026-11-05'
GROUP BY day
ORDER BY day;
```

| day | payments | succeeded_payments | payment_success_pct |
|---|---|---|---|
| 2026-11-02 | 4 | 3 | 75 |
| 2026-11-03 | 4 | 3 | 75 |
| 2026-11-04 | 4 | 3 | 75 |

Slip (follow-up B1-c): BETWEEN on timestamp strings loses 4 November.

<!-- check:B:B1-slip-between -->
```sql
SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS attempts
FROM charges
WHERE created_at BETWEEN '2026-11-02' AND '2026-11-04'
GROUP BY day
ORDER BY day;
```

| day | attempts |
|---|---|
| 2026-11-02 | 5 |
| 2026-11-03 | 6 |

</details>

<details>
<summary>B2 — dispute rate per merchant, October 2026 charges, ranked</summary>

<!-- check:B:B2 -->
```sql
WITH oct AS (
  SELECT charge_id, merchant_id
  FROM charges
  WHERE status = 'succeeded'
    AND created_at >= '2026-10-01' AND created_at < '2026-11-01'
),
disputed AS (SELECT DISTINCT charge_id FROM disputes)
SELECT m.merchant_id,
       m.name,
       COUNT(*)                                        AS succeeded_charges,
       COUNT(d.charge_id)                              AS disputed_charges,
       ROUND(100.0 * COUNT(d.charge_id) / COUNT(*), 1) AS dispute_rate_pct,
       RANK() OVER (ORDER BY 1.0 * COUNT(d.charge_id) / COUNT(*) DESC) AS rnk
FROM oct o
JOIN merchants m     ON m.merchant_id = o.merchant_id
LEFT JOIN disputed d ON d.charge_id = o.charge_id
GROUP BY m.merchant_id, m.name
HAVING COUNT(*) >= 3
ORDER BY rnk, m.merchant_id;
```

| merchant_id | name | succeeded_charges | disputed_charges | dispute_rate_pct | rnk |
|---|---|---|---|---|---|
| 2 | Kite Tickets | 4 | 2 | 50 | 1 |
| 5 | Pine Studio | 3 | 1 | 33.3 | 2 |
| 1 | Harbor Coffee | 4 | 1 | 25 | 3 |
| 3 | Cedar Apps | 3 | 0 | 0 | 4 |

Orbit Gear (2 successful charges) is below the threshold. An inner join to
the disputes would drop Cedar Apps, which has none.

Slip (follow-up B2-a): the raw feed joined onto the charges.

<!-- check:B:B2-slip-raw-feed -->
```sql
SELECT c.merchant_id,
       COUNT(*)                                          AS joined_rows,
       COUNT(dp.dispute_id)                              AS dispute_rows,
       ROUND(100.0 * COUNT(dp.dispute_id) / COUNT(*), 1) AS rate_pct
FROM charges c
LEFT JOIN disputes dp ON dp.charge_id = c.charge_id
WHERE c.status = 'succeeded'
  AND c.created_at >= '2026-10-01' AND c.created_at < '2026-11-01'
  AND c.merchant_id = 2
GROUP BY c.merchant_id;
```

| merchant_id | joined_rows | dispute_rows | rate_pct |
|---|---|---|---|
| 2 | 5 | 3 | 60 |

Follow-up B2-b, the same month counted by dispute date instead:

<!-- check:B:B2-by-dispute-date -->
```sql
SELECT c.merchant_id, COUNT(DISTINCT dp.dispute_id) AS disputes_opened_in_october
FROM disputes dp
JOIN charges c ON c.charge_id = dp.charge_id
WHERE dp.created_at >= '2026-10-01' AND dp.created_at < '2026-11-01'
GROUP BY c.merchant_id
ORDER BY c.merchant_id;
```

| merchant_id | disputes_opened_in_october |
|---|---|
| 1 | 2 |
| 2 | 2 |
| 4 | 1 |

</details>

<details>
<summary>B3 — net volume per merchant per month, and two falls in a row</summary>

<!-- check:B:B3 -->
```sql
WITH months(month) AS (VALUES ('2026-09'), ('2026-10'), ('2026-11')),
gross AS (
  SELECT merchant_id, substr(created_at, 1, 7) AS month, SUM(amount_usd) AS amt
  FROM charges
  WHERE status = 'succeeded'
  GROUP BY merchant_id, substr(created_at, 1, 7)
),
refunded AS (
  SELECT c.merchant_id, substr(r.created_at, 1, 7) AS month, SUM(r.amount_usd) AS amt
  FROM refunds r
  JOIN charges c ON c.charge_id = r.charge_id
  GROUP BY c.merchant_id, substr(r.created_at, 1, 7)
),
net AS (
  SELECT mer.merchant_id, mo.month,
         COALESCE(g.amt, 0) - COALESCE(rf.amt, 0) AS net_volume
  FROM merchants mer
  CROSS JOIN months mo
  LEFT JOIN gross g     ON g.merchant_id = mer.merchant_id  AND g.month = mo.month
  LEFT JOIN refunded rf ON rf.merchant_id = mer.merchant_id AND rf.month = mo.month
),
lagged AS (
  SELECT merchant_id, month, net_volume,
         LAG(net_volume, 1) OVER (PARTITION BY merchant_id ORDER BY month) AS prev_1,
         LAG(net_volume, 2) OVER (PARTITION BY merchant_id ORDER BY month) AS prev_2
  FROM net
)
SELECT merchant_id,
       prev_2     AS sep_net,
       prev_1     AS oct_net,
       net_volume AS nov_net
FROM lagged
WHERE month = '2026-11'
  AND net_volume < prev_1
  AND prev_1 < prev_2
ORDER BY merchant_id;
```

| merchant_id | sep_net | oct_net | nov_net |
|---|---|---|---|
| 1 | 300 | 120 | 70 |
| 4 | 80 | 50 | 0 |

The full month table, for the founder's own reading: Harbor Coffee 300 →
120 → 70; Kite Tickets 200 → 350 → 340; Cedar Apps 90 → 70 → 205; Orbit Gear
80 → 50 → 0; Pine Studio 60 → 75 → 0.

Slip (follow-up B3-a): months built from the charges alone, so Orbit Gear
has no November row.

<!-- check:B:B3-slip-no-month-list -->
```sql
WITH gross AS (
  SELECT merchant_id, substr(created_at, 1, 7) AS month, SUM(amount_usd) AS amt
  FROM charges WHERE status = 'succeeded'
  GROUP BY merchant_id, substr(created_at, 1, 7)
),
refunded AS (
  SELECT c.merchant_id, substr(r.created_at, 1, 7) AS month, SUM(r.amount_usd) AS amt
  FROM refunds r JOIN charges c ON c.charge_id = r.charge_id
  GROUP BY c.merchant_id, substr(r.created_at, 1, 7)
),
net AS (
  SELECT g.merchant_id, g.month, g.amt - COALESCE(rf.amt, 0) AS net_volume
  FROM gross g
  LEFT JOIN refunded rf ON rf.merchant_id = g.merchant_id AND rf.month = g.month
),
lagged AS (
  SELECT merchant_id, month, net_volume,
         LAG(net_volume, 1) OVER (PARTITION BY merchant_id ORDER BY month) AS prev_1,
         LAG(net_volume, 2) OVER (PARTITION BY merchant_id ORDER BY month) AS prev_2
  FROM net
)
SELECT merchant_id FROM lagged
WHERE month = '2026-11' AND net_volume < prev_1 AND prev_1 < prev_2;
```

| merchant_id |
|---|
| 1 |

Slip (follow-up B3-b): refunds joined to charges, both summed.

<!-- check:B:B3-slip-fan-out -->
```sql
SELECT c.merchant_id,
       substr(c.created_at, 1, 7)                              AS month,
       SUM(c.amount_usd) - COALESCE(SUM(r.amount_usd), 0)      AS net_volume
FROM charges c
LEFT JOIN refunds r ON r.charge_id = c.charge_id
WHERE c.status = 'succeeded' AND c.merchant_id = 2
GROUP BY c.merchant_id, substr(c.created_at, 1, 7)
ORDER BY month;
```

| merchant_id | month | net_volume |
|---|---|---|
| 2 | 2026-09 | 200 |
| 2 | 2026-10 | 460 |
| 2 | 2026-11 | 380 |

</details>

### Variant C

<details>
<summary>C1 — 30-day activation of Q3 2026 cards, by product</summary>

<!-- check:C:C1 -->
```sql
WITH cohort AS (
  SELECT card_id, product, opened_date
  FROM cards
  WHERE opened_date >= '2026-07-01' AND opened_date < '2026-10-01'
),
flagged AS (
  SELECT c.card_id, c.product,
         MAX(CASE WHEN t.status = 'posted'
                   AND date(t.txn_ts) <= date(c.opened_date, '+30 days')
                  THEN 1 ELSE 0 END) AS activated
  FROM cohort c
  LEFT JOIN card_txns t ON t.card_id = c.card_id
  GROUP BY c.card_id, c.product
)
SELECT product,
       COUNT(*)                         AS cards_opened,
       SUM(activated)                   AS activated,
       ROUND(100.0 * AVG(activated), 1) AS activation_pct
FROM flagged
GROUP BY product
ORDER BY activation_pct DESC, product;
```

| product | cards_opened | activated | activation_pct |
|---|---|---|---|
| travel | 2 | 2 | 100 |
| cashback | 3 | 2 | 66.7 |
| secured | 3 | 1 | 33.3 |

Slip (follow-up C1-a): inner join, rows counted, any status.

<!-- check:C:C1-slip-inner-join -->
```sql
SELECT c.product,
       COUNT(*) AS joined_rows,
       SUM(CASE WHEN date(t.txn_ts) <= date(c.opened_date, '+30 days') THEN 1 ELSE 0 END) AS activated_rows
FROM cards c
JOIN card_txns t ON t.card_id = c.card_id
WHERE c.opened_date >= '2026-07-01' AND c.opened_date < '2026-10-01'
GROUP BY c.product
ORDER BY c.product;
```

| product | joined_rows | activated_rows |
|---|---|---|
| cashback | 4 | 2 |
| secured | 2 | 2 |
| travel | 3 | 3 |

Slip (follow-up C1-c): a timestamp difference instead of calendar days.

<!-- check:C:C1-slip-julianday -->
```sql
SELECT c.product,
       SUM(EXISTS (SELECT 1 FROM card_txns t
                   WHERE t.card_id = c.card_id AND t.status = 'posted'
                     AND julianday(t.txn_ts) - julianday(c.opened_date) <= 30)) AS activated,
       COUNT(*) AS cards_opened
FROM cards c
WHERE c.opened_date >= '2026-07-01' AND c.opened_date < '2026-10-01'
GROUP BY c.product
ORDER BY c.product;
```

| product | activated | cards_opened |
|---|---|---|
| cashback | 1 | 3 |
| secured | 1 | 3 |
| travel | 2 | 2 |

</details>

<details>
<summary>C2 — customers above 90% utilisation on at least two statements</summary>

<!-- check:C:C2 -->
```sql
WITH customer_month AS (
  SELECT c.customer_id,
         s.statement_month,
         SUM(s.balance)      AS balance,
         SUM(c.credit_limit) AS credit_limit
  FROM statements s
  JOIN cards c ON c.card_id = s.card_id
  WHERE s.statement_month BETWEEN '2026-09' AND '2026-11'
  GROUP BY c.customer_id, s.statement_month
)
SELECT customer_id,
       COUNT(*)                                                       AS months_with_statement,
       SUM(CASE WHEN balance > 0.9 * credit_limit THEN 1 ELSE 0 END)  AS high_util_months
FROM customer_month
GROUP BY customer_id
HAVING SUM(CASE WHEN balance > 0.9 * credit_limit THEN 1 ELSE 0 END) >= 2
ORDER BY customer_id;
```

| customer_id | months_with_statement | high_util_months |
|---|---|---|
| 102 | 3 | 2 |
| 103 | 3 | 2 |
| 106 | 2 | 2 |

Follow-up C2-a, per card:

<!-- check:C:C2-per-card -->
```sql
SELECT c.customer_id, s.card_id,
       SUM(CASE WHEN s.balance > 0.9 * c.credit_limit THEN 1 ELSE 0 END) AS high_util_months
FROM statements s
JOIN cards c ON c.card_id = s.card_id
WHERE s.statement_month BETWEEN '2026-09' AND '2026-11'
GROUP BY c.customer_id, s.card_id
HAVING SUM(CASE WHEN s.balance > 0.9 * c.credit_limit THEN 1 ELSE 0 END) >= 2
ORDER BY c.customer_id, s.card_id;
```

| customer_id | card_id | high_util_months |
|---|---|---|
| 101 | 1 | 3 |
| 102 | 2 | 2 |
| 103 | 3 | 2 |
| 103 | 10 | 2 |
| 106 | 6 | 2 |

Follow-up C2-c, `>=` instead of `>`:

<!-- check:C:C2-at-least -->
```sql
WITH customer_month AS (
  SELECT c.customer_id, s.statement_month,
         SUM(s.balance) AS balance, SUM(c.credit_limit) AS credit_limit
  FROM statements s
  JOIN cards c ON c.card_id = s.card_id
  WHERE s.statement_month BETWEEN '2026-09' AND '2026-11'
  GROUP BY c.customer_id, s.statement_month
)
SELECT customer_id
FROM customer_month
GROUP BY customer_id
HAVING SUM(CASE WHEN balance >= 0.9 * credit_limit THEN 1 ELSE 0 END) >= 2
ORDER BY customer_id;
```

| customer_id |
|---|
| 102 |
| 103 |
| 104 |
| 106 |

</details>

<details>
<summary>C3 — two missed minimum payments in a row, and when the run started</summary>

<!-- check:C:C3 -->
```sql
WITH s AS (
  SELECT card_id, statement_month,
         CASE WHEN min_due > 0
               AND (paid_amount IS NULL OR paid_amount < min_due)
              THEN 1 ELSE 0 END AS missed
  FROM statements
),
seq AS (
  SELECT card_id, statement_month, missed,
         LAG(missed)          OVER (PARTITION BY card_id ORDER BY statement_month) AS prev_missed,
         LAG(statement_month) OVER (PARTITION BY card_id ORDER BY statement_month) AS prev_month
  FROM s
)
SELECT q.card_id,
       c.customer_id,
       MIN(q.prev_month) AS first_run_starts
FROM seq q
JOIN cards c ON c.card_id = q.card_id
WHERE q.missed = 1
  AND q.prev_missed = 1
  AND q.prev_month = strftime('%Y-%m', q.statement_month || '-01', '-1 month')
GROUP BY q.card_id, c.customer_id
ORDER BY q.card_id;
```

| card_id | customer_id | first_run_starts |
|---|---|---|
| 1 | 101 | 2026-10 |
| 4 | 104 | 2026-10 |
| 6 | 106 | 2026-10 |

Slip (follow-up C3-a): `paid_amount < min_due` alone returns no rows.

<!-- check:C:C3-slip-no-null-branch -->
```sql
WITH s AS (
  SELECT card_id, statement_month,
         CASE WHEN paid_amount < min_due THEN 1 ELSE 0 END AS missed
  FROM statements
),
seq AS (
  SELECT card_id, statement_month, missed,
         LAG(missed) OVER (PARTITION BY card_id ORDER BY statement_month) AS prev_missed
  FROM s
)
SELECT card_id, statement_month FROM seq
WHERE missed = 1 AND prev_missed = 1;
```

| card_id | statement_month |
|---|---|

Slip (follow-up C3-b): NULL counted as missed, but no `min_due > 0` and no
gap check — cards 5 and 9 come back wrongly.

<!-- check:C:C3-slip-no-gap-check -->
```sql
WITH s AS (
  SELECT card_id, statement_month,
         CASE WHEN paid_amount IS NULL OR paid_amount < min_due THEN 1 ELSE 0 END AS missed
  FROM statements
),
seq AS (
  SELECT card_id, statement_month, missed,
         LAG(missed) OVER (PARTITION BY card_id ORDER BY statement_month) AS prev_missed
  FROM s
)
SELECT DISTINCT card_id FROM seq
WHERE missed = 1 AND prev_missed = 1
ORDER BY card_id;
```

| card_id |
|---|
| 1 |
| 4 |
| 5 |
| 6 |
| 9 |

</details>

---

## Appendix C — how the solutions were checked

On 2026-12-02 every block marked `<!-- check:… -->` in this file was
extracted by a throwaway script, each variant's fixture loaded into a fresh
in-memory database, and every query run and compared cell by cell with the
table printed under it, on two engines:

- **better-sqlite3** (the repo's dev dependency; SQLite 3.53.0), from Node;
- the **sqlite3 CLI** (SQLite 3.45.3).

`sql.js` is not in this repo's `node_modules`, so it was not used. All 26
checks matched on both engines. The checker was itself proven by a
deliberate break: changing one expected cell (A2's `overall_pct`, 50 → 49)
failed the two checks that print it, by name. To re-check one by hand: save the fixture
block as `a.sql`, then `sqlite3 :memory: -cmd ".read a.sql" "<query>"`.
SQLite is also the app's engine, so a query that runs here runs in the app's
sandbox.
