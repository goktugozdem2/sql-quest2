# Widening the promise, part 1: Python cleaning and the dashboard case (2026-12-16)

**Status:** plan, docs only. No code, no flag, no page in this PR.
**Commissioned by:** the orchestrator, per the founder's mission of 2026-12-15
(`docs/agent/objectives.md`, "Mission", rule 3: "The next step is a plan with
a falsification, not code"). Row in `docs/agent/fleet/orchestrator-decisions.md`,
2026-12-16.
**Owner after approval:** B3 (content) builds; B2 writes the metric into
`docs/agent/metrics.md` in the build PR; the laptop reads.

The mission's rule: a part of the job search goes into the product only when
dated reports show it in our buyers' rounds, and only with a ledger claim on a
money metric. The outward promise widens only after that claim reads `HIT` or
`MOVED`. This plan is that claim, written before any data, for the first
candidate the founder named.

---

## 1. The evidence

Scope: Amazon **Business Intelligence Engineer** (BIE) and analyst rounds.
That is where the evidence sits, and Amazon is the one company set that
produced a payer (CLAUDE.md, free-tier boundary). Row ids are from
`docs/reads/companies/amazon.md` (dossier of 2026-12-08, R1 row added
2026-12-15).

### Python in the process

| Row | Date | Type | What it shows |
|---|---|---|---|
| A1 | none shown, read 2026-11-22 and 12-08 | **first-party** (Amazon's BIE prep page) | "SQL and basic scripting" is a named BIE competency. No language named. |
| A11 | reported Apr 2026 | relayed report | Python in the online assessment |
| A13 | reported Jun 2025 | relayed report | Python in a loop round, in a notepad-style editor |
| A14 | reported Jun 2025 | relayed report | a Python quiz |
| A15 | reported Mar 2025 | relayed report | Python in the online assessment |
| R1 | 2026-12-15 | **reported to us** by a member, with screenshots of their own answers | Python without pandas in the technical screen: clean a list of None, blanks, zeros and repeats, keep the order (`docs/reads/amazon-bie-candidate-report-2026-12-15.md`) |
| A3 | "updated" stamp 2026-11 | prep guide | the screen spans SQL, Python, visualisation and business analytics. Low on its own. |

### Visualisation and the dashboard case beside the SQL

| Row | Date | Type | What it shows |
|---|---|---|---|
| A1 | as above | **first-party** | "visualisation, metrics and reporting" is a named competency. No tool named. |
| A4 | interview Sep 2026 | candidate report | design one page of metrics and charts for warehouse inbound performance, in the technical screen |
| A6 | interview Aug 2026 | candidate report | visualisation questions in the phone screen, beside three SQL problems |
| A7 | interview Oct 2025 | candidate report | "explain a dashboard you built" in onsite round 1 |
| A9 | reported Jul 2026 | relayed report | a stakeholder says a dashboard number is wrong: reconcile it |
| A13 | reported Jun 2025 | relayed report | "sales fell 6%, design the dashboard" in the phone screen |
| R1 | 2026-12-15 | reported to us | a late-deliveries dashboard for a delivery-operations manager (KPIs, charts) |

A12 and A14 also mention visualisation (dossier "What changed since
2026-11-30", item 4). They add no shape, so they are not cited here.

### How to read these rows

- **A9 to A15 are one family.** PracHub relayed all seven from Interview Query
  on 2026-12-03 and 12-04, each "AI-anonymized by the source". Four of the
  Python rows are that family. Treat them as one source that agrees with
  itself, not as four independent reports.
- **The independent rows are A1 (first-party competency), R1 (first-hand, to
  us), and A4 / A6 / A7 (separate PracHub posts).** For Python, the
  independent evidence is A1's "basic scripting" plus R1. For the dashboard
  case it is A1 plus A4, A6, A7 and R1.
- No frequency claim follows from any of this. Nothing here says "most BIE
  screens ask Python" or "the dashboard case is common". Each row says it
  happened in one round. Pages may not say more.

### What we do not know

- **Whether our buyers need it.** No payer has told us Python or a dashboard
  case cost them a round. R1 is a member, not a payer on record for this
  reason. Our payers are interview-shaped (3 of 3 by 2026-09-17), but we do not
  know how many target BIE roles at all.
- **How many of our people target Amazon BIE.** Amazon-tagged arrivals and
  `prepTarget.company = 'Amazon'` per 28 days are not in the repo.
  Laptop read needed (section 3).
- **Outside Amazon, nothing comparable.** Capital One's Python is the
  data-scientist assessment (pandas, scikit-learn), not the analyst one
  (`capital-one.md`, role variants). Revolut's analyst online test is
  "sometimes Python" in one low-confidence guide row (R5). Stripe's postings
  name Python in 11 of 19 (a posting, not a round). None of these is a
  reported analyst round with a Python cleaning task. The test stays Amazon
  BIE.
- **What Python Amazon asks for.** R1 says "without pandas". A13 says a
  notepad-style editor. We do not know if code is run, or graded on
  correctness or on reasoning. R1's interviewer said typos did not matter.
- **What a good dashboard answer looks like to Amazon.** No source gives a
  rubric. Our items can test metric definition (numerator, denominator,
  window) and chart fit. They cannot claim to match Amazon's grading.

---

## 2. The smallest test

### Candidates

| Option | Build | What it can tell us | Why not / why |
|---|---|---|---|
| **(a) Fake door + waitlist** ("Python screen practice, coming soon") | smallest: one card, one event | interest (clicks, emails) | **Rejected.** It measures use, not money, and the mission rule needs money or the path to it. It also claims a part of the interview the product does not cover, which is what rule 2 forbids ("built as practice in the product before any page claims it"). Same failure as an outward claim, only inside the app. |
| **(b) A Pro-only set of Python-cleaning items** (challenge-style, runnable) | large: the bank runs SQLite in the browser. Running Python means Pyodide, megabytes over the bundle budgets (`.size-limit.json`), and a new grader | whether people pay for runnable Python | **Rejected for now.** A new runtime before we know anyone pays is the opposite of least-build. It also tests only half the candidate (no dashboard). |
| **(c) A short practice mock on the existing engine: Python cleaning and the dashboard case, first 3 free, the rest Pro** | small: content only. One entry in `src/data/mock-interviews.js`, the existing `mcq` type plus written SQL, the case round's free-preview code (`src/utils/case-round.js`), one new modal reason | whether people who hit the free part go to checkout and pay from that modal | **Chosen.** |

### Why (c)

- **It has a working precedent.** The Metrics & Case Round
  (`metrics-case-round`, ledger 2026-11-22) is the same shape: the non-SQL
  half of the interview, on the same engine, nine multiple choice and three
  written SQL, first 3 free, then the Pro modal with its own reason. No new
  question type, no flag, no price change. Its read is due **2026-12-20**,
  before this would ship, so we learn the shape's discoverability first.
- **Python without a Python runtime.** R1's task is a reading-and-reasoning
  task ("remove None and blanks, then zeros, then repeats, keep the order").
  That maps to multiple choice that is honest about what it is: which of four
  functions returns the right list, what this snippet returns, which line
  breaks the order. A13's notepad editor and R1's "typos did not matter" both
  point to reasoning over running. The build PR pins every correct option by
  running the snippet under `python3` in a test (the GitHub runners ship it),
  the same way the case round pins every number with a query.
- **The dashboard case fits multiple choice plus written SQL.** Define "late"
  (numerator, denominator, which orders count), pick the chart, pick the cut
  that answers the manager's question, read a number someone says is wrong
  (A9). Then write the KPI's SQL on `ecommerce.order_events`, the table that
  already holds card 380's event log. It has no promised date, so the SLA is a
  given stated in the prompt (the case round's £1,440 is the precedent).
- **Clean attribution.** Its own `interviewId` and its own modal reason give
  a money path no other surface shares.

### Shape, for the build PR (not built here)

- Id `bie-python-dashboard`, title "BIE Screen: Python Cleaning & Dashboard
  Case". Company "General" with an Amazon tag in the app's Amazon view. It
  is a practice set with our own length and count, never "Amazon's format".
  The `pinSub` / `formatLine` / `clockLine` copy says practice screen, the way
  the Stripe mock does (CLAUDE.md, Stripe section).
- About 10 items, 40 minutes: 4 Python reading items, 4 dashboard-case items,
  2 written SQL on the KPI. Order: one Python, one dashboard, one SQL in the
  free three, so a free person sees each part before the modal.
- `freeQuestionCount: 3`. A free run ends on the Pro modal, reason
  `bie_screen`.
- **Where it is found, in the app only:** the Interview tab's general section,
  the Amazon company view, and the Coach's mock offer for a person whose
  `prepTarget.company` is Amazon. **No company-page line, no homepage line, no
  email.** That is the mission's "no page promises more than SQL".
- No new question type, no new runtime, no flag. If the data.js gzip budget
  does not hold the entry, the build PR raises it in its own `chore(size)`
  commit, as the Stripe set did on 2026-12-04.

### Cells and experiments

- **This is not an A/B.** Everyone who can see the Interview tab sees it. It
  takes **no cell** under the cap of two live A/Bs per funnel step × device
  (orchestrator 2026-11-24). Live today: open → first run (`mobileRunBar`,
  `runnableStarter`, `companyDirectOpen`), 1 → 3 solves (the company ask from
  12-18). The mock sits on the Interview tab, after those steps.
- **Tournament.** `firstSessionTournament` is still `false` in
  `src/data/feature-flags.js` on 2026-12-16 (launch planned 12-12). If it is
  on by the read, arms B and D's one-layer rule (`pathLayerDecide`) covers
  automatic asks only. This modal opens when the person finishes a mock they
  chose to start, the same as `case_round`, and the build PR checks that it
  passes through the same queue rules. The read is split by `tArm`, n only.
- **Free-quota holdout.** The holdout arm reads `freeQuota` off. It does not
  touch a mock's `freeQuestionCount`, so both arms meet the same three free
  items. The read is split by `fqArm`, n only, never pooled into a rate.
- **Case round.** Both mocks sit in the same tab and both end on a Pro modal.
  The read reports `case_round` beside `bie_screen`, and a person who meets
  both is counted once, under the first modal they met.

---

## 3. The ledger claim, written before any data

Goes into `docs/agent/ledger.md` with the build PR, word for word, under
"BIE screen: Python cleaning and the dashboard case (mission part 1)".

- **Metric.** `bie_screen_funnel`, new, defined here and written into
  `docs/agent/metrics.md` by the build PR. It follows `case_round_funnel`,
  people by `aid`, internal accounts and the shared bot filters out:
  1. **Entered**: `interview_started` with `interviewId =
     'bie-python-dashboard'`, split by `preview`.
  2. **Finished the free part**: `interview_completed`, same id, `questions` =
     `freeQuestionCount`.
  3. **Saw the ask**: `pro_modal_shown` with `reason = 'bie_screen'`.
  4. **Went to Stripe**: `pro_checkout_clicked` with `modalReason =
     'bie_screen'`.
  5. **Money**: `pro_trial_started` or `pro_purchase_completed`
     (`reason='stripe_webhook'`, distinct payers by the metrics.md rule),
     joined by username within 24 h of step 4. A trial's money is its
     `after_trial` row.
  This is "checkout from that surface", the mission's money test. It rolls up
  into `visitor_to_payer` and `trial_funnel`. It is not use.
- **Baseline.** **Laptop read needed, before the build PR merges.** None of
  these numbers is in the repo, and none is estimated here:
  - `case_round_funnel` steps 1 → 5 over the 28 days to the ship date (the
    shape's own baseline; its 12-20 read lands first);
  - `pro_modal_shown → trial or paid` for `reason = 'interview_locked'` over the
    same 28 days (the comparison the case round used);
  - people with `prepTarget.company = 'Amazon'` or an Amazon company view, per
    28 days. This says whether 20 entries is reachable at all.
  The new surface itself starts at 0.
- **Target.** By the read date: at least 20 people enter, and at least one
  person pays (`pro_purchase_completed`, `stripe_webhook`) whose checkout click
  carries `modalReason = 'bie_screen'`.
- **Verdicts, fixed now:**
  - **HIT**: 2 or more distinct payers from the `bie_screen` modal.
  - **MOVED**: 1 payer, or 2 or more trials started, from that modal, and its
    modal → checkout rate is not below `case_round`'s over the same window.
  - **MISS**: 20 or more entered, and 0 trials and 0 payers from the modal.
  - **UNREADABLE**: fewer than 20 entered. The test was not found, so demand
    was not tested.
- **Ship and read dates.** Build no earlier than the case round's 2026-12-20
  read, ship on or before **2026-12-28**. **Read 2027-01-25** (28 days from
  12-28), by the laptop. If the ship slips, the read is ship + 28 days and the
  build PR restates it. That stays inside O2's window (2027-02-08).
- **Falsification (before the data).** The idea is that people preparing for
  BIE rounds pay for practice on the non-SQL parts. It is false if 20 or more
  people sit the free three and none of them starts a trial or pays from that
  modal. It is also weakened if `bie_screen`'s modal → checkout rate is below
  `case_round`'s: then the non-SQL half sells no better as BIE content than as
  general case content, and the Amazon framing is not what buyers pay for.
- **Kill rule.**
  - **MISS**: no more Python or dashboard items, no page line, and this
    candidate is closed for the mission. The mock stays in the app as it is.
    Removing practice someone may be using costs more than it saves, and
    the Pro part is behind the same gate as every other mock. The next
    candidate (behavioural answers, or CV / applications) needs its own plan.
  - **UNREADABLE**: move it once: a Coach step for Amazon targets, and the
    in-app Amazon company view's first screen. Re-read 28 days later on the
    same rules. A second UNREADABLE counts as MISS.
  - **Harm stop, any day:** a dispute or refund that names this set, or a
    complaint that it claims to be Amazon's format: the Pro modal reason goes
    back to `interview_locked` copy and the founder is told the same day.
- **Confounds.** Amazon traffic is small (the page: 121 impressions and 2
  clicks in 28 days to 11-28), so the read reports people, never rates, below
  20. The case round's 12-20 verdict may change its placement inside the
  window: note any change by date. Any Amazon company-view change in the
  window (first screen, set gate) is listed in the read.

---

## 4. What stays unchanged

- **No page promises more than SQL** until this claim reads `HIT` or `MOVED`.
  That covers the homepage, the Amazon page, every company page, `llms.txt`,
  meta / OG / JSON-LD text, emails and posts. The Amazon page's existing
  sourced line on visualisation beside the SQL is a format fact with dated
  sources, not a promise, and it stays as it is.
- **After HIT or MOVED**, widening is its own PR: one sourced sentence on the
  Amazon page that the app has a practice screen for the Python and dashboard
  parts, in the practice-screen voice, never "Amazon's format", never "most
  asked". It needs its own claim on the page door.
- **O2 is unchanged:** 10 paying customers per 30 days by 2027-02-08, the
  01-09 checkpoint at 6. This test is judged by money for that reason. If the
  SQL funnel needs every hand (reverse rule in the orchestrator row), this
  plan waits.
- Prices, plans, trial terms, the free quota and the company-set gate do not
  change. The mock uses the case round's free-preview shape.
- The SQL bank, the Skillmap's nine axes and the challenge engine do not
  change. Python is not a tenth axis and has no challenge type.

## 5. What needs the founder

- **Nothing to approve before the build.** The build is content on the
  existing engine with a new modal reason. It sets no price, flips no money
  flag, sends nothing outward and writes nothing to production. It merges
  through A0's gate.
- **The rejection right.** The founder can reject this plan. The orchestrator
  row's reverse rule drops it the same day.
- **Production reads, on the laptop:** the three baselines in section 3
  before the build merges, and the read on 2027-01-25.
- **Any outward widening after HIT or MOVED** (a page line, an email or a post
  that says the product covers more than SQL) is an outward claim. It needs
  the founder's go before it ships. So does any mail to the members whose
  reports are R0 / R1. Their consent covers sharing their questions with
  names withheld. It does not cover being marketed to about them.
