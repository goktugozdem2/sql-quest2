# Customer voice — week to 2026-12-06 (E1, weekly)

The reasons people gave us this week, and where each one points. Reasons
only: no names, no addresses, no ids. Sources, read 2026-12-06 ~05:45 UTC
(read-only Supabase MCP + the founder's Gmail):

- `feedback` rows 21–31 (2026-11-29 → 12-06): eight asked `exit_reason`
  answers, two `day2` answers, one open widget message. No
  `purchase_reason` row fired.
- Replies to the founder's hand-written notes, 11-29 → 12-06.

Second weekly read (the first: `customer-voice-2026-11-29.md`). n is tiny:
read the rows, do not rate them.

## 1. The exit-reason prompt (Pro modal closed)

Every answer this week came at 6–8 solves, i.e. at the solve-count Pro
modal, not at the quota wall.

| Answer | Rows | People | Notes |
|---|---|---|---|
| `too_expensive` | 4 | 4 | Three registered, one guest; all four intent `interview`. **One of them started an annual trial an hour after answering**, at the free-quota wall. |
| `more_free` | 3 | 3 | Two registered, one guest; intents `job_ready` ×2, `learning`. |
| `not_ready` | 1 | 1 | Registered, intent `interview`, arrived from a company page. |

Where it points:
- **`too_expensive` is now the interview people's answer, and it is not
  final.** Last week it had one real voice (a lapsed payer); this week four
  interview-intent people gave it, and one of them took the annual trial
  within the hour once the trial terms were in front of them at the quota
  wall. A "too expensive" at 6 solves reads as "not yet worth it", which is
  the same reading as last week's. No price action: four answers, one of
  which converted to a trial, do not argue for a price change.
- **`more_free` stays with learners and job-ready people** (3 of 3), as last
  week. It feeds the existing quota rule; no new BACKLOG line.
- **`not_ready` (1)**: an interview person with no date yet. Handled by the
  date ask (section 3).

## 2. The `day2` prompt and the widget

- **Two `day2` answers, both about clutter.** Row 27 (registered, learning):
  the main dashboard has too many sections and it is unclear where to start.
  Row 31 (guest, job-ready, on the Coach screen): the background is too
  dark, there are too many headers at the top, and the Browse page is too
  cluttered to navigate. Two people in four days, on two different screens,
  say the same thing. → second voice on `FB-2026-12-04-1`, recorded as
  `FB-2026-12-06-2` (the dark background and the header stack are new).
- The open widget message (row 21, guest, 0 solves) said they had found
  their own mistake. Nothing to act on.

## 3. Replies to the founder's notes

- **A payer whose renewal had failed since 11-23 asked to cancel** (reply to
  the 11-30 "too expensive" note, which offered annual-or-cancel). No reason
  was given beyond the earlier "too expensive". The founder cancels in
  Stripe; E1 drafted the confirmation.
- **The returning India payer who "said" they were hired had not been
  hired.** They answered the congratulations note: no offer yet, still
  looking, and the platform is "really helpful, interactive". The app's
  `hired` status came from one press of the Coach's "Got the offer? Switch
  to your first 90 days" link, which changes the Coach's whole front card
  with no confirmation. A second person pressed the same link this week,
  two minutes after opening two checkout sessions and forty minutes before
  asking to cancel; whether that one is true is not known. → `FB-2026-12-06-1`.
  E1's note told the payer how to switch back ("Back to interview prep" on
  the First 90 Days card).
- **The live-mock payer** accepted the founder's 45-minute mock (12-02) and
  sent slots (12-04); the founder proposed 9 December (sent 12-05). No reply
  yet; she is travelling until 12-08.
- **The Stripe-interview payer** wrote that her interview moved to "next
  week" and that she is staying on Pro (12-02). No date since.
- 0 replies to the other notes sent this week (three feedback replies on
  12-03, the Amazon renewal check-in on 12-03, five notes on 12-05).

## 4. What E1 did with it

- Drafts this week: replies to every registered exit/day2 answer with an
  address on the account, trial thank-yous with the charge date and how to
  cancel stated plainly, date asks to interview people with a company, the
  cancellation confirmation and the hired-status correction.
- Two BACKLOG lines: `FB-2026-12-06-1` (the one-press hired link) and
  `FB-2026-12-06-2` (clutter, second voice).
