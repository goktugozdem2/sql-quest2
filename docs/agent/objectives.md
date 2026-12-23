# Objectives

Read this at the start of every session, before the ledger. The ledger holds
claims; this holds what the claims are *for*. One objective at a time.

---

## Mission — decided by the founder 2026-12-15

**Inside, the mission is to help a person trying to get into data work get
the job.** Every objective, card and page is judged by whether it moves
someone toward that offer.

**Outside, the promise stays narrow: get through the SQL part of the data
interview.** That is what the product does today, and it is where the money
comes from. No page, email or deck promises "we get you hired" until the
product covers more of the interview than SQL.

### Why

- Every payer so far has been interview-shaped: 3 of 3 by 2026-09-17
  (`docs/plans/interview-first-2026-09-17.md`), 2 of the first 3 preparing
  for the Capital One screen.
- The product already follows the person past the SQL round. It has the
  `hired` status and First 90 Days, the outcome question after the
  interview date, and the company sets.
- The educator model (2026-12-14) is the same idea: we help teachers get
  their students hired.
- A member's Amazon BIE screen (2026-12-15,
  `docs/reads/amazon-bie-candidate-report-2026-12-15.md`) shows the gap
  between the two framings. The same round asked SQL, Python list cleaning
  without pandas, a dashboard design, and pointed the next round at
  behavioural answers. Earlier the same person said applications were not
  getting replies, which comes before any interview. "Get hired" covers all
  of that. The product covers the SQL.

### The rule for widening the promise

1. A new part of the job search (Python screen, dashboard case, behavioural
   answers, CV / applications) goes in only when dated reports show it in
   the same rounds our buyers sit. It also needs a ledger claim whose metric
   is money or the path to it (`visitor_to_payer`, `trial_funnel`, checkout
   from that surface), not use alone.
2. One part at a time, built as practice in the product before any page
   claims it.
3. **First candidate: Python data cleaning and the dashboard case for BIE /
   analyst roles.** The Amazon dossier
   (`docs/reads/companies/amazon.md`) has Python in the process in 4+
   reports and visualisation beside the SQL in 3. Nothing is built for it
   yet. The next step is a plan with a falsification, not code.
4. The outward promise widens only after a part has shipped and its claim
   has read `HIT` or `MOVED`.

### What this does not change

O2 (below) stays the objective. MRR is still the rule: a part that adds use
and no money is not a reason to widen the promise.

---

## O2 — 10 paying customers per 30 days by 2027-02-08

**Set by the founder 2026-11-10**, when O1 was reset (below). Ninety days
from that date. Status: **current**.

### Why 10

It is what the last measured trajectory supports with real work behind it,
not what a spreadsheet wants. O1 asked for ~2.9× a month and got roughly
flat: 2 payers / 30 d on 2026-09-09, 2 on 2026-10-02, never more than 3
active subscribers. Ten is **5× in 90 days, ~1.7× a month** — still a
stretch, and it is the same number O1's own 2026-10-31 interim line asked
for, so it is a target the funnel was already being judged against.

### Where we start

**The baseline is not measured yet, and this section says so rather than
guessing.** The last numbers in the repository are from
docs/reads/weekly-funnel-2026-10-02.md:

| | 2026-10-02 (last measured) |
|---|---|
| Payers / 30 d (`pro_purchase_completed`, `reason='stripe_webhook'`, by username) | **2** |
| Active subscribers (`users.data`) | **3** (2 annual, 1 monthly) |
| People reaching six distinct solves, per week | 53 (previous week 80) |
| Accounts created, per week | 33 (previous week 63) |
| Free-quota wall → plan clicked | 19.3% (11 of 57) |
| Modal → sent to Stripe (09-23, 30 d) | 2.3% |

**First job, 2026-11-10, laptop session with production access:** read the
30 days to 2026-11-10 on the same definitions (`npm run metrics:report`,
`scripts/aar-weekly.sql`, Stripe → Subscriptions for subscribers) and write
the measured row here. If the measured payers / 30 d is **5 or more**, the
target becomes 2.5× that number (rounded up) and the checkpoints scale with
it; below 5, 10 stands. That rule is written before the read so the read
cannot negotiate it.

### Day 0, measured twelve days late (B2, read 2026-11-22)

The 11-10 session never wrote this row; by the process rule below, that gap
is itself a finding. Read on 2026-11-22 from production, same definitions
(metrics.md): payers = distinct usernames with `pro_purchase_completed`,
`reason='stripe_webhook'` (a trial start is not a payer; renewals are not
counted; from 2026-12-07 these are **distinct payers by the rule in
metrics.md**, `purchases` → "Distinct payers": an `applied: false` purchase
adds a person only when no applied row carries its username or Stripe
customer — before #454 no such rows existed, so earlier reads stand); six-solvers = `reach_6_rate`'s `solved_6` (people by
`coalesce(aid, username)` with six distinct `challenge_solved` ids inside the
window); bots out (`metadata.bot`, the four crawler viewports, `ref:aocr.org`),
internal usernames out, the founder's 11-20 checkout test out (it bought
nothing). Active subscribers come from `users.data` (proStatus, proType,
proExpiry) cross-checked against the webhook rows — the agent cannot open
Stripe → Subscriptions, so this column is not the Stripe read the metric asks
for.

| | **2026-11-10 (day 0)** | **2026-11-22 (day 12)** | 2026-10-02 (last O1 read) |
|---|---|---|---|
| Payers / 30 d | **2** (10-23 monthly $29, 11-02 monthly $29 after a trial) | **3** at 09:29Z (+ 11-21 annual $99 after a trial); **2** from 16:37Z today, when the 10-23 payment leaves the window | 2 |
| Gross in the window | US$58 | US$157 | — |
| Six-solvers / 30 d | **72** (of 279 who solved one) | **64** (of 229) | 223 (of 524), 30 d to 10-02 |
| Payers ÷ six-solvers | 2.8% | 4.7% (3.1% on 2 payers) | 0.9% |
| Active paying subscribers | **4** (2 annual, 2 monthly) | **5** (3 annual, 2 monthly; one monthly renews 11-23) | 3 |
| Trials in flight | 0 (one annual trial past day 7, its charge failing since 11-06 — never paid) | 1 live (monthly, ends 11-24) + 1 cancelled ending today | — |

Not counted as paying: a lifetime row with no Stripe customer (a grant), the
annual trial whose day-7 charge has failed four times since 11-06, and a
monthly payer whose renewal failed on 11-01 (revoked; he started a new trial
on 11-17).

**The scaling rule, applied as written:** day-0 payers / 30 d = **2**, below
5 → **the target stays 10**, checkpoints unchanged.

**Which factor is short — six-solvers, by 4–5×.** The rate after them is at
or above the line the decomposition asked for (2.8–4.7% against the
example's ~2.2%); the volume is not. Ten payers a month at today's ~3–4%
needs ~250–330 six-solvers a month; there were 64–72. Six-solvers fell from
223 (30 d to 10-02) to 72 (to 11-10) to 64, with people who solved anything
falling 524 → 279 → 229. Both halves moved: fewer people solved anything
(the top shrank by ~55%), and fewer of those who did reached six (43% →
26% → 28%; read that step against the 09-26 ten-solve quota and the
first-screen change before blaming either). Where the arrivals went is C1's
read (`bing_stats`, `gsc_daily`), not this one.

**The 12-10 checkpoint (target 4), what it needs.** Of today's 3 payers,
only the 11-21 annual is still inside the 12-10 window (11-10 → 12-10).
Reaching 4 needs **three more first purchases (or after-trial conversions)
between now and 12-10**; the one live trial ends 11-24. On today's
trajectory the day-30 falsification ("below 3 payers AND six-solvers below
200") has its six-solver half already true (64) and its payer half
borderline — read it as written on 12-10, do not pre-empt it.

**A closed door, written here because its falsification says so.** The
activated-note email (ledger, "the second ask") went to 80 of the activated
non-payers in two batches (09-12, 10-01): 2 came back within 48 h, 1 clicked
a plan, 0 trialled or paid. Its rule fired: **this segment is not mailed
again** — the ~56 not yet reached included (sending is the founder's call;
this records the evidence).

### Day 23, the row the 12-03 call asked for (B2, read 2026-12-03 11:19 UTC)

G0's plan for 12-03 (row 1) asked for this row before its call; the call
(`docs/agent/goal/2026-12-04.md`) was made without it. Same definitions as
the day-0 read above. Money is `reason='stripe_webhook'` rows in
`pro_events` only, people by username, internal usernames out. Six-solvers
are `reach_6_rate`'s `solved_6` on the full exclusion block of
`scripts/scorecard-weekly.sql` (every rule of the fleet README's rule 2).
Re-read on that block, the two earlier windows give 75 of 281 (to 11-10)
and 64 of 231 (to 11-22 09:29Z) against the 72 of 279 and 64 of 229 written
above, so the series is one series. The agent cannot open Stripe; where a
state needs Stripe, the row says so.

| | **2026-12-03 (day 23)** | 2026-11-22 (day 12) | 2026-11-10 (day 0) |
|---|---|---|---|
| Payers / 30 d | **2** (11-21 annual $99 after a trial; 12-02 monthly $29 after a trial). The 11-02 monthly left the window 12-02 12:15Z. | 3, then 2 | 2 |
| Gross in the window | US$128 | US$157 | US$58 |
| Six-solvers / 30 d | **81** (of 257 who solved one, 31.5%) | 64 (of 229, 28%) | 72 (of 279, 26%) |
| Payers ÷ six-solvers | 2.5% | 4.7% (3.1% on 2) | 2.8% |
| Active paying subscribers (`users.data`, scorecard Query 3) | **4** (3 annual, 1 monthly), MRR US$49.58 | 5 (3 annual, 2 monthly) | 4 |
| Trials in flight | 1, set to cancel, ends 12-04 11:36Z with no charge | 1 live + 1 cancelled | 0 |

**The Stripe-set trial's first charge: paid.** The trial started 11-25
04:02Z. The subscription went `trialing` → `active` at 12-02 04:02:53Z and
`pro_purchase_completed` (monthly, US$29, `after_trial`) landed at 12-02
05:04:06Z. She is a new payer inside the 12-10 window. Her path, from her
own events: Google → a company page → the six-solve ask → trial → paid. That
is the mechanism this objective was decomposed on.

**The $29 renewal: still failing, not lost yet.** Attempt 1 failed 11-23
17:38Z and attempt 2 failed 12-01 13:38:57Z (`charge_state` retrying,
`will_retry` true). The next attempt is 12-05 13:38:42Z. No success, no
revoke and no cancellation row since. He is not among the 4 active: his
`proExpiry` passed on 11-22. A renewal is never a new payer; if the 12-05
attempt lands, active subscribers go to 5.

**The 11-02 monthly: no row after the purchase.** Its subscription's period
ended 11-27 03:27Z (the webhook's own status row). Since 11-02 there is no
renewal, failure or cancellation row for it, and its `proExpiry` passed on
12-02 12:15Z, which is why it is out of the 4. The last
`pro_renewal_completed` row in the table, for anyone, is dated 10-01.
**Whether this subscription renewed, was cancelled or is unbilled cannot be
read from here**; it is one look in Stripe → Subscriptions. The count of
active monthlies stayed at 1 only because the 12-02 payer arrived on the day
this one fell out.

**Which factor is short.** Six-solvers, still, by about 4×: ten payers at
today's 2.5–4.7% needs ~210–400 a month and there are 81. It is the first
rise of the series (72 → 64 → 81), with both halves up: people who solved
anything 229 → 257, and the 1 → 6 share 28% → 31.5%. One read, not a trend;
the pre-registered 1 → 6 test reads 12-13 (B1).

**What this changes in the 12-03 call.** The call read 1 payer and a best
case of 2 for 12-10. Counted today: **2 in hand inside the 12-10 window**
(11-21 annual, 12-02 monthly), so **4 needs two more first purchases by
12-10**. No trial in flight can supply one: the only live trial is set to
cancel on 12-04, and a seven-day trial started after 12-03 is charged after
12-10. The last 30 days produced 2. The miss stands, by 2 instead of 3.
The day-30 rule ("below 3 payers AND six-solvers / 30 d below 200") has both
halves true on today's numbers (2; 81). **One more purchase before 12-10
makes the payer half false**, and then the rule that applies is "payers
converting, six-solvers flat". Read it as written on 12-10, not before.

### Day 30, the 12-10 checkpoint (B2, read 2026-12-11 09:26 UTC)

One day late: the row was due 12-10 after the 14:32 UTC charge and was not
written that day. Same definitions as the day-0 and day-23 rows. The window
is the 30 days to 2026-12-10 24:00 UTC. Money is `reason='stripe_webhook'`
rows only; six-solvers are on the full exclusion block of
`scripts/scorecard-weekly.sql` (the day-23 window re-read today gives 81 of
257, exactly as written then). The agent cannot open Stripe; where a state
needs Stripe, the row says so.

| | **2026-12-10 (day 30)** | 2026-12-03 (day 23) | 2026-11-10 (day 0) |
|---|---|---|---|
| Payers / 30 d | **4**: 11-21 annual $99, 12-02 monthly $29, 12-10 annual $99 (all three a trial's conversion) and 12-04 India monthly $9 (direct, no trial). **Checkpoint: 4.** | 2 | 2 |
| of them, with a caveat | **2**: the 12-10 annual pressed "manage subscription" 1 min 52 s after the trial began; the 12-04 monthly is a returning payer, not a first-ever one | — | — |
| Gross in the window | US$236 | US$128 | US$58 |
| Six-solvers / 30 d | **90** (of 283 who solved one, 31.8%) | 81 (of 257, 31.5%) | 72 (of 279, 26%) |
| Payers ÷ six-solvers | 4.4% | 2.5% | 2.8% |
| Quota wall → paid (30 d) | 44 people met the free-quota wall; 6 clicked a plan; **3 started a trial; 0 have paid** | — | — |
| Active paying subscribers (`users.data`, scorecard Query 3) | **7** (4 annual, 3 monthly), MRR US$95.83 | 4, US$49.58 | 4 |
| Trials in flight | **3**: annual to 12-12 13:00Z, monthly to 12-12 23:09Z, monthly to 12-17 20:54Z (started 12-10) | 1 | 0 |

**The raw count meets the checkpoint: 4 payers against 4.** Two of the four
carry a caveat, and this row reports both counts as G0 asked.

- **The 12-10 annual.** The trial began 12-03 14:32:09Z. The same browser
  fired `manage_subscription_clicked` at 14:34:01Z. It has one `app_opened`
  ever, on 12-03, and none since. The subscription went `trialing` →
  `active` at 12-10 14:32:42Z and the US$99 `pro_purchase_completed`
  (`after_trial`) landed at 15:33:44Z. No cancellation, refund or dispute
  row exists as of this read. What the click meant cannot be read from
  events; G0's reading (they tried to cancel and met the portal's emailed-
  code login, #664 / #665) fits every row there is. Count it as **3 kept +
  1 at risk** until the person answers the founder's note or 30 days pass
  without a refund.
- **The 12-04 India monthly.** US$9, paid at checkout on the second card
  attempt (the first failed 34 s earlier, `at_checkout`). This person paid
  monthly before, lost access when a renewal failed, and started a trial on
  11-17 whose charge failed on 11-24. By the definition (distinct usernames
  with a purchase in the window) they are a payer; they are a win-back, not
  a new customer. First-ever payers in the window: 3.

**The day-30 rule, read as written.** "Below 3 payers AND six-solvers / 30 d
below 200": the payer half is **false** (4, or 3 kept), the six-solver half
is true (90). **The reset rule does not fire.** The branch that applies is
"payers converting, six-solvers flat": the constraint is traffic and
first-session activation. Six-solvers are not flat in the strict sense (72 →
64 → 81 → 90, two reads up), but they are 45% of the 200 line.

**Which factor is short.** Six-solvers, by about 2.5×: ten payers at
today's 4.4% needs ~225 a month and there are 90. On the day-23 rate (2.5%)
it is ~400. The rate after them doubled on a count of 4, which is not a
rate anyone should plan on.

**The churn rule** (a month that hits the number while every monthly payer
cancels inside the first month has not hit it): no payer inside the window
has a cancellation row. It is read again at day 60.

**Open money states, each one look in Stripe (the founder's):**

- **The $29 renewal failing since 11-23.** Attempt 3 failed 12-05 13:39Z.
  Stripe's next attempt was set for 12-11 10:38:50Z, an hour after this
  read. No cancellation row exists for this subscription. If the founder
  cancelled it in Stripe before 10:38Z, the webhook had not said so by
  09:26Z.
- **A cancellation on 12-09 19:01Z that no account holds.**
  `pro_subscription_cancelled` (`ended`, reason `payment_failed`,
  `revoked`) arrived under the username `unknown`, with a Stripe customer
  that matches no row in `users`. It is none of the seven paying
  subscribers and none of the four payers.
- **The 11-02 monthly, the day-23 row's open question: answered.** It
  renewed. `pro_renewal_completed` landed 12-03 13:19Z, two hours after the
  day-23 read, and the account's paid period now runs to 01-02.

**For the day-60 checkpoint (2027-01-09, target 6).** None of today's four
will be inside the 30 days to 01-09: that window opens 12-10 24:00Z and the
12-10 charge landed at 15:33Z. **6 needs six first purchases between 12-11
and 01-09**: the three trials in flight converting, plus three more. Of the
7 trials started in this window that have ended, 3 converted, 3 were
cancelled and 1 failed at the charge.

### Day 37, the Friday row (B2, read 2026-12-18 by the laptop)

Same definitions as the day-30 row. The window is the 30 days to
2026-12-17 24:00 UTC. Money is `reason='stripe_webhook'` rows only;
six-solvers are on the full exclusion block of
`scripts/scorecard-weekly.sql`, read for the people who solved inside the
window (the full-table query hits the MCP's statement timeout). That
narrowed read gives exactly the day-30 row's 90 of 283 when run at
12-11 00:00Z.

| | **2026-12-17 (day 37)** | 2026-12-10 (day 30) |
|---|---|---|
| Payers / 30 d | **5**: 11-21 annual $99, 12-02 monthly $29, 12-10 annual $99, 12-17 monthly $29 (all four a trial's conversion) and 12-04 India monthly $9 (direct) | 4 |
| of them, with a caveat | **2**, unchanged: the 12-10 annual (still no refund or cancel row) and the 12-04 returning payer. First-ever payers: **4**; kept with no caveat: **3** | 2 |
| Gross in the window | US$265 | US$236 |
| Six-solvers / 30 d | **92** (of 285 who solved one, 32.3%) | 90 (of 283) |
| Payers ÷ six-solvers | 5.4% | 4.4% |
| Active paying subscribers (scorecard Query 3) | **9** (5 monthly, 4 annual), MRR US$153.83 | 7, US$95.83 |
| Trials in flight | **0** | 3 |

**The 12-17 trial converted.** Trialing → active at 20:54Z, the US$29
`pro_purchase_completed` (`after_trial`) at 21:55Z, auto-renew on. It is the
first purchase inside the day-60 window. It came from a learner who solved
on 7 separate days before the charge.

**The wrongful renewal is not in the payer count and is still open.** It is
a `pro_renewal_completed` (12-11), not a purchase, so by the definition it
never counted. No `pro_refunded` or cancel row exists as of this read. Its
next charge is 12-23 16:37Z (founder's row 1 of 12-18).

**For the day-60 checkpoint (2027-01-09, target 6): 1 of 6**, 22 days
left, and no trial in flight. Five more first purchases need new trials
now: a trial takes seven days to become a purchase, so a trial started
after 01-02 cannot count. Six-solvers are the short factor, unchanged:
92 a month against the ~185 that six payers need at 5.4% (5.4% on a count
of 5 is not a rate to plan on).

### What 10 decomposes into

The one mechanism we have watched sell is a person reaching their sixth
solve in a first session and being asked (objectives O1, "Correction,
2026-09-09"). On that mechanism:

- **payers = six-solvers / month × six-solver → payer rate.**
- Last measured: ~53–80 six-solvers a week (two weeks to 10-02) and a
  rung-to-pay rate of 1.4% (O1, 09-12).
- Ten a month needs, for example, **~460 six-solvers a month (≈2× the
  last two weeks' pace) × ~2.2%**, or today's six-solver volume at ~4%.
  Neither factor alone gets there at a plausible move; both half-moves do.

### Checkpoints

| Date | Payers / 30 d | Also read |
|---|---|---|
| 2026-11-10 (day 0) | measure → **2** (read 11-22, above) | six-solvers / 30 d **72**, active subscribers **4** |
| 2026-11-22 (day 12, extra) | **3** (2 from 16:37Z) | six-solvers **64**, active subscribers **5** |
| 2026-12-03 (day 23, extra) | **2** (2 inside the 12-10 window) | six-solvers **81**, active subscribers **4**; the 12-02 trial charge paid, the $29 renewal retries 12-05 |
| **2026-12-10** (day 30) | **4** → read 12-11: **4** (3 kept + 1 at risk; 3 first-ever + 1 returning) | six-solvers **90**, active subscribers **7**, quota wall → paid 0 of 44 (3 trials); the reset rule does not fire |
| 2026-12-17 (day 37, extra) | **5** (4 first-ever; 1 inside the 01-09 window) | six-solvers **92**, active subscribers **9**, MRR US$153.83, trials in flight 0; the 12-11 renewal still unrefunded |
| **2027-01-09** (day 60) | **6** | same, plus first-month churn |
| **2027-02-08** (day 90) | **10** | same |

Each read names which factor is short — six-solvers or the rate after
them — and by how much. A month that hits the payer number while every
monthly payer cancels inside the first month has not hit it (O1's churn
rule carries over).

### Falsification, stated in advance

- **Day 30 below 3 payers AND six-solvers / 30 d below 200** → neither
  factor moves; reset again at day 30 to what the trajectory supports, and
  question whether paid conversion is the right objective at all before
  traffic exists.
- **Six-solvers up, payers flat** → the constraint is the ask after
  activation: the quota wall, the modal, Stripe. Nothing goes to traffic.
- **Payers converting, six-solvers flat** → the constraint is traffic and
  first-session activation; that is when traffic spend opens (founder's
  item 12, gated on the modal line moving).

### The process rule this reset adds

O1's day-30 (10-09), interim (10-31) and day-60 (11-08) reads were **never
written**. The objective failed silently for five weeks, not on a reading.
From O2: a checkpoint date with no row in this file is itself a finding,
and the first session after the date writes the row or writes "not read,
because …". No objective is carried past a checkpoint without one.

---

## O1 — 50 paying customers per month by 2026-12-08 — **RESET 2026-11-10**

### Reset, 2026-11-10 (founder's decision)

**Verdict: MISS, reset by the founder 28 days before the deadline.** The
last measured value was 2 payers / 30 d (2026-10-02) against a day-30 line
of 6, an interim line of 10 (10-31) and a day-60 line of 17 (11-08). None of
the three checkpoints after 10-02 was read into this file; the decision is
taken on the 10-02 numbers and on the absence of any read since, and that
absence is the second finding (see O2, "The process rule").

What the 90 days established, for whoever reads this next:

- **Activation moved; money did not.** `first_solve_10m` went 12.4% →
  25.6% (7 d to 10-02), `second_session_7d` 16.2% → 23.8%,
  `hint_to_solve` held ~87%. Payers / 30 d stayed at 2.
- **The free-quota wall (09-25) raised clicks and cut volume.** Plan clicks
  at the wall 19.3%, but weekly solves fell 1,675 → 693 and accounts
  63 → 33 in its first week. The 10-09 rule (≥ 3 trial-or-paid from the
  wall, else quota to 20) has no recorded read.
- **The day-30 falsification was written to fire and nothing fired it.**
  At day 30 the payer half of "below 4 payers AND signups below 250" was
  already true on the last data; the signup half was never read.

The original text follows unchanged.


**Set by the founder 2026-09-09.** Ninety days from that date.

### Where we start

Measured 2026-09-09 against the live database, 30-day window, internal
accounts excluded, money read only from `pro_events` where
`event='pro_purchase_completed' AND reason='stripe_webhook'`:

| | |
|---|---|
| **Paying customers, last 30 days** | **2** |
| Paying customers, last 90 days | 4 |
| Paying customers, ever | 4 — **3 real**; the 07-10 row is the founder's own test (corrected 09-12, below) |
| People reaching the app | 2,203 |
| App opens | 1,676 |
| Signups | 169 |
| People shown a Pro modal | 193 |
| Of those, clicked checkout | 5 |

So the objective is **25× in 90 days**, from a base of four customers in the
product's history.

### What 50/month decomposes into

Two rates carry everything, and both are measured:

- **signup → payer: 2 / 169 = 1.2%**
- **shown → click: 4.3%** (60-day window: 282 shown, 12 clicked) and
  **click → pay: 33%** (4 of 12). The second is healthy; the first is the
  broken link, and it is what `paywall_ask_efficiency` exists to move.

Three ways to reach 50, using only measured rates:

| Route | What it needs | Verdict |
|---|---|---|
| **Traffic only** — rates unchanged | 169 → **4,200 signups/month** (25×), i.e. ~55,000 people/month against 2,203 today | Not reachable in 90 days by any lever we have |
| **Conversion only** — traffic unchanged | signup→payer 1.2% → **30%**. Nothing in the funnel supports a 25× conversion step | Not real |
| **Both** — the only honest route | signup→payer 1.2% → **5%** (4×, twice what the paywall claim targets) **and** signups 169 → **1,000/month** (6×) | Hard, and this is the one to plan against |

**The plain statement: 50/month needs roughly 6× the traffic AND the paywall
work landing at double its own target.** Signups did grow +94% in the 30 days
to 09-08 — real, and the fastest we have gone — but 6× in 90 days means
holding roughly that rate for three consecutive months while the base grows.

### Why this is written down anyway

A number this far out is not a forecast, it is a direction with arithmetic
attached. Written like this it produces a **reading** at each checkpoint
instead of a vague sense of having fallen short — we will know which of the
two factors failed, and by how much, which is the thing that changes what we
do next.

### Checkpoints — a trajectory, not a hope

Even growth to 25× is ~2.9× per month. Compounding from 2:

| Date | Payers / 30d | Signups / 30d | signup→payer |
|---|---|---|---|
| 2026-09-09 (day 0) | 2 | 169 | 1.2% |
| **2026-10-09** (day 30) | **6** | 340 | 1.8% |
| **2026-11-08** (day 60) | **17** | 600 | 2.8% |
| **2026-12-08** (day 90) | **50** | 1,000 | 5.0% |

Read on those three dates. Each reads **both** columns, because the whole
point is knowing which factor is missing.

### Falsification, stated in advance

- **Day 30 below 4 payers AND signups below 250** → neither factor is moving
  and 50 is not the right target. Reset it at day 30 to what the trajectory
  actually supports rather than carrying a number nobody believes for another
  60 days.
- **Signups on trajectory, payers not** → the constraint is the paywall.
  Everything goes to `paywall_ask_efficiency` and the moment/audience work in
  `docs/plans/signup-to-subscriber-2026-09-08.md`.
- **Payers converting, signups not** → the constraint is traffic. The
  2026-09-08 keyword read is the map: our long tail is company-specific
  fintech interview queries, and 81% of clicks are still our own brand name.
- **Neither** → the objective was the wrong shape and the honest move is to
  say so and pick a different one, not to extend the deadline.

### Correction, 2026-09-09: what a purchase actually looks like

Measured against all four purchases in the product's history
(`docs/reads/purchase-timing-2026-09-09.md`): **every one was a first-session
decision, made with ten solves or fewer, between 14 minutes and 5 hours after
the buyer's first tracked event.** Their present-day solve counts of 24-39
were earned *after* paying.

Both purchases since 2026-07-23 came from the **milestone modal's 6-solve
rung**, first session, 31 seconds and 7 minutes from modal to payment. That
rung shipped on 07-23 and is the only paywall change in our history that has
been followed by a sale.

Three consequences for the decomposition above:

- The signup→payer rate of 1.2% is not a nurture rate. It is a rate at which
  arriving visitors decide inside one sitting.
- `paywall_ask_efficiency` keeps its billing, but **not aimed where the plan
  aims it.** The surface with a track record is the milestone ladder's first
  rung at six solves, not the Hard lock and not the returning engaged
  account. Nothing has ever been sold to a user with a month of history.
- The counter-example is decisive rather than merely absent. Our deepest
  non-payer has 149 solves and told us in writing he is learning for his CV
  with no deadline. Depth without a deadline does not buy.

The 09-20 / 09-29 / 11-24 reads stand. What changes is where to look first
when they come back flat: at whether the six-solve rung still fires and still
converts, before concluding anything about the lock surfaces.

**And it is firing.** Over the 30 days to 2026-09-09, 138 new people reached
six distinct solves and **135 of them (98%) were asked**; 5 clicked, 2 paid.
The ask machinery has no leak. So the binding constraint on the payer column
is the 138 — not the 98%, and not the wording of the modal.

**O1 restated in the terms the data supports:** fifty payers a month needs
about **3,450 people reaching six solves a month**, against 138 today. That
is the same 25× the traffic arithmetic already gave, now anchored to a
mechanism we have watched work rather than to an abstract signup→payer rate.
It also says which 25× to chase: not visitors, not signups, but **people who
get to their sixth solve**. Activation is the objective's real denominator.

Measured the same day, people by `aid` over 30 days: 1,148 entered the app,
663 opened a challenge, **314 solved one**, 149 reached six. Two halvings,
and the sharper one is 663→314 — 349 people who clicked into a challenge and
never produced a correct query. After the first solve the funnel holds (1→2
is 82%, 2→3 is 89%). Everything hard happens before the first correct query,
which is exactly where the **09-13 105-opener read** is pointed.

(An earlier version of this paragraph cited "5,069 accounts with zero solves".
4,989 of those are `guest_*` rows and guests get a new identity per page load,
so it was a page-load count. Only 79 registered accounts have never solved.)

### What serves it, and what does not

Claims currently pointed at O1, with their own read dates:

| Claim | Reads | Serves |
|---|---|---|
| paywall surfaces (preview/lock) | 2026-09-20 | signup→payer |
| cold start | 2026-09-29 | signup→payer (and the ordering: never sell before value) |
| paywall ask efficiency | 2026-11-24 | signup→payer — the main lever |
| goal-setting: marker or cause | 2026-11-24 | signup→payer, observation only |
| review ask | 2026-10-08 | traffic, via third-party text |
| blog + comparison practice exits | 2026-10-08 | traffic composition |
| 105 opener | 2026-09-13 | activation, upstream of both |

**Does not serve it, and must not be started for it:** ads (settled
2026-09-08 on arithmetic — ~$24/month at our volume, against a paywall we are
trying to make work); discounts (our four buyers were deadline-driven, not
price-shopping); more FAANG company pages (2026-09-08: their query space
belongs to Redshift and BigQuery, not to us).

### The constraint that outranks the objective

**Nothing monetisation-adjacent ships before 2026-09-29.** `purchases` is a
directional guardrail on both the 09-20 and 09-29 claims, and moving who sees
a paywall makes both unreadable. An objective is not a reason to break the
read calendar — if it were, the objective would be unmeasurable too.

### Correction, 2026-09-12: the baseline was measured during an outage

From 2026-09-08 08:53Z the database rejected every registered-user write —
no account could be created and no registered account could save (ledger:
"users writes restored"). The 09-09 starting row above was read inside that
window. Its "Signups 169" counts `signup_completed` events, and every one of
those after the break is a person who finished the form and got no account;
measured 2026-09-12, that is 36 people. Nothing above changes shape, but two
things follow for the reads:

- The first days of the objective produced zero accounts **by construction**,
  not by demand. At the day-30 read, treat 09-08 08:53Z → the apply time as a
  hole in the signups column and say so; do not read the recovery week after
  it as growth.
- The people-reaching-six-solves denominator is unaffected (it is read from
  `pro_events`), which is one more reason it is the honest denominator.

### Correction, 2026-09-12: the fourth payer was the founder

The 07-10 `pro_purchase_completed` row (`guest_1783707523106`, $19) is the
founder's own test subscription — Stripe shows the customer as the founder's
address, created and cancelled within 32 minutes. Real paying customers in the
product's history: **three** (07-22 annual $99, 08-23 monthly $29, 09-01
monthly $29; gross $157). "Paying customers, last 90 days: 4" above is 3 by
the same correction. The rates in the decomposition move by a rounding error;
the sentence that changes is the one about renewals: no monthly subscription
has ever renewed, and the two monthly payers both tried to cancel inside
their first month (docs/reads/checkout-clickers-2026-09-12.md §4).

### Interim targets, set by the founder 2026-09-12 (week-1 plan, item 14)

| Date | Payers / 30d | If missed, the one sentence to write |
|---|---|---|
| **2026-10-31** | **10** | which of the three factors — people reaching six solves, clicks per person shown, click→pay — is below its line in the Friday table, by how much |
| **2026-11-30** | **25** | same sentence, plus whether the traffic investment (item 12) had started and when |
| **2026-12-08** | **50** | the objective's own falsification above |

Read from the Friday funnel table (item 13, `weekly-funnel-friday` task):
payers are `pro_purchase_completed` with `reason='stripe_webhook'`, people
by username, in the trailing 30 days on the date. Payer churn is read next
to it from the same date: subscriptions cancelled inside their first month
(measured 2026-09-12: **2 of 2 by intent, 1 of 2 in Stripe** — both monthly
payers pressed cancel inside their first month; one reached Stripe by email,
the other's press never left the app, see
docs/reads/checkout-clickers-2026-09-12.md §4). Read it from Stripe →
Subscriptions, never from `users.data.proAutoRenew`. A month that hits the
payer number while churn stays at 2 of 2 has not hit it.

### Weeks 3–4 watch (founder's plan, items 10–11, set 2026-09-12)

- **Item 10:** modal→checkout (clicks per person shown, `milestone_solves`)
  from **3.4%** toward **15%** by 2026-10-09, read every Friday
  (`modal_click_rate`). Item 12 — traffic spend — does not start before this
  line has moved; that is the founder's order, not a preference.
- **Item 11:** the signup → activation → payment cohort table lives in
  `docs/reads/cohorts-2026-09-12.md` (query `scripts/cohort-report.sql`) and
  the Friday task appends each completed week. First read: registered
  accounts activate at ~50% per cohort and pay at 1.1% overall; no cohort has
  ever produced a payer after its first days.

### The path, written 2026-09-12 (day 3)

What it takes, in the order it has to happen, each line tied to a read:

1. **A product that can take a signup.** Restored 2026-09-12 10:58Z after four
   dark days. Read the postgres error log weekly; nothing below is readable
   while writes fail.
2. **Activation is the denominator: people reaching six solves, 164 in the
   30 days to today.** The sharpest halving is opened → first correct query
   (663 → 314). Levers with dates: the 105 opener (reads 09-13), the
   `intentRouting` flip (09-13, reads 10-13), cold start (09-29), the
   onboarding intake in front of the quiz (built 09-12, flips 09-16, reads
   09-30 on `first_run_reach`), adaptive placement behind it (built 09-12,
   flips 10-01, reads 10-15 on the interview-ready opener), the Coach
   trusting that placement instead of asking twice (built 09-12, flips 09-27,
   reads 10-11 — 4 of 102 goal starters ever took a curriculum step), and the goal-picker gap (68.6% vs 35.2%,
   confounded by self-selection — the intake is the first design for it,
   optional by instruction).
3. **Traffic goes where the users already come from: Bing.** The
   `/sql-exercises/` title (reads 10-09), the competitor pages and indexing
   (10-12), and the free half of the backlink plan, shipped. The other half
   is founder outreach. On Google the one target is `/sql-exercises/` at
   position 24.5.
4. **Monetisation, only from 09-29, only where it has sold:** the six-solve
   rung, first session. The interview-intent majority (228 of 317 declarers)
   and the Capital One signal say what Pro should buy: a timed mock of the
   real screen behind the countdown card (`interviewCountdown` after the
   09-20 read; price the mock after 09-29).
5. **Founder-only:** write to the 22 interview-history accounts; backlink
   outreach T1–T3; close PR #38.

The arithmetic has not changed: 50 payers needs about 3,450 six-solvers a
month at today's 1.4% rung-to-pay, or 1,000 at a 5% rung that nothing yet
supports. Day 30 resets the number to what the trajectory supports — the
rule is written above and is not renegotiated on the day.

---

## How to add an objective

One at a time. It needs: a number, a date, the measured starting point, the
decomposition into rates that already exist as metrics, checkpoints, and what
we would conclude at each. An objective without a falsification is a slogan.
