# Customer voice — week to 2026-11-29 (E1, weekly)

The reasons people gave us this week, and where each one points. Reasons
only: no names, no addresses, no ids. Sources, read 2026-11-29 ~05:00 UTC
(read-only Supabase MCP + the founder's Gmail):

- `feedback` rows 10–20 (2026-11-23 → 11-28). All are the asked
  `exit_reason` prompt; none carries contact, none is a widget message, and
  none of `day2` / `purchase_reason` fired this week. Nothing new since
  row 20.
- Replies to the founder's hand-written notes, 11-22 → 11-29.

This is the first `customer-voice-*` read; there is no earlier week to
compare against. n is tiny: read the rows, do not rate them.

## 1. The exit-reason prompt (asked when the Pro modal or the quota wall closes)

| Answer | Rows | People | Notes |
|---|---|---|---|
| `more_free` | 4 | 4 (maybe 3) | Three registered, one guest; three say intent `learning`. Two came from the same time zone and browser build 74 min apart, so they may be one person on two accounts. |
| `too_expensive` | 4 | 2 | One registered monthly **payer** whose renewal has failed since 11-23, intent `interview` (E1 drafted the annual-or-cancel note on 11-28; see section 3). The other is one guest who answered three times in two hours, on a browser build months older than every other row, from the founder's time zone and language. Treat it as unverified, possibly internal, until someone checks it. |
| `not_ready` | 2 | 1 | The same registered person twice (Pro modal on 11-26, quota wall on 11-27), intent `job_ready`. |
| `not_what_i_need` | 1 | 1 | Registered, intent `job_ready`. |

Where it points:
- **`more_free` (4 people) is the free quota.** It is the most common answer
  this week, and three of the four are learners rather than interview
  people. It feeds the pre-registered quota rule (10 → 20 solves, ledger
  "the free quota"); it does not argue for a price change. No new BACKLOG
  line: the rule already exists, and four answers do not move it.
- **`too_expensive` has one real voice, and that person had already paid.**
  This is a paid-churn reason, not a never-bought one, and it is handled
  by the founder's note (section 3). One person is not a price signal.
- **`job_ready` people answer "not ready" or "not what I need".** Both
  job-ready answers this week said the product is not for them yet. It is
  too few to act on. Watch whether `job_ready` keeps answering this way
  next week.

## 2. Replies to the founder's notes

- **A Stripe-interview trial user (interview on 12-04)** answered "anything
  you expected for Stripe that isn't there?" with two specific asks:
  1. **More Stripe-shaped SQL**: payment performance, merchant
     segmentation, product adoption, fraud and disputes. The bank has six
     Stripe-tagged questions on the card-transaction dataset, on merchants,
     risk tiers and disputes (ids 280, 286, 292, 293, 294, 298), plus 297
     (duplicate swipes), which is tagged for another company. None were in
     the plan she was sent, so she had not seen them. **Product adoption**
     (feature uptake, activation by cohort) has nothing behind it. →
     `FB-2026-11-29-1`.
  2. **Progressive follow-ups**: after the first query is right, the
     interviewer adds a business constraint or asks you to explain an
     anomaly. The app ends a question at the correct result. This is the
     same idea as the existing backlog item "mock follow-up question after
     a correct answer" (B6 list, item 10), now asked for by a user, not
     just seen at a competitor. → `FB-2026-11-29-2`.
  She also thanked the founder for stating the trial's charge date and
  how to cancel plainly. That is a reason to keep doing it, not a change.
- **The 7 why-not-buy notes** (sent 11-27) and **the Wise date ask** (sent
  11-27): 0 replies after about two days.

## 3. What E1 did with it

- Drafted the Stripe user's reply: it points to the four existing
  merchant/dispute questions by title, says plainly that follow-ups and
  product adoption are not in the app, and asks one question for after her
  mock. The promise "I have put both on my list" is kept by the two FB lines.
- Re-checked the paid `too_expensive` note before the founder sends it
  (it must go before the Stripe retry, 2026-12-01 13:38 UTC). Its
  self-serve cancel link had been rewritten into a Google redirect (see the
  tooling note below). The link is removed; the note offers "reply
  'cancel'" instead.

## Tooling note (affects every E1 draft)

The Gmail connector's `create_draft` rewrites every URL it stores, bare or
in an anchor, with or without `https://`, into a
`google.com/url?q=…&ust=…` redirect at write time. A raw read of a test
draft on 11-29 showed this. The "clean links" in the 11-28 draft were
rewritten the same way and went out like that. Until the connector is
fixed, E1 drafts carry no URLs. They name the challenge by title (the
Practice search matches titles) or name a button in the app. If a link
matters, the founder pastes it in Gmail before sending.
