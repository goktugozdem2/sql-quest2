# Pilot seat codes — runbook (2026-12-01)

**Why.** On 2026-11-30 the orchestrator (founder-delegated, "hepsine sen karar
ver") approved two free pilots: Fullstack Academy (one cohort, up to 30
people, 3 months) and Georgia Tech MSA career services (up to 50 students, 3
months). Decision row: `docs/agent/fleet/orchestrator-decisions.md`,
2026-11-30, "(a) P1 pilots as drafted". Pro is server-owned, so until this
there was no way to give those seats except SQL by hand, one person at a time.

**What.** A code is a row in `public.pilot_codes` (organisation, seats, Pro
term in days, the date after which it stops opening seats). A person opens
`https://sqlquest.app/app/?pilot=<CODE>`:

- signed in → Pro for `term_days` from that moment, one line: "Pro is on until
  <date> — courtesy of <org>."
- a guest or a cold visitor → asked to create a free account (or sign in); the
  code waits in the browser for two weeks and is redeemed right after.
- refused, with a plain line, when the code is unknown or closed, every seat
  is taken, this account already used it, the account pays for Pro (never
  touched), or its Pro already runs past the pilot's end.

The grant is the service-role path only: `supabase/functions/redeem-pilot-code`
checks the account's session token, decides (`_shared/pilot-code.ts`), then
calls `public.sq_claim_pilot_seat`, which locks the code row (the seat cap
holds when two people press at once), records the seat in
`public.pilot_redemptions` (one per account per code) and merges
`proStatus true, proType 'pilot', proExpiry, proAutoRenew false,
proGrantReason 'pilot:<org>'` into `users.data`. One `pro_events` row,
`pilot_redeemed {code_org, seats_left, term_days, pro_expiry}` — never the code.

## Turning it on (once, in order)

1. `supabase db query --linked -f supabase/migrations/20261201100000_pilot_codes.sql`
   (rehearsed on local Postgres: `supabase/manual/pilot-codes-replica-test.sql`;
   rollback `supabase/manual/20261201_pilot_codes_rollback.sql`).
2. `supabase functions deploy redeem-pilot-code --no-verify-jwt`
3. `supabase functions deploy ai-tutor` — adds the `pilot` tier at the monthly
   cap (50/day). Without it a pilot account falls to the guest cap of 5.
4. Insert the codes (below).
5. Flip `pilotCodes: true` in `src/data/feature-flags.js` (flag-queue row 24),
   `npm run build`, merge. The link does nothing until this merge is live.
6. Open the link yourself on a test account, read the line, then check the row
   in `pilot_redemptions` and the `pilot_redeemed` event.

## Creating a code — one INSERT

Make the code hard to guess: a short prefix and 6+ random characters
(upper-case letters, digits, hyphens; 4–40 characters). The code is the key to
the seats, so it goes only to the institution, never into this repo, a ledger
line or an event.

```sql
insert into public.pilot_codes (code, org, seats, term_days, expires_at)
values ('<PREFIX-RANDOM>', 'Fullstack Academy', 30, 90, '2027-01-31T23:59:59Z');
-- and
insert into public.pilot_codes (code, org, seats, term_days, expires_at)
values ('<PREFIX-RANDOM>', 'Georgia Tech MSA', 50, 90, '2027-03-31T23:59:59Z');
```

- `org` is shown to the person ("courtesy of <org>") and stored on their
  account as `proGrantReason 'pilot:<org>'`.
- `term_days` counts from each person's own redemption: 90 days for a
  3-month pilot. `expires_at` is the last moment the code opens a seat, not
  the end of anyone's Pro — set it to the end of the window the institution
  agreed to hand the link out in.
- More seats later: `update public.pilot_codes set seats = 40 where code = '…';`
  Close a code early: `update public.pilot_codes set expires_at = now() where code = '…';`
  (people already in keep their term).

## The link to send

`https://sqlquest.app/app/?pilot=<CODE>`

One line for the institution: "Open this link, create a free account (or sign
in), and Pro turns on for 3 months." The decision row's rule: if a pilot
activates more than 60% of its seats in the first week, or the tutor budget
alarm fires, new pilots are capped at 20 seats.

## Reading redemptions

```sql
-- seats used per code
select c.org, c.seats, count(r.username) as redeemed, c.seats - count(r.username) as left,
       min(r.redeemed_at) as first, max(r.redeemed_at) as last
from public.pilot_codes c left join public.pilot_redemptions r using (code)
group by c.code, c.org, c.seats order by c.created_at;

-- who, and whether they practised in the last 30 days (metric pilot_activation)
select r.username, r.redeemed_at, r.pro_expiry,
       exists (select 1 from public.pro_events e
               where e.username = r.username and e.event = 'challenge_solved'
                 and e.created_at > now() - interval '30 days') as solved_30d
from public.pilot_redemptions r join public.pilot_codes c using (code)
where c.org = 'Georgia Tech MSA' order by r.redeemed_at;
```

`pilot_redemptions` is the truth for seats (service role only); `pro_events`
accepts anon inserts, so a `pilot_redeemed` row alone is not proof.

## Not in this version

- No admin page: codes are one INSERT; a page waits for a third institution.
- No per-person allow-list: anyone holding the link can take a seat, up to
  the cap. That is the cap's job.
- A pilot that ends is simply over (no grace, no renewal prompt). An ending
  note to pilot people is a separate decision.
