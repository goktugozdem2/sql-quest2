# Metric registry

The verifier can only check a metric that is defined here. A PR that names a
metric missing from this file is reported as `UNDEFINED` in the ledger rather
than guessed at — a number the agent invented on the spot is worse than no
number, because it reads exactly like a measured one.

Adding a metric means adding its SQL. If you cannot write the SQL, you cannot
claim the change moved it.

---

## Shared filters

Every query below excludes internal and non-arm's-length accounts:

```sql
username !~* '^(test|demo|admin|qa)[0-9]*$'
AND username <> 'sqlquest'
AND username NOT ILIKE '%fabletest%'
AND username NOT ILIKE 'linktest%'
AND username NOT ILIKE 'internalroutine%'
AND username <> 'elena'          -- personal contact of the founder's
```

And two standing traps:

- `pro_events.metadata` is double-encoded. Read it as
  `((metadata #>> '{}')::jsonb)->>'key'`.
- **Check when an event was born before comparing windows** — and define
  birth as the first day with 5+ rows, never as `min(created_at)`:

  ```sql
  SELECT event, min(d) AS born
  FROM (SELECT event, created_at::date AS d, count(*) AS n FROM pro_events GROUP BY 1, 2) x
  WHERE n >= 5
  GROUP BY 1 ORDER BY 2;
  ```

  `created_at` is client-supplied — `new Date().toISOString()` in `track.js`
  and on the app's own events — so a browser with a wrong clock writes a row
  dated anywhere. `app_opened` has exactly one row at 2026-03-11 04:17Z; it
  carries an `aid`, so it was written after 07-28, while the event's real
  birth is 2026-07-11 (40 rows that week). `min(created_at)` reads 03-11 and
  would pass a window reaching back to April as clean; the first-appearance
  of `aid` reads 03-11 the same way, and so would a door's. Key the same
  query by `aid` presence or by door when that is what you are dating. A
  metric that jumped because the event shipped mid-window is not a result.
- **`isGuest` on `app_opened` (noted 2026-11-27):** isGuest on app_opened is unreliable before the deploy of fix/app-opened-isguest (2026-11-27 or later: date it as the first day with 5+ `app_opened` rows whose `isGuest` is `'true'`); use username LIKE 'guest_%' instead.
  Until then the event stamped the `isGuest` state, which a cold visitor's
  first render reads as false before guest mode starts — 11,763 of 11,764
  rows since 08-01 said `'false'`
  (docs/reads/retention-drivers-2026-11-27.md). From the fix it is
  `isGuestSession()` (src/utils/session-boot.js): true unless a non-guest
  account is signed in, so a pre-login visitor is a guest. On the deploy
  day itself both kinds of row exist; skip that day. An `app_opened` row
  written before guest mode starts still carries username `guest`
  (unchanged on purpose), so the `guest_%` fallback misses those rows:
  join them by `aid` to the browser's later `guest_<ts>` rows. The shared
  `isGuest` on other /app events is unchanged (it reads the state).
- **Local traffic before 2026-09-03 is in the data.** Until the localhost
  guard shipped (`ANALYTICS_MUTED` in app.jsx, the same test in track.js),
  smoke runs and browser QA against localhost wrote real rows with a fresh
  `aid` per run — tz `Europe/Istanbul`, `arrivalSrc` null, odd viewports
  (400x400, 756x469). Order of magnitude ~5 people/week, all inside the
  `(none)` door; the ledger's static contaminated-aid list cannot cover it.
  From 09-03 on, localhost sends nothing.
- **`landing_view` on the four main pages has a hole in it.** `home`,
  `after-the-sql-course`, `after-bootcamp` and `sql-for-the-ai-era` were
  tracked 2026-07-28..08-04 — 82 `home` rows from 61 aids, production
  traffic plus the 08-03 GSC crawler burst — then untracked 08-05..09-05,
  because the static-page injector skipped any page whose HTML contained
  the string "/track.js", and a comment saying exactly that landed on all
  four around 08-04. Live again from 2026-09-06 (first row 13:58Z). Read
  those four pages from 2026-09-06 only: a `min(created_at)` of 07-28 on
  `home` is the pre-gap build, not a baseline, and a window reaching back
  before 09-06 mixes five tracked days, a 29-day hole and the crawler. Any
  "landing traffic jumped" read across 09-06 is the fix, not growth. The
  hub, company and blog pages were tracked throughout. Split by `page`
  (`home`, `after-the-sql-course`, …) to compare like with like.
- **A renderer wrote 313 "people" on 2026-09-13.** Between 02:07 and 02:20
  UTC — the night `/questions/` shipped — 313 `landing_view` rows landed on
  question pages, one `aid` each, all tz `America/Los_Angeles`, no referrer,
  and 3 of them did anything afterwards. It passed `isBot()` (no "bot" in
  the user agent, not `webdriver`), so the rows are indistinguishable from
  a person by the tracker, and no row recorded a user agent. It doubled the
  week's headline landing count (1,046 raw, 631 without it, 2026-09-16 read).
  For any window that touches 09-13, drop browsers whose landing rows are
  all no-referrer + LA tz and who have no other event — that removed 408 in
  the week to 09-15, 46 and 15 in the two before. **From 2026-09-16**
  `track.js` records `ua` and `vis` on `landing_view` and sends
  `landing_engaged` on the first real input, and the denominator is
  `landing_people` below — not `landing_view`.

---

- **`users.created_at` is the last save, not the signup.** 317 of 338
  accounts carry a `created_at` equal to their `lastActive` (weekly read
  2026-09-07): the client upserts the whole row on every save. Count signups
  from `signup_completed` by aid, or from a username's first `pro_events`
  row — never from `users.created_at`. Since 2026-09-12 the client no longer
  sends `created_at`, so rows created after that date carry a real insert
  time; rows from before keep their last-save value.
- **No registered-user write landed between 2026-09-08 08:53Z and the fix**
  (ledger: "users writes restored"). In that window `signup_completed` is
  people who finished the form, not accounts; `users.updated_at` is frozen
  at 09-08 for everyone; anything cohorted on "has a users row" undercounts
  those days. Check `postgres_logs` severity ERROR before trusting a quiet
  week — 1,103 errors on 09-08 sat there unread for four days.
- **The 2026-08-26/27 burst is not people.** 165 browsers in ~36 hours, all
  `desktop:1919x992`, five US timezones, arriving through blog / SEO CTAs and
  `(none)`, 0 solves, 0 signups. Exclude that viewport on those two days when
  reading arrivals; the week-over-week "drop" that follows is the burst
  leaving, not demand falling (weekly read 2026-09-07).

## Reading an A/B with gbstats (2026-11-24)

Our A/Bs are small: a few people per arm per week. From 2026-11-24 a live
A/B on a yes/no metric is read with GrowthBook's stats engine (`gbstats`,
MIT, pinned in `scripts/ab/requirements.txt`) as well as by its count.
- **How:** `node scripts/ab/read-test.mjs <test>` prints the test's
  read-only SQL (the metric as defined in this file, plus the README step-2
  filters). Run it through `mcp__supabase__execute_sql`, then pass the rows
  back: `node scripts/ab/read-test.mjs <test> --counts '<rows>'
  --python <venv>/bin/python`. `--list` shows the tests it knows
  (`companyDirectOpen`, `mobileOneLayer`, and `mobileRunBar` with `--since`
  once it is on). For a test it does not know, run `python3 -I
  scripts/ab/read.py --control <arm> --arm <arm>:<users>:<conversions> …`
  on counts from this file's SQL. Python 3.11 in a venv, never the system
  site-packages.
- **Report one line per comparison:** n per arm, each arm's rate, the
  chance to beat control, the absolute difference in points with its 95%
  credible interval, and the frequentist p-value. Example: `direct 6/17
  (35%) vs list 3/14 (21%): P(beat) 81%, +13.9 pts [−17, +45], p = 0.52,
  directional (n < 15)`.
- **gbstats informs; the claim decides.** The pre-registered rule in the
  ledger (minimum n, points above control, stop dates) is still the verdict.
  A chance to beat control of 95% at 6 per arm is not a HIT if the claim
  says 120 per arm. Never rewrite a claim's falsification rule to a
  probability after the data is in.
- **When gbstats declines, say so.** Its tests are normal approximations.
  An arm at 0% or 100% (zero variance), an empty arm, or a 0% control
  for the relative uplift return no number (`ZERO_NEGATIVE_VARIANCE`,
  `NO_UNITS_IN_VARIATION`, `ZERO_NEGATIVE_BASELINE_VARIATION`). Report the
  counts and "gbstats declined". Never fill the gap with a formula of your
  own. Under 15 people in an arm the line is marked directional.
- **Not A/Bs:** `exitReasonAsk` and `day2Ask` have no arms (everyone in
  scope gets the ask), so there is nothing for gbstats to compare. Read
  them by their answer counts.

## `challenge_solve_through`

Of the people who opened a challenge, how many solved it. The content-quality
metric. Parameterised by challenge id.

Both events must share a window: `challenge_solved` starts 2026-06-30 but
`challenge_opened` only 2026-07-17, so an all-time ratio credits 17 days of
solves against zero opens and can exceed 100%.

```sql
WITH ev AS (
  SELECT username, event, ((metadata #>> '{}')::jsonb)->>'challengeId' AS cid
  FROM pro_events
  WHERE created_at >= :since            -- never earlier than 2026-07-18
    AND event IN ('challenge_opened','challenge_solved')
    AND <shared filters>
),
opened AS (SELECT DISTINCT username, cid FROM ev WHERE event='challenge_opened'),
solved AS (SELECT DISTINCT username, cid FROM ev WHERE event='challenge_solved')
SELECT o.cid,
       count(*)                                              AS openers,
       count(s.username)                                     AS solvers,
       round(100.0*count(s.username)/count(*), 0)            AS solve_through_pct
FROM opened o LEFT JOIN solved s USING (username, cid)
WHERE o.cid = :challenge_id
GROUP BY 1;
```

**Read within a difficulty band.** An Easy at 43% is a worse result than a Hard
at 90%.

## `debug_solve_through`

The Debug set ("an AI assistant wrote this query, find and fix the bug";
design `docs/designs/debug-question-type.md`, ledger "the Debug set").
Registered 2026-11-23, in its own PR, before the build's flag flips (rule 6b).
The items are challenge ids **331–342** (`type: 'debug'`,
`src/data/debug-challenges.js`). They exist in the app only while
`features.debugQuestions` is on, so **t0 = the flip date**. The window is
**t0 → t0 + 28 days**, and the baseline band is read **from the same window**,
never from an earlier period.

People are `coalesce(aid, username)`, where `aid` is
`((metadata #>> '{}')::jsonb)->>'aid'` (pro_events has no aid column; the
short form is shorthand everywhere in this file). Leave out internal accounts,
`metadata.bot`, and the crawler window sizes and fingerprints at the top of
docs/reads/funnel-2026-11-22.md.

- **Primary: Debug solve-through by difficulty.** People who opened a Debug
  item (`challenge_opened`, `challengeId` 331–342) and solved that same item
  (`challenge_solved`, same id) in the window, divided by the people who
  opened it. Counted per (person, item), then summed per difficulty band.
- **The band (the floor):** the same ratio, in the same window, over every
  other challenge of the same difficulty (all ids outside 331–342). The read
  is the gap in points, Debug minus band, per difficulty.
- **Openers:** distinct people with at least one `challenge_opened` on 331–342
  in the window.
- **Depth:** the share of those openers who reach **6 or more total distinct
  solves** (any challenge, all time up to t0 + 28 days).
- **Spot accuracy (descriptive only, no target):** from `debug_spot`, the
  share with `correct = true`. Only the first tap per item is recorded.

**Confound, stated in advance.** A Debug item opens with a prefilled editor
(the AI's query), and a blank-editor challenge does not. A prefilled editor
inflates first runs and solve-through: the person can press Run before
writing a line, and the fix is often one line. So the band is a **floor**,
not a peer. A Debug set at or above the band says little. A set far below
it says the format is broken. Compare the set **against itself over time**
first, and against the band only as that floor. Do not read
`challenge_first_run` or `open_to_first_run` for these items as activation:
the prefill moves them by construction.

**Other confounds.**
- Hard items are Pro, like every Hard question, so a Hard Debug opener who
  is not Pro meets the wall before the editor. Count openers from
  `challenge_opened` only (the wall writes `lock_reached`, not an open).
- Discovery reaches people in three ways, each with its own `src`:
  - the Practice chip (`debug_filter_on`);
  - the trap pages (`src=pattern-debug-<slug>`);
  - the AI pages (`src=ai-era-debug`, `src=validate-ai-debug`).
  - the Coach's Debug door (from its deploy, PR #373):
    `challenge_opened.openedFrom = 'coach_debug_door'`; see `coach_debug_door`.

  Split openers by source before reading a change in one of them.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :flip and created_at < :flip + interval '28 days'
    and event in ('challenge_opened', 'challenge_solved')
),
opened as (select distinct pid, (m->>'challengeId')::int cid, m->>'difficulty' diff
           from ev where event = 'challenge_opened' and m->>'challengeId' ~ '^[0-9]+$'),
solved as (select distinct pid, (m->>'challengeId')::int cid
           from ev where event = 'challenge_solved' and m->>'challengeId' ~ '^[0-9]+$'),
pairs as (select o.*, (o.cid between 331 and 342) is_debug, (s.pid is not null) did_solve
          from opened o left join solved s using (pid, cid))
select diff,
  count(*) filter (where is_debug)                                   debug_opens,
  round(100.0 * avg(did_solve::int) filter (where is_debug), 1)      debug_solve_through,
  count(*) filter (where not is_debug)                               band_opens,
  round(100.0 * avg(did_solve::int) filter (where not is_debug), 1)  band_solve_through,
  count(distinct pid) filter (where is_debug)                        debug_openers
from pairs
group by diff
order by case diff when 'Easy' then 0 when 'Medium' then 1 else 2 end;
```

**Thresholds, copied from the ledger claim (written before the data).**
- **Target:** Debug solve-through within 10 points of the band, and at least
  40 openers in 28 days.
- **Falsification:**
  - fewer than 20 openers in 28 days with discovery live → freeze the set at
    12;
  - solve-through more than 20 points below the band → fix the UX before
    adding items.

## `postgres_mode_use`

PostgreSQL mode, the opt-in engine switch on the challenge page (flag
`postgresMode`; plan and flip rule `docs/plans/postgres-mode-flip-2026-11-25.md`,
ledger "PostgreSQL mode — the opt-in switch"). Registered 2026-11-25, before
the flip and before any event existed in production, so nothing here was fit
to data. **t0 = the flip date**; the window is **t0 → t0 + 28 days**. The
switch renders only at 768 px and up with a fine pointer (not on a
touch-first device, and not on one reporting under 4 GB), so every row is a
mouse-or-trackpad tablet/desktop viewport by construction; a `mobile:`
viewport on any of these events is a bug, not a person.

People are `coalesce(aid, username)`. Same exclusions as `debug_solve_through`
(internal usernames, `metadata.bot`, the crawler fingerprints at the top of
docs/reads/funnel-2026-11-22.md). All events are written with reason
`activation_funnel`.

Events (`PG_MODE_EVENTS` in `src/utils/postgres-mode-gate.js`):
- `postgres_mode_toggle_shown` — once per page load, the first challenge the
  switch rendered on. The denominator.
- `postgres_mode_picked` — the person moved the switch to PostgreSQL.
- `postgres_mode_ready` `{challengeId, loadMs, cold}` — PostgreSQL answered on
  that challenge; `cold` is the first time on that page load (engine + PGlite
  fetch + boot + tables), later ones are a challenge switch (tables only).
- `postgres_mode_unavailable` `{challengeId}` — off the allow-list.
- `postgres_mode_failed` `{challengeId, error, ms}` — the engine or PGlite did
  not load; `error` is a short reason (`integrity`, `HTTP 403`, `network`,
  `memory`, `engine_script`, `other`), never the message or a query.
- `postgres_mode_submitted` `{challengeId, verdict}` — `correct | wrong | error`.
  Never a solve: it writes no `challenge_*` event, attempt, XP or quota.
- `postgres_mode_left` — back to SQLite.

- **Primary: pick rate.** People with `postgres_mode_picked` ÷ people with
  `postgres_mode_toggle_shown`, in the window.
- **Depth: submit rate.** Pickers with at least one `postgres_mode_submitted`
  ÷ pickers. Correct share of those submits is descriptive.
- **Load health (the stop line).** Pickers with no `postgres_mode_ready` and
  at least one `postgres_mode_failed` ÷ pickers; and the median `loadMs` of
  `cold = true` ready rows, by viewport band.
- **Guardrail:** `first_solve_10m` and `open_to_first_run` on tablet/desktop
  viewports, the 28 days after t0 against the 28 days before. Not an A/B (the
  switch is opt-in and SQLite stays the default), so this is a before/after
  read and confounded by whatever else ships; it only flags a drop large
  enough to look for.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :flip and created_at < :flip + interval '28 days'
    and event like 'postgres\_mode\_%'
),
p as (
  select pid,
    bool_or(event = 'postgres_mode_toggle_shown') shown,
    bool_or(event = 'postgres_mode_picked')       picked,
    bool_or(event = 'postgres_mode_ready')        ready,
    bool_or(event = 'postgres_mode_failed')       failed,
    bool_or(event = 'postgres_mode_submitted')    submitted,
    count(*) filter (where event = 'postgres_mode_submitted' and m->>'verdict' = 'correct') correct_submits,
    count(*) filter (where event = 'postgres_mode_submitted') submits
  from ev group by pid
)
select
  count(*) filter (where shown)                                              shown_people,
  count(*) filter (where picked)                                             pickers,
  round(100.0 * count(*) filter (where picked) / nullif(count(*) filter (where shown), 0), 1)            pick_rate,
  round(100.0 * count(*) filter (where picked and submitted) / nullif(count(*) filter (where picked), 0), 1) submit_rate,
  round(100.0 * count(*) filter (where picked and failed and not ready) / nullif(count(*) filter (where picked), 0), 1) failed_only_rate,
  sum(correct_submits) correct_submits, sum(submits) submits,
  (select percentile_cont(0.5) within group (order by (m->>'loadMs')::int)
     from ev where event = 'postgres_mode_ready' and m->>'cold' = 'true') cold_load_ms_median
from p;
-- failures by reason: select m->>'error', count(*) from ev where event = 'postgres_mode_failed' group by 1;
```

**Thresholds, copied from the ledger claim (written before the data).**
- **Target:** pick rate ≥ 5% of shown people, with ≥ 15 pickers in 28 days,
  and a submit rate ≥ 40% of pickers.
- **Stop (the same day):** failed-only rate > 10% of pickers once there are
  ≥ 10 pickers, any `postgres_mode_failed` with `error = 'memory'` from a
  desktop viewport cluster (≥ 3 people), or a person-reported tab crash on a
  challenge in PostgreSQL mode → flag off.
- **Falsification:** pick rate < 2% of shown people with ≥ 300 shown, or
  fewer than 5 pickers in 28 days → the switch is not what interview-bound
  people reach for; keep it dark, and do not build phones, recorded solves or
  a Pro gate on top of it.
- **n:** about 50 real new people a week arrive in late November, most on
  phones; the shown denominator will be small. Below 100 shown people the
  read is `UNREADABLE`, not `FLAT`; read the rows.

## `coach_debug_door`

The Coach's Debug door (registered 2026-11-25, in its own PR per rule 6b;
the product change is PR #373, flag `coachDebugDoor`, ledger "the Coach's
Debug door"). A funnel of **people**, each step a subset of the one before:

1. **shown**: a `coach_debug_door_shown` row (written once per browser
   session per UTC day while the card renders);
2. **clicked**: a `coach_debug_door_clicked` with `target = 'item'` after
   their first shown. `target = 'see_all'` is counted on its own line, never
   in this step;
3. **first run**: a `challenge_first_run` on the `challengeId` they clicked,
   after the click;
4. **solved**: a `challenge_solved` on that `challengeId`, after the click.

A person is `((metadata #>> '{}')::jsonb)->>'aid'`; with no aid the row is
dropped, not counted by username, because a guest can mint a second username
in the same browser. Steps 3–4 are read on **unlocked** clicks
(`locked = false`); a locked click meets the wall by design, and its
`content_lock_reached` / `pro_modal_shown {reason: 'debug_lock'}` rows are
reported beside the funnel, not in it.

Excluded on top of the shared filters and the fleet's bot filters
(`docs/agent/fleet/README.md`, Data): aid
`363dfb2bc1314757acc88c8438c4d2ea` (the 11-25 investigation walk,
Europe/Istanbul, desktop 1024x768), and any aid with `metadata.bot`.

```sql
-- :d = the deploy date of PR #373; window d .. d + 28 days
WITH ev AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid'          AS aid,
         event, created_at,
         ((metadata #>> '{}')::jsonb)                  AS m
  FROM pro_events
  WHERE event IN ('coach_debug_door_shown', 'coach_debug_door_clicked',
                  'challenge_first_run', 'challenge_solved')
    AND created_at >= :d AND created_at < :d + interval '28 days'
    AND <shared filters>
    AND coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
),
p AS (SELECT * FROM ev WHERE aid IS NOT NULL
        AND aid <> '363dfb2bc1314757acc88c8438c4d2ea'),
shown AS (SELECT aid, min(created_at) AS at FROM p
          WHERE event = 'coach_debug_door_shown' GROUP BY aid),
clicks AS (
  SELECT c.aid, c.created_at AS at, (c.m->>'challengeId') AS cid,
         coalesce((c.m->>'locked')::boolean, false) AS locked
  FROM p c JOIN shown s ON s.aid = c.aid AND c.created_at >= s.at
  WHERE c.event = 'coach_debug_door_clicked' AND c.m->>'target' = 'item'
),
first_click AS (SELECT DISTINCT ON (aid) * FROM clicks ORDER BY aid, at),
ran AS (SELECT DISTINCT f.aid FROM first_click f
        JOIN p r ON r.aid = f.aid AND r.event = 'challenge_first_run'
         AND r.m->>'challengeId' = f.cid AND r.created_at >= f.at
        WHERE NOT f.locked),
won AS (SELECT DISTINCT f.aid FROM first_click f
        JOIN p r ON r.aid = f.aid AND r.event = 'challenge_solved'
         AND r.m->>'challengeId' = f.cid AND r.created_at >= f.at
        WHERE NOT f.locked)
SELECT
  (SELECT count(*) FROM shown)                                  AS shown,
  (SELECT count(*) FROM first_click)                            AS clicked,
  (SELECT count(*) FROM first_click WHERE NOT locked)           AS clicked_unlocked,
  (SELECT count(*) FROM first_click WHERE locked)               AS clicked_locked,
  (SELECT count(*) FROM ran)                                    AS first_run,
  (SELECT count(*) FROM won)                                    AS solved,
  (SELECT count(DISTINCT c.aid) FROM p c JOIN shown s ON s.aid = c.aid
    WHERE c.event = 'coach_debug_door_clicked' AND c.m->>'target' = 'see_all'
      AND c.created_at >= s.at)                                 AS see_all_people;
```

Rates: clicked ÷ shown; first_run ÷ clicked_unlocked; solved ÷
clicked_unlocked. The person's first item click is the one followed. A
second click on another item does not add a second funnel.

**Confounds, stated in advance.**
- A Debug item opens with the AI's query prefilled, so `first_run` is
  inflated by construction (see `debug_solve_through`). Read the solve step,
  not the run step, as the outcome.
- `shown` is written per session-day, not per render. A person who reloads
  the Coach in a new tab on the same day may be written twice. The funnel
  counts people, so that does not matter.
- Born on the deploy date of PR #373. Do not read any window before it, and
  check birth with the shared "5+ rows" rule.

**Thresholds, copied from the ledger claim (written before the data).**
- **Target** (28 days): ≥ 150 people shown; clicked ÷ shown ≥ 8%; ≥ 40
  people open a Debug item from the door (`challenge_opened.openedFrom =
  'coach_debug_door'`); solved ÷ clicked_unlocked ≥ 40%.
- **Falsification:** with ≥ 150 shown, clicked ÷ shown under 3% → the door
  does not pull. Under 150 shown → `UNREADABLE`. Solved ÷ clicked_unlocked
  under 20% → read `challenge_error_pattern` on 331–342 first.
- **Guardrail:** `first_solve_10m` and `coach_step_started` people per Coach
  viewer, 28 days before D vs 28 days after. A fall of more than 5 points in
  either → the card moves under the goal's next-step card.

## `first_contact_share`

Of everyone whose first-ever challenge was X, what share of all first-contacts
did X take. Answers "is this challenge still the front door?" — which is
readable even when solve-through is confounded by a simultaneous copy change.

```sql
SELECT ((metadata #>> '{}')::jsonb)->>'challengeId' AS cid,
       count(*) AS first_contacts,
       round(100.0*count(*)/sum(count(*)) OVER (), 1) AS share_pct
FROM pro_events
WHERE event = 'first_challenge_started' AND created_at >= :since
  AND <shared filters>
GROUP BY 1 ORDER BY first_contacts DESC;
```

## `first_contact_activation`

Of everyone whose first-ever challenge was X, what share went on to a first
solve (any challenge). People, not events; each person counted once at their
earliest `first_challenge_started`. Read it per first-contact challenge —
the overall rate is a traffic-mix average and moves when the mix does.

```sql
WITH f AS (
  SELECT event, created_at,
         ((metadata #>> '{}')::jsonb)->>'challengeId' AS cid,
         COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username) AS pid
  FROM pro_events
  WHERE event IN ('first_challenge_started','first_challenge_solved')
    AND created_at >= :since AND <shared filters>
),
starts AS (SELECT DISTINCT ON (pid) pid, cid FROM f
           WHERE event='first_challenge_started' ORDER BY pid, created_at),
solved AS (SELECT DISTINCT pid FROM f WHERE event='first_challenge_solved')
SELECT s.cid AS first_contact, count(*) AS first_contacts,
       round(100.0*count(*)/sum(count(*)) OVER (),1)    AS share_pct,
       round(100.0*count(v.pid)/count(*),1)            AS activation_pct
FROM starts s LEFT JOIN solved v USING (pid)
GROUP BY 1 ORDER BY 2 DESC;
```

**The seat trap, measured 2026-09-02.** The same challenge reads very
differently as the front door and as step 2: 99 was 85% solve-through as a
later step (08-06) and 47% as the 'working' opener (28-day read, n=221);
100 was 27% as the opener and 77% once demoted. Comparing a challenge's
solve-through in one seat to another challenge's in a different seat is not
a comparison. Compare openers to openers.

## `reach_6_rate`

Of the people who solve at least one challenge in the window, the share who
reach **six distinct** solves. Six is not arbitrary: it is the rung the
milestone modal fires on (`src/app.jsx`, tier ladder 6/10/25/50, the 6 added
2026-07-23 in `66942c5`), and that modal is the only paywall surface that has
produced a sale since. So this is the activation number closest to revenue.

**Count people, not events, and count DISTINCT challenge ids** — a re-solve is
not depth, and `challenge_solved` fires per submission.

```sql
WITH base AS (
  SELECT coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) AS pid,
         event, ((metadata #>> '{}')::jsonb)->>'challengeId' AS cid
  FROM pro_events
  WHERE created_at >= :since AND <shared filters>
), per AS (
  SELECT pid, count(DISTINCT cid) FILTER (
           WHERE event = 'challenge_solved' AND cid IS NOT NULL) AS solves
  FROM base GROUP BY pid
)
SELECT count(*) FILTER (WHERE solves >= 1) AS solved_1,
       count(*) FILTER (WHERE solves >= 6) AS solved_6,
       round(100.0*count(*) FILTER (WHERE solves >= 6)
             / nullif(count(*) FILTER (WHERE solves >= 1), 0), 1) AS reach_6_pct
FROM per;
```

Measured 2026-09-09, 30 days: **314 solved one, 149 reached six, 47.4%.**

The full funnel it sits in, same window and definition: 1,148 entered the app,
663 opened a challenge, 314 solved one, 149 reached six. Two halvings, and the
sharper one is 663→314. After the first solve the funnel holds — 1→2 is 82%,
2→3 is 89% — so everything hard happens before the first correct query.

## `share_of_solves_on_the_38`

What fraction of all solves land on the 38 challenge ids the recommended path
hand-listed before roadmap v2. A **mechanism** check, not an outcome: if a
change is supposed to widen what people can find and this does not fall, the
change never reached the surface and any outcome number is measuring traffic
mix instead. Same role `first_contact_share(99)` plays for the 105 claim.

The 38 ids are the `challengeIds` arrays of the eight pre-2026-09-09 stages in
`SQL_ROADMAP_STAGES`. Read them from source rather than pasting a copy here —
`tests/roadmap.test.js` parses them the same way, and a fixture would drift.

Measured 2026-09-09 across 299 engaged users (5+ solves): **66.1%**, with the
average engaged user having solved 17.1 of 213 free challenges.

**Beware the double-count trap when you compute the denominator.**
`src/data/sector-challenges.js` APPENDS itself to `window.challengesData`, so
concatenating it with `src/data/challenges.js` counts every sector challenge
twice. That has produced two wrong measurements already. Load `public/data.js`,
or import both modules and read `window.challengesData` once.

## `signup_growth`

Signups per ISO week, by person. The number O1's traffic half is judged on:
its day-30 checkpoint is 340 signups in 30 days and its 12-08 target is 1,000.

**Never count from `users.created_at`** (see the shared-filters trap above) and
**never count `signup_completed` by username alone** — that undercounts by half.
See the `guest` trap below, which is the reason this metric needs its own
identity resolution rather than the usual `coalesce(aid, username)`.

```sql
WITH resolve AS (          -- the real username each browser eventually carried
  SELECT DISTINCT ON (((metadata #>> '{}')::jsonb)->>'aid')
         ((metadata #>> '{}')::jsonb)->>'aid' AS aid, username AS uname
  FROM pro_events
  WHERE username NOT LIKE 'guest%' AND username <> 'guest'
    AND ((metadata #>> '{}')::jsonb)->>'aid' IS NOT NULL
  ORDER BY 1, created_at
), sign AS (
  SELECT p.created_at,
         COALESCE(r.uname,
                  NULLIF(CASE WHEN p.username = 'guest' THEN NULL ELSE p.username END, ''),
                  ((p.metadata #>> '{}')::jsonb)->>'aid') AS person
  FROM pro_events p
  LEFT JOIN resolve r ON r.aid = ((p.metadata #>> '{}')::jsonb)->>'aid'
  WHERE p.event = 'signup_completed' AND <shared filters>
)
SELECT date_trunc('week', created_at)::date AS week, count(DISTINCT person) AS signups
FROM sign GROUP BY 1 ORDER BY 1;
```

### Measured 2026-09-11

| week | signups | change |
|---|---|---|
| 2026-08-03 | 18 | |
| 2026-08-10 | 24 | +33% |
| 2026-08-17 | 38 | +58% |
| 2026-08-24 | 39 | +3% |
| 2026-08-31 | **49** | +26% |
| 2026-09-07 | 27 | **partial, 4 days** (~47 at run rate) |

Monthly: July 36 (from the 11th only), August 129, September 69 through the 10th.

**Five weeks of ~22% compounding.** If it holds, the 5× needed to reach O1's
1,000/month arrives around mid-November, before 12-08. Five weeks is a thin
base for a trend and the payer column has not followed it (2, 1, 1, 0 by month),
so this says the traffic half may land, not that O1 will.

### `signup_completed` does not exist before 2026-07-11

There is no May or June signup data, and none can be reconstructed —
`users.created_at` is a last-save timestamp. Any request for "signups since
May" is unanswerable; say so rather than substituting the users table.

### The `guest` trap — half of all signups arrive nameless

`signup_completed` fires with `username = 'guest'` when the account name is not
yet attached to the payload. Counted naively this looks like **one user with 168
signup events across 130 browsers**; every other username fired exactly once.

They are real signups. Of the 129 browsers that fired a `guest`-named signup,
**115 (89.1%) later carried a real username**. So:

- by username alone: 75 in the last 30 days — **undercounts, misses the guests**
- by `aid`: 172 — over-counts slightly (one person, two browsers)
- resolved (the query above): matches `aid` within ~5%

**O1's baseline of 169 used the `aid` method and is therefore correct.** That
was checked on 2026-09-11 after the discrepancy was raised as a possible
baseline error; it is not one.

### Where the growth is, and why that is only half-answerable

By arrival door, signups per week. **Attribution before the week of 2026-07-27
does not exist** — `aid` stamping began that day, so every earlier week reads
`(none)`.

| door | 2026-08-03 | 2026-08-31 |
|---|---|---|
| `home` | 6 | **26** |
| `sql-exercises` | 3 | 10 |
| comparison pages | 2 | 7 |
| company pages | 4 | **3** |

The growth is `home`, `/sql-exercises/` and the comparison pages. **Company
pages are flat** — the door that converts best to a first solve is contributing
nothing to signup growth.

`home` is the ambiguous bucket: it holds direct traffic, brand search and the
GenAI recommendation channel, which arrives with no referrer. `landingSrc`
would split it, but it shipped 2026-09-06 and is stamped on only **30 of 194**
signups since 08-03 — of those, `search:google` 15, `search:bing` 7,
`ai:perplexity` 1. **Too sparse to explain a 4× rise in `home`.**

So: where the growth lands is measured, what causes it is not — **from
`landingSrc`.** It was answered the next day from two fields nobody had read,
`page` and `ref` on the 3,716 `reason='landing'` rows, which have 100% and 57%
coverage against `landingSrc`'s 15%. Answer: traffic ×1.4 (all of it
`/sql-exercises/` doubling) times cold-user activation ×1.3, the second half
caused by two first-run commits and confirmed against a warm control arm. Full
working and the referrer census in
`docs/reads/signup-growth-cause-2026-09-11.md`; the activation instrument is
`cold_first_solve_rate` below.

**Do not read a weekly landing series that includes `home`,
`after-the-sql-course`, `after-bootcamp` or `sql-for-the-ai-era`** across
2026-08-05..09-05. Those four lost their tag in that window (CLAUDE.md), so the
09-06 repair reads as a traffic jump. Every trend here excludes them.

## `weekly_engaged`

The north star. Distinct users with 5+ lifetime solves who were active in the
window.

```sql
WITH real_users AS (
  SELECT username,
         COALESCE(jsonb_array_length(CASE WHEN jsonb_typeof(data->'solvedChallenges')='array'
           THEN data->'solvedChallenges' ELSE '[]'::jsonb END),0) AS solves
  FROM users WHERE <shared filters>
)
SELECT count(DISTINCT e.username) AS weekly_engaged
FROM pro_events e JOIN real_users r ON r.username = e.username
WHERE r.solves >= 5 AND e.created_at >= now() - interval '7 days';
```

## `engaged_never_asked`

Engaged users who have never seen the Pro offer. The stated constraint since
July; lower is better.

```sql
WITH real_users AS ( ... solves >= 5 ... ),
asked AS (SELECT DISTINCT username FROM pro_events WHERE event='pro_modal_shown')
SELECT count(*) AS engaged_never_asked
FROM real_users r LEFT JOIN asked a USING (username)
WHERE a.username IS NULL;
```

## `first_run_start_writing_rate`

Of first-run users who saw the challenge card, how many pressed
**Start writing →**. Measures the 2026-08-07 layout fix directly.

```sql
WITH shown AS (
  SELECT DISTINCT username FROM pro_events
  WHERE event='first_challenge_started' AND created_at >= :since AND <shared filters>
),
pressed AS (
  SELECT DISTINCT username FROM pro_events
  WHERE event='first_run_start_writing' AND created_at >= :since
)
SELECT count(*) AS shown,
       count(p.username) AS pressed,
       round(100.0*count(p.username)/nullif(count(*),0),0) AS press_pct
FROM shown s LEFT JOIN pressed p USING (username);
```

Event born **2026-08-07**. Any window starting before that reads as zero for
structural reasons, not behavioural ones.

## `mobile_give_up_rate`

Share of `challenge_opened` events on mobile that produced no further event from
that user. The question that was unanswerable before `viewport` was stamped.

```sql
-- viewport is stamped as '<band>:<w>x<h>', band in (mobile|tablet|desktop)
SELECT split_part(((metadata #>> '{}')::jsonb)->>'viewport', ':', 1) AS band,
       count(*) AS opens,
       count(*) FILTER (WHERE NOT EXISTS (
         SELECT 1 FROM pro_events n
          WHERE n.username = pro_events.username AND n.created_at > pro_events.created_at
       )) AS dead_ends
FROM pro_events
WHERE event='challenge_opened' AND created_at >= :since AND <shared filters>
GROUP BY 1;
```

Event stamp born **2026-08-07**. Rows before that carry no viewport and must be
excluded, not counted as unknown.

## `offer_dwell_seconds`

How long the Pro modal stays open before it is dismissed. The question "is the
price wrong?" cannot be asked until this is long enough to have read the price.

Pair each show with the NEXT dismiss by the same user, bounded. An unbounded
`min(dismissed_at) >= shown_at` picks up a dismiss from a later, unrelated modal
and reported a 1184-second average where the real median was 4 (2026-08-14).

```sql
WITH shows AS (
  SELECT username, created_at AS shown_at,
         ((metadata #>> '{}')::jsonb)->>'reason' AS reason
  FROM pro_events WHERE event='pro_modal_shown' AND created_at >= :since AND <shared filters>
), paired AS (
  SELECT s.*, (SELECT min(d.created_at) FROM pro_events d
                WHERE d.username = s.username AND d.event='modal_dismissed'
                  AND d.created_at >= s.shown_at
                  AND d.created_at <= s.shown_at + interval '30 minutes') AS dismissed_at
  FROM shows s
)
SELECT reason, count(*) AS shows,
       round(percentile_cont(0.5) WITHIN GROUP (
         ORDER BY EXTRACT(epoch FROM (dismissed_at - shown_at))))::int AS median_dwell_secs
FROM paired GROUP BY 1;
```

## `plan_click_rate`

Of people shown the offer, how many pressed a plan button.

Use `pro_plan_clicked` (born **2026-08-14**), not `pro_checkout_clicked`. The
latter fires inside `launchCheckout`, which is only reached when an email is
already on file — so it misses every guest who clicks a plan and meets the
email form instead. Before 2026-08-14 that population is simply invisible; do
not read its absence as absence of clicks.

```sql
SELECT count(DISTINCT username) FILTER (WHERE event='pro_modal_shown')   AS shown,
       count(DISTINCT username) FILTER (WHERE event='pro_plan_clicked')  AS clicked
FROM pro_events WHERE created_at >= :since AND <shared filters>;
```

## `lock_reach_rate`

How many people collide with a paid wall, by surface. Event
`content_lock_reached`, born **2026-08-15** — before that date the surfaces
were entirely dark and their absence means nothing.

```sql
SELECT ((metadata #>> '{}')::jsonb)->>'surface'      AS surface,
       ((metadata #>> '{}')::jsonb)->>'wall'         AS wall,
       count(*)                                      AS hits,
       count(DISTINCT username)                      AS people,
       count(*) FILTER (WHERE ((metadata #>> '{}')::jsonb)->>'companyFilter' IS NOT NULL) AS in_company_context
FROM pro_events
WHERE event = 'content_lock_reached' AND created_at >= :since AND <shared filters>
GROUP BY 1, 2 ORDER BY hits DESC;
```

**Discontinuity 2026-09-06** (paywall-surfaces T3, from the deploy of that
date). Two things change on the same day, so never compare raw rows across it:

- **`wall='soft_toast'` is replaced by `wall='preview_dialog'`** on the
  non-company branch. The soft toast is dead UI — the collision catcher
  (plan D-2) renders at the same gate, and the old label would describe
  something nobody sees. It is one series with two labels: read
  `soft_toast` before 09-06 and `preview_dialog` after as the same wall.
  `wall='company_modal'` is unchanged; that branch was deliberately untouched.

**Discontinuity 2026-09-08** (cold start). `wall` gains a fourth value,
**`cold_start`**, and it is not a new surface — it is a slice taken OUT of the
other three. Anyone with **zero solves** who meets any paid gate now gets a
routing dialog instead of a price, so from this date:

- `preview_dialog`, `company_modal` and the `interview` / `thirty_day` /
  `daily_difficulty` gates all **stop containing zero-solve people**. In the
  34h before the change, 2 of 8 wall-hitters were zero-solve (25%), so expect
  those series to fall by roughly that share on 09-08 for a reason that is
  not behavioural.
- **The rows do not disappear.** A diverted collision still writes
  `content_lock_reached`, with `wall='cold_start'`. `people` across ALL wall
  values is therefore continuous; only the split moves. Read the total when
  you want "how many met a wall", and the split when you want "how many were
  asked to pay".
- The three non-challenge gates (`interview`, `thirty_day`,
  `daily_difficulty`) carry a `wall` field for the first time from this date.

A company page's mock link is the same funnel with `reason='mock_link'` and
`linkSrc` (the page slug) in place of `pattern_mock` / `patternSlug`, from
2026-09-25.
  Before 09-08 they wrote `wall: null`; a null on a row after it is a stale
  cached bundle, not a fourth branch.
- The cold-start dialog's own CTA opens a challenge with **no `openedFrom`
  stamp**, on purpose. It is not one of the three preview surfaces, and
  stamping it would forge rows into `preview_open_to_solve` — the metric the
  2026-09-20 read is pre-registered on (`tests/paid-wall.test.js` guards it).

Threshold: `COLD_START_SOLVE_THRESHOLD` in `src/utils/paid-wall.js`, currently
1 solve. "Satisfy first, then ask" arguably means the engaged bar (5+); moving
it is a one-line change and should be its own measured claim, not a silent
edit.
- **The multi-fire is fixed the same day.** The 08-21 read found 47 raw rows
  for 16 people — ~3 events per click, 192ms apart. From 09-06 the event
  fires at most once per 2s per user+challenge (`src/utils/lock-events.js`,
  `shouldEmitLockEvent`), so `hits` drops by roughly two-thirds while
  `people` does not move. **Count people, never hits, across that date** —
  a `hits` series that falls on 09-06 is the fix, not a result. The scope is
  per challenge: a click on a *different* locked challenge inside the window
  still writes a row, so per-challenge people counts are also intact.

## `targeted_lock_share`

The one that decides the packaging question. Of the people who hit a wall, what
share hit it **on the skill their own radar says is weakest**, or inside a
company context — i.e. at a moment of specific want rather than while wandering.

A high share says the wall is landing where intent is, and the axis is worth
selling. A low share says people are bumping into walls at random, and moving
the wall will not help until something leads them to it.

```sql
SELECT count(*)                                                                    AS hits,
       count(*) FILTER (WHERE ((metadata #>> '{}')::jsonb)->>'companyFilter' IS NOT NULL) AS company_context,
       count(*) FILTER (WHERE ((metadata #>> '{}')::jsonb)->>'category'
                          =   ((metadata #>> '{}')::jsonb)->>'weakestSkill')       AS on_weakest_skill
FROM pro_events
WHERE event = 'content_lock_reached' AND created_at >= :since AND <shared filters>;
```

`category` is the challenge's own tag and `weakestSkill` is a canonical radar
name, so exact equality under-counts — resolve through `SKILL_TO_RADAR` before
trusting the number, or read it as a floor.

Same 2026-09-06 discontinuity as `lock_reach_rate`: the `count(*)` columns
above are hit counts, and hits drop ~3x on that date when the multi-fire
dedupe lands. Across 09-06 compute the share on people —
`count(DISTINCT username)` per bucket — not on rows. The 08-21 baseline
(4/16 company context, 2/16 on weakest skill) was already a people count and
stays comparable.

## `preview_open_to_solve`

The direct funnel behind the paywall surfaces
(`docs/plans/paywall-surfaces-plan.md` §Measurement): of the people a new
surface led to a free Hard preview, how many then solved it. No new event —
`challenge_opened` gains an `openedFrom` metadata field, born **2026-09-06**
(the deploy of that date), stamped ONLY when a preview is opened from one of
the three surfaces:

| `openedFrom` | surface |
|---|---|
| `preview_list` | a tagged preview card in the challenge list (the Hard list pins them first) |
| `preview_dialog` | the collision catcher that replaced the soft toast on a locked-Hard click |
| `preview_coach` | the Coach's once-per-session "You're ready for a hard one" step |

### `cold_start_first_solve`

**People** who meet any paid gate with **zero solves** — `content_lock_reached`
with `wall='cold_start'` (before 2026-09-08: any wall value with
`solvedCount='0'`) — who then produce at least one `challenge_solved`, ever.
Identity is `aid`; the denominator is people, never rows.

Measured 2026-09-07 over the prior 45 days, before the fix: **38 people met a
paid wall having solved nothing, and 3 of them ever solved anything — 7.9%.**
37 of the 38 had an `app_opened` row, so these are people, not crawlers. For
22 of them the lock event is the **last thing they ever did on the site**.

Read it as a cohort, not a rate over a window: the question is what happened
to the people, and most of them have no second session for a window to catch.

Confound to carry into any read: 17 of the 38 arrive in one cluster on
2026-08-26 16:00-01:00Z. Excluding that cluster the baseline is **3 of 21 =
14.3%**. Quote both; the cluster looks like real traffic (they opened the app)
but its shape is unusual enough that a read resting on it is not safe.

`wall` values on `content_lock_reached`:

| `wall` | meaning |
|---|---|
| `soft_toast` | the pre-09-06 label for the locked-Hard gate; same series as `preview_dialog` |
| `preview_dialog` | the collision catcher on a locked-Hard click |
| `company_modal` | the buyable Pro modal a company-page arrival gets |
| `cold_start` | from 2026-09-08: the person has solved nothing and was routed, not sold to |
| `company_set` | from the `companySetGate` flip (scheduled 2026-10-14): the fourth question of a company's set in a company view, whatever its difficulty — `surface='challenge_set'`, with `setPosition`, `setSize`, `freeCount`, `solvedInSet`. A new wall, not a relabel: before the flip this click opened the challenge. Read it as its own line; never add it to `preview_dialog` + `company_modal` when comparing lock reach across the flip. |

**Reason discontinuity 2026-09-12** on `pro_modal_shown.reason`: a locked
mock click (`startInterview` / `startPracticeMode`) now stamps
**`interview_locked`**; before this date it inherited whatever reason the
modal last held — usually `generic`, which is how 25 of 45 `generic` shows
at ≤3 solves in the 30 days to 09-12 were really people clicking a Pro mock.
Behaviour unchanged, label fixed: `generic` before 09-12 ≈ `generic` +
`interview_locked` after. Two more reasons exist only behind flags:
`company_set` (M1, from the 10-14 flip) and `coach_mock` (M5, from 10-12).

**`debug_lock` (behind `debugQuestions`, defined 2026-11-23).** When a
locked Debug item (`type: 'debug'`, ids 331–342) opens the Pro modal, the
wall is the one it would meet anyway (founder: Debug has no price of its
own — Easy/Medium count toward the free solves, Hard is Pro, a company-tagged
item follows the company-set rule), so the modal copy is unchanged. Only the
label changes: `pro_modal_shown.reason`, `pro_plan_clicked.modalReason`,
`pro_checkout_clicked.modalReason` and the `pro_events.reason` of the modal's
own rows read **`debug_lock`**, and `pro_modal_shown.lockedAs` keeps the wall
underneath (`free_quota`, `hard_challenge` from the catcher's Pro path,
`company_hard`, `company_set`); `lockedAs` is null on every other reason.
`content_lock_reached` rows are untouched. From the flip, a `free_quota` or
`hard_challenge` series that should count every wall adds the `debug_lock`
rows whose `lockedAs` matches; before the flip the value cannot occur.
Pure half: `withDebugLock` / `proModalReasonLabel` in
`src/utils/debug-questions.js`.

**Absence is organic, by design.** A direct open, a post-solve
recommendation, a curriculum step — none of them carry the key, and a
`challenge_opened` row without `openedFrom` is not a preview-surface open
even when the challenge is a preview. Baseline is therefore **0** for every
surface: the field did not exist before the deploy. Pro users never see a
surface and never stamp.

People, not events, identified as `COALESCE(aid, username)` the way
`first_contact_activation` does (a guest can be led to a preview before they
have a username). A person counts once per surface, and once in the total
even if two surfaces reached them. "Solved" means a `challenge_solved` on
the SAME `challengeId` at or after that person's first stamped open of it —
a preview solved organically before the surface existed is not a conversion.

```sql
WITH ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username) AS pid,
         event, created_at,
         ((metadata #>> '{}')::jsonb)->>'challengeId'                 AS cid,
         ((metadata #>> '{}')::jsonb)->>'openedFrom'                  AS opened_from
  FROM pro_events
  WHERE event IN ('challenge_opened','challenge_solved')
    AND created_at >= :since            -- never earlier than 2026-09-06
    AND <shared filters>
),
opened AS (  -- first stamped open per person+challenge, and the surface that did it
  SELECT DISTINCT ON (pid, cid) pid, cid, opened_from, created_at AS opened_at
  FROM ev WHERE event = 'challenge_opened' AND opened_from IS NOT NULL
  ORDER BY pid, cid, created_at
),
solved AS (SELECT pid, cid, created_at AS solved_at FROM ev WHERE event = 'challenge_solved')
SELECT COALESCE(o.opened_from, 'ALL SURFACES')                                   AS surface,
       count(DISTINCT o.pid)                                                     AS people_opened,
       count(DISTINCT o.pid) FILTER (WHERE s.solved_at >= o.opened_at)           AS people_solved,
       round(100.0 * count(DISTINCT o.pid) FILTER (WHERE s.solved_at >= o.opened_at)
                   / NULLIF(count(DISTINCT o.pid), 0), 0)                        AS solve_pct
FROM opened o LEFT JOIN solved s USING (pid, cid)
GROUP BY ROLLUP (o.opened_from) ORDER BY 1;
```

The `ALL SURFACES` row is the claim's "≥ 15 people": one person, one count,
however many surfaces reached them. The per-surface rows are the attribution
the plan declared in advance (three surfaces in one PR) — they say which door
worked, not whether the change did.

**Secondary — lock-time preview state (declared confounded).** Of the people
who hit a paid wall, what share had touched a preview first.
`content_lock_reached` carries `freeHardPreviewsUnsolved`, the number of free
Hard previews the person had NOT solved **at the moment of the collision**.
Baseline (the 08-21 read) **1/16 (6%)**.

Two rules, stated before the read:

- **Person rule: the LAST lock event per person in the window.** Someone who
  collides, goes and solves a preview, and collides again reads by their
  second row.
- **Lock-time stamping means a first-time hitter always reads the full
  count** (6 today) — they hit the wall before any surface could have led
  them anywhere. The metric moves only on repeat collisions, so it reads the
  combined effect of all three surfaces on people who came back, and cannot
  move at all for people who bought or left after one collision. That is a
  property of the stamp, not a finding.

```sql
WITH locks AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username)            AS pid,
         (((metadata #>> '{}')::jsonb)->>'freeHardPreviewsUnsolved')::int   AS previews_unsolved,
         created_at
  FROM pro_events
  WHERE event = 'content_lock_reached' AND created_at >= :since AND <shared filters>
),
last_lock AS (
  SELECT DISTINCT ON (pid) pid, previews_unsolved FROM locks ORDER BY pid, created_at DESC
)
SELECT count(*)                                                       AS people,
       count(*) FILTER (WHERE previews_unsolved < :preview_total)     AS touched_a_preview,
       round(100.0 * count(*) FILTER (WHERE previews_unsolved < :preview_total)
                   / NULLIF(count(*), 0), 0)                          AS pct
FROM last_lock;
```

`:preview_total` is the number of free Hard previews in the live bank at the
read — **6** as of 2026-09-06 (ids 11, 23, 24, 30, 50, 86) — and the count to
re-derive from `src/data/challenges.js` if the previews are ever re-curated,
not a constant to carry forward. A `NULL` `previews_unsolved` is a row from
before the stamp existed (2026-08-15) and is out of any window `:since` allows.

**Guardrail: `purchases`, directional only.** Read the `purchases` query over
the same window next to the funnel, as a direction and not a gate:
`plan_click_rate` on milestone shows is single-digit-n in any two-week window
and cannot carry a guardrail, and purchases are rarer still. A purchase count
that falls is a reason to look, not a verdict.

## `manage_subscription_clicked`

Pro users who looked for the door. Event born **2026-09-03** — before that
the "Auto-Renew" toggle flipped a localStorage flag, never reached Stripe,
and recorded nothing, so there is no baseline; payer #2 emailed instead.
`intent` is `cancel` / `reactivate` / `manage`; `portal` says whether the
click went to Stripe's Customer Portal (true) or the support mailbox
(false — the fallback until `STRIPE_CUSTOMER_PORTAL_URL` is set).

```sql
SELECT ((metadata #>> '{}')::jsonb)->>'intent' AS intent,
       ((metadata #>> '{}')::jsonb)->>'portal' AS via_portal,
       count(DISTINCT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username)) AS people
FROM pro_events
WHERE event='manage_subscription_clicked' AND created_at >= :since AND <shared filters>
GROUP BY 1, 2;
```

Read next to `purchases` and the Stripe dashboard's cancellations: a cancel
click with no matching Stripe cancellation is a support email waiting to be
actioned (or a portal link that didn't work).

## `outreach_replies`

Replies received to hand-written founder check-ins. The channel is the
founder's inbox, so the verifier cannot compute this from SQL alone — the
founder reports the count and the verifier records it with that provenance
stated. What SQL can verify: who was written to and when, from the send log
below, and whether the recipient's app activity changed after the reply.

Send log lives in `docs/agent/ledger.md` under the outreach claim — one line
per send: date, username, feedback id or trigger. Baseline **0** (no
hand-written check-in had ever been sent before 2026-08-21).

```sql
-- Behavioural echo of a reply: did the recipient return after the send date?
select username, max(created_at) as last_seen
from pro_events
where username = any(:recipients) and created_at >= :send_date
group by 1;
```

**Read 2026-09-19 (the 09-12 batch of three):** 1 of 3 replied (harinivr02,
day 2, "the price"); the reply led to a personal code and a $49 annual
purchase on day 7 — the fourth real payer. alexis_montesdeoca: no reply,
18 solves since. rereremin: no reply, not seen since 09-06. Verdict in the
ledger. Rule unchanged: those three are never mailed by a campaign again.

## `approach_box_use`

Share of written mock answers, in the approach-enabled questions, that
include an "Explain your approach" note — per mock. The box is the live
round's practice (a live round grades the reasoning, not only the query);
the metric asks whether anyone writes in it when it is there. Defined
2026-09-29, at build start, per docs/plans/explain-approach-mocks-2026-09-21.md.

Events:
- `mock_approach_submitted {interviewId, questionId, chars, hasApproach,
  skipped, timedOut}` — ONE row per written answer in an approach-enabled
  question (`explainApproach: true` on the question, src/utils/mock-approach.js),
  fired from `submitInterviewAnswer` on submit, skip and time-out alike.
  `chars` is the trimmed note's length; 0 = the box stayed empty. Born
  2026-09-29; the denominator and the numerator live in this one event.
- `interview_approach_feedback {interviewId, questionId, chars, ok}` — the
  person asked the tutor to read the note (the older event, from 2026-09-19).
  Not the metric: a note can be written and never read back.

Baseline, measured 2026-09-29 before the change: the box existed in one mock
(`capital-one-live-sql`, all four questions) and **no arm's-length person
ever sat it** — 1 `interview_started`, 0 `interview_completed`, 1
`interview_approach_feedback`, all from `test2` (internal). There was no
per-answer event, so the share is **undefined before 2026-09-29** ("no event
before that date"), not 0%.

Which mocks carry the box (and which do not, on purpose): the seven generic
practice mocks (every question written), `capital-one-live-sql`; NOT
`capital-one-codesignal` nor `revolut-analytics-screen` — both are sourced
as timed online screens with nobody to talk to. `tests/mock-approach.test.js`
pins the split, so a new mock forces a decision here too.

Traps: the seven generic mocks were free of the box until this date — read
their rows from 2026-09-29 only. `sql-fundamentals-free` is the free mock
and will dominate the row count; read per `interviewId`, never summed. A
skipped or timed-out answer is in the denominator (the box was there); split
on `skipped` if the read wants "answers actually written".

```sql
-- Per mock: written answers, notes written, share; people by username.
select ((metadata #>> '{}')::jsonb)->>'interviewId' as interview_id,
       count(*)                                                      as written_answers,
       count(*) filter (where (((metadata #>> '{}')::jsonb)->>'chars')::int > 0) as with_approach,
       round(100.0 * count(*) filter (where (((metadata #>> '{}')::jsonb)->>'chars')::int > 0) / count(*), 1) as approach_pct,
       count(distinct username)                                      as people,
       round(avg((((metadata #>> '{}')::jsonb)->>'chars')::int) filter (where (((metadata #>> '{}')::jsonb)->>'chars')::int > 0)) as avg_chars
from pro_events
where event = 'mock_approach_submitted'
  and created_at >= '2026-09-29'
  and username !~* '^(test|demo|admin|qa)[0-9]*$' and username <> 'sqlquest'
  and username not ilike '%fabletest%' and username not ilike 'linktest%'
  and username not ilike 'internalroutine%' and username <> 'elena'
group by 1 order by written_answers desc;
```

## `interview_outcome`

What happened at the screen. The one number the interview-first frame
promises and, until 2026-09-19, never measured: the chain ends at "paid".

Events:
- `outcome_note_sent {company, daysSince, variant}` (reason `email`) — the
  sender (`interview-outcome-note`) asked; `daysSince` is days after the
  date on record, never the date.
- `interview_outcome {outcome, source, src, company, daysSince}` — the
  answer. `outcome` ∈ passed | failed | moved; `source='link'` from the
  email's three links (`src=outcome_note`). Written by the app's outcome door
  (src/app.jsx), which also stores `prepTarget.outcome` and takes the past
  date off the record.
- Replies by hand (the founder's inbox) are recorded in the ledger with that
  provenance; they are the only place the *question* that decided it lives.

Traps: `moved` is also "I never had one" — read it as its own line, never
as a miss. A person with no email is never asked, so answered/noted is a
rate over the reachable, not over everyone with a date. Second clicks on the
same link write nothing (no date, no event).

```sql
-- Noted → answered, by outcome, people by username (registered only by construction).
with noted as (
  select username, min(created_at) as noted_at
  from pro_events where event = 'outcome_note_sent' and created_at >= :since
  group by 1
), answered as (
  select username, ((metadata #>> '{}')::jsonb)->>'outcome' as outcome, min(created_at) as at
  from pro_events where event = 'interview_outcome' and created_at >= :since
  group by 1, 2
)
select count(distinct n.username) as noted,
       count(distinct a.username) filter (where a.at <= n.noted_at + interval '7 days') as answered_7d,
       count(distinct a.username) filter (where a.outcome = 'passed') as passed,
       count(distinct a.username) filter (where a.outcome = 'failed') as failed,
       count(distinct a.username) filter (where a.outcome = 'moved')  as moved
from noted n left join answered a on a.username = n.username;
```

## `first_solve_10m`

**The activation number (founder, 2026-09-22).** Of people whose FIRST
`app_opened` falls in the window, the share whose first `challenge_solved`
(a correct submit) lands within 10 minutes of that first open. People by
`coalesce(metadata->>'aid', username)`; internal accounts excluded.

Measured from first contact, not from signup, on purpose: 88% of new people
never sign up (12.4% did, 2026-08-24 → 09-20), and a signup-anchored rate
would describe the minority who already cleared the hardest step.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at
  from pro_events
  where reason = 'activation_funnel' and event in ('app_opened','challenge_solved','challenge_opened','signup_completed')
    and username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$)'
),
first_open as (select pid, min(created_at) t0 from ev where event = 'app_opened' group by pid),
cohort as (select * from first_open where t0 >= :from and t0 < :to),
per as (
  select c.pid, c.t0,
    min(e.created_at) filter (where e.event='challenge_opened' and e.created_at >= c.t0) first_open_ch,
    min(e.created_at) filter (where e.event='challenge_solved' and e.created_at >= c.t0) first_solve
  from cohort c left join ev e on e.pid = c.pid group by c.pid, c.t0
)
select count(*) people,
  round(100.0*avg(coalesce(first_solve <= t0 + interval '10 minutes', false)::int),1) pct_solve_10m,
  round(100.0*avg(coalesce(first_open_ch <= t0 + interval '10 minutes', false)::int),1) pct_open_ch_10m,
  round(100.0*avg((first_solve is not null)::int),1) pct_ever_solved
from per;
```
`coalesce(…, false)` is not decoration: without it the average silently
drops everyone who never solved, and the first draft of this query reported
51.6% instead of 12.4%.

**Baseline, first open 2026-08-24 → 09-20: 12.4%** (181 of 1,465 people).
Around it: 54.7% open a challenge within 10 minutes (58.0% ever); 22.9%
solve within 24 hours; 24.0% ever. Half of everyone who will ever solve does
it in the first ten minutes, and almost nobody after the first day. Two
leaks, in order: 42% never open a challenge; of those who do, 59% never
solve one. Registered people only: 36.3%.

**What it can and cannot read.** It reads first-contact changes: the intake,
placement, the first challenge, the cold-start gate. It cannot read the
streak card — the card and its "Solve one now" are not shown to guests, who
are 88% of new people; the card is read through `practice_next_day`.
Not yet confounded: as of 2026-09-22 `onboardingIntake`, `interviewFirst`,
`goalMeasure`, `freeQuota` and `deadlineOffer` are all still off.

## `first_screen_split`

The first screen test (2026-09-23, ledger "the first screen is a challenge,
not a quiz"). People assigned an arm (`first_screen_assigned`) within two
minutes of their first `app_opened`, by arm: share with a `challenge_solved`
within 10 minutes of that first open (the `first_solve_10m` definition), and
share with a `challenge_opened` within 10 minutes. People by aid, internal
accounts excluded, and exclude aids whose events carry a localhost origin
(preview checks on 2026-09-23 wrote real rows).

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$)'
    and created_at >= :flip
),
first_open as (select pid, min(created_at) t0 from ev where event = 'app_opened' group by pid),
assigned as (select distinct on (pid) pid, m->>'arm' arm, created_at ta from ev where event = 'first_screen_assigned' order by pid, created_at),
cohort as (select a.pid, a.arm, f.t0 from assigned a join first_open f using (pid) where a.ta <= f.t0 + interval '2 minutes'),
per as (
  select c.pid, c.arm, c.t0,
    min(e.created_at) filter (where e.event = 'challenge_opened') first_ch,
    min(e.created_at) filter (where e.event = 'challenge_solved') first_solve
  from cohort c left join ev e on e.pid = c.pid group by 1, 2, 3
)
select arm, count(*) people,
  round(100.0*avg(coalesce(first_solve <= t0 + interval '10 minutes', false)::int), 1) pct_solve_10m,
  round(100.0*avg(coalesce(first_ch <= t0 + interval '10 minutes', false)::int), 1) pct_open_10m,
  round(100.0*avg((first_solve is not null)::int), 1) pct_ever_solved
from per group by arm;
```

Baseline (no test, quiz for everyone), first opens 08-24 → 09-20:
first_solve_10m 12.4%, opened a challenge within 10 minutes 54.7%.

## `post_hire_retention`

First 90 Days (2026-10-04). Of PAYERS (stripe webhook) who set the status
hired (`post_hire_status_set {status:'hired', confirmed: true}`), the share
still subscribed 60 days after setting it; compared with payers whose
`prepTarget` date passed without the status. n is payers, so tiny: read the
verbatims too.
**Only `confirmed` rows count, from 2026-12-06 (FB-2026-12-06-1).** Before
that date the Coach's "Got the offer?" wrote the status on ONE press, and a
paying user did exactly that without an offer; a `hired` row without
`confirmed: true` is not evidence of an offer. A pre-12-06 row (the 10-19
Coach row among them) counts only after a by-hand check that the person
had one. Subtract a person whose `post_hire_status_set {status:'preparing',
source:'first90_back'}` follows the hired row — they left the status.
Baseline (2026-10-04): no payer has ever had a hired status; of the payers to
date, one monthly payer cancelled after the interview (sabar2001, 09-23) —
**unreadable as a rate**.

## `hired_confirm`

The hired status's mis-tap rate (2026-12-06, FB-2026-12-06-1; defined
before any data). The Coach's "Got the offer?" opens a question; only its
yes writes the status. Events: `hired_confirm_shown {source:'coach_link'}`,
`hired_confirm_answered {source, outcome:'confirmed'|'not_yet'}`, and the
existing `post_hire_status_set` — `{status:'hired', source, confirmed:true}`
on the yes (Coach or the `?outcome=passed` dialog, `source='outcome_link'`),
`{status:'preparing', source:'first90_back', backTo, minutesHired}` on the
undo. People are `coalesce(aid, username)`; internal accounts and bots out.

- **Primary:** of the people with `hired_confirm_shown`, the share answering
  `not_yet` — the presses that would have switched the product before the
  confirm existed.
- **Secondary:** of the people with `post_hire_status_set {status:'hired',
  confirmed:true}`, the share with a `first90_back` row within 60 minutes
  — mis-taps the confirm did not catch. Split by `source`.

Traps:
- **`minutesHired` is null for a guest who reloaded** (F5 of the #575
  review): the intent record a page load rebuilds from the browser key has
  `at: null`, and only a signed-in account brings `at` back from
  `users.data.intent`. Never read a null as "a long time"; for those rows
  take the gap between the hired row and the undo row's `created_at`.
- `backTo` is the goal restored (interview / job_ready / learning); a
  missing earlier goal reads `interview`, so `backTo='interview'` is not
  proof the person was preparing for an interview.

Baseline: none (born 2026-12-06). n will be tiny (one hired status in
10-04 → 11-21): read the rows, not a rate, until 20 people have been shown
the question. **Decision rule, stated in advance:** if, at 20 shown, the
secondary is above 0 (a confirmed yes undone within the hour), the confirm
is not doing its job: read those rows by hand before changing the flow.

## `ticket_completion`

Of people who opened a ticket (`ticket_opened`, not locked), the share with
`ticket_solved` for it; secondary: `ticket_reply_reviewed` per solve, and
`ticket_submitted` attempts to solve. Locked opens (`locked: true`) are the
Pro ask's own count. Baseline: none (born 2026-10-04).

## `app_boot`

How long /app takes for the people who open it (2026-11-22, BACKLOG item
10). From `app_opened` (one per browser per day, fired when the session has
settled), bots out (`metadata.bot is null`): the median and p75 of
`bootMs` (navigation start → session settled), `lcpMs`, `appJsMs`,
`dataJsMs`, split by the `viewport` band and by `net` (effectiveType). Read
per band, never one blended number: 95% of modal viewers are on desktop,
the India price region is mostly not. **Decision rule, written before the
data:** if `dataJsMs` p75 is ≥ 40% of `bootMs` p75 for any band with
n ≥ 50, split data.js by dataset (item 10); if not, the bundle is not what
people wait on — look at the session load (`bootMs − renderMs`) instead.
First rows: the day the change merges; read after 14 days.

## `modal_layout_split`

The Pro modal order test (2026-10-08, `modalPlansFirst`, test id
`modal_layout_v1`). People by aid with `pro_modal_shown`, split by
`metadata.modalLayout` (`plans_first` | `control`): share with a
`pro_plan_clicked` in the same session (within 30 minutes of the modal),
then `pro_checkout_started` (server, by username) and a webhook
`pro_trial_started` / `pro_purchase_completed`. Bots out (`metadata.bot is
null`, docs/funnel.md rules). Secondary: `modal_dismissed.msOpen` under 3 s
by arm. Baseline (all modal viewers, 30 days to 10-06, one layout): 298
shown → 22 picked a plan (7.4%); 41% of closes inside 3 s.

## `paywall_moment_reach`

Paywall moments (2026-11-14, `paywallMoments`, PLAN item 3). People by
username, bots out (`metadata.bot` empty), internal accounts out, who met a
Pro surface this change touches: `content_lock_reached` with `surface` in
(`thirty_day`, `daily_difficulty`, `interview`), or a `pro_modal_shown` whose
`metadata.gate` is set (the Coach's Hard row writes no lock row; its gate
does) or whose `reason` is `profile_plan` / `interview_tab` / `coach_strip`
/ `rate_limit`. Per surface: share with a `pro_modal_shown` within 30
minutes, then `pro_plan_clicked` within 30 minutes of the modal, then a
webhook `pro_trial_started` / `pro_purchase_completed`. Read per surface,
never summed into one rate: the surfaces differ by orders of magnitude.
Baseline (60 days to 2026-11-14, flag off): `thirty_day` 0 people (the Pro
tiles were `disabled`, so the gate never ran); `daily_difficulty` 1 → 1
modal → 0 plans; `interview` 76 → 53 modal → 2 plans; Coach Hard row
uncounted (no event). Discontinuity: from the flip, `pro_modal_shown.reason`
for the Profile plan button, the Interview tab button and the Coach strip
stops inheriting the last reason the modal held — the `generic` series
shrinks on that date for that reason alone.

## `tutor_nudge_reach`

The live tutor nudge (2026-10-03). Of people with a wrong submit
(`challenge_error_pattern`), the share with a `tutor_nudge_shown` within 60 s
of it; failures are `tutor_nudge_failed {status}` (0 = the browser refused or
the network failed — the CORS class). People by aid, internal accounts out.
Baseline: **0%** — from at least April to 2026-10-03 the browser dropped every
nudge at the CORS preflight (`tutor_events` held one `live_nudge` row in 60
days, the smoke check's). Server side: `ai_usage` rows ending `#nudge`.

## `bing_indexed`

Bing's index coverage of the site (2026-09-23). Read by hand in Bing
Webmaster Tools → Site Explorer (`/webmasters/siteexplorer?siteUrl=https://sqlquest.app/`):
the "Crawl information" bar — Indexed / Warning / Excluded / Error — and the
"URLs" count (known). Plus a fixed sample through URL Inspection (set the
input via the native setter, click Inspect, wait 14 s, read the line after
"Request indexing"): /questions/, /questions/order-status-dashboard/,
/questions/inactive-customers-by-tier/, /questions/give-the-top-performers-a-raise/,
/questions/top-failure-mode-by-quality/, /challenges/ranking-functions/,
/challenges/aggregation/, /goldman-sachs-sql-interview/, /linkedin-sql-interview/,
/microsoft-sql-interview/, /sql-query-checker/, /sql-query-optimizer/.

Baseline 2026-09-23: **211 indexed** / 93 warning / 38 excluded / 0 error,
342 known, 405 in the sitemap; of the twelve sampled, **0 indexed** (11
"Discovered but not crawled", 1 "Not discovered"). Plan and target:
docs/plans/internal-links-bing-2026-09-23.md.

**From the API (built 2026-10-01; first live read the same day: `in_index`
319 on 09-30 — not yet compared with the Site Explorer bar on the same day).**
`bing_crawl_daily.in_index` (GetCrawlStats, daily) is the indexed count, and
`bing_url_status` (GetUrlInfo for every sitemap URL, Mondays) is the sample
grown to the whole sitemap: `last_crawled IS NULL` = never crawled. Until
one day's `in_index` has been compared with the Site Explorer bar by eye,
keep quoting the hand read; do not put the two in one series without saying
which is which. GetUrlInfo reports crawl facts, not the dashboard's word
"Indexed" — a crawled URL is not thereby an indexed one.

**From 2026-10-07 the app marks its own bots.** `metadata.bot` holds the
fingerprint id (`vp1919x992`, `la1920x1080`, `utc1280x720`, and once the
2026-11-12 change is deployed `tab800x600`, `vp1280x1200`, `refspam` —
src/utils/bot-signals.js) and a browser that declares itself automated writes
no app event at all. Every first-contact read from that date adds
`and (metadata #>> '{}')::jsonb->>'bot' is null`; `app_opened` also carries
`wd`, `uaBot`, `langs` for telling the next wave apart. Before 10-07, filter
by hand (the 10-04 → 10-07 waves: docs/reads/p1-guardrail-bing-2026-10-07.md).

**Trap: two more crawlers, found by C8 on 2026-11-23 (both unstamped).**
- **Topic-page crawler (`topic1lang`, stamp in #246).** Its first
  `app_opened` has no `landingSrc`, an `arrivalSrc` of `challenges-…` and
  `langs = 1`. It runs `challenge_opened` → `first_challenge_started` and
  stops. 53 people in the week of 11-09, 98 in the week of 11-16, 81 on
  11-22 alone (23 time zones, 81 window sizes). None has ever run a query,
  solved or signed up.
- **UTC landing crawler (from 2026-11-22).** `landing_view` rows with
  `tz = 'UTC'`, one event per person, a user agent that disagrees with the
  window size (an iPhone agent at `desktop:1920x1080`, an iOS 10 agent at
  `desktop:1600x1200`), and a spoofed `ref` of `https://bing.com/` or
  `https://www.google.com/`. 77 people on 11-22 (UTC landers had been 3–5 a
  day), 0 app opens. It turned Bing's door from 40 into 66 people in the
  week to 11-22. Until it is stamped, drop UTC landers with no
  `app_opened`. The durable fingerprint is the agent/window mismatch, not
  the time zone (see the next trap).
- **The topic-page crawler changed door (C8, 2026-11-24).** On 11-24 its
  first `app_opened` moved from `challenges-…` (81 on 11-22, 78 on 11-23,
  3 on 11-24) to company pages and other page doors (65 by 16:47 UTC: 47
  `<company>-sql-interview`, the rest comparison, blog and pattern doors),
  same shape: no `landingSrc`, no `landing_view`, `langs = 1`, one window
  size and one time zone per person, 0 runs. Fingerprint it on the shape,
  not the door (`app1lang`): since 2026-10-01, 873 people match and 3 ran
  a query (0.3%, under the brief's one-in-fifty line). The
  `langs = 2` no-landing cluster is the same shape one language wider.
- **`desktop:1024x1024` crawler (C8, 2026-11-24, from 11-22).** Window
  size `desktop:1024x1024`, mostly `tz = 'Etc/Unknown'`, one
  `landing_engaged` per company/topic page, often with no `landing_view`
  (so it lands in "no source, no landing" buckets). 21 people on 11-22,
  7 on 11-23, none on 11-24; never ran a query. Drop the viewport.
- **Two app-only crawlers older than the stamps (A01, 2026-11-25).** Both
  write `app_opened` and never a `landing_view`, so a landing filter never
  sees them, and both reach back before `langs` existed (2026-10-08), so
  `app1lang` / `langs2` cannot see their early rows.
  - **`utc1280`:** first `app_opened` in `tz = 'UTC'` at
    `desktop:1280x720`, no `landing_view` ever, **whatever its
    `landingSrc`**. 1,347 "people" in the week of 2026-09-28 carried a
    spoofed `search:google` (the old pre-stamp rule required an empty
    source, so it walked past it); of 1,356 ever, 0 ran a query.
  - **`cn_app`:** first `app_opened` with no `landingSrc` in
    `Asia/Shanghai`, `Asia/Hong_Kong` or `Asia/Singapore`, no
    `landing_view` ever. 1,629 people 2026-08-23 → 11-25 (101 in the week
    of 09-28, 359 in the week of 10-05), 0 ran a query, 1 solve.
  Both are in `scripts/scorecard-weekly.sql`'s exclusion block and README
  rule 2. Still unfingerprinted (A01): landing-only readers in
  `Asia/Hong_Kong` / `Asia/Singapore` — 20–61 "people" a week, 0 app opens
  in HK in seven of eight weeks.

- **Google's unstamped fetchers (C8, 2026-11-25).** `landing_view.ua`
  (from 2026-09-13) carries `GoogleOther` (802 people since 10-01) or
  `Google-NotebookLM` (108). Every one: `tz = America/Los_Angeles`, no
  `landingSrc`, no window size, one `landing_view`, never `landing_engaged`
  or `app_opened`, never stamped `bot`/`uaBot`. Drop a person whose
  `landing_view.ua` matches `(GoogleOther|Google-NotebookLM)` and who
  never opens the app. GoogleOther rose from ~30 a week (early October)
  to 172 (week of 11-09), so a "human visitors" series that keeps it
  climbs with Google's crawl, not with people. NotebookLM fetches are a
  person putting our page into NotebookLM; read them as an AI-assistant
  signal (mostly the comparison pages), not as visits.
- **The Baidu app-only crawler, `baidu_app` (C8, 2026-12-08, from
  12-04).** First `app_opened` with `landingSrc = ref:m.baidu.com` (match
  `^ref:(.+\.)?baidu\.com$`), no `landing_view` ever. It is `cn_app` with a
  spoofed source: `cn_app` and `app1lang` both require an empty
  `landingSrc`, so it passes as a human first opener on the `ref:` "door".
  Every one in `Asia/Shanghai`, `langs = 1`, a different window size each,
  one `challenge_opened`, 0 runs, 0 solves. 6 people (1 on 12-04, 5 on
  12-07, 4 of them inside 52 s); none before 12-04. Its landing-side
  siblings (Baidu-referred `landing_view`s in Shanghai, no app open) are
  already `cn_reader`. Read: `docs/reads/c8-traffic-2026-12-08.md`.

**Trap: the crawlers change time zone and borrow a landing source
(2026-10-18, widened 2026-11-12).** Three window sizes have never, over all
time, produced a query, a solve or a signup:
- `tablet:800x600` — 943 people from 2026-08-12. First as LA with no
  `landingSrc` (308 by 10-18); from 2026-11-05 as Asia/Shanghai carrying
  `ref:aocr.org` (378 in four days), which walked straight around the
  LA + no-source rule written on 10-18.
- `desktop:1280x1200` — 511 from 2026-10-15, all Asia/Shanghai, no source,
  still arriving.
- `desktop:1919x992` — 916; the 10-07 rule needed no source, and 49 came
  from 2026-10-05 as New York with `search:google`.
And one referrer is only ever a crawler: `ref:aocr.org`, 816 landing_view
people from 2026-10-28 (all Asia/Shanghai), then the 378 app openers above.
So the fingerprints are now the window size alone (`tab800x600`,
`vp1280x1200`, `vp1919x992`) plus a spam-referrer list (`refspam`, kept
identical in src/track.js, which stamps landing rows with it). Soft: the
rows are written and stamped, never dropped. Until that deploy, exclude by
hand (scripts/aar-weekly.sql does).
Size of the error, week to 2026-11-12 vs the week before: the #58 rules
read new app people as 562 vs 361 (+56%) and first_solve_10m as 5.0% vs
9.7%; with these rules it is 156 vs 238 (−34%) and 17.9% vs 14.7%. Growth
and activation both flipped sign. Landing people: 1,458 → 831.

**Landing rows carry the window size from 2026-11-22** (merge of
`fix/landing-bot-fingerprint`). Before that a `landing_view` had no
`viewport`, so only `refspam` could be stamped there and every other
crawler counted as a reader: in the 30 days to 2026-11-22, 941 landing
people in Asia/Shanghai with no source and 855 in America/Los_Angeles with
none, against ~250 real blog readers (blog_practice_exit read). `src/track.js`
now writes `viewport` in the app's `band:WxH` form and stamps the same
fingerprints as `botSignals()` (one table, test-bound). From that date a
landing read filters `->>'bot' is null` like an app read; before it, drop
`tz = 'Asia/Shanghai'` with no landing source and say the LA no-source rows
are unreadable (they hold both the crawler and real people).
**Google's non-search fetchers are stamped from the merge of
`fix/track-google-fetchers` (2026-11-25, C8 / PR #391).** A landing row
whose user agent contains `GoogleOther` (incl. -Image / -Video) carries
`bot = 'google_other'`; `Google-NotebookLM` carries `bot = 'notebooklm'`
(its own id: a person asked NotebookLM to read the page, so count it as an
AI-assistant signal, not a reader). Before that date they passed the filter
(~130–170 a week from mid-October): drop them by hand with
`((metadata #>> '{}')::jsonb->>'ua') ~* 'googleother|notebooklm'`.
**After the merge, keep that UA filter anyway (C8, 2026-11-27).** #392 went
live on 2026-11-26 at about 11:00 UTC. In the day that followed, the stamp
caught NotebookLM 3 of 3 times but GoogleOther only 2 of 16. Every unstamped
GoogleOther row lacks the `viewport` key that `track.js` has written since
#79 (11-22), so Google's renderer runs a cached `track.js` from before #79,
although the file is served `max-age=0, must-revalidate`. A read that
filters only `->>'bot' IS NULL` still counts about 10–12 GoogleOther
"people" a day. Never drop the UA rule from a person filter.
**Still open:** landing_view carries no window size, so the 1280x1200
crawler's landing views cannot be told apart — 214 (W1) and 295 (W0)
landing people are Asia/Shanghai with no source. Read landing people with
that in mind, or split it out; never exclude a whole time zone.
When a wave is suspected, count new people who ran or solved
(`challenge_first_run` / `challenge_solved`): no crawler has moved it yet.
A rule that names a time zone or requires no landing source is the part the
next wave walks around — fingerprint on what has never run a query.

**Trap: a rendering crawler counts as new people (found 2026-09-23).**
From 2026-09-17 a crawler executing the app arrived through the topic pages'
`/app/?challenge=…&src=challenges-…` links: first `app_opened` with tz
`America/Los_Angeles`, viewport exactly `desktop:1920x1080`, no
`landingSrc`, 2–3 events each — 220 "new people" in the week to 09-23 (199
on 09-19 alone), which halved `first_solve_10m` on paper. Exclude people
whose first `app_opened` has an empty `landingSrc` and (tz
America/Los_Angeles + viewport desktop:1920x1080, or tz UTC + viewport
desktop:1280x720). robots.txt disallows `/app/?` from 2026-09-23, so the
flow should stop; keep the filter for any window that spans 09-17 → 09-23.

## `open_to_first_run`

Of person-challenge opens (`challenge_opened`, by `aid` and `challengeId`),
the share with a `challenge_first_run` for the same challenge (born
2026-09-23; `via` run | submit, `secondsOpen`). Measured before the event
existed, 30 days to 09-23: of opens that never became a solve, 92.3% had no
submit at all (no `challenge_error_pattern`, no `challenge_errored`). Read
split by `via` and by first-contact vs later opens. Scorecard §1.

## `open_to_run_exit`

Registered 2026-11-24, in the PR that adds its event (rule 6b: the
definition ships with the event, before any experiment reads it). From
B1's read `docs/reads/funnel-2026-11-24.md` §4: in the 28 days to 11-24,
225 of 631 new app openers opened a challenge and never ran it, and 73–80%
of them left no event after the open. This metric says how those opens
ended.

- **Event:** `challenge_left {challengeId, ms_on_page, typed, scrolled,
  hint_opened, device_class, how}` (`src/utils/challenge-left.js`). At most
  one per challenge open, only for an open with **no run and no submit**
  (`challenge_first_run` never precedes it in the same open). `how`:
  `navigate` (the challenge page left the screen inside the app), `hidden`
  (the browser tab hidden or the page unloaded; sent with a keepalive
  fetch), `switch` (another challenge opened over it). `typed` counts
  characters the person inserted in the editor (deletions not subtracted);
  `scrolled` is the person's own wheel / touch / page-key scroll, never the
  app's scroll to the editor; `hint_opened` is the hint toggle or the
  inline Help. No query text, nothing personal. Guests and accounts alike.
- **Denominator:** person-challenge opens (`challenge_opened`, by
  `coalesce(aid, username)` and `challengeId`) with no
  `challenge_first_run` for that challenge in the same session (30-minute
  gap rule). Rows less than an hour old are left out.
- **Numerator and splits:** the share of the denominator with a
  `challenge_left`, then the split of those by `how`, by `typed = 0` vs
  `> 0`, by `scrolled`, by `hint_opened`, by `device_class`, and the median
  `ms_on_page`. A **bounce** is `typed = 0`, not scrolled, under 15 s; a
  **give-up** is `typed > 0` or over 60 s. The remainder of the denominator
  (no `challenge_left`) is the still-unmeasured share: browsers that never
  fire `visibilitychange`/`pagehide` before dying, and the bot rows.
- **Start date:** the deploy of `measure/challenge-left` (the first
  `challenge_left` row). Never read across it; there is no before.
- **Traps:** `how = 'hidden'` includes a tab switch the person came back
  from. A `challenge_first_run` for the same challenge after a
  `challenge_left` in the same session means they returned and ran: count
  that open as a return, not an exit. An open never seen on screen (opened
  from a card while another tab is up) sends nothing. Apply the fleet's bot
  and internal-account filters (fleet README, Data).
- No target yet: this is a measurement, read first by B1 two weeks after
  the start date.

**The mobile band (defined 2026-11-23, before `mobileRunBar` ships).**
- *Device* is the `viewport` stamp on the `challenge_opened` row itself
  (app.jsx `trackActivationEvent`: `mobile:` = innerWidth < 768, `tablet:`
  768–1023, `desktop:` ≥ 1024). Never the person's first `app_opened`: a
  person who opens on two devices counts once in each band.
- *First-contact open* = the person's first `challenge_opened` ever (by
  `coalesce(aid, username)`); *ran* = a `challenge_first_run` for the same
  person and `challengeId` (either `via`, the starter included) at or after
  the open. The rate is people who ran ÷ people with a first-contact open.
- Population: the bot and internal filters of `docs/agent/fleet/README.md`
  step 2, plus the `/app/?src=<page>` crawler of the mobile plan §1a
  (`langs = 2`, no `landing_view` and no `landingSrc`) until bot-signals
  stamps it.
- Baseline, 28 days to 2026-11-23, people who came from a page or a source
  (`landing_view` or `landingSrc`): mobile **20%** (7 / 35), desktop 59%
  (263 / 449); mobile on an empty-editor challenge 9% (2 / 23), on the
  prefilled #91 42% (5 / 12). docs/plans/mobile-acquisition-2026-11-23.md §1.
- **By arm (`mobileRunBar`):** the arm is `mobile_run_bar_assigned.arm`, one
  row per person, fired at the first challenge open on a narrow touch screen
  (coarse pointer or width < 768) with that open's `challengeId`. Denominator:
  assigned people whose assignment row is `mobile:`; ran = a
  `challenge_first_run` for that `challengeId`. Compare `bar` with `control`
  over the same window — the arms include people without a landing source,
  so the 20% above is context, not the control figure. Report n per arm.

## `hint_opened_rate`

Of `challenge_solved` rows (by `aid` and `challengeId`), the share with a
`challenge_hint_opened` for that challenge before the solve (event born
2026-09-23; `attempts[].hintsUsed` in `users.data` covers synced accounts
before that). Tracked, no target yet — a difficulty-balance signal per
challenge. Scorecard §2.

## `second_solve_same_session`

Defined 2026-11-23, before `mobileOneLayer` ships (rule 6b; rank 3 of
docs/plans/mobile-acquisition-2026-11-23.md). Of people whose
`first_challenge_solved` falls in the window, the share with a
`challenge_solved` for a **different** `challengeId` in the same session.
- *Person* = `coalesce(aid, username)`; the first solve is the person's
  first `first_challenge_solved` row (it fires once per browser,
  `onceKey`). Rows less than an hour old are left out of the denominator.
- *Same session* = no gap over 30 minutes between consecutive events of
  that person from the first solve to the second (the `hint_to_solve`
  rule). A re-solve of the same challenge does not count.
- *Device band* = the `viewport` stamp on the `first_challenge_solved` row
  itself (`mobile:` = innerWidth < 768). Never the person's first
  `app_opened`.
- Population: the bot and internal filters of `docs/agent/fleet/README.md`
  step 2.
- Baseline (read 2026-11-23, by the query below): 28 days — mobile
  **4 / 6 (67%)**, desktop 133 / 202 (66%); 90 days — mobile **18 / 30
  (60%)**, desktop 668 / 973 (69%), tablet 10 / 13. **Mobile first solvers
  are about 6 a month**, so a 50/50 test has about 3 per arm per month:
  any read under 15 per arm is directional only, reported with n.
- **By arm (`mobileOneLayer`):** the arm is `mobile_one_layer_assigned.arm`,
  one row per person, fired at the person's first correct submit on a
  narrow touch screen (coarse pointer or width < 768) with the flag on.
  Denominator: assigned people whose `first_challenge_solved` is `mobile:`
  and at or after the assignment; numerator as above. Compare `one` with
  `control` over the same window. Read it together with
  `mobile_run_bar_assigned.arm` (a person can be in both tests; report the
  2×2 cell counts, never pool across a `mobileRunBar` flip).

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where created_at >= :since - interval '1 day'
    and username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
),
clean as (
  select * from ev where coalesce(m->>'bot', '') not in ('true', '1')
    and coalesce(m->>'viewport', '') not in ('tablet:800x600', 'desktop:1280x1200', 'desktop:1919x992')
),
fs as (
  select * from (
    select distinct on (pid) pid, created_at t1, m->>'challengeId' cid, split_part(m->>'viewport', ':', 1) band
    from clean where event = 'first_challenge_solved' order by pid, created_at
  ) x where t1 >= :since and t1 < now() - interval '1 hour'
),
seq as (
  select c.pid, c.created_at, c.event, c.m->>'challengeId' cid,
         c.created_at - lag(c.created_at) over (partition by c.pid order by c.created_at) gap
  from clean c join fs using (pid) where c.created_at >= fs.t1
),
brk as (select pid, min(created_at) tbreak from seq where gap > interval '30 minutes' group by pid),
second as (
  select distinct s.pid from seq s join fs using (pid) left join brk b using (pid)
  where s.event = 'challenge_solved' and s.cid is distinct from fs.cid
    and (b.tbreak is null or s.created_at < b.tbreak)
)
select band, count(*) people, count(second.pid) second_same_session,
       round(100.0 * count(second.pid) / nullif(count(*), 0), 1) pct
from fs left join second using (pid)
group by band order by people desc;
-- by arm: join fs to the first mobile_one_layer_assigned row per pid
-- (m->>'arm', created_at <= fs.t1) and group by arm, band = 'mobile'.
```

## `second_session_7d`

Of people whose first `app_opened` falls in the window (and at least seven
days before the read), the share with another `app_opened` more than one hour
and at most seven days after it. Crawler filter from `first_solve_10m`.
Baseline, first opens 2026-08-17 → 09-16: **16.2%** (n = 1,177). Scorecard §4.

**2026-11-25 (B1, `docs/reads/second-session-2026-11-25.md`): the drop to
6.9–7.9% is real; `app_opened` is not broken.** The share of return days
that carry an `app_opened` is 82–89% in every week from 08-10 to 11-16, flat
across #49 (10-08); what halved is the number of return days. Day-0 solvers'
7-day return stepped from 40–53% to 18–33% with the first opens of
09-25/26 (the six-flag batch of 09-26), inside the same doors.

- **Restated baseline:** under today's crawler filter (`metadata.bot`, the
  three viewports `tablet:800x600`, `desktop:1280x1200`, `desktop:1919x992`,
  a person with any such row dropped whole) the 08-17 → 09-16 cohort reads
  **18.7%** (n = 1,067). Compare new reads against that, not 16.2%.
- **Known bias, constant over time:** `app_opened` fires once per browser
  per UTC day, so a same-day return never counts, and a tab left open across
  midnight returns without one (likely most of the 11–18% of return days
  that carry none). Read the cross-check
  below beside it; do not swap definitions mid-series.

Cross-check — any app event (not `reason='landing'`) on a later UTC day
within seven days. This query as written, run 2026-11-25: 08-17 → 09-16
**21.7%** (n 1,061); 10-18 → 10-31 **9.1%** (n 563); 11-01 → 11-14 **9.2%**
(n 401) — the read's 21.6 / 8.9 / 8.7 differ only by the bot-row window:

```sql
with e2 as (
  select created_at, event, reason,
         coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid,
         (((metadata #>> '{}')::jsonb)->>'bot' is not null
          or coalesce(((metadata #>> '{}')::jsonb)->>'viewport','')
             in ('tablet:800x600','desktop:1280x1200','desktop:1919x992')) isbot
  from pro_events
  where created_at >= :from - interval '30 days' and created_at < :to + interval '7 days'
    and coalesce(username,'') !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'aid','') <> '363dfb2bc1314757acc88c8438c4d2ea'
),
p as (select pid, bool_or(isbot) b, min(created_at) filter (where event='app_opened') f
      from e2 group by pid),
c as (select pid, f from p where not b and f >= :from and f < :to)
select count(*) people,
  round(100.0*avg((exists (select 1 from e2 x where x.pid=c.pid
     and x.reason is distinct from 'landing'
     and x.created_at::date > c.f::date and x.created_at <= c.f + interval '7 days'))::int),1) pct_returned
from c;
```

(The 30 days loaded before `:from` keep a person who opened earlier out of
the cohort; the 11-25 read loaded from 2026-08-01.)

## `visitor_to_payer`

People (by `aid`) with a `landing_view` or an `app_opened` in the 30-day
window, and `pro_purchase_completed` rows with `reason='stripe_webhook'` in
the same window; the rate is purchases ÷ people. 30 days to 2026-09-23:
2 ÷ 3,864 = **0.05%** (landing views still include crawlers — a floor).
Scorecard §3.

**Trap: a crawler on the question pages (found 2026-09-25).** On 2026-09-13
and 2026-09-16 (the question pages went live on 09-13) 557 "people" viewed
only `/questions/…` pages, tz `America/Los_Angeles`, no `ref` and no
`landingSrc`, almost all a single view, bunched in a few UTC hours; **none**
of them ever opened the app. They are 314 of 416 landing people on 09-13
and 248 of 375 on 09-16. Exclude people whose landing views are all
`page ~ '^questions/'` with that tz and no ref/landingSrc before reading
any landing count or `visitor_to_payer` across those dates. Without them the
week 09-11 → 09-18 had 786 landing people, not 1,336.

## `practice_next_day`

Of registered solvers who solved at least one challenge on app-day D, the
share who solve again on D+1. App-day = the app's own day (GMT+3, rolling at
11:00, i.e. UTC − 8h), the same boundary the streak uses. Excludes guests and
internal accounts. Unit is solver-days, not people.

```sql
with solves as (
  select distinct username,
         ((created_at at time zone 'UTC') + interval '3 hours' - interval '11 hours')::date as app_day
  from pro_events
  where event = 'challenge_solved' and created_at >= :from and created_at < :to
    and username not like 'guest%' and username not in ('test2','test7','sqlquest','unknown')
    and username !~ '^(fabletest|linktest|internalroutine|qa_)'
)
select count(*) as solver_days,
       round(100.0 * avg(case when exists (select 1 from solves n where n.username = s.username
                                             and n.app_day = s.app_day + 1) then 1 else 0 end), 1) as pct_next_day
from solves s where s.app_day < (:to)::date - 1;
```

Baseline 2026-08-24 → 09-20: **42.8%** (151 of 353 solver-days, 148 people).

Events from 2026-09-21: `streak_card_opened {source: chip | auto, streak}` and
`daily_reward_claimed {streak, xp}`. There is no event for the old modal; it
never had one, which is why this baseline is read off solves and not off the
reward.

## `pro_revoked`

From 2026-09-20 access can come back off, and every way it does writes a row.
Three events, one question: who stopped being Pro, and why.

- `pro_refunded` — `full` true/false, `subscription_cancelled`, `revoked`,
  `matched_user`. A `matched_user: false` row is a refund we could not tie to
  an account: the charge's customer id is not on any `users` row, so somebody
  got their money back and may still hold access. Read these one by one.
- `pro_access_revoked` — `cause` is `payment_failed_final` (Stripe stopped
  retrying) or `subscription_unpaid` / `subscription_incomplete_expired`.
- `pro_subscription_status` — `status` / `from_status`, for the transitions
  that do NOT change access (past_due, and the recovery back to active).

```sql
select event, ((metadata #>> '{}')::jsonb)->>'cause' as cause,
       ((metadata #>> '{}')::jsonb)->>'full' as full_refund,
       count(*) as n
from pro_events
where event in ('pro_refunded','pro_access_revoked','pro_subscription_status')
  and created_at >= :since
group by 1,2,3 order by n desc;
```

**The gap before this date.** The endpoint subscribed to four events, not
seven: `checkout.session.expired` and `customer.subscription.updated` were
written on 2026-09-12 and never added in the dashboard, and `charge.refunded`
did not exist. So `pro_checkout_expired` has NO rows before 2026-09-20 and
that is not an absence of abandonment — it is an absence of delivery. Do not
read any of these series across that date.

## `interview_tab_open`

From 2026-09-20 the Interview tab has no solve floor: `interview_tab_viewed`
fires for anyone while `intentRouting` is on, and its `reason` carries the old
words (`history` / `intent` / `goal` / `company`) plus a new one, **`open`** —
a person with no hiring signal at all. Never sum the two groups: the old
series is the population the 10-16 intent-routing read was written for, and
`open` is what the change added.

```sql
select ((metadata #>> '{}')::jsonb)->>'reason' as reason,
       count(distinct username) as people
from pro_events
where event = 'interview_tab_viewed' and created_at >= :since
group by 1 order by 2 desc;
```

## `cold_start_anyway`

The buyer who insisted (2026-09-20). The cold-start gate shows a starter
challenge to anyone with zero solves; from this date its dialog also carries
"Unlock Pro anyway", which fires `cold_start_pro_anyway {solvedCount}` and
opens the Pro modal with `reason='cold_start_anyway'` — a NEW value in the
`pro_modal_shown.reason` series, never auto-fired, always a click.

Read it beside the cold-start claim: the point of that claim is that nobody
is SOLD to before their first solve, not that nobody may buy. Three numbers:
people shown the gate, people who clicked the door, people who then reached
checkout.

```sql
select count(distinct case when event = 'cold_start_pro_anyway' then username end) as asked,
       count(distinct case when event = 'pro_modal_shown'
              and ((metadata #>> '{}')::jsonb)->>'reason' = 'cold_start_anyway' then username end) as modal,
       count(distinct case when event = 'pro_checkout_clicked' then username end) as checkout
from pro_events where created_at >= :since;
```

## `purchases`

**Join trap (2026-09-23):** the `stripe_webhook` purchase row has no `aid`
— only `username`. A join from any aid-keyed funnel (modal shown, plan
clicked) to purchases must go through the username, or through the app-side
`pro_purchase_completed` row (reason `activation_funnel`, which does carry
the aid). Joining on the webhook row's aid silently drops every buyer; the
first modal → Stripe read made exactly that mistake and concluded the
automatic modal sold nothing, when it had produced both purchases.


Verified payments. The ONLY money truth is the row the stripe-webhook edge
function writes: `event='pro_purchase_completed'` with `reason='stripe_webhook'`
— it carries `amount_cents` and a `cs_live_` session id.

Two traps, both hit on 2026-08-24:

- There is **no** `event='stripe_webhook'`. Querying that name returns zero
  forever and reads as "webhook dead" while money flows. The webhook writes
  `pro_purchase_completed` / `pro_renewal_completed` / `pro_payment_failed`
  with `reason='stripe_webhook'`.
- Every purchase ALSO produces a client-side duplicate ~4s later
  (`reason='activation_funnel'`, username `'guest'`, empty metadata) from the
  success page firing before identity restore. Count without the reason
  filter and revenue doubles.

```sql
select count(*)                                   as purchases,
       sum((((metadata #>> '{}')::jsonb)->>'amount_cents')::int) / 100.0 as usd
from pro_events
where event = 'pro_purchase_completed'
  and reason = 'stripe_webhook'
  and created_at >= :since;
```

Renewals: same query with `event='pro_renewal_completed'`. A renewal row
carries `amount_cents` only from the deploy of stripe-webhook #454 (the
founder's; earlier renewal rows have none — price those from the plan and say
so). Count an `invoice_id` once: a redelivered event writes a second row.

### Webhook row shapes: `applied`, `matched_by`, decline fields (2026-12-07, #454)

Instrumentation only; counts from the founder's deploy of `stripe-webhook`
with #454. Nothing reads these fields to decide anything.

- **`applied: false`** — on `pro_purchase_completed` and
  `pro_renewal_completed`. A paid invoice on a subscription no `users` row
  holds the customer id of (a second subscription moved `stripeCustomerId`
  on): the person paid, **nothing was extended**. Which event follows the
  matched branch's rule: the first charge after a trial is
  `pro_purchase_completed {after_trial: true, applied: false}`, any other
  paid cycle `pro_renewal_completed {applied: false}`. Both carry
  `amount_cents`, `plan_type` (from the invoice's price; `unknown` only when
  the price says nothing), `invoice_id`, `billing_reason`,
  `stripe_subscription_id`, `matched_by`. No `auto_renew`, no referral row.
  A row **without** `applied` is applied (every row before #454, and every
  row on a matched account).
  **Rule: `applied: false` is money, not access, and usually not a new
  person.** Its amount counts wherever money is summed (`paid_usd`, the NRPV
  numerator), its username counts as having paid (`renewals`, `lapsed-pro`'s
  `everPaid`), and it is labelled beside them (`unapplied_payers`,
  `purchases_unapplied_people`, `pro_payments_unapplied_events`), never
  subtracted. Where **distinct payers** are counted (O2, the scorecard's
  `payments`, the purchase funnel's `purchased`) it adds a person only by
  the rule below. Never read it as access granted, an MRR subscriber or
  price (MRR prices from the last *applied* purchase), or an extended
  `proExpiry`. Each one is a second live subscription for the founder to
  resolve in Stripe. One invoice is recorded once: the webhook checks the
  person's rows for the `invoice_id` before writing (from the #454 deploy;
  the matched account's renewal and after-trial charge too, from #595).
- **`pro_unapplied_resolved`** (#595) — **not a money row.** When an
  `applied: false` invoice is delivered again after a `users` row holds its
  customer (the founder fixed `stripeCustomerId` and resent the event), the
  webhook extends that account's `proExpiry` and writes this marker instead
  of a second `pro_purchase_completed` / `pro_renewal_completed`. The money
  stays counted once, by the `applied: false` row; this row is in no money
  reader's event list and must never be summed or counted as a payer.
  Carries `invoice_id`, `supersedes_unapplied: true`, `superseded_event`
  (the unapplied row's event), `after_trial`, `plan_type`, `plan_source`,
  `pro_expiry`, `stripe_subscription_id`, `stripe_customer_id`,
  `matched_by`. `plan_type` and the days extended come from the INVOICE's
  own price (`plan_source = 'invoice'`), the account's `proType` only when
  the price says nothing (`'account'`; `'none'` = the 30-day floor) — a
  monthly invoice on an annual account extends 30 days. An after-trial
  invoice writes a `referrals` `pro_conversion` only when the person has
  none yet (a failed read skips it, logged). Read it as
  "this `applied: false` invoice did, later, grant access" — e.g. MRR or
  "access granted" reads that skip `applied: false` may join on its
  `invoice_id`. The webhook's own dedupe reads it, so a further resend
  answers "Already recorded".
- **`matched_by`** — on **every** row the webhook writes in the branches that
  go through `resolveSubscriber` (`invoice.payment_succeeded` /
  `.payment_failed`, `customer.subscription.updated` / `.deleted`,
  `charge.refunded`), matched account rows included (`customer`), from the
  #454 deploy (`tests/stripe-webhook-invoice-money.test.js` pins it): how the
  row's username was found. A row from before the deploy has no key — read
  it as `customer` when the row was written to an account. `customer` = a `users` row holds the event's
  Stripe customer id (the only match the webhook writes to);
  `subscription_metadata` = the subscription's own `metadata.username`;
  `checkout_session` = the `client_reference_id` of the Checkout Session that
  created the subscription; `null` = nobody, the row is under `unknown`.
  Anything but `customer` means no account was touched by that event.
  `stripe_subscription_id` rides with it, and money rows carry
  `stripe_customer_id` (checkout purchase, after-trial purchase, renewal,
  unapplied). (`pro_card_setup_failed` has its own older `matched_by`:
  `customer` | `email` | null — see `trial_funnel`.)

### Distinct payers (2026-12-07, #454 second revision)

The ONE rule wherever payers are counted as people — O2's payers, the
scorecard's `payments` (the `payer` CTE in `scripts/scorecard-weekly.sql`,
identical in queries 1 and 5), the purchase funnel's `purchased`
(`distinctPayerKeys` in `src/utils/purchase-funnel.js`), `payer_churn`'s
denominator, NRPV's payment conversion. Over `stripe_webhook`
`pro_purchase_completed` (and, for the funnel, `pro_renewal_completed`)
rows, internal usernames out:

1. An applied row (no `applied` key, or anything but `false`) makes its
   username a payer.
2. An `applied: false` row makes a payer **only if no applied money row,
   at any time, carries its username or its `stripe_customer_id`**. Then it
   counts once, keyed by its username — or, when that is `unknown` or empty,
   by `cus:<stripe_customer_id>`, else `sub:<stripe_subscription_id>`.
   Never `unknown` as a person.

So W2's second subscription (applied:false under her own username) is money
and not a second payer; an unapplied row on a stale `guest_*` id whose
customer an account's applied row carries adds nobody. Limit: applied rows
carry `stripe_customer_id` only from the #454 deploy, so a stale `guest_*`
row whose customer appears only on an older applied row still counts once —
check its `stripe_subscription_id` in Stripe before reporting it as new.
- **Decline fields** — on both `pro_payment_failed` rows (`at_checkout: true`
  and dunning) and on `pro_card_setup_failed`. Read from the PaymentIntent +
  its latest Charge, or the SetupIntent + its latest SetupAttempt; all null
  when Stripe has nothing or the read failed (never a guess):
  `decline_code` (the issuer's, e.g. `do_not_honor`, `insufficient_funds`,
  `authentication_required`), `error_code` (Stripe's error code, e.g.
  `card_declined`, `payment_intent_authentication_failure`), `failure_code`
  (the Charge's), `error_type` (`card_error`, …), `intent_status`
  (`requires_payment_method`, `requires_action`, …), `next_action` (its
  type, e.g. `use_stripe_sdk`), `three_d_secure` (true when customer authentication
  was in play — an `*authentication*` error code, status `requires_action`,
  a `use_stripe_sdk` / `redirect_to_url` next action, or a 3DS block on the
  card; false when Stripe answered with none of those; null when there was
  nothing to read),
  `three_d_secure_result` (`authenticated`, `failed`, …), `network_status`
  and `outcome_reason` (the Charge's `outcome`). Read card friction by
  `decline_code` / `three_d_secure`, by person, never summed across attempts
  of one invoice.

## `door_solve_rate`

Per arrival door: of the people who opened the app, how many solved at least
once, and how many reached 5 solves — the engaged mark — inside the window.
The traffic-quality metric, and the one that ranks pages for `seo-page`: a
door earns another page like it when its people solve, not when it brings
people.

The door is `arrivalSrc`, stamped first-touch into localStorage by `app.html`
from `?src=<slug>` (every static page's CTA carries its own slug — `home`,
`sql-exercises`, `analyst-interview`, `vs-datalemur`, …), else
`company:<x>` / `sector:<x>` from a deep link, else `ref:<referrer host>`,
else nothing — read as `(none)`. First touch wins, so a returning visitor
keeps the door that acquired them.

Baseline, measured 2026-09-06 over 28 days (`app_opened` people, internal
accounts out): **1047 arrivals**, of which SEO pages brought 609 (58%).
Per door, with the share who went on to solve at least once in parentheses:
hub/landing pages 370 (32%); company pages 158 (23%); comparison pages 26
(23%); sector pages 18 (11%); blog 37 (**5%** — blog traffic does not
convert to practice). `home` 268 (34%). Direct/unstamped 160 (13%). One
page, `sql-exercises`, brought 252 — 41% of all SEO arrivals.

```sql
WITH ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username)         AS pid,
         username, event, created_at,
         ((metadata #>> '{}')::jsonb)->>'arrivalSrc'                       AS door,
         ((metadata #>> '{}')::jsonb)->>'challengeId'                      AS cid,
         (((metadata #>> '{}')::jsonb)->>'returning')::boolean             AS returning
  FROM pro_events
  WHERE event IN ('app_opened', 'challenge_solved')
    AND created_at >= :since            -- never earlier than 2026-07-28 (aid birth)
    AND created_at <  :until
),
internal AS (   -- a browser that ever wrote a row under an internal username, on any event
  SELECT DISTINCT ((metadata #>> '{}')::jsonb)->>'aid' AS pid
  FROM pro_events
  WHERE NOT (<shared filters>)
    AND ((metadata #>> '{}')::jsonb)->>'aid' IS NOT NULL
),
arrived AS (    -- one row per person: the door on their first app_opened in the window
  SELECT DISTINCT ON (pid) pid, COALESCE(door, '(none)') AS door, returning
  FROM ev
  WHERE event = 'app_opened'
    AND pid NOT IN (SELECT pid FROM internal)
    AND pid <> ALL (:contaminated_aids)   -- the list in docs/agent/ledger.md
  ORDER BY pid, created_at
),
solves AS (
  SELECT pid, count(DISTINCT cid) AS n FROM ev WHERE event = 'challenge_solved' GROUP BY 1
)
SELECT a.door,
       count(*)                                                        AS people,
       count(*) FILTER (WHERE s.n >= 1)                                AS solved_once,
       count(*) FILTER (WHERE s.n >= 5)                                AS reached_5,
       round(100.0 * count(*) FILTER (WHERE s.n >= 1) / count(*), 0)  AS solve_pct,
       round(100.0 * count(*) FILTER (WHERE s.n >= 5) / count(*), 0)  AS engaged_pct
FROM arrived a LEFT JOIN solves s USING (pid)
WHERE a.door <> 'verify-test'           -- instrumentation tests, not a door
GROUP BY 1 ORDER BY people DESC;
```

- **Identity is `COALESCE(aid, username)`, never username.** `app_opened`
  writes username `guest` on essentially every row (617 of 617 in the 07-28
  read), so a username count reads "1 person" per door. `aid` is born
  2026-07-28; `:since` never earlier.
- **Internal accounts hide behind `guest` on the arrival row.** The shared
  filters run on username and cannot see them there. Exclude by browser
  instead — any aid that ever wrote a row under an internal username is
  internal on every row (the `internal` CTE) — and add the ledger's
  contaminated aids.
- **A door is born when its page ships** and tags its CTA, the way an event
  is born when its code ships. A door that reads 0 → 40 across the birth of
  its page is a launch, not growth; date the door with the shared-traps
  birth query keyed by door (first day with 5+ rows) before comparing
  windows, exactly as you check event births — `min(created_at)` on a door
  is fooled by the same client clocks.
- **Solves are in-window and per person, not lifetime.** A returning engaged
  user who arrived before `:since` counts at their first `app_opened` in the
  window and at whatever they solved inside it. Add `returning` (stamped on
  `app_opened`) to the `GROUP BY` to read new arrivals alone.
- **Small doors read as noise.** 18 people at 11% is two solvers. Group the
  long tail by page family before quoting a rate, and never rank a door under
  ~12 people.
- **`home` is a mix**, not a page: true direct traffic plus AI-assistant
  referrals, because AI apps strip referrers (payer #2 was sent by Gemini and
  reads as `home`). Do not attribute its movement to the homepage alone.

## `landing_people`

**The landing denominator from 2026-09-16.** Browsers with a
`landing_engaged` row (first pointer, key, touch, scroll or wheel on the
page, once per load) or any non-landing event in the window. `landing_view`
alone counts every renderer that executes JavaScript without calling
itself a bot; see the 2026-09-13 trap under Shared filters.

```sql
SELECT count(DISTINCT ((metadata #>> '{}')::jsonb)->>'aid')
FROM pro_events
WHERE created_at >= :since AND created_at < :until
  AND (event = 'landing_engaged' OR reason <> 'landing')
  AND <shared filters>
```

- Read it only for windows starting on or after 2026-09-16. Before that
  date there is no `landing_engaged`; use `landing_view` minus the
  renderer signature and say so.
- Expect `landing_people` < `landing_view` even with no bots: a person who
  lands and leaves without scrolling or moving the pointer is not counted.
  On a phone that is rare; on a desktop reader with a tall screen it is
  not. Do not read the ratio of the two as a bot share.
- When a new unengaged burst appears, group its `landing_view` rows by
  `ua` and add the fetcher to `isBot()` in `src/track.js` with a test.

## `landing_click_through`

Of the browsers that saw a static page, how many opened the app within 7
days. The top of the marketing funnel — the denominator the product side
never had until `src/track.js` (2026-07-28) started writing `landing_view`
into `pro_events` with the same `aid` the app stamps, so a pageview and a
later `app_opened` are joinable as one browser.

`page` on `landing_view` is the slug the tracker derives from the path
(`/` → `home`, `/x/` → `x`), built to equal the `arrivalSrc` that page's own
CTA stamps — so `landing_click_through` for page X and `door_solve_rate` for
door X are two rungs of one ladder: saw it → opened the app → solved.

```sql
WITH internal AS (   -- same rule as door_solve_rate: internal by browser, not by row
  SELECT DISTINCT ((metadata #>> '{}')::jsonb)->>'aid' AS aid
  FROM pro_events
  WHERE NOT (<shared filters>)
    AND ((metadata #>> '{}')::jsonb)->>'aid' IS NOT NULL
),
views AS (   -- first view per browser+page in the window: browsers, not pageviews
  SELECT DISTINCT ON (aid, page) aid, page, returning, created_at AS viewed_at
  FROM (
    SELECT ((metadata #>> '{}')::jsonb)->>'aid'                  AS aid,
           ((metadata #>> '{}')::jsonb)->>'page'                 AS page,
           (((metadata #>> '{}')::jsonb)->>'returning')::boolean AS returning,
           created_at
    FROM pro_events
    WHERE event = 'landing_view' AND reason = 'landing'
      AND created_at >= :since AND created_at < :until   -- :until at least 7 days ago
  ) v
  WHERE aid IS NOT NULL
    AND aid NOT IN (SELECT aid FROM internal)
    AND aid <> ALL (:contaminated_aids)
  ORDER BY aid, page, created_at
),
opens AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, created_at AS opened_at
  FROM pro_events
  WHERE event = 'app_opened'
    AND created_at >= :since AND created_at < :until + interval '7 days'
),
through AS (   -- the same browser opened the app inside 7 days of the view
  SELECT DISTINCT v.aid, v.page
  FROM views v JOIN opens o ON o.aid = v.aid
   AND o.opened_at >= v.viewed_at
   AND o.opened_at <  v.viewed_at + interval '7 days'
)
SELECT v.page,
       count(*)                                    AS browsers,
       count(t.aid)                                AS clicked_through,
       round(100.0 * count(t.aid) / count(*), 0)   AS click_through_pct
FROM views v LEFT JOIN through t USING (aid, page)
-- WHERE NOT v.returning                           -- new visitors only; see below
GROUP BY 1 ORDER BY browsers DESC;
```

- **`home` and the three variant pages have a tracking hole** (the injector
  bug in the shared traps above): tracked 2026-07-28..08-04, including the
  GSC crawler burst; untracked 08-05..09-05; live again from 2026-09-06.
  Read those four from 2026-09-06 only. `min(created_at)` on `page='home'`
  returns 07-28 — that is the pre-gap build, not a baseline. The first
  clean 7-day read for `home` is 2026-09-13 (09-06 plus the 7-day window
  the `:until` rule requires), and there is no baseline before it — a
  landing count that jumps across 09-06 is the fix, not growth. Split by
  `page` to compare like with like.
- **The denominator is "browsers that ran JS".** The bot filter is
  client-side UA matching in `track.js`; the GSC inspection fetcher carried
  no `bot` substring and landed 47 one-view aids in the 2026-08-03 read,
  28% of every landing number, before its pattern was added. Do not read a
  landing count from before that fix against one after it.
- **`app_opened` fires once per browser per day.** A browser that already
  opened the app today and then reads a landing page yields no
  click-through, so the all-in number under-counts returners by design.
  Uncomment `WHERE NOT v.returning` for the clean new-visitor read; that is
  the number to compare across pages.
- **Identity is `aid`.** `landing_view` writes username `guest`, or whatever
  `sqlquest_user` held; a username count is meaningless here. Internal
  exclusion is by browser, the same CTE as `door_solve_rate`.
- **Local traffic before 2026-09-03 is in this data** (shared filters). The
  three `reason='landing'` rows of 2026-07-28 on aid `e5fcbad1a022…` are
  localhost verification; exclude that aid from any read that reaches back.

## `content_funnel`

**Per landing page, what the people who landed there did next** (2026-11-22,
B2; founder's order to measure the content we publish). The money read for
C5, C6 and C7: a page is judged by trials and purchases per 1,000 landing
people, never by clicks.

Source: `scripts/content-funnel.sql`, the same body as the view
`public.content_funnel` (migration `20261122160000_content_funnel_view.sql`,
**the founder applies it**). Mailed Mondays and Thursdays 07:50 UTC by
`.github/workflows/content-funnel.yml` → `scripts/content-funnel-report.mjs`
to `REPORT_TO`. **The repo and its Actions logs are public:** per-page numbers
go only by mail, never into a commit, a log, a step summary or an issue.

One row per `(window_days, page)`, windows 7, 28 and 60 days. The steps, each
counted in **people** (`COALESCE(aid, username)`), each a subset of the
landing people, each at or after that person's landing:

| Step | Column | Definition |
|---|---|---|
| 1 | `landing_people` | a `landing_view` / `landing_engaged` row (reason `landing`) on the page, and in the window a `landing_engaged` or any non-landing event (the `landing_people` rule). Credited to the **first page the person landed on inside the window**, so pages sum to the total. |
| 2 | `app_opened` | an `app_opened` row |
| 3 | `first_run` | a `challenge_first_run` row |
| 4 | `first_solve` | ≥ 1 distinct `challengeId` on `challenge_solved` |
| 5 | `solves_3` | ≥ 3 distinct `challengeId` on `challenge_solved` |
| 6 | `signup` | a `signup_completed` row |
| 7 | `modal_shown` | a `pro_modal_shown` row |
| 8 | `plan_click` | a `pro_plan_clicked` or `pro_checkout_clicked` row |
| 9 | `trial_or_purchase` | `pro_trial_started` or `pro_purchase_completed` with reason `stripe_webhook` (also split as `trials`, `purchases`) |

The per-page number a claim reads: **`trial_or_purchase` per 1,000
`landing_people`**, 28-day window, plus the step where the page loses most.

- **Out, by browser** (one row marks the person): internal usernames (shared
  filters above + the fleet README's list), any `metadata.bot` stamp, the
  crawler viewports `tablet:800x600`, `desktop:1280x1200`,
  `desktop:1919x992`, `ref:aocr.org`, `verify-test`, and the founder's
  2026-11-20 checkout tests (guest, modal reason `email_link`, 0 solves).
- **Money joins through the username.** Webhook rows carry a username and no
  aid; they join the landing person through any row where that username and
  the person's aid appear together. A pending webhook row (no username) is
  not joined, and a buyer who paid on a browser that never landed is counted
  only if the same username wrote a row on the landing browser.
- **First touch is inside the window**, not lifetime: a person who first
  landed two months ago and came back through a blog post this week is
  credited to the blog post in the 7- and 28-day rows. Read the 60-day row
  for the longer view.
- **The 7-day row gives late steps less time.** A trial converts on day 7;
  read money at 28 days.
- **Doors vs pages.** This metric keys on the landing page by `aid`, not on
  `arrivalSrc`, so it does not depend on a link's `src`. Every `/app/` link
  on a built page still carries a door from 2026-11-22
  (`scripts/stamp-app-src.mjs`, `tests/app-link-src.test.js`), so
  `door_solve_rate` reads the same pages. Links with `?company=` / `?sector=`
  keep their derived `company:<x>` / `sector:<x>` door on purpose
  (`company_set_wall` reads it).
- **Pages that stamp a `src` for the first time on 2026-11-22**: the topic
  hubs' nav button, `/turkce-sql-ogren/`, `/sql-interview-prep/`'s mentor
  link, `/fraud-analytics-sql/`, three blog posts, `/kpis/`. Their
  `arrivalSrc` door is born that day; `content_funnel` is unaffected.
- **Small n.** A page under ~30 landing people in 28 days reads as noise;
  0 trials there is not evidence. C5's kill rule needs ≥ 300 landing people
  in 60 days.

## `segment_funnel`

**The analytics lane's read (AN, 2026-11-23):** the funnel per country, per
device and per landing page. Query 1 of `scripts/analytics/daily.sql`;
brief `docs/agent/fleet/AN-analytics.md`; daily section in
`docs/reads/analytics-<YYYY-MM>.md`.

Steps, in people (`COALESCE(aid, username)`), each at or after entry:
landed → `app_opened` → `challenge_first_run` → `challenge_solved` →
`signup_completed` → `pro_modal_shown` → `pro_plan_clicked` |
`pro_checkout_clicked` → paid (`pro_trial_started` |
`pro_purchase_completed`, reason `stripe_webhook`, joined by username).
The rate the rules read is **landed → first solve**.

How it differs from the metrics it reuses:
- **Landed** is the `landing_people` rule on the first page in the window
  (as `content_funnel`), plus people who opened the app with no landing
  row, as the page `(app only)` — so the site total includes app-only
  arrivals.
- **Windows are entry cohorts:** the 7-day row is people whose first entry
  in the 28-day window falls in the last 7 days.
- **Country** is `country` on the landing rows (once born, see shared
  traps) else an IANA zone → country proxy (`tz_country`); **device** is the
  first viewport band, else the landing `ua`.
- **Exclusions:** README rule 2 plus the Asia/Shanghai scroll reader (landing
  rows in that zone, never an `app_opened`).

Baseline, 28 days to 2026-11-23: 1,323 landed → 683 opened → 280 ran →
226 solved (17.1%) → 60 signups → 108 Pro modal → 14 checkout clicks → 6
paid. Desktop 19.7% (n = 1,109), mobile 2.6% (n = 196). Page median 20.0%
(8 pages with n ≥ 30).

Rules (brief): n < 30 never acted on; CONVERTS ≥ 1.5 × the page median;
DEAD ≥ 100 landers and 0 opens in 28 days; MOVED |z| > 2 for a country or
device's 7-day rate against its 28-day rate, n7 ≥ 30.

## `human_visitors`

**The investor plan's A01 denominator (2026-11-25):** people who reached the
site or the app in an ISO week, after every crawler and internal filter —
kept beside the raw count, never instead of it. Query 1 (`raw_visitors`,
`human_visitors`, `gap_pct`) and Query 4 (the gap by rule) of
`scripts/scorecard-weekly.sql`; read every Friday by B2 into
`docs/agent/scorecard.md`.

- **Visitor:** a person (`COALESCE(aid, username)`) with a `landing_view`,
  `landing_engaged` or `app_opened` in the week (Monday 00:00 UTC → next
  Monday). Raw counts every such person.
- **Human:** a visitor none of whose rows, at any time, matches an
  exclusion — one row marks the whole browser. The exclusions are fleet
  README rule 2 plus the two app-only crawlers found by A01 (shared traps):
  internal usernames; the founder's walk aids (`363dfb2b…`, `e5fcbad1a022…`),
  11-20 checkout tests and 11-24 walk guests; A2's live-QA walk aids (every
  `aid` starting `a2a2`, plus `d9fe96e2…` of 11-26; B2 2026-11-27); `metadata.bot` / `wd` /
  `uaBot`; viewports `tablet:800x600`, `desktop:1280x1200`,
  `desktop:1919x992`, `desktop:1024x1024`; `ref:aocr.org` and `verify-test`;
  `app1lang`, `topic1lang`, the LA/1920x1080 pre-stamp shape, `utc1280`,
  `cn_app`, the UTC landing crawler (from 11-22), the Asia/Shanghai landing
  reader, `google_ua`, the `langs = 2` no-landing group. Query 4 names the
  first rule that removed each person, in that order.
- **`google_ua` (C8, 2026-11-25; PR #391's shared trap):** a person whose
  `landing_view` carries `ua` (from 2026-09-13; read as
  `((metadata #>> '{}')::jsonb)->>'ua'`) matching
  `(GoogleOther|Google-NotebookLM)` and who never writes an `app_opened`.
  Both fetchers are unstamped, all `tz = America/Los_Angeles`, no
  `landingSrc`, no window size; no such person has ever opened the app.
  GoogleOther added 29–172 "people" a week to human visitors (W40 → W47,
  rising with Google's crawl from mid-October), all in `direct/home` and
  the US row. **NotebookLM is not a visit but is worth reading:** it is a
  fetch a person asked for (mostly the comparison pages), so Query 4
  reports it apart as `google_ua:notebooklm` (5–23 a week) — an
  AI-assistant signal, never a human visitor.
- **A new rule changes the whole series.** The query re-reads all eight
  weeks every run, so a fingerprint added on a Friday rewrites earlier rows:
  compare a week only with weeks read by the same version of the file, and
  say in the Friday note when the block changed.

Baseline (read 2026-11-25 with `google_ua`, week 2026-W47 = 11-16 → 11-22):
**569 human of 1,199 raw (52.5% not human)**; the eight weeks 09-28 → 11-22
ran 504–826 human against 1,002–2,326 raw. Before `google_ua` the same read
gave 715 (639–888), and the series looked flat because the crawler rose as
people fell. The 2026-W40 raw count (2,326) is 1,347 `utc1280` people;
without the A01 rules it would read 2,111 human.

**Trap: what is still inside "human".** Landing-only readers in
`Asia/Hong_Kong` and `Asia/Singapore` (20–61 a week; HK opened the app once
in eight weeks) and the US no-source landing rows (the `none: landed on a
page` row C8 calls an upper bound) have no fingerprint yet. They sit in the
`direct/home` source and the HK / SG / US country rows. Read human visitors
as a ceiling and app openers as the firm count.

## `scorecard_weekly`

**One weekly table on people (A01, 2026-11-25).** `scripts/scorecard-weekly.sql`,
Queries 1–3; filled every Friday by B2 (`docs/agent/fleet/B2-measurement.md`)
into `docs/agent/scorecard.md`, "A01 human scorecard". Eight complete ISO
weeks, oldest first; every person column is human (`human_visitors`).

| Column | Definition |
|---|---|
| `app_openers` | people with an `app_opened` in the week |
| `new_openers` | people whose first `app_opened` ever is in the week |
| `activated_7d` | of `new_openers`, first `challenge_solved` within 7 days of that first open (activation = ≥ 1 solve) |
| `solvers` | people with ≥ 1 `challenge_solved` in the week |
| `new_six_solvers` | people whose **6th distinct** solved challenge (lifetime, first solve of each id) fell in the week — additive across weeks; O2's "six-solvers / 30 d" (`reach_6_rate`, six inside the window) is a different count |
| `day0_solvers` / `returned_7d` | of `new_openers`, those who solved on the UTC day of the first open; of them, any non-landing event on a later UTC day within 7 days — the 2026-11-25 second-session read's definition (`second_session_7d` notes) |
| `runway_complete` | false while the week's cohort has under 7 days of follow-up; `activated_7d` and `returned_7d` are floors until it is true |
| `modal_people` / `checkout_people` | people with `pro_modal_shown` / `pro_checkout_clicked` in the week |
| `trials` / `payments` / `renewals` / `refunds` | distinct usernames with `pro_trial_started` / `pro_purchase_completed` / `pro_renewal_completed` / `pro_refunded`, **`reason = 'stripe_webhook'` only**, internal usernames out — except `payments`, which counts **distinct payers** (`purchases` → "Distinct payers": an `applied: false` purchase adds a person only when no applied row carries its username or Stripe customer). A trial is never a payment; the columns are never added. `renewals` counts `applied: false` usernames (they paid). |
| `unapplied_payers` | distinct usernames with an `applied: false` payment or renewal in the week — inside `payments` / `renewals`, labelled here, never subtracted. Non-zero = a second live subscription to resolve. |
| `failed_charges` | distinct invoices with `pro_payment_failed` (webhook); a 3DS retry on one invoice counts once. Includes checkout declines (`billing_reason = subscription_create`) and dunning. |
| `paid_usd` | sum of `amount_cents` on the week's `pro_purchase_completed` rows (first charges, incl. a trial's conversion, `applied: false` ones included). Renewals are not in it — they carry `amount_cents` only from the #454 deploy, so a sum over them would not be one series. |

Query 2 splits human visitors per week by source (first non-empty
`landingSrc` on an entry row: `search:google`, `search:bing`, `ai`,
`direct/home`, `other`), country (`country` if present, else the zone →
country proxy of `scripts/analytics/daily.sql`; top 5 over the eight weeks)
and first landing page group (company `*-sql-interview`, `sql-exercises`,
topic/question, blog, home, other, `(app only)`).

Query 3 is the **MRR snapshot**: `users.data` rows with a live monthly or
annual plan, a Stripe customer, auto-renew on and not inside a trial, at the
person's last *applied* webhook purchase `amount_cents` (an `applied: false`
row is another subscription's price; else $29 / $99); annual ÷ 12. It is a
snapshot, not a series — `users.data` keeps no history — so each Friday's
row records that Friday. It is not the Stripe dashboard read; a subscription
in dunning (`past_due`) drops out once `proExpiry` passes.

Baseline (read 2026-11-25, `google_ua` excluded), week 2026-W47: 569 human
visitors, 188 app openers, 148 new, 50 activated within 7 days (runway
incomplete), 59
solvers, 14 new six-solvers, 46 day-0 solvers of whom 7 returned (floor),
29 shown the modal, 3 checkout clicks, 1 trial, 1 payment ($99), 0 refunds,
1 failed charge. MRR $49.58 (4 paying: 1 monthly, 3 annual; 1 in trial).

## `blog_practice_exit`

Of the people who read a blog post, how many took the post's practice exit —
and how many of them went on to solve. The rung between `landing_view` on a
`blog/*` page and `challenge_solved`, and the only one that says whether a
reader who understood one idea was handed something to do with it.

**Read the exit against `app_opened`, not against `challenge_solved`.** Measured
2026-09-08 over 30 days, per landing page, people not events: the share of app
openers who go on to solve barely moves across the site — 28% to 58%, with the
comparison pages and the blog posts sitting inside that band, not below it. What
collapses is the step before. Of the people who land, the share that opens the
app at all runs from 74-76% on `/sql-exercises/` and `/learn-sql/` down to 8-12%
on `/vs-datalemur/`, `/vs-stratascratch/`, `/sql-practice-comparison/` and the
posts, and 3% on `/vs-leetcode-sql/`.

| page | landed | opened app | opened % | solved, of openers |
|---|---|---|---|---|
| sql-exercises | 360 | 267 | 74% | 35% |
| learn-sql | 42 | 32 | 76% | 28% |
| snowflake-sql-interview | 42 | 26 | 62% | 58% |
| sql-interview-prep | 56 | 34 | 61% | 41% |
| best-sql-practice-sites | 188 | 58 | 31% | 34% |
| blog/faang-sql-interview-guide | 48 | 10 | 21% | 40% |
| sql-practice-comparison | 123 | 12 | 10% | 42% |
| vs-datalemur | 44 | 4 | 9% | 50% |
| blog/sql-cte-tutorial | 53 | 4 | 8% | 50% |
| vs-leetcode-sql | 39 | 1 | 3% | 100% |

So the earlier reading — that these pages attract the wrong reader — is wrong,
or at least unproven: the readers they do send in convert like everyone else,
and `/vs-datalemur/`'s openers convert *better* than `/sql-exercises/`'s. The
page simply never invites them. That is what makes the exit a real hypothesis
rather than a hopeful one, and it is why the primary rung of the claim is the
click and the app open, with solves as the secondary. It also says the same
change is owed to the four comparison pages, which today send 247 readers and
open the app for 22 of them.

### Two cohorts, read separately — never pooled

The same exit shipped to the comparison pages on 2026-09-08, so this metric now
covers **two cohorts**, and a pooled number is meaningless: a tutorial reader
arrived to understand one idea, a comparison reader arrived to decide between
products. They are two different questions being asked of the same button, and
they will not move together.

- **Cohort A — the blog**, 21 posts under `src/blog/`. Baseline and rungs in the
  ledger's `blog_practice_exit` claim, unchanged. Its `page` is `blog/%`.
- **Cohort B — the comparison pages**, the four named below. Its `page` is one
  of the four slugs; it is **never** `blog/%`.

Every read of cohort A must keep the `page LIKE 'blog/%'` filter the query below
carries. Every read of cohort B swaps that line for
`page IN ('vs-datalemur','vs-stratascratch','vs-leetcode-sql','sql-practice-comparison')`.
A `cta_practice_*` count taken without a page filter is now a mix of both and
is not a reading of either — in particular, cohort A's rung 1 ("≥ 40 clicks
across all 21 posts") is a **blog-only** count and was written before cohort B's
events existed.

**Cohort B baseline — measured 2026-09-08, the same 30-day window and the same
people-not-events identity as the table above, before any exit existed:**

| page | landed | opened app | opened % | solved, of openers |
|---|---|---|---|---|
| `sql-practice-comparison` | 123 | 12 | 10% | 42% |
| `vs-datalemur` | 44 | 4 | 9% | 50% |
| `vs-stratascratch` | 41 | 5 | 12% | — (n=5) |
| `vs-leetcode-sql` | 39 | 1 | 3% | 100% (n=1) |
| **the four together** | **247** | **22** | **8.9%** | — |

`vs-stratascratch`'s row is **derived, not printed**: it fell below the cut of
the table above, and its 41/5 is what remains when the other three are taken out
of the 247/22 total. It is consistent with that table's prose ("8-12% on
`/vs-datalemur/`, `/vs-stratascratch/`, `/sql-practice-comparison/`"), but treat
it as reconstructed and re-measure it directly on the read date rather than
quoting it.

Two sibling pages got the same treatment and are **outside** the cohort
denominator, reported beside it:

- **`vs-hackerrank-sql`** has no row in the 2026-09-08 read at all — it was
  below the cut, so it has **no pre-period**. Its post-change numbers can be
  reported but not compared; the verdict on that page alone is `UNDEFINED`, not
  `FLAT`.
- **`best-sql-practice-sites`** already opens the app for **58 of 188** readers
  (31%), the best of the whole family, and it is the page that shows why: it is
  the only one of the six whose app links are not all chrome. Four of the
  others' links sit in the nav, the hero, the closing card and the footer;
  this one puts SQL Quest's name as a link in the at-a-glance table near the
  top and gives the `#1` review card its own in-body `rev-link` CTA — an exit
  at the point its argument for us resolves, which is exactly the shape being
  added elsewhere. Folding its 31% into a cohort baseline of 8.9% would flatter
  the change with a page that was already working, so it is kept out.

Two exits per post, both shipped 2026-09-08: one mid-post at the end of the
section that explains the post's core idea, one in the closing card. Each is a
deep link to a **named** challenge (`/app/?challenge=<id>&src=blog-<token>`) and
each carries its own `data-track`, so the click is a `pro_events` row with
`reason='landing'` written by `src/track.js`:

| event family | what it is |
|---|---|
| `cta_practice_<token>_mid` | the mid-post exit on that post |
| `cta_practice_<token>_end` | the closing card's challenge CTA on that post |
| `cta_topic_<token>_end` | the closing card's secondary — a topic page, hub or track, **not** the app |
| `cta_blog` | the nav "Practice Free" button. **Pre-existing, untouched, and not an exit.** |

`<token>` is the post's own `blog-<token>` door slug (`cte`, `tr_cte`,
`whatiscte`, `joins`, `leftvsinner`, `antijoin`, `windows`, `ranking`,
`runningtotal`, `timeseries`, `case`, `groupby`, `wherehaving`, `isnull`,
`null`, `recursive`, `faang`, `ai`, `fraud`, `capital_one`, `tr_join`), so the
event name alone identifies the post and the placement. All 63 are globally
unique; a duplicate would mean two posts were given the same exit and is a bug,
not a mix.

Cohort B's exits are the same three shapes in the same order — one at the point
the argument resolves (the diagnostic demo, the "5 things" grid, the decision
tree, the final verdict), one in the closing card — and its `<token>` is the
page's own `?src` door with the dashes turned into underscores, so the event
name still names the door exactly:

| page (`?src` door) | token | challenge behind both exits |
|---|---|---|
| `vs-datalemur` | `vs_datalemur` | 106 · LEFT JOIN: Keep Everyone |
| `vs-stratascratch` | `vs_stratascratch` | 51 · Department Performance Rate |
| `vs-leetcode-sql` | `vs_leetcode_sql` | 161 · Top 3 Salary Tiers (DENSE_RANK) |
| `sql-practice-comparison` | `sql_practice_comparison` | 144 · Average Salary by Department |
| `vs-hackerrank-sql` | `vs_hackerrank_sql` | 113 · Conditional Counting with CASE |
| `best-sql-practice-sites` | `best_sql_practice_sites` | 157 · Active Spender Cohort (HAVING) |

All six challenges are free, all six are distinct, and none of them is the
target of a cohort-A exit — deliberately, so that "did anyone solve the
challenge this page pointed at" stays attributable to one cohort. (The topic
pages under `/challenges/` link them too, as they link every challenge they
list; `161` and `113` are also linked from `google-sql-interview` and
`amazon-sql-interview`, which are separate doors and separate `page` values.)
`cta_blog` has no counterpart here: cohort B's control is the **four
pre-existing, still-untracked** `/app/?src=<door>` links on each page — nav,
hero, closing button, footer. They were not touched, which is what makes them a
control, and it also means a rise in a page's app opens with **zero**
`cta_practice_*` clicks is a real outcome, not instrumentation failure.

```sql
WITH internal AS (   -- internal by browser, the same CTE as door_solve_rate
  SELECT DISTINCT ((metadata #>> '{}')::jsonb)->>'aid' AS pid
  FROM pro_events
  WHERE NOT (<shared filters>)
    AND ((metadata #>> '{}')::jsonb)->>'aid' IS NOT NULL
),
ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username) AS pid,
         event, created_at,
         ((metadata #>> '{}')::jsonb)->>'page'        AS page,
         ((metadata #>> '{}')::jsonb)->>'challengeId' AS cid
  FROM pro_events
  WHERE created_at >= :since            -- never earlier than 2026-09-08
    AND created_at <  :until            -- :until at least 7 days ago
    AND (event = 'landing_view'
         OR event LIKE 'cta_practice\_%'
         OR event = 'challenge_solved')
),
clean AS (
  SELECT * FROM ev
  WHERE pid IS NOT NULL
    AND pid NOT IN (SELECT pid FROM internal)
    AND pid <> ALL (:contaminated_aids)   -- the list in docs/agent/ledger.md
),
views AS (      -- browsers, not pageviews: first view per browser per post
  SELECT DISTINCT ON (pid, page) pid, page, created_at AS viewed_at
  FROM clean WHERE event = 'landing_view' AND page LIKE 'blog/%'
  ORDER BY pid, page, created_at
),
clicks AS (     -- a browser that took either exit on that post
  SELECT DISTINCT pid, page, event, created_at AS clicked_at
  FROM clean WHERE event LIKE 'cta_practice\_%'   -- `page` is stamped by track.js
),
solved AS (
  SELECT pid, created_at AS solved_at FROM clean WHERE event = 'challenge_solved'
)
SELECT v.page,
       count(DISTINCT v.pid)                                        AS readers,
       count(DISTINCT c.pid)                                        AS took_an_exit,
       count(DISTINCT s.pid)                                        AS solved_within_7d,
       round(100.0 * count(DISTINCT c.pid) / count(DISTINCT v.pid), 1) AS exit_click_pct,
       round(100.0 * count(DISTINCT s.pid) / count(DISTINCT v.pid), 1) AS view_to_solve_pct
FROM views v
LEFT JOIN clicks c ON c.pid = v.pid AND c.page = v.page
                  AND c.clicked_at >= v.viewed_at
LEFT JOIN solved s ON s.pid = v.pid
                  AND s.solved_at >= v.viewed_at
                  AND s.solved_at <  v.viewed_at + interval '7 days'
GROUP BY 1 ORDER BY readers DESC;
```

People, not events (P2) — identity is **`COALESCE(aid, username)`**, never
username: `track.js` writes `username='guest'` on every landing row, so a
username count reads one person per post.

**Baseline — the pre-change numbers, measured 2026-09-08 over the previous 30
days.** These are what the exits are supposed to move, and they were measured
*before* any exit existed, so nothing in them is contaminated by the change:

| page | visitors | solved | rate |
|---|---|---|---|
| `blog/faang-sql-interview-guide` | 48 | 4 | 8.3% |
| `blog/sql-for-fraud-analytics` | 40 | 2 | 5.0% |
| `blog/sql-cte-tutorial` | 53 | 2 | 3.8% |
| `blog/null-handling-mistakes` | 30 | 0 | 0.0% |
| **the four together** | **171** | **8** | **4.7%** |

Measured beside them on the same query, as the ceiling this is reaching for —
practice pages, which have always had somewhere to go: `sql-exercises` 360/94
(26.1%), `sql-interview-prep` 56/14 (25.0%), `learn-sql` 42/9 (21.4%).
`door_solve_rate`'s independent 2026-09-06 read agrees: blog brought 37
arrivals at **5%**.

Traps, stated before the first read:

- **`took_an_exit` is structurally 0 before 2026-09-08.** The events did not
  exist. Date the birth by the deploy recorded in the ledger, not by
  `min(created_at)` — a window that starts earlier is measuring a page that
  had no exit, and the shared-traps birth query (first day with 5+ rows) is
  the check.
- **The 29-day `landing_view` hole does NOT apply here.** It hit `home`,
  `after-the-sql-course`, `after-bootcamp` and `sql-for-the-ai-era` only; the
  blog posts were tracked throughout, which is why a 30-day baseline for them
  is readable at all and a 30-day baseline for `home` is not. Do not "correct"
  a blog window for a gap it never had.
- **Read per `page`, never a blog-wide average.** Blog traffic is
  search-driven and seasonal: interview posts rise with hiring season, the
  tutorial posts move with whatever ranked that month. A blog-wide rate moves
  when the *mix* of posts moves, with no exit having done anything. The four
  baseline posts are the comparison; the other seventeen have no pre-change
  rate and can only be reported, not compared.
- **n is small and a single solver is 2-3 points.** 30 readers on
  `null-handling-mistakes` means one solve reads as 3.3%. Never rank posts by
  rate under ~30 readers, and read the four baseline posts as one number as
  well as separately. Under that, the verdict is `UNREADABLE`, not `FLAT`.
- **A click is not a solve, and `cta_topic_*` is not even a click into the
  app.** The secondary link on each closing card goes to a topic page, the
  `/challenges/` hub, the Capital One page or the finans track — useful, and
  outside this funnel. Only `cta_practice_*` enters it.
- **`cta_blog` is the nav button and is not an exit.** It was on these pages
  before this change and is deliberately unchanged, which makes it the control:
  if practice-exit clicks are near zero *and* `cta_blog` is too, blog readers
  are not clicking anything and the finding is about the audience, not the
  placement. Folding it into `took_an_exit` would destroy the one comparison
  that distinguishes those two answers.
- **One exit is deliberately Pro.** `cta_practice_recursive_end` points at
  challenge 81 (Hard, Pro) because no free challenge in the bank is a recursive
  CTE, and the card says so in as many words. Read that one against
  `content_lock_reached` on the `blog-recursive` door, never against solves.
  Its mid-post sibling points at 179, which is free.
- **The exits will move `first_contact_share`.** A cold reader who takes an
  exit lands *inside* a named challenge, so their `first_challenge_started` is
  the post's challenge and not #91. That is intended, and it means a shift in
  the first-contact distribution after 2026-09-08 is this change, not a routing
  regression — check `src=blog-*` before reading it as one.
- **Two posts' exits point at sector content** (`blog-fraud` → 273,
  `blog-capital-one` → 276, both on the `finans_fraud` card ledger). Those two
  are also the posts whose closing-card secondary is a sector track rather than
  a topic page. If only those two move, the read is confounded with whatever
  else is happening to the finans track — say so rather than crediting the exit.

Three more traps that belong to cohort B only:

- **On these pages the click IS the app open.** The exit href is `/app/?...`,
  so a `cta_practice_*` click and the `app_opened` it causes are the same act
  by the same browser. "Opened app % rose" is therefore *implied* by "clicks
  happened" and is not independent evidence — 15 clicking browsers on 247
  readers is +6 points on its own. The rung that is not mechanical is the
  **solve rate of the openers**: it sits at 42-50% today on a handful of
  people, and if volume doubles while that collapses, the exit manufactured
  clicks rather than practice. Read the two together or neither.
- **n is tiny and one page is most of it.** `sql-practice-comparison` is 123 of
  the 247 readers; `vs-leetcode-sql`'s entire pre-period is **one** app opener,
  so its "3% → x%" cannot be read on its own at any outcome — one extra person
  is +2.6 points. Under ~40 readers a page is `UNREADABLE` alone and exists only
  inside the four-page total, exactly as the blog posts do.
- **These four pages rank for competitor queries.** Traffic moves when a
  competitor changes its pricing page or an assistant changes what it
  recommends, neither of which is this change. If `landing_view` on the four
  moves materially against the 247 baseline, check the query mix before
  crediting anything — `UNREADABLE`, same rule as the blog's seasonality.

## `team_interest`

People (distinct `aid`, bots out per the shared filters) who pressed "Ask for
seats" on `/for-teams/` in a window, and the seat counts they stated.
Defined 2026-11-22 for the ledger claim "/for-teams/ is published" (A1, on
#188: the claim named a metric this file did not have).

- **Source:** `pro_events` rows with `event = 'team_interest'` and
  `reason = 'landing'`, written by the `[data-track]` relay in `src/track.js`.
  The seat count is `metadata.seats` (an integer, 1-500); `metadata.email`
  is present only when the visitor typed one. Read metadata as
  `(metadata #>> '{}')::jsonb`.
- **Count:** `count(distinct ((metadata #>> '{}')::jsonb)->>'aid')`, never rows: one person may
  press twice. Report the seat counts beside it (median and list; n is small).
- **Exclude:** the shared bot fingerprints and internal accounts, and any
  press before 2026-11-22 (the page was noindex and unlinked 09-26 -> 11-22;
  baseline 0).
- **Do not read** a person who left an email as a lead without the founder's
  reply: the page promises a written price, so the funnel's next stage is a
  reply sent by hand (P1's pipeline), not an event.

## `ai_landings_month`

People per 30 days whose first `app_opened` carries a `landingSrc` in the
`ai` family (`ai:chatgpt`, `ai:perplexity`, `ai:copilot`, `ai:claude`,
`ai:gemini`), across **every** door — not only `home`. Defined 2026-11-22
for agent C2 (AI visibility), whose brief is judged by it. It is the
all-doors count that `landing_src_split` (a share inside the `home` door)
does not give: an assistant that cites `/vs-datalemur/` lands people on that
page, and their door is `vs-datalemur`, not `home`.

Same people rule, internal filter and contaminated aids as
`landing_src_split`; never a window that starts before the field's birth
(2026-09-06). Run the `landing_src_split` query with the `WHERE door =
'home'` line removed and this outer select:

```sql
SELECT door, landing, count(*) AS people
FROM arrived
WHERE split_part(landing, ':', 1) = 'ai'
GROUP BY ROLLUP (door, landing)
ORDER BY people DESC;
```

The `ROLLUP` total row is the metric; the `door` split says which page the
assistant sent them to.

- **A floor, not the channel.** Gemini sends no referrer and no utm, so the
  assistant that sent a payer never appears here; Copilot citations are
  read by hand from Bing Webmaster Tools (AI Performance) and reported
  beside this number, never added to it.
- **Counts, not rates, under ~12 people a month.** Expect single digits per
  door for months.
- **Bots.** Filter the known rendering-crawler fingerprints (shared traps)
  before counting; an `ai:*` referrer does not make a visit human.

## `ai_mention_share`

Of the prompts in the panel, what share of an answer engine's answers name
SQL Quest. Per lane (Gemini, OpenAI, Anthropic, Perplexity), read weekly by
the `ai-visibility` task from the output of
`scripts/agent/ai-visibility-probe.mjs`. Not a SQL metric: the source is the
probe's JSON, and the verifier reads it from
`docs/reads/ai-visibility-YYYY-MM-DD.summary.json` —
`summary.perLane.<lane>.mentionShare` — never from the prose of the report.

Why it exists: the AI-assistant recommendation channel is the only channel
that has produced a paying user (payer #2, 2026-08-28, by Gemini for
"analytics prep"), and it is invisible in `pro_events` — zero arrivals
stamped from chatgpt / perplexity / gemini / copilot / claude in 60 days to
2026-09-06, because AI apps strip referrers and `?src=home` overwrote the
utm. `landing_src_split` below reads the traffic side once `landingSrc`
ships; this reads what the engines say, which a traffic stamp can never show
— a recommendation nobody clicks leaves no row.

- **A "mention"** is the probe's `mentioned`: `SQL Quest` / `sqlquest.app`
  in the answer text (patterns in the panel's `ours` block), OR our host
  among the answer's **citations** — Gemini grounding chunks, OpenAI /
  Anthropic `url_citation`s, Perplexity `citations`. A search result the
  model fetched but did not cite (`via: search_result`) is seen, not
  recommended, and does not count. The report shows the text-vs-cited-only
  split beside the share.
- **The denominator is the prompt panel**,
  `scripts/agent/prompts/ai-visibility.json` — 25 prompts as of
  2026-09-06, EN and TR, in three families (`practice_where`,
  `alternatives`, `ai_tutor`). Per lane, share = mentioned / **answered**:
  a prompt that errored (rotted model id, 429, timeout) is reported in
  `couldNotRead`, not counted as a miss. A lane with no key in the fleet's
  environment is skipped and has **no** share — an empty cell, never 0%.
- **Rank** is SQL Quest's position among the sites named in the answer, by
  first appearance, against the panel's `sites` list (DataLemur,
  StrataScratch, LeetCode, HackerRank, …). Read the distribution, not a
  mean; "cited only" is a mention with no rank.
- **Baseline = the first run**, per lane. There is no pre-period: nobody
  asked the engines anything before the probe existed, and payer #2's
  Gemini answer was never captured.
- **The panel is versioned by its sha256**, stamped in every output. A
  changed prompt is a changed metric: compare only across runs with the
  same `panel.sha256`, and treat a panel edit as a new baseline, stated in
  the read.

```bash
# The verifier's read: the per-lane share from the sidecar, no SQL.
node -e "const s=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));
  for (const [l,v] of Object.entries(s.summary.perLane)) console.log(l, v.status, v.answered, v.mentioned, v.mentionShare)" \
  docs/reads/ai-visibility-YYYY-MM-DD.summary.json
```

Two traps, stated before the first read:

- **Temperature 0 is not determinism.** Search grounding changes what the
  model is handed from day to day, so the same prompt cites a different
  page next week for no reason of ours. On a 25-prompt panel, one answer is
  4 points; a week-over-week move under two prompts per lane is noise, and
  the readable signal is four weeks in one direction. `UNREADABLE` is the
  honest verdict on a single-week delta.
- **The panel is ours, and it is a sample.** A prompt that names our own
  selling point ("a site with an AI tutor that explains why my query is
  wrong") will score higher than "where do I practice SQL", by
  construction. Read the families apart; a headline share is the panel's
  mix, and a claim built on it must say which family it expects to move.

**G1's panel (2026-11-22).** G1 (`docs/agent/fleet/G1-geo.md`) runs a fixed 15-prompt panel by hand each week:
- Perplexity is read in a browser, not signed in. The other engines are read by the founder once a month.
- The result is a table in `docs/reads/geo-<date>.md`. There is no JSON sidecar.
- Same definition as above: named in the answer text, or our host among the answer's sources. Inline citation chips alone do not count as named.
- Share = mentioned ÷ answered. A prompt behind a sign-in wall is unread, never a miss.
- It is a different panel from `ai-visibility.json`. Never compare the two, and never pool them.

## `landing_src_split`

Of the people who arrived through the `home` door, what share came from an
AI assistant, a search engine, a social site, some other referrer, or
nothing — by the **`landingSrc`** family stamped alongside `arrivalSrc`.
The traffic-side companion of `ai_mention_share`, and the first read that
can put a number under "`home` is a mix".

`arrivalSrc` keeps its meaning: first-touch door, `home` for the homepage
CTA. **Do not read `landingSrc` as a replacement for it** — open ledger
claims read the `arrivalSrc` series and it is not being redefined.
`landingSrc` is a NEW metadata field, persisted first-touch on the landing
page by `src/track.js` (from `utm_source` and `document.referrer`) and
carried by the app onto `app_opened`, so the `?src=home` on the CTA no
longer erases what the landing page knew. Values are `<family>:<source>`:
`ai:chatgpt`, `ai:perplexity`, `ai:gemini`, `ai:copilot`, `ai:claude`,
`search:google`, `search:bing`, `social:linkedin`, `ref:<host>` for
anything else with a referrer, and null when the browser arrived with no
signal at all. Family is the part before the colon.

**Field born 2026-09-06 — deploy of `c3cb10b` served from 20:11Z (verified: live `track.js` carries `sqlquest_landing_src`, `app.js?v=e147f6c3` carries `landingSrc`).** Before it,
every `app_opened` row reads as null for structural reasons, not because
the traffic was direct; a window that starts before the birth reports a
null share that means nothing. Date it with the shared-traps birth query
keyed by field presence, never with `min(created_at)`:

```sql
SELECT min(d) AS landing_src_born
FROM (SELECT created_at::date AS d, count(*) AS n
      FROM pro_events
      WHERE event = 'app_opened'
        AND ((metadata #>> '{}')::jsonb)->>'landingSrc' IS NOT NULL
      GROUP BY 1) x
WHERE n >= 5;
```

People, not events, identified as `COALESCE(aid, username)` the way
`door_solve_rate` does; one row per person at their first `app_opened` in
the window; internal browsers out by the same `internal` CTE and the
ledger's contaminated aids.

```sql
WITH ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username)  AS pid,
         created_at,
         COALESCE(((metadata #>> '{}')::jsonb)->>'arrivalSrc', '(none)') AS door,
         ((metadata #>> '{}')::jsonb)->>'landingSrc'                AS landing
  FROM pro_events
  WHERE event = 'app_opened'
    AND created_at >= :since            -- never earlier than the landingSrc birth above
    AND created_at <  :until
),
internal AS (   -- same rule as door_solve_rate: internal by browser, not by row
  SELECT DISTINCT ((metadata #>> '{}')::jsonb)->>'aid' AS pid
  FROM pro_events
  WHERE NOT (<shared filters>)
    AND ((metadata #>> '{}')::jsonb)->>'aid' IS NOT NULL
),
arrived AS (    -- one row per person: the door and landing source on their first app_opened
  SELECT DISTINCT ON (pid) pid, door, landing
  FROM ev
  WHERE pid NOT IN (SELECT pid FROM internal)
    AND pid <> ALL (:contaminated_aids)   -- the list in docs/agent/ledger.md
  ORDER BY pid, created_at
)
SELECT CASE WHEN landing IS NULL THEN '(null)' ELSE split_part(landing, ':', 1) END AS family,
       count(*)                                                    AS people,
       round(100.0 * count(*) / sum(count(*)) OVER (), 0)          AS share_pct
FROM arrived
WHERE door = 'home'                     -- the door the AI channel lands on; drop to read every door
GROUP BY 1 ORDER BY people DESC;
```

Add `landing` to the `SELECT` and `GROUP BY` for the per-source split
(`ai:chatgpt` vs `ai:perplexity`); keep the family roll-up as the headline,
because most sources will be single digits for months.

- **Null is still a mix.** Gemini sends neither a utm nor a referrer, so
  the one assistant known to have sent a payer stays inside `(null)` with
  true direct traffic. A falling `ai:*` share with a rising null is not the
  channel shrinking. The panel side (`ai_mention_share`, Gemini lane) is the
  only read Gemini has.
- **The `ai:*` families are floors.** ChatGPT's `utm_source=chatgpt.com` and
  Perplexity's referrer are the two signals that exist today; an assistant
  that stops sending one turns its traffic to null overnight. A step down
  in `ai:*` on one day is a vendor change until proven otherwise — check
  `min(created_at)` per source after the step before reading behaviour.
- **First touch wins, like `arrivalSrc`.** A returning visitor keeps the
  landing source that acquired them, so `people` counts acquisition. Add
  `returning` (stamped on `app_opened`) to read new arrivals alone.
- **Small families read as noise.** The `home` door brought 268 people in
  the 28 days to 2026-09-06; an `ai:*` family under ~12 people gets a count,
  not a percentage.
- **Baseline = the first 28 days after birth**, and there is no pre-period
  by construction. A claim that "AI traffic grew" cannot be made against
  anything before the field existed; the first read establishes how much of
  `home` is attributable at all.

## `review_ask_funnel`

Of the people the product asked to say something in public, how many took a
door. Four events, one funnel, all born **2026-09-07**:

| event | when it fires |
|---|---|
| `review_ask_shown` | the card mounted in the post-solve success panel — once per browser, ever |
| `review_ask_clicked` | the public-review CTA was clicked; `platform` says where (`trustpilot` today) |
| `review_ask_dismissed` | the ✕ was pressed; permanent, that browser is never asked again |
| `review_private_note` | "send me a private note instead" opened the feedback widget with `topic='review'` |

All four carry `surface` (`post_solve`) and `solves`; `review_ask_shown` also
carries `reason` (always `eligible` — the other `REVIEW_ASK_REASONS` values
never reach an event, they are why nothing was shown) and `activeDays`.

**Baseline is 0 for all four, structurally**, and the reason is not "nobody
clicked": the feature ships behind `FEATURE_FLAGS.features.reviewAsk = false`,
so `review_ask_shown` cannot fire at all until the flag flips after the
paywall-surfaces read on 2026-09-20. **A window that starts before the flag
flip is measuring a disabled feature.** Date the birth by the flag flip
recorded in the ledger, not by `min(created_at)` — and cross-check with the
shared-traps birth query (first day with 5+ rows), which on a population this
small may never trigger.

```sql
WITH ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username) AS pid,
         event, created_at,
         ((metadata #>> '{}')::jsonb)->>'platform' AS platform
  FROM pro_events
  WHERE created_at >= :since               -- never earlier than the flag flip
    AND event IN ('review_ask_shown','review_ask_clicked',
                  'review_ask_dismissed','review_private_note')
    AND <shared filters>
)
SELECT count(DISTINCT pid) FILTER (WHERE event='review_ask_shown')      AS shown,
       count(DISTINCT pid) FILTER (WHERE event='review_ask_clicked')    AS clicked_public,
       count(DISTINCT pid) FILTER (WHERE event='review_private_note')   AS chose_private,
       count(DISTINCT pid) FILTER (WHERE event='review_ask_dismissed')  AS dismissed
FROM ev;
```

People, not events (P2) — though here the two nearly agree by construction,
because `review_ask_shown` is capped at one per browser for life.

Traps, stated before the first read:

- **`review_ask_clicked` is an intent, not a review.** It records that the
  Trustpilot tab was opened. Trustpilot gives us no callback and no
  per-reviewer identity, and we deliberately do not want one — the card tells
  the user in as many words that we cannot see who wrote what. So the click is
  the last thing this funnel can see, and the number of reviews that actually
  exist is read by **looking at the public Trustpilot page**, by hand, and
  writing the count into the ledger with that provenance stated. Never report
  clicks as reviews.
- **The denominator is tiny and it is a ceiling, not a rate.** Eligibility is
  15+ lifetime solves AND 2+ distinct active days (`src/utils/review-ask.js`,
  justified there against the bank). Measured 2026-09-07 on
  `challenge_solved` with the shared filters, people by aid: **75 people have
  ever qualified, 57 were active in the previous 31 days, 38 in the previous
  14.** Once-ever means the pool drains as it is asked; a falling weekly
  `shown` count after the first fortnight is the pool emptying, not the
  surface breaking.
- **Nobody is asked twice, and a dismissal is forever**, so there is no
  re-ask arm to compare against and there never will be. If the ask
  underperforms, the next move is placement or copy for people who have *not*
  yet been asked — the already-asked cohort is spent.
- **Never read this next to an incentive.** There is none, by law and by
  platform terms, and a source guard in `tests/review-ask.test.js` fails the
  build if one appears near the copy. If `clicked/shown` looks low against
  some industry benchmark, that benchmark is measuring incentivised asks.
- **Zero `review_ask_shown` with a live flag is a real finding**, and it means
  the eligibility gate, not the card: check the reason distribution by
  instrumenting it, or check whether wall-hitters are eating the population
  (the same session that fires `content_lock_reached` can never fire this).

## `paywall_ask_efficiency`

**Clicks per person shown** — `pro_checkout_clicked` people divided by
`pro_modal_shown` people, both by `COALESCE(aid, username)`, over a stated
window. The one number the signup→subscriber plan
(`docs/plans/signup-to-subscriber-2026-09-08.md`) is aimed at.

Measured 2026-09-08 over 60 days: **282 people shown, 12 clicked = 4.3%**, and
**4 of those 12 paid (33%)**. The two ends of the funnel are healthy — signups
+94% with the engaged share up to 64.5%, and a third of clickers buy. Only
shown→click is broken.

**Read clicks, never shows.** The intervention this metric exists to judge
*deliberately reduces* the number of people shown, so a falling `shown` is the
mechanism working. A falling absolute `clicked` is the failure.

Companion splits, both measured 2026-09-08 and both worth carrying:

- **By intent, 60 days:** `interview` 41 shown → 4 clicked; `job_ready` 48 → 2;
  `learning` 41 → **0**; no intent captured 52 → **0**. 93 people shown, zero
  clicks, no exception.
- **By Coach goal, engaged users, 90 days:** with a goal 52 shown → 3 clicked
  → **3 paid**; without one 78 shown → 6 clicked → **0 paid**. A goal does not
  predict clicking (5.8% vs 7.7%) — it predicts *finishing*. **n = 3; Fisher
  exact p ≈ 0.08.** A direction, not a result.

**The trap this metric must not be used to justify.** Making goal-setting a
step toward checkout would convert the goal from "I chose this deliberately"
into "I clicked past a gate", and the 3/3 correlation would not survive it.
The goal is most plausibly a marker of a real deadline, not a cause of
payment. Never gate the offer on having set one.

## `referral_funnel`

**People**, by `COALESCE(aid, username)`, through the peer-to-peer invite
path. Born 2026-09-08; **baseline 0 on every step, structurally** — none of
these events existed before, so absence prior to that date is the
instrumentation, not behaviour.

| event | question it answers |
|---|---|
| `leaderboard_tab_viewed` | how many people are ever on the only screen the invite button lives on (one per user per day, same shape as `coach_tab_viewed`) |
| `referral_modal_opened` | of those, how many press 🎁 — carries `hasCode`, `isGuest` (the state at the press; the `app_opened` caveat in Shared filters is about an event fired before guest mode starts) |
| `referral_link_copied` | how many take the link away |
| `share_clicked` | which platform, and whether it came from the invite modal (`fromReferralModal`) or the general share button — carries `platform`, `shareKind`, `hasCode`. From 2026-12-21 the Hard-solve share card writes it too, `shareKind: 'hard_solve'` (LinkedIn, X, Copy); before that date that card wrote nothing, so a `hard_solve` row has no earlier series |
| `referrals.event_type='click'` on an 8-char code | someone on the other end actually arrived |

**Why it exists.** `referrals` has held 103 rows since 2026-04-29 and every
one is a marketing campaign code; the personal half has produced **zero rows
in the product's history**. Until this metric, that zero could not be read: it
was equally consistent with "nobody wants to invite anyone" and with "nobody
has ever been on the Leaderboard tab". Three separate faults were found behind
it (a missing column, a missing RPC, and a code scheme that collided on 13 of
348 accounts) — but even with all three fixed, the funnel above is what says
whether the surface is reachable at all.

**Read the steps as a ladder, not a rate.** If `leaderboard_tab_viewed` is
itself small, nothing below it is interpretable and the answer is placement —
the invite button is in the wrong place — not copy and not incentives.

**Do not add an incentive to this funnel before it has been read once.** The
2026-09-08 discussion of "do 3 tasks, get a month of Pro" depends on the
referral task being both verifiable and reachable; this metric is what
establishes the second.

## `quotable_testimonials`

Feedback submitters who explicitly consented to be quoted. Lives in
`public.feedback`, not `pro_events` — the consent and the words are on the
table anon cannot read back out; only the boolean echoes into
`feedback_submitted.quoteConsent`.

Born with `supabase/migrations/20260907_feedback_quote_consent.sql`, **applied
— verified 2026-09-08: `feedback` carries `quote_consent`, `quote_name` and
`quote_consent_at`.** Before it was applied the client sent the three keys and
PostgREST dropped them, so the message landed and the consent did not: a NULL
`quote_consent` on any row written before that date means "the column did not
exist", which is indistinguishable from "never asked". Date the birth by the migration.

```sql
select created_at, quote_consent_at, quote_name, message,
       context->>'solvedCount' as solves, context->>'topic' as topic
from feedback
where quote_consent is true
order by created_at desc;
```

- **NULL is not false.** The five pre-existing rows were never asked. Reading
  NULL as consent — or as refusal — are both wrong; only `is true` is a
  consent, and only that row may be quoted.
- **Read the verbatims, never a rate.** n will be single digits for months
  (P9). "3 of 4 consented" from n=4 is not a consent rate.
- **The name is the one the person typed**, capped at 80 chars. It is not
  their username and must not be swapped for one when the quote is published.

## `interview_prep_funnel`

Of the people who reach the countdown card **on the Coach tab**, how many name
a company and a date and then actually open something from the plan. Five
events, one funnel, all born **2026-09-08**:

| event | when it fires |
|---|---|
| `prep_readiness_shown` | the countdown card mounted — once per mount of the **Coach** tab; carries `company` (null before a target is picked), `bucket`, `mockTaken` |
| `prep_target_set` | the company select or the date input changed; carries `company` and `daysOut` |
| `prep_plan_viewed` | fired alongside `prep_readiness_shown` when a date resolves to a plan; carries `status`, `daysOut`, `todayItems`, `targetRemaining` |
| `prep_plan_item_opened` | a row in today's list was clicked, **or the Coach's rehearsal step was started**; carries `kind` (`target`/`drill`/`mock`), `challengeId`, `interviewId`, `skill` |
| `coach_step_mock_offered` | the Coach's next-step card painted the timed-rehearsal offer; carries `company` and `daysOut` (integer, null when no date is set) |

**The card moved on 2026-09-08, the day after it was written.** It shipped at
the top of the Interview Prep tab and now renders on the Coach, below the
next-step card. Nothing about the four original events changed except the
surface they fire on — which is the whole point, and it means the denominator
in the trap list below is now the Coach, not a tab with no navigation entry.
Both surfaces are pre-flip, so no window is split across the move.

**Baseline is 0 for all five, structurally.** The feature ships behind
`FEATURE_FLAGS.features.interviewCountdown = false` and the flag does not flip
until after the paywall-surfaces read on 2026-09-20. Date the birth by the flag
flip recorded in the ledger, never by `min(created_at)` — a window that starts
before the flip is measuring a disabled feature.

```sql
WITH ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username) AS pid,
         event, created_at,
         ((metadata #>> '{}')::jsonb)->>'company'  AS company,
         ((metadata #>> '{}')::jsonb)->>'bucket'   AS bucket,
         ((metadata #>> '{}')::jsonb)->>'status'   AS status,
         ((metadata #>> '{}')::jsonb)->>'kind'     AS kind,
         (((metadata #>> '{}')::jsonb)->>'daysOut')::int AS days_out
  FROM pro_events
  WHERE created_at >= :since               -- never earlier than the flag flip
    AND event IN ('prep_readiness_shown','prep_target_set',
                  'prep_plan_viewed','prep_plan_item_opened',
                  'coach_step_mock_offered')
    AND <shared filters>
)
SELECT count(DISTINCT pid) FILTER (WHERE event='prep_readiness_shown')  AS reached_card,
       count(DISTINCT pid) FILTER (WHERE event='prep_target_set')       AS set_a_target,
       count(DISTINCT pid) FILTER (WHERE event='prep_plan_viewed')      AS saw_a_plan,
       count(DISTINCT pid) FILTER (WHERE event='prep_plan_item_opened') AS opened_an_item,
       count(DISTINCT pid) FILTER (WHERE event='prep_plan_item_opened'
                                     AND kind='mock')                   AS opened_the_mock,
       count(DISTINCT pid) FILTER (WHERE event='coach_step_mock_offered') AS offered_a_mock
FROM ev;
```

People, not events (P2). `prep_readiness_shown` fires once per MOUNT, not once
per person — a user who leaves the tab and returns writes a second row, so the
event count is a visit count and only `count(DISTINCT pid)` is a person count.

Traps, stated before the first read:

- **The denominator is the Coach tab, since 2026-09-08.** It was the Interview
  Prep tab for one day. That tab has no navigation entry — `showLegacyPrimaryNav`
  is hard-coded `false` in `src/app.jsx`, so the shipped primary nav is two tabs
  (Learning Path, Challenges) and `activeTab === 'trials'` is reachable only
  through the `?interview=<id>` deep link on the company pages and the
  onboarding branch for `goal === 'interview'`. Measured 2026-09-08 against
  production with the shared filters: **22 accounts in the entire history of the
  product carry any `interviewHistory` row**, against **1,179 people who have
  viewed the Coach**. The move is why `reached_card` has a real ceiling at all.
  **The nav entry was NOT restored** and is not coming back — that was a
  deliberate onboarding decision, so a low `reached_card` can no longer be
  explained by the door.
- **`reached_card` is now an impression on a tab people land on by default, not
  an intent signal.** On the trials tab, arriving was itself evidence of
  interview intent. On the Coach it is not: the card renders for every Coach
  visitor who is past the first-run shell, whatever they came for. So
  `reached_card` inflates by construction relative to the old surface, and the
  ratio that carries information is `set_a_target / reached_card`, not
  `reached_card` itself. Do not compare that ratio to anything measured before
  the move — there is nothing measured before the move.
- **`nav_interview` is not this tab.** It has 5 rows from 5 people
  (2026-08-01..09-07) and it is the `data-track` on the marketing nav
  **dropdown toggle** in `src/index.html`. Joining it to anything in-app is a
  category error.
- **`bucket`, never the score.** `prep_readiness_shown` carries a coarse band
  (`none` / `0-24` / `25-49` / `50-74` / `75-100`) on purpose. The score is a
  measure of progress through our own material and nothing else; a per-person
  number in the funnel invites a "how ready are our users" reading the feature
  explicitly refuses to support, and `bucket='none'` means the person is under
  the 5-solve evidence bar, not that they scored zero.
- **The date never reaches the funnel.** `prep_target_set` carries `daysOut`,
  an integer, and no event carries the calendar date the user typed. A guard in
  `tests/interview-prep.test.js` fails the build if one is added.
- **`company` is always the same string today.** Exactly one company clears the
  eligibility bar in `src/utils/interview-prep.js`: Capital One, on
  `finans_fraud`, with 10 tagged challenges and the `capital-one-codesignal`
  mock. **The bar changed on 2026-09-08** and the old description of it — "≥
  0.9 of that dataset's company tags", a computed exclusivity share — is gone,
  so do not read a historical note that mentions it as current. The third
  conjunct is now membership of an **archetype**, the written editorial claim
  in `src/data/interview-archetypes.js` that a dataset is shaped like a kind of
  company's screen. A tag cannot grant it; a person writes it down and signs
  it. A second value appearing in this column therefore means **somebody added
  a member** — go and read that diff before reading the funnel. **It appeared
  on 2026-09-12: Revolut**, signed by Göktuğ, on the `finans_neobank` ledger
  with the `revolut-analytics-screen` mock — a second archetype, not a change
  to Capital One's set. Split every read on `company` from that date. **A third
  value, Stripe, was signed on 2026-12-04** (`payments-platform-analyst` on the
  authored `finans_payments` ledger, mock `stripe-payments-screen`) but ships
  dark behind `stripeInterviewSet`: it can appear in this column only from the
  flip date, and that date — not the signature — starts its series. (The old bar
  had the property that co-tagging the target set for a second issuer removed
  the *first* company too, which would have shown up here as the column going
  empty rather than gaining a value. That failure mode no longer exists.)
- **Zero solves exist on the target set.** Ids 275-284 shipped 2026-09-07;
  measured 2026-09-08, **0 people have solved any of them** and 1 person has
  solved anything in `finans_fraud` at all. So `coverage` starts at 0 for
  everybody and the first fortnight of `bucket` is measuring the radar part
  alone. Do not compare bucket distributions across the first solve wave.
- **The population that would want this.** In the 31 days to 2026-09-07
  (shared filters, people by aid): **155 people declared `intent` of
  `interview` or `job_ready`**, 144 of them solved at least one challenge, and
  **83 reached 5+ solves** — the evidence bar the readiness number needs. On
  the Coach, `reached_card` is no longer capped by that 83; it is capped by
  Coach traffic (965 people in those 31 days). The 83 is now the ceiling on
  `set_a_target`, which is the number worth predicting.
- **`coach_step_mock_offered` is a much smaller funnel and a different one.**
  Five conditions must hold at once (`src/utils/coach.js`,
  `pickMockInterviewStep`): the flag, **Pro**, a named target that clears the
  eligibility bar, the `interview-prep` exit criteria met at 80% of each
  threshold, and no sitting of that mock in 14 days. Three people have ever
  paid. Expect a single-digit or zero count, and read it as a check that the
  gate is not stuck rather than as a conversion rate. Fires **once per page
  load** while the offer stands (`coachMockOfferRef.tracked`), so its event
  count is a load count, not a person count — `count(DISTINCT pid)`, as
  everywhere else here.
- **Starting the rehearsal from the Coach writes `prep_plan_item_opened` with
  `kind='mock'`, the same row a plan click writes**, deliberately: the mock has
  one door (`openPrepItem` → `startInterview`) and one lock event. The two
  origins are separable by looking for a `coach_step_mock_offered` from the
  same `pid` shortly before. If you need them separated cleanly, that is a
  payload field to add before the flip, not after.

## `cold_first_solve_rate`

Of the challenges opened by a browser that has **never solved anything**, what
share produced a solve within 24 hours — read against the **warm control**, the
same rate for browsers that had already solved at least once.

This is the activation instrument. It exists because the 2026-08-21
schema-columns claim was closed MISS on `challenge_solve_through(99)`, an
instrument whose population (all openers of one challenge, mostly warm) did
not overlap the change's population (cold users on any challenge). Under this
metric the same change reads +6.3pp. See
`docs/reads/signup-growth-cause-2026-09-11.md`.

**Always report both arms.** The cold number alone cannot separate a product
fix from a change in traffic quality, challenge mix, or grading — all of which
move the warm arm too. The control is the metric; the cold rate is half of it.

```sql
WITH ev AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, event, created_at
  FROM pro_events
  WHERE ((metadata #>> '{}')::jsonb)->>'aid' IS NOT NULL
    AND event IN ('challenge_opened','challenge_solved')
    AND <shared internal-account filters>
),
opens AS (
  SELECT o.created_at AS t,
    EXISTS (SELECT 1 FROM ev s WHERE s.aid = o.aid
              AND s.event='challenge_solved' AND s.created_at < o.created_at) AS warm,
    EXISTS (SELECT 1 FROM ev s WHERE s.aid = o.aid
              AND s.event='challenge_solved'
              AND s.created_at > o.created_at
              AND s.created_at < o.created_at + interval '24 hours') AS solved24
  FROM ev o
  WHERE o.event='challenge_opened' AND o.created_at >= :since AND o.created_at < :until
)
SELECT CASE WHEN warm THEN 'warm_control' ELSE 'cold_treated' END AS arm,
       CASE WHEN t < :deploy_ts THEN 'pre' ELSE 'post' END        AS window,
       count(*)                                                    AS opens,
       count(*) FILTER (WHERE solved24)                            AS solved,
       round(100.0*count(*) FILTER (WHERE solved24)/count(*), 1)   AS pct
FROM opens GROUP BY 1,2 ORDER BY 1,2;
```

Measured baselines, 2026-09-11:

| Period | Cold | Warm control |
|---|---|---|
| 2026-07-20 → 08-21 12:09Z | 39.7% (n=678) | 86.8% (n=2603) |
| 08-21 → 09-02 09:24Z | 46.0% (n=400) | 85.4% (n=2130) |
| 09-02 → 09-10 | 51.7% (n=267) | 87.6% (n=1830) |

Traps:

- **`aid`, never `username`.** A cold user is usually a guest, and guests get a
  fresh username per page load. Grouping by username shatters the cold arm and
  inflates it, because a browser that solved on its second identity looks like
  two browsers that each opened once.
- **`aid` is only stamped from 2026-07-27.** `:since` earlier than that reads a
  shrinking denominator as a rising rate.
- **The 24-hour window right-censors the last day.** Do not include opens whose
  window has not closed; `:until` must be at least 24h before now.
- **Warm is defined per open, not per browser.** The same browser is cold for
  its first open and warm afterwards, which is the point — the arms are states,
  not cohorts, so nobody is double-counted inside one arm.
- **A change that touches both arms cannot be read here.** If the control moves,
  the metric has told you the cause is not scoped to first-run; that is a valid
  read, not a failure.

## `bing_weekly_clicks` / `bing_blocked_urls`

Registered 2026-11-22 (C1, `docs/reads/bing-drop-2026-11-22.md`) so the
Bing claims of 11-20 (#72) and 11-22 do not read UNDEFINED.

- **`bing_weekly_clicks`** — `sum(clicks)` and `sum(impressions)` from
  `bing_site_daily` over Bing's own weeks, **Saturday → Friday**
  (`date - ((extract(dow from date)::int + 1) % 7)` is the Saturday). The
  site series is daily and complete; the `bing_stats` page slice is a
  weekly bucket of the top pages only and runs a little lower (258 vs 280,
  week to 09-25) — quote one or the other, never both in one series.
  Baseline (weeks from): 09-19 **280** / 5,243 · 10-17 91 / 2,535 · 11-07
  **37** / 1,321 · 11-14 25 / 924 (6 days). Google's flat 125–211/wk is
  the control.
- **`bing_blocked_urls`** — `bing_crawl_daily.blocked_by_robots`, a level
  (URLs Bing knows and may not fetch), not a daily count. 0 until 09-24
  (the `/app/?` robots rule shipped 09-23), **819** on 11-20.
  `all_other_codes` ≈ 100 + this number.
- **Trap: `in_index` is not "our pages in Bing".** On 11-20 it is 830
  against a 422-URL sitemap and 416 URLs fetched with a 200 (`code_2xx`);
  ≥ 408 of it are URLs outside the sitemap — on the 11-22 read, the
  robots-blocked app URLs. Any claim that reads `in_index` as a mechanism
  check (the question pages' #72) must subtract or wait for this population,
  or read `bing_url_status` for its own URLs instead.

## `bing_page_ctr` / `bing_citations`

Bing's own numbers for a page: impressions, clicks, CTR and average position;
and, in a **separate panel**, how often Microsoft Copilot cites it.

Registered 2026-09-11, the first day anyone opened Bing Webmaster Tools for
this site. It matters more than its late arrival suggests: Bing sent 356
first-time browsers against Google's 528 in the same six weeks and produced
**more solvers** (99 vs 73) and a better signup rate (11.0% vs 8.7%). See
`docs/reads/signup-growth-cause-2026-09-11.md` and
`docs/plans/bing-channel-2026-09-11.md`.

There is no API in use, so this is a hand read.

**Recipe**

1. `https://www.bing.com/webmasters/searchperf?siteUrl=https://sqlquest.app`
2. **Check the site picker first.** It also holds `claudequest.app` and
   `datrick.com`; the panel renders identically for all three.
3. Pick the window (7D / 30D / 3M / 6M), then `List By` → **Pages** or
   **Keywords**. `Download all` exports the full table.
4. Copilot: left nav → **AI Performance** → `List By` → Grounding Queries or
   Pages.

**Baselines, 3 months to 2026-09-08**

| | |
|---|---|
| Clicks / impressions / CTR | 809 · 23.7K · 3.42% |
| Pages with ≥1 impression | **41 of 85 built** |
| `/sql-exercises/` | 11.4K impr · 489 clicks · **4.28%** · position 6.36 |
| Copilot citations | **12,600**, avg 12 cited pages/day |

Traps, all found on the first read:

- **`searchperformance` (the long spelling) renders "No pages found".** The
  working path is `searchperf`, which is what the left-nav link uses. An empty
  panel here is a URL bug, not a site with no data.
- **Keywords and Pages cover WEB traffic only.** The panel says so in a line
  that is easy to scroll past: Chat and other verticals are excluded. So the
  809 clicks and the 12.6K citations are disjoint populations — never add them,
  and never read a flat click series as "the AI channel is not working".
- **AI Performance is explicitly a sample** ("Results may be refined as
  additional data is processed"). Read its *shares* and its *shape*, not its
  absolute counts.
- **Position is an average over impressions**, so a page that ranks 3rd for its
  best query and 15th for a long tail reports something in between. A CTR that
  looks weak for the reported position is usually a mix, not a bad snippet.
- **Zero clicks at a good position is not always a defect.** The clearest case
  here: `cte acronym meanings education sql`, 795 impressions, position 5.94,
  **0 clicks**. Bing answers definitional queries inline. The page earning
  those impressions is simultaneously Copilot's third-most-cited source.
  Before "fixing" a zero-CTR page, look at which query it ranks for.
- **Bing's index is Yahoo's and largely DuckDuckGo's.** When sizing the
  channel from our own `ref` field, count all three or you undercount by ~40%.

**The three Top Recommendations on the Home panel, read 2026-09-11.** Two of
the three are not defects, and it is worth writing down which, because they
will be there again next time:

- *"Some URLs are not getting indexed due to robots NOINDEX meta tags"*
  (Moderate, 7 pages) — **working as intended.** All seven are `/app/` and its
  query-string variants. `/app/` carries `noindex, follow` plus a canonical to
  itself, is deliberately absent from the sitemap, and is the product rather
  than a page we want ranked. No action.
- *"Your site has limited crawl capacity"* (**High**, 1 site-level error) —
  its recommended action is to exclude junk URLs in robots.txt and to raise the
  crawl quota in Crawl Control. **Neither is the fix**, and raising the slider
  would be theatre: it is a *ceiling*, not a throttle we are hitting. Crawl
  Control sits on Default and the rate bars are well below the cap all 24
  hours, so Bing is not being held back by us. Crawl capacity on a domain this
  size is a function of authority, which is the third recommendation —
  *"not enough inbound links from high quality domains"* — wearing a different
  hat. Treat #1 and #3 as one problem with one lever, and that lever is links.
- Do **not** add `Disallow: /app/` to robots.txt to silence the noindex
  warning. The most-shared URLs on the site are `/app/?challenge=N&src=…` deep
  links from the blog and comparison pages; disallowing them removes the
  unfurl card from every share to buy back seven crawls.

**URL Submission** (left nav) is separate from IndexNow and worth using on top
of it: 100 URLs/day against Google's ~10. Same URL trap as Search Performance —
`/webmasters/url-submission` renders "No pages found"; the working path is
`/webmasters/submiturl`, which is where the left-nav link goes. Open it, click
**Submit URLs**, one URL per line, Submit.

Two corrections to what this repo used to say about it, both observed
2026-09-11 while submitting `/vs-sqlbolt/` and `/vs-sqlzoo/`:

- **The Submitted Urls list does NOT lag.** Both URLs appeared at the top of
  the table with a "Today at 02:03" timestamp immediately after the success
  toast. CLAUDE.md's older note ("the submission lands via the quota counter,
  not the URL Submission table, which lags") was written from a different
  observation and no longer holds.
- **The quota counter is still the better proof**, because it is a number
  rather than a row: it read 100 before and **98** after, which confirms both
  URLs consumed quota rather than merely being listed. Reopen the dialog to
  read it; that costs nothing.


## `gsc_position` / `external_links`

Google's side of the same question `bing_page_ctr` answers, plus the backlink
profile Bing's third recommendation is about. Both are hand reads of Search
Console on the domain property `sc-domain:sqlquest.app`.

Registered 2026-09-11 alongside the first side-by-side read of both consoles.

**Baselines, 3 months to 2026-09-08**

| | Google | Bing |
|---|---|---|
| Impressions | **73.6K** | 23.7K |
| Clicks | 982 | 809 |
| CTR | 1.3% | 3.42% |
| Average position | **15.7** | ~6 |
| Indexing | 76 indexed, 54 not | 41 pages with impressions |

**The sentence those two columns make:** Google shows us to three times as many
people and sends 21% more clicks, because 15.7 is the middle of page two. Bing
ranks us around 6 and its arrivals are also worth more — 58.6% reach a first
solve against Google's 49.0%, and 11.0% sign up against 8.7%. So on Google the
constraint is **ranking, not indexing**: "Discovered – currently not indexed" is
zero, which means Google has crawled us, kept us, and placed us.

**External links, 2026-09-11: 57 total, and 44 of them from `saasmarket.site`.**
Strip that one directory-shaped domain and the profile is roughly a dozen links
from four domains — dev.to, linkedin.com, microsoft.com and `sql-quest.app`, a
hyphenated variant of our own domain that we do not own and should look into.
Plan: `docs/plans/backlinks-2026-09-11.md`.

**Exclusion list — apply it to every position and CTR read.** Four
competitor-brand queries carry 23% of our Google impressions and produce 21
clicks: `stratascratch` (8,467 impressions, 0.0% CTR, position 7.6),
`datalemur` (6,388, 0.1%, 7.1), `datalemur sql` (1,798, 0.4%, 7.0) and
`stratascratch sql` (376, 0.3%, 8.8). A brand searcher does not click result
seven, so there is no lever on them, and including them makes the site-wide
average move when Google changes its mind about our competitors. **The site-wide
15.7 is an artifact; read position per page instead**, against the same page's
Bing position. Working: `docs/reads/google-position-2026-09-11.md`.

**The per-page gap is the number worth watching.** Same page, two engines,
2026-09-11:

| Page | Bing position | Google position |
|---|---|---|
| `/sql-exercises/` | **6.36** (11.4K impressions) | **24.5** (1,250) |
| `/best-sql-practice-sites/` | 5.44 | 9.7 |
| `/snowflake-sql-interview/` | 3.49 | 13.2 |
| `/blog/sql-cte-tutorial/` | 6.07 | ~25-31 (via its queries) |

Traps:

- **Read the two consoles together or you will draw the wrong conclusion.**
  Bing's numbers alone say we rank well; Google's alone say we have an indexing
  problem. Neither is true. Indexed-but-page-two and ranked-but-lower-volume are
  different problems with different levers.
- **The sitemap panels are not self-refreshing.** Both consoles last read our
  sitemap on 2026-09-09 and had 87 (Google) and 86 (Bing) against a live 89.
  Resubmit after any deploy that adds a page, with the FULL URL
  `https://sqlquest.app/sitemap.xml` — the bare `sitemap.xml` is rejected on a
  domain property. **Google re-reads instantly** (Sep 11, 89 discovered, within
  seconds of the toast); Bing goes to "Processing" and takes longer.
- **The 404 count is not necessarily our defect.** Google lists 8 "Not found",
  validation Failed. A crawl of every internal link in `public/` on 2026-09-11
  found **zero** links pointing at a page we do not build, so those 404s were
  discovered from outside — old URLs or someone else's typo. Check the internal
  crawl before writing code to chase them.
- **"Excluded by noindex" (32) and "Page with redirect" (11) are intended.**
  The 32 are the 30 weekly archive permalinks plus the app shell; the 11 are
  the `.html` → directory redirects. Neither is a defect and both will be there
  at every read.

## `mock_clock`

What the one clock does to a timed mock (2026-12-23; before it, a question's
own limit cut it off). From `interview_completed`, people by `aid`, internal
accounts and `retry: true` excluded. Fields born that day, so a row without
`clockEnded` is older and is not counted:

- `clockEnded` true: the total ran out (false: the last question was answered);
- `reached`: questions answered or on screen when it ended, against `questions`;
- `overGuide`: questions that took longer than their guide time.

Rates: finished / started (as in `interview_reach`), the share of finished
sittings with `clockEnded`, and the share with `overGuide` ≥ 1. The last one
is what the old rule would have cut. A mock left open in a tab also ends on
the clock: read `reached` = 1 rows apart from the rest. The stored
`questionResults[].timedOut` changed meaning the same day: before it, the
question's own limit ran out; from it, the total did.

## `interview_reach`

Of the people who solve at least one challenge in the window, how many reach
the Interview Prep tab, and what they do there. Three events, born at the
`intentRouting` flip — date the birth by the flip time recorded in the ledger
claim "intent routing: a handle on the interview door", never by
`min(created_at)`:

| event | when it fires |
|---|---|
| `interview_tab_viewed` | once per user per day on the first mount of the Interview tab; carries `entry` (`nav` / `deeplink` / `onboarding` / `guest_shell` / `unknown`), `reason` (`history` / `intent` / `goal` / `company` / null — why the nav entry was showing), `intent`, `solvedCount`, `hasHistory`, and the target pin: `targetCompany` (resolved from countdown target → company filter → arrival), `targetMockId` (non-null only when that company is a registry member with a sittable mock — today only `capital-one-codesignal`), `targetTaggedCount` |
| `interview_started` | a mock starts or resumes, AFTER the Pro check; carries `interviewId`, `company`, `difficulty`, `isFree`, `resumed` |
| `interview_completed` | the last question is answered; carries `interviewId`, `company`, `passed`, `percentage`, `questions`, `retry` |

The locked-mock collision is not one of these: it is `content_lock_reached`
with `surface='interview'`, and it carried `interviewId` before 2026-09-12.

```sql
WITH ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username) AS pid, event,
         ((metadata #>> '{}')::jsonb)->>'entry'       AS entry,
         ((metadata #>> '{}')::jsonb)->>'reason'      AS reason,
         ((metadata #>> '{}')::jsonb)->>'intent'      AS intent,
         ((metadata #>> '{}')::jsonb)->>'interviewId' AS interview_id
  FROM pro_events
  WHERE created_at >= :flip_time            -- never earlier than the flip
    AND event IN ('interview_tab_viewed','interview_started','interview_completed')
    AND <shared filters>
)
SELECT count(DISTINCT pid) FILTER (WHERE event='interview_tab_viewed')                   AS reached_tab,
       count(DISTINCT pid) FILTER (WHERE event='interview_tab_viewed' AND entry='nav')   AS reached_via_nav,
       count(DISTINCT pid) FILTER (WHERE event='interview_started')                      AS started_a_mock,
       count(DISTINCT pid) FILTER (WHERE event='interview_completed')                    AS finished_a_mock
FROM ev;
```

Denominator for a rate: people with `intent_captured` in `interview` /
`job_ready` in the same window (the routed arm). `learning` is the control and
should read near zero here, because the tab is not shown to them.

Traps, stated before the first read:

- **`entry='unknown'` is a real bucket**, not a bug. Any `setActiveTab('trials')`
  the four tagged sites do not cover (a last-activity resume, for one) lands
  there. If it dominates, find the site before reading `nav`.
- **The tab needs one solve.** A zero-solve person cannot see it by design, so
  `reached_tab` is a post-first-solve number and must not be divided by
  arrivals or by signups.
- **Seven of the eight mocks are Pro-locked.** `interview_started` fires after
  the Pro check, so a locked click is a `content_lock_reached`
  (`surface='interview'`), not a start. Read both, and expect the lock count
  to rise when the tab appears — that is the surface being reached, not a
  paywall change. The cold-start denominator is untouched: the tab does not
  exist at zero solves.
- **`capital-one-codesignal` changed shape on 2026-12-12** (the reported
  order: 6 MCQ on one table → 1 written SQL → 8 MCQ over four tables, 15
  questions, 176 points, the SQL task 30 of them; was 12 MCQ then 2 written SQL, 14 questions, 149
  points). `interview_completed.questions` reads 15 from that deploy, and
  `percentage` / `passed` are over the new question set — never put a
  sitting from before and one from after in one completion-rate or score
  series; split at the deploy time. Per-question answers in
  `users.data.interviewHistory` carry `questionId`; read them by id, never by
  `questionIndex` (question 7 was `c1-m7`, it is now the SQL task `c1-q2`).
  Readiness (`companyReadiness`) takes the best sitting's percentage, so a
  person's pre-12-12 best still counts there.
- **Lifetime before the flip: 22 accounts with any interview history**
  (measured 2026-09-11 from `users.data.interviewHistory`). That is the only
  pre-flip number, and it is a stock, not a 30-day flow.

## `guest_continuity`

Does anonymous work survive, and does it follow the person into an account?
Three signals, all born 2026-09-12 (the deploy is the birth; never
`min(created_at)`):

| event | when it fires |
|---|---|
| `guest_resumed` | a browser that already held a `guest_*` identity with progress came back and the app resumed it instead of minting a new one; carries `solvedCount` — **0 on every row until the merge of `fix/guest-resumed-solvedcount` (2026-11-22)**: the shared payload's stale `solvedChallenges.size` overwrote it (755 of 755 rows in the 60 days before). Count resumes from the event; read the solves from `challenge_solved`, never this field, before that date |
| `guest_progress_merged` | a login folded this browser's guest blob into the account; carries `newSolves`, `newAttempts`, `xpAdded`, `guestSolves`, `account` |
| `signup_completed` with `carriedSolves` | the auth-modal register path now carries the guest blob; `carriedSolves` is how many solves came along (the post-solve prompt path, `source='guest_conversion'`, always carried them) |

```sql
SELECT count(DISTINCT ((metadata #>> '{}')::jsonb)->>'aid') FILTER (WHERE event='guest_resumed')          AS resumed_people,
       count(*)                                                 FILTER (WHERE event='guest_progress_merged')  AS merges,
       count(*)                                                 FILTER (WHERE event='guest_progress_merged'
                                                                          AND (((metadata #>> '{}')::jsonb)->>'newSolves')::int > 0) AS merges_with_solves,
       count(*)                                                 FILTER (WHERE event='signup_completed'
                                                                          AND (((metadata #>> '{}')::jsonb)->>'carriedSolves')::int > 0) AS signups_carrying_solves
FROM pro_events
WHERE created_at >= :deploy AND <shared filters>;
```

Traps, stated before the first read:

- **`users` guest rows are per browser from 2026-09-12, per page load before.**
  The 4,989-row figure in objectives.md was a page-load count; a fall in new
  `guest_*` rows after the deploy is the fix, not a fall in visitors. Count
  people by `aid`, as always.
- **A resumed guest is not a first contact.** `first_contact_activation` reads
  each aid's first `challenge_opened`; a returning browser that keeps its
  solves no longer re-runs the opener, but its first contact already
  happened. The 105 read (09-13) is unaffected by construction.
- **The register path writes the same single row it always did**, only with a
  fuller blob. The 09-19 "users writes restored" read counts rows, not
  fields, and is unaffected.
- **A merge with `newSolves = 0` is still a merge**: the guest solved things
  the account already had. Read `merges_with_solves`, not `merges`, for the
  value delivered.

## `coach_goal_to_step`

Of the people who start a Coach goal, how many complete at least one
curriculum step within 14 days. The instrument for "the Coach stops asking
twice": the five-challenge placement check injected at goal start is where
cold goal-starters stop.

Two sources, read both. The record (`users.data.coachState`) is the truth
for completion — the engine writes `stepsCompleted` when a curriculum step is
done and there is no event for it; the events give the timing.

```sql
-- record: goal starters after the flip, and whether a curriculum step was ever completed
SELECT count(*) AS goal_starters,
       count(*) FILTER (WHERE jsonb_array_length(COALESCE(data->'coachState'->'stepsCompleted','[]'::jsonb)) >= 1) AS took_a_step,
       count(*) FILTER (WHERE (data->'coachState'->'placement'->>'skippedBy') = 'first_run_quiz') AS placement_skipped_by_first_run,
       count(*) FILTER (WHERE data->'coachState'->'placement' IS NOT NULL
                          AND (data->'coachState'->'placement'->>'skipped') <> 'true') AS still_holding_the_check
FROM users
WHERE (data->'coachState'->>'startedAt')::timestamptz >= :flip
  AND (data->'coachState'->>'startedAt')::timestamptz < now() - interval '14 days'
  AND <shared filters>;

-- events: first non-placement step within 7 days of the goal start, people by aid
WITH g AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, min(created_at) AS t
  FROM pro_events WHERE event IN ('goal_selected','intake_completed') AND created_at >= :flip AND <shared filters>
  GROUP BY 1
), s AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, min(created_at) AS t
  FROM pro_events WHERE event = 'coach_step_started'
    AND ((metadata #>> '{}')::jsonb)->>'type' <> 'placement_check' AND created_at >= :flip
  GROUP BY 1
)
SELECT count(*) AS goal_starters,
       count(*) FILTER (WHERE s.t IS NOT NULL AND s.t < g.t + interval '7 days') AS took_a_real_step_7d
FROM g LEFT JOIN s USING (aid);
```

**Baseline, measured 2026-09-12 on the record, all time:** 102 goal
starters were handed the placement check; 50 never attempted one of its
challenges, 43 attempted 1–4, 4 finished, 5 skipped; **4 of 102 (3.9%)**
ever completed a curriculum step. 82 of the 102 started since 2026-07-01.

**Guardrail — first-step solve rate.** `coach_step_started type='challenge'`
→ `challenge_solved` with the same `challengeId` within 24h, people by aid,
split by whether the person's `coachState.seedFloors` exists (record) — the
floors could send someone to a step they cannot do, and this is where it
shows first.

Traps, stated before the first read:

- **`stepsCompleted` is the only completion signal**, and it lives on the
  record. A person who never saved (guest who bounced) has no row; read the
  events for reach, the record for completion.
- **`intake_completed` with a null goal starts no Coach goal**; the events
  query above over-counts starters by those people. Filter
  `((metadata #>> '{}')::jsonb)->>'goal' IS NOT NULL` on the intake rows.
- **Warm accounts are not in the treated arm.** A goal-picker with no
  first-run record still gets the Coach's own check; split by
  `placement.skippedBy` before reading a rate.
- **From 2026-10-01 the floors follow the adaptive tiers**; an
  Interview-ready floor set is stronger than an Advanced one. Read the
  guardrail per `seedFloors.level`.

## `placement_mix`

Where the first-run placement quiz sends people, and whether the second round
is finished. Born 2026-09-12 with `placement_completed` (fires with the flag
off too, so the four-question split has a baseline before `adaptivePlacement`
flips on 2026-10-01) and `placement_round2_started` (structurally 0 until
the flip). People by `aid`; a person who retakes counts at their LAST
completion.

| event | when it fires |
|---|---|
| `placement_completed` | the quiz produced a recommendation (`source='quiz'`) or a level was picked from "I already know my level" (`source='manual'`); carries `levelId`, `tier`, `score1`, `score2` (null without a second round), `round2` |
| `placement_round2_started` | a 4/4 on round 1 opened the four harder questions; carries `score1` |
| `placement_answers_reopened` | from 2026-12-17 (B2, the quiz on two pages): "Change my answers" on the result page took the person back to the questions with their answers kept; carries `score`, `levelId`. A later `placement_completed` with a different `levelId` is a changed answer that moved the level |

```sql
WITH last AS (
  SELECT DISTINCT ON (md->>'aid') md->>'aid' AS aid, md->>'source' AS source, md->>'tier' AS tier, md->>'round2' AS round2, created_at
  FROM (SELECT ((metadata #>> '{}')::jsonb) AS md, created_at FROM pro_events
        WHERE event='placement_completed' AND created_at >= :since AND <shared filters>) e
  ORDER BY md->>'aid', created_at DESC
)
SELECT source, tier, count(*) AS people FROM last GROUP BY 1,2 ORDER BY 1,3 DESC;
-- round-2 completion: starters vs completions with round2='true'
SELECT count(DISTINCT ((metadata #>> '{}')::jsonb)->>'aid') FILTER (WHERE event='placement_round2_started') AS round2_starters,
       count(DISTINCT ((metadata #>> '{}')::jsonb)->>'aid') FILTER (WHERE event='placement_completed' AND ((metadata #>> '{}')::jsonb)->>'round2'='true') AS round2_completed
FROM pro_events WHERE created_at >= :deploy AND <shared filters>;
```

The claim it serves reads the interview-ready OPENER through
`first_contact_activation(1)`, split by the door: join `placement_completed`
(`source='quiz'`, `tier='Interview-ready'`) and (`source='manual'`,
`levelId='advanced'`) to each person's first `first_challenge_started` by
aid. Same seat, two doors — the comparison is the metric.

Traps, stated before the first read:

- **Scores travel, answers do not.** `score1` / `score2` are integers; there
  is no per-question field, by test.
- **`round2='false'` with `tier='Interview-ready'` is impossible from the
  quiz** (only a round-2 pass routes there) — a row like that is the manual
  door, and `source` says so. Split on `source` before reading tiers.
- **A deep-linked opener never took the quiz.** People arriving on
  `/app/?challenge=N` have no row here and are not in the arms.
- **Before the flip, `tier` is null**: the flag off returns no tier name,
  `levelId` is the split to read.

## `intake_funnel`

Of the people shown the onboarding intake, how many answered each of its
three optional questions, and how many completed it. Born with the
`onboardingIntake` flip (scheduled 2026-09-16; the deploy timestamp is the
birth — never `min(created_at)`). Events, all `activation_funnel`:

| event | when it fires |
|---|---|
| `intake_shown` | the intake rendered for this browser, once (`onceKey`) |
| `intake_answered` | one step answered or skipped; `step` ∈ goal/date/role, `value` (goal or role key; null for the date), `daysOut` (integer, date step only), `skipped` |
| `intake_completed` | the last step answered or skipped; `goal`, `hasDate`, `daysOut`, `role`, `skippedCount`, `seconds` |

```sql
WITH e AS (
  SELECT event, ((metadata #>> '{}')::jsonb) AS md, created_at
  FROM pro_events
  WHERE event IN ('intake_shown','intake_answered','intake_completed')
    AND created_at >= :deploy AND <shared filters>
)
SELECT count(DISTINCT md->>'aid') FILTER (WHERE event='intake_shown')                                   AS shown,
       count(DISTINCT md->>'aid') FILTER (WHERE event='intake_answered' AND md->>'step'='goal' AND md->>'skipped'='false') AS goal_answered,
       count(DISTINCT md->>'aid') FILTER (WHERE event='intake_answered' AND md->>'step'='date' AND md->>'skipped'='false') AS date_answered,
       count(DISTINCT md->>'aid') FILTER (WHERE event='intake_answered' AND md->>'step'='role' AND md->>'skipped'='false') AS role_answered,
       count(DISTINCT md->>'aid') FILTER (WHERE event='intake_completed')                               AS completed
FROM e;
-- goal mix: SELECT md->>'goal', count(DISTINCT md->>'aid') FROM e WHERE event='intake_completed' GROUP BY 1;
-- urgency:  SELECT width_bucket((md->>'daysOut')::int, 0, 180, 6), count(*) FROM e WHERE event='intake_completed' AND md->>'hasDate'='true' GROUP BY 1;
```

Traps, stated before the first read:

- **People by `aid`.** `intake_shown` is once per guest identity, and a guest
  identity is per browser since 09-12 — but count by `aid` anyway, as always.
- **Skipping is completing.** `completed` counts the skip-all-three person;
  the answer rates are the signal, `completed` is the mechanism check
  (shown ≈ completed, or the block is stranding people).
- **The date never arrives.** `daysOut` is the integer at answer time; there
  is no calendar date in any row, by test.
- **From the 09-21 flip the goal is required** (ledger amendment 2026-09-17):
  `goal_answered` equals `completed` by construction, and `intake_completed`
  carries `goalSource` — `intake`, `link` (completed from a `?goal=` link off
  the start screen, no `intake_shown` before it) or `returning`. Read the
  answer rates for date / role / company / level; the goal rate is 100%.
- **An intake goal is not a picker goal.** It maps a Coach goal with
  `coachState.source='intake'`; `goal_selected` does not fire. Read
  `coach_page_take_rate` and the `paywall_ask_efficiency` goal split with
  `goalSource` / `source` split out.
- **It is not the post-solve ask.** `intent_captured` does not fire from the
  intake; the intent key is written directly, so `intent_captured` volume
  FALLS after the flip (fewer people reach the modal) for a structural
  reason. Declarers from the flip on = intake goal answers + modal answers.

## `goal_measure_funnel`

The founder's directive of 2026-09-17: ask the goal at once, measure where the
person stands on it, show it honestly, plan it, monetise along the plan.
People by `aid` (`COALESCE(aid, username)`), from the `goalMeasure` flip
(scheduled 2026-09-21 with `onboardingIntake`; the deploy timestamp is the
birth). Split every row by `goal` (interview / job / general) and by
`company` named or not; and by `source` — where the goal came from:

| source | who |
|---|---|
| `intake` | the first-run start screen (the intake's required goal step) |
| `link` | `?goal=interview\|job_ready\|learning` on /app/ (company-page CTAs, the public test's plan link) |
| `returning` | the returning ask — a session with a solve and no goal on record |
| `ask` | the post-solve modal (intent only; it does not lead into the measure) |

| step | event | notes |
|---|---|---|
| goal declared | `intake_completed {goal, goalSource}` · `intent_captured {intent, source}` · `goal_ask_returning_shown` | `intake_completed` with `goalSource='link'` has no `intake_shown` before it (the intake was completed from the link, off the start screen); the returning ask fires `intake_answered {step:'goal', returning:true}` and never `intake_completed` |
| check started | `goal_measure_started {goal, company, source, weighted}` | once per mount; a fresh (< 7 d) stored result is shown back and fires nothing here |
| check finished | `goal_measure_completed {goal, company, source, overall, weakest, answered, weighted}` | the score, never the answers |
| check skipped | `goal_measure_skipped {goal, company, source, stage, answered}` | |
| plan built | `goal_measure_plan_clicked {goal, company, source, overall, hasPlan, planKind, level, tier, stored}` | `hasPlan` = an interview goal with a `findPlanTarget` company |
| plan viewed | `prep_plan_viewed {company, kind}` | the countdown card on the Coach; interview goal only |
| plan item opened | `prep_plan_item_opened {kind, challengeId}` | within 24 h of `goal_measure_plan_clicked` |
| paid | `pro_purchase_completed` with `reason='stripe_webhook'` | |

```sql
WITH e AS (
  SELECT event, created_at, COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username) AS p, ((metadata #>> '{}')::jsonb) AS md
  FROM pro_events
  WHERE created_at >= :flip
    AND event IN ('intake_completed','goal_measure_started','goal_measure_completed','goal_measure_skipped',
                  'goal_measure_plan_clicked','prep_plan_viewed','prep_plan_item_opened','pro_purchase_completed')
    AND <shared filters>
),
g AS (SELECT p, min(md->>'goal') AS goal, bool_or(md->>'company' IS NOT NULL) AS named, min(md->>'source') AS source
      FROM e WHERE event IN ('goal_measure_started','goal_measure_completed') GROUP BY 1),
t AS (SELECT p, min(created_at) AS built FROM e WHERE event='goal_measure_plan_clicked' GROUP BY 1)
SELECT g.goal, g.named, g.source,
       count(DISTINCT e.p) FILTER (WHERE event='intake_completed')                                        AS intake_completed,
       count(DISTINCT e.p) FILTER (WHERE event='goal_measure_started')                                    AS started,
       count(DISTINCT e.p) FILTER (WHERE event='goal_measure_completed')                                  AS completed,
       count(DISTINCT e.p) FILTER (WHERE event='goal_measure_plan_clicked')                               AS plan_built,
       count(DISTINCT e.p) FILTER (WHERE event='prep_plan_viewed')                                        AS plan_viewed,
       count(DISTINCT e.p) FILTER (WHERE event='prep_plan_item_opened' AND e.created_at < t.built + interval '24 hours') AS item_24h,
       count(DISTINCT e.p) FILTER (WHERE event='pro_purchase_completed' AND md->>'reason'='stripe_webhook') AS paid
FROM e JOIN g USING (p) LEFT JOIN t USING (p)
GROUP BY 1, 2, 3 ORDER BY 1, 2, 3;
```

Traps, stated before the first read:

- **`completed / started` is the length question.** Ten questions is the
  public test's length; the ledger's falsification cuts it to six below 35%.
  A skip at `stage='questions'` with `answered ≥ 5` is a length problem; a
  skip with `answered = 0` is a wanting problem.
- **The cost line is `first_run_reach`**, read from the same flip: the
  required goal AND the ten questions now sit in front of the quiz. The
  intake entry's amendment says what a fall there means.
- **`prep_plan_viewed` needs `interviewCountdown`**, which flips the same
  day; job / general goals never reach it — for them "plan viewed" is
  `coach_tab_viewed shell='full'` after `goal_measure_plan_clicked`, and
  "item opened" is the Coach's next-step start.
- **A stored result re-weighted.** A person who took the public test and
  then names a different company in the intake sees the stored per-skill
  scores re-weighted by the intake's company (`stored` is set on
  `goal_measure_plan_clicked`); `goal_measure_completed` did not fire for
  them. `readiness_completed` on the page did.
- **The goal on the account.** From this flip `users.data.intent`
  = `{ goal, source, at }` exists — the first server-visible goal, and the
  first place 'exploring' is stored as a value rather than read as
  never-asked. Server-side goal counts (weekly-digest, prep-plan-note) start
  at the flip; a `NULL` there before it means nothing.

## `goal_note_new`

The goal-note email's new-signup mode (`supabase/functions/goal-note?mode=new`,
2026-11-22): one founder note to each person 24 to 72 hours after sign-up with
no goal on record, asking what they are preparing for. People, not events.
Born on the founder's first `mode=new` send; nothing before it is this series.

| step | source | notes |
|---|---|---|
| sent | `email_events` `template='goal_note'`, `event='sent'`, `meta->>'mode'='new'` (or `pro_events` `goal_note_sent` with `metadata->>'mode'='new'`) | the denominator; `resend_id` on every row |
| answered | `pro_events` `intent_captured` with `metadata->>'src'='goal_note'` and `metadata->>'m'='new'`, by the same username, within 14 days of its send | the click is the answer (the `?goal=` hook). It fires only when no goal was declared before, which is the audience. `m` exists from this change; the backlog run's answers carry `m` null |
| date set | `goal_note_date_set {m, daysOut}` | only behind `goalNoteDateAsk` (dark at birth); interview answers only; the date itself never leaves the record |
| date skipped | `goal_note_date_skipped {m}` · shown: `goal_note_date_ask_shown {m}` | |
| trial or paid within 14 d | `pro_trial_started` or `pro_purchase_completed`, `reason='stripe_webhook'`, within 14 days of the send | stripe_webhook is the only money truth |

**Answer rate** = answered / sent, per person. Split by `meta->>'variant'`
(A / B) and by whether a company was named in the body (the dry run shows it;
the sent row does not carry it, so read it from `pro_events` `arrivalSrc` like
the sender does).

Traps:
- An answer from a guest browser lands under a guest username. Join on the
  account username first; a person who clicked while signed out is a miss here
  and a `guest_progress_merged` row later. Say how many such rows exist; do not
  guess them in.
- `intent_captured` does not fire when a goal was already declared on that
  browser (the hook never overwrites). The audience has no goal on the row, but
  a browser-only intent can exist: the post-solve ask writes localStorage only.
  Such a click records nothing and is not an answer.
- Under 30 sends, read verbatims and counts, not a rate (`UNREADABLE`).

## `first_run_reach`

Of the people who saw the first-run start screen, how many opened a first
challenge within 24 hours. The guardrail for anything placed in front of the
placement quiz: the onboarding intake sits exactly here.

```sql
WITH m AS (
  SELECT event, created_at, ((metadata #>> '{}')::jsonb) AS md
  FROM pro_events
  WHERE created_at >= :since AND created_at < :until
    AND event IN ('coach_tab_viewed','first_challenge_started','first_challenge_solved')
    AND <shared filters>
),
fr AS (SELECT md->>'aid' AS aid, min(created_at) AS t FROM m
       WHERE event='coach_tab_viewed' AND md->>'shell'='first_run' AND md->>'aid' IS NOT NULL GROUP BY 1),
fcs AS (SELECT md->>'aid' AS aid, min(created_at) AS t FROM m WHERE event='first_challenge_started' GROUP BY 1),
fcv AS (SELECT md->>'aid' AS aid, min(created_at) AS t FROM m WHERE event='first_challenge_solved' GROUP BY 1)
SELECT count(*) AS first_run_viewers,
       round(100.0*count(*) FILTER (WHERE fcs.t < fr.t + interval '24 hours')/count(*),1) AS started_24h_pct,
       round(100.0*count(*) FILTER (WHERE fcv.t < fr.t + interval '24 hours')/count(*),1) AS solved_24h_pct
FROM fr LEFT JOIN fcs USING (aid) LEFT JOIN fcv USING (aid);
```

**Baseline, 28 days to 2026-09-12:** 783 viewers, **56.7%** started within
24h, 30.9% solved within 24h; 217 viewers in the last 7 days (~28 a day).

Traps:

- **`coach_tab_viewed` fires once per browser per day** and carries `shell`;
  `first_run` means zero solves and no completed first run. A returning
  browser with solves is `full`, not here.
- **The 24-hour window right-censors the last day**; `:until` must be at
  least 24h before now.
- **Deep-linked openers are not in the denominator.** Someone who lands on
  `/app/?challenge=89` never sees the start screen; they are in
  `first_contact_activation`, not here. The two are different populations
  on purpose.
- **Read it against the warm arm of `cold_first_solve_rate`.** A fall here
  while warm is flat is a start-screen problem; a fall in both is traffic.

## `coach_page_take_rate`

Of the people who saw the full Coach with a goal on a day, how many took the
card's step that day. Born 2026-09-12 with `coach_step_started`, fired at the
top of `handleCoachStepStart` for every step type; carries `type`,
`challengeId`, `lessonId`, `skill`, `preview` (true for the hard-preview
offer, which the 09-20 claim reads separately through `openedFrom`).

```sql
WITH v AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, created_at::date AS day
  FROM pro_events
  WHERE event = 'coach_tab_viewed' AND created_at >= :since
    AND ((metadata #>> '{}')::jsonb)->>'shell' = 'full'
    AND ((metadata #>> '{}')::jsonb)->>'hasGoal' = 'true'
    AND <shared filters>
), s AS (
  SELECT DISTINCT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, created_at::date AS day
  FROM pro_events WHERE event = 'coach_step_started' AND created_at >= :since
)
SELECT count(DISTINCT v.aid) AS viewers,
       count(DISTINCT v.aid) FILTER (WHERE EXISTS (SELECT 1 FROM s WHERE s.aid = v.aid AND s.day = v.day)) AS takers
FROM v;
```

Before the event existed the only proxy was "opened any challenge or lesson
the same day": **16 of 25 people (64%) over the 14 days to 2026-09-12**, 68
viewer-days. That proxy counts opens from anywhere, so the first real read
will come in below it even if nothing changed; compare the event to itself
from then on.

Traps, stated before the first read:

- **Most Coach viewers are not in this denominator.** `coach_tab_viewed`
  carries `shell`; the majority sit in `first_run` (the placement quiz) and
  never see the goal card. This metric is the full shell only, by design.
- **n is small.** 25 people in 14 days; below 20 viewers a rate is
  UNREADABLE, extend.
- **The placement check is a step too.** A cold user's first "take" is
  `type='placement_check'`; split by `type` before reading it as a challenge
  take.

## `company_set_wall`

**People**, by `COALESCE(aid, username)`, who arrived from a company page
(`app_opened` metadata `arrivalSrc` like `company:%`, first open in the
window) and met the company set wall — `content_lock_reached` with
`wall='company_set'` (free-tier boundary M1, `companySetGate`, scheduled
flip 2026-10-14). Three columns, all people: reached the wall, clicked a plan
or checkout after it, and `pro_purchase_completed` with
`reason='stripe_webhook'` whose person's first `arrivalSrc` is a company.

**Guardrail: company-arrival reach-6** — of the same arrivals, the share
with six distinct `challenge_solved` in the window. The wall stands at the
fourth question of the SET, not the fourth solve, and a person can clear the
filter and keep solving; if they do not, this number says so.

Baseline 30 days to 2026-09-12: 169 company arrivals, 45 solved anything,
21 reached six (12.4%), 19 hit any wall, 2 clicked, 0 paid. All-time
purchases attributed to a company arrival: 1 (2026-07-22, `company:Amazon`).

**Discontinuity 2026-12-04 (merge of `fix/company-gate-authored-free-three`):**
a signed company's free three are the first three of its AUTHORED set (the
tags on its archetype dataset), not of every tagged challenge. Revolut's
change from 275/277/300 to 300/301/303, so Revolut `company_set` rows with
`setPosition` 1–3 (275, 277) exist only after that date; Capital One's free
three did not change. Split Revolut reads at the merge; never pool across it.

Shared trap: the payment-geography finding (docs/plans/free-tier-boundary-
2026-09-12.md §3) — of the seven non-US people who ever reached Stripe, none
paid, and the Stripe dashboard (checked 2026-09-12) shows no failed or
incomplete payment for any of them: they left Checkout with the card form
unfilled. Read clicks before purchases, and read purchases by `tz` region.

## `goal_wall_early`

Of people who START the interview-prep goal after the `goalWallEarly` flip
(scheduled 2026-10-12; `coachState.startedAt` after it, `goalId =
'interview-prep'`, by `aid`), the share who open a Hard challenge
(`challenge_opened.difficulty='Hard'`) or a mock (`interview_started`, or
`coach_step_started type='mock_interview'`) within 24 hours of the goal
start. Companion lines: the skip rate on the locked step
(`coach_step_skipped` people ÷ people whose `coach_step_started` reached
step 4), `coach_path` / `coach_mock` clicks from them, and — the M5 line —
the share who sit the free mock (`interviewHistory` row for
`sql-fundamentals-free`, or `interview_completed` with that id) within 7
days. Split on `coachState.source` (`intake` vs `picker`).

Guardrail: `coach_goal_to_step` for this goal only, flag arm vs the
pre-flip arm.

Baseline (proxy, 30 days to 2026-09-12): interview-intent people opening a
Hard 11 of 79 (14%), a mock 0 of 79. Goal-holder baseline is read at the
flip from `coach_step_started` on the goal — write it into the ledger entry
before flipping.

## `deadline_offer_split`

`pro_modal_shown` with `reason='milestone_solves'`, people by `aid`, split
on the boolean `deadline` the event carries from the `deadlineOffer` flip
(scheduled 2026-10-06): clicks per person shown (`pro_plan_clicked` or
`pro_checkout_clicked` after the show) in each arm. `daysOut` is the
integer the countdown card computes — the date itself is never on the event.

Read at n ≥ 30 in the `deadline=true` arm, not before; the arm depends on
the intake (flips 09-16) producing dates, so a thin arm is the intake's
finding first. Mechanism check 2026-10-20: `deadline=true` shows > 0.

Baseline 30 days to 2026-09-12: milestone_solves 171 people shown, 7
clicked (4.1%), 2 paid; `deadline=true` structurally 0 before the flip.

Shared trap: M4 (`quietEarlyAsks`, 09-29) removes low-value shows under
OTHER reasons and so raises every "per shown" ratio mechanically. This
metric reads milestone_solves only, which M4 never touches.

## `early_ask_quiet`

Three numbers over a window, people by `aid`, for the `quietEarlyAsks`
flip (scheduled 2026-09-29):

- `pro_modal_shown` rows ÷ people shown (shows per person);
- people shown three or more times;
- shows under the quieted reasons — `milestone_streak` (silent),
  `company_hard` at `solvedCount ≤ 3` (catcher instead), `interview_locked`
  at `solvedCount ≤ 3` (free mock instead, `interview_lock_nudged`).

**Guardrail is absolute, never a rate:** `pro_plan_clicked` +
`pro_checkout_clicked` people per month, and the share of
`interview_lock_nudged` people with an `interview_started` on the free mock
in the same session. Fewer shows raise any click-per-shown ratio by
construction; only the click COUNT can say whether an ask that was quieted
had been selling.

Baseline 30 days to 2026-09-12: 380 shows / 203 people = 1.87 per person;
quieted-reason people ≈ 50 (13 streak, 12 company_hard, ~25 early
`generic` that were mostly locked-mock clicks — see the reason
discontinuity under `lock_reach_rate`); 10 people clicked in the month;
43 people shown 3+ times over the 60 days to 09-08.

## `user_skill` (the record, not a metric)

`userData.skillMastery` is, from 2026-09-12, one row per CANONICAL skill —
`{ mastery, totalAttempts, correctCount, lastPracticed, hintsUsed, level }` —
derived in the client by `src/utils/user-skill.js` from `challengeAttempts`
+ `weaknessTracking.skillLevels` + the lesson-only counts in
`userData.lessonSkillStats`. Before that date the same field held fourteen
retired names that only the lessons wrote to. Read it on `users.data` for
server-side senders (weekly digest, skill decay); never as a `pro_events`
series. A row's `lastPracticed` is the spaced-retrieval clock.

## `hint_to_solve`

Of people (by `aid`) with a `challenge_errored` or a wrong submit on a
challenge — a `challenge_error_pattern` row, born 2026-09-12, is the cleaner
signal — the share who `challenge_solved` THAT challenge id later in the
same session (30-minute gap rule). Split by the `diagnosisHints` flag arm
(flip scheduled 2026-09-30). Secondary: wrong submits per eventual solve.
Guardrail: the cold-start first-solve rate, which the panel sits under.

## `tutor_ladder`

`inline_help_opened {challengeId, opener: diagnosis|topic, hasDiagnosis}`
(born 2026-09-12) is the denominator: people who opened the inline help
panel on a challenge. Numerator: `challenge_solved` on that id in the same
session. Companions: `tutor_bypass_clicked` ÷ opens (bypass rate); people
with any `challenge_error_pattern.repeat ≥ 3` (the REPEAT line was shown to
the tutor); `challenge_error_pattern.primary` distribution — the mistake
census the P1 list asked for. Exclude sessions with a `rate_limit`
`pro_modal_shown` (the free AI cap ended the conversation, not the ladder).

## `next_rec_take`

`next_rec_started {challengeId, difficulty, source: weak_skill|curriculum,
skill}` (born 2026-09-12) over `challenge_solved` events that rendered the
"Next quest" strip (every non-drill solve): the click share, and of the
clicked, the share solved in the same session. Split by `source`; the
`curriculum` arm before the 2026-09-30 flip is the baseline.

## `retrieval_funnel`

Three people counts by `aid` from the `spacedRetrievalCard` flip
(scheduled 2026-10-12): `retrieval_due_shown` (the card rendered; once per
person per day), `retrieval_started` (Start clicked; carries `skill`,
`daysSince`, `interval`), `retrieval_completed` (the opened challenge was
solved; carries `seconds`). Companion: for each reviewed skill, the
user_skill `mastery` 14 days after the review against the same window for
weak skills (< 70) with no practice, read on `users.data.skillMastery` —
the only place the rows live. Guardrail: `coach_page_take_rate` on the
next-step card in the same window.

## `quota_wall`

From the `freeQuota` flip (scheduled 2026-09-21): people by `aid` with
`content_lock_reached` where `wall='free_quota'` (surface `challenge_quota`,
carries `used`, `quota`); of them, `pro_plan_clicked` / `pro_checkout_clicked`
after the wall; `pro_purchase_completed` (`reason='stripe_webhook'`) within 7
days of first meeting it. **Read the cost in the same table:** returned-next-
day share among people at 10+ solves, `weekly_engaged`, and the monthly
20–39 / 40+ solve buckets (47 / 11 people in the 30 days to 09-12). The wall
value is new in the `content_lock_reached` series on the flip date; never
add it to `preview_dialog` / `company_modal` / `company_set` when comparing
lock reach across it.

From 2026-10-02 the wall's modal offers a free road back under the plans:
`quota_wall_free_path {to: 'daily' | 'coach', used, quota}`, with the modal
closed as `modal_dismissed {via: 'free_path_daily' | 'free_path_coach'}`.
Read it as: of people at the wall, the share who take it, and of those the
share with any event the next day. Before 2026-10-02 a returning guest
could pass the wall through a `/app/?challenge=` link (fixed in 00581d44);
solves past the tenth by non-Pro people in 09-26 → 10-02 (3 people, 26
solves) are that leak, not a hole in the definition.

`wall` value table addendum:

| `wall` | meaning |
|---|---|
| `free_quota` | from the `freeQuota` flip: an unsolved challenge opened at or past the free quota (10 solves) — the founder's week-1 decision |

**Per arm (M-07, `quota_wall_inline_v1`, from 2026-11-22).** Flag
`quotaWallInline` splits browsers by `aid` (murmur-finalised hash):
`inline` shows the modal on the first wall hit of the app's day and a
non-blocking card on later hits that day; `control` shows the modal on every
hit. `content_lock_reached {surface: 'challenge_quota'}` carries `modal`
(true | false) and `quotaWallArm` on every hit; `pro_modal_shown` carries
`quotaWallArm` and `via` (`'inline'` when opened from the card);
`quota_wall_inline_shown`, `quota_wall_inline_clicked {to: 'pro'}`,
`quota_wall_inline_dismissed`, and `quota_wall_free_path {via: 'inline'}`
are the card's own. Per arm, wall people (by `aid`): plan click
(`modalReason='free_quota'`) per person; trial-or-paid within 7 days
(`stripe_webhook`, by username); returned on a later day (any `app_opened`
on a later date). Baseline (09-26 → 11-21, before the split): **12.8%**
click, **4.3%** trial-or-paid within 7 d, **33%** later-day return.

**Split by company (M-12, from 2026-11-22).** `pro_modal_shown {reason:
'free_quota'}` carries `wallCompany` (the person's `prepTarget.company` when
it has a plan target, else null) and `wallCompanyKind` (`archetype` |
`tagged`); with a company the wall's first line names the rest of that
company's set (and its mock, for a signed archetype). Read people shown →
plan click (`modalReason='free_quota'`) for `wallCompany` present vs absent.
Before 11-22 there is no such field: the baseline proxy counts a person as
company-present when any of their rows carries `company` or an `arrivalSrc`
starting `company:` — 09-26 → 11-21: **5 / 26 = 19.2%** clicked with a
company vs **14 / 118 = 11.9%** without (bots and internal accounts out).

## `free_quota_holdout`

Defined 2026-11-25, in this PR's first commit, before the code (rule 6b).
The read of the `freeQuota` holdout (flag `freeQuotaHoldout`, founder's
written go 2026-11-25; design: docs/reads/returns-0926-flags-2026-11-25.md
§5, PR #383; definitions: PR #382).

- *Person* = the `aid`. *Arm* = `free_quota_arm_assigned.arm` (`quota` or
  `holdout`), written once per browser at its first app open inside the
  enrolment window (2026-11-28 → 2026-12-26 exclusive, i.e. first opens
  11-28 through 12-25; fixed constants in `src/utils/free-quota-holdout.js`,
  moved from 11-26 on 2026-11-26 and from 11-27 on 2026-11-27, each time
  because the start had come before the merge). Only browsers with no
  earlier app state are assigned; every later `pro_events` row from an
  assigned browser carries `fqArm`. Read by assignment (intent to treat):
  a holdout browser that signs into an account created before the window
  gets the quota back and stays in `holdout`.
- *t0* = the assignment row's `created_at` (it fires on the first open).
  *Day-0 solver* = at least one `challenge_solved` on t0's UTC day.
  *Day-0 solves* = distinct `challengeId` on those rows.
- **Primary: 7-day return of day-0 solvers, by arm.** Returned = any row
  with `reason` not `landing` on a later UTC day than t0 and within 7 days
  of t0 (the #382/#383 definition). Report it whole and split **1–9 vs
  10+ day-0 solves**: the wall reaches only the 10+ group, so a recovery in
  1–9 says the counter and the copy are the cause, one in 10+ alone says
  the wall is.
- **Guardrails (money), per arm, over everyone assigned:** people with a
  `pro_checkout_clicked` (client row, carries `fqArm`); trials
  (`pro_trial_started`) and purchases (`pro_purchase_completed`,
  `reason='stripe_webhook'`) — server rows carry no `fqArm`, so join them
  to the arm through the username: any client row of the aid that names a
  non-`guest` username. Stripe stays the only money truth.
- Population: the bot and internal filters of `docs/agent/fleet/README.md`
  step 2 (one bot row drops the person). A person needs 7 full days after
  t0: rows younger than that are left out of the denominator.
- **n target:** ~125 day-0 solvers per arm (~65 a week, both arms; detects
  ≥ 16 points at 80% power). Below 85 per arm at the read → UNREADABLE.
- **Baseline** (PR #383, read 2026-11-25): day-0 solver 7-day return 44.3%
  (n 497, first opens 08-17 → 09-25 22:45 UTC, quota off) vs 23.7% (n 494,
  09-25 22:45 → 11-18, quota on); 1–9 solves 39.6% → 23.1% (n 414 → 445),
  10+ 67.5% → 28.6% (n 83 → 49). Purchases 2 per 30 days before and after;
  10 trials since 10-01, 4 of them had touched a `free_quota` ask.
- **Decision rule, written before the data:** holdout − quota ≥ 12 points
  (two-sided p < 0.05) → the quota cost the returns; weigh that against the
  trials and purchases the wall brings. Gap ≤ 5 points → it did not; look
  elsewhere (the 09-25 deploy's diff). In between → extend enrolment by 4
  weeks, once.
- **Money stop (halfway read, 2 weeks into enrolment, 2026-12-12):** the
  holdout arm shows 0 trials while `quota` shows ≥ 3 → report it to the
  founder the same day (he decides whether to stop; the agent does not
  turn the flag off on its own). A dispute or refund tied to the holdout
  arm → report the same day.
- **Arm-balance check 2026-12-04** (7 days into enrolment; written before
  the data, ledger "the free-quota holdout"): over **every** bot-filtered
  browser with a `free_quota_arm_assigned` row — the query below's `arm`
  CTE, not its `assigned` column, which keeps only browsers 7 days past t0
  and would hold almost nobody on 12-04 — the split must pass a two-sided
  binomial test against 50/50 at p ≥ 0.01, i.e. each arm within
  ±2.58·50/√n points (n = 200 → 40.9–59.1%; n = 400 → 43.6–56.4%). A fixed
  ±5-point band would trip by chance ~16% of the time at n = 200. Needs
  ≥ 200 assigned; if fewer on 12-04, re-run daily until 200. Fails (p <
  0.01) → falsified: pause enrolment the same day (flag
  `freeQuotaHoldout` off, which returns everyone to today's quota) and
  report to the founder; investigate the hash (stored arm vs
  `freeQuotaArm(aid)`, and whether one arm loses or bot-flags its
  assignment row more often), fix, re-enrol from zero under a new test id.
  Nothing else is read before it passes. Run it as the query below with
  the final `select` replaced by:

  ```sql
  select arm, count(*) assigned,
         round(100.0 * count(*) / sum(count(*)) over (), 1) pct
  from arm group by arm order by arm;
  ```
- **Read** 2027-01-02, the 7th day after enrolment ends.
- **Cells:** the holdout sits on its own cell, first open → 7-day return,
  all devices. It nests the quota-wall tests (`quotaWallInline`,
  `modalPlansFirst` on `free_quota` asks): holdout browsers never meet the
  wall, so read those tests only on rows whose `fqArm` is not `holdout`,
  and show the 2×2 where a person carries both.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, username, event, reason, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where created_at >= :since - interval '1 day'
    and coalesce(username, '') !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
),
bots as (
  select distinct pid from ev
  where coalesce(m->>'bot', '') in ('true', '1')
     or coalesce(m->>'viewport', '') in ('tablet:800x600', 'desktop:1280x1200', 'desktop:1919x992')
),
clean as (select * from ev where pid not in (select pid from bots)),
arm as (
  select distinct on (pid) pid, created_at t0, m->>'arm' arm
  from clean where event = 'free_quota_arm_assigned' order by pid, created_at
),
names as (select distinct pid, username from clean where username is not null and username <> 'guest'),
pp as (
  select a.pid, a.arm, a.t0,
    count(distinct x.m->>'challengeId') filter (where x.event = 'challenge_solved' and x.created_at::date = a.t0::date) solves0,
    bool_or(x.reason is distinct from 'landing' and x.created_at::date > a.t0::date
            and x.created_at <= a.t0 + interval '7 days') ret,
    bool_or(x.event = 'pro_checkout_clicked') checkout
  from arm a join clean x on x.pid = a.pid
  where a.t0 < now() - interval '7 days'
  group by a.pid, a.arm, a.t0
),
money as (
  select n.pid,
    bool_or(w.event = 'pro_trial_started') trial,
    bool_or(w.event = 'pro_purchase_completed') paid
  from names n join pro_events w on w.username = n.username and w.reason = 'stripe_webhook'
  group by n.pid
)
select pp.arm,
  count(*) assigned,
  count(*) filter (where solves0 > 0) day0_solvers,
  round(100.0 * avg(ret::int) filter (where solves0 > 0), 1) ret7_solvers,
  count(*) filter (where solves0 between 1 and 9) s1_9,
  round(100.0 * avg(ret::int) filter (where solves0 between 1 and 9), 1) ret7_1_9,
  count(*) filter (where solves0 >= 10) s10,
  round(100.0 * avg(ret::int) filter (where solves0 >= 10), 1) ret7_10,
  count(*) filter (where checkout) checkout_people,
  count(*) filter (where money.trial) trials,
  count(*) filter (where money.paid) purchases
from pp left join money using (pid)
group by pp.arm order by pp.arm;
```

## `payer_churn`

Denominator: distinct payers (the rule in `purchases` → "Distinct payers")
with `pro_purchase_completed`, `reason='stripe_webhook'`, non-lifetime plan,
in the trailing 30 days on the read date. Numerator: of those, the ones whose Stripe subscription is
cancelled or set to cancel at period end before its first renewal. **Source is
Stripe → Subscriptions, never `users.data.proAutoRenew`.** That flag was
written by the app's own cancel button until 2026-09-03 (a press that never
reached Stripe) and since then only by `customer.subscription.deleted`, which
fires when a subscription ends, not when the cancel is placed. Measured
2026-09-12: 2 of 2 by intent, 1 of 2 in Stripe — sab3r cancels 09-23,
jeromezhao's press never left the app and he is still billed. Until
`pro_subscription_cancelled` exists (owed by the next stripe-webhook deploy:
`{plan, days_since_purchase, scheduled|ended}` from `subscription.updated`
with `cancel_at_period_end` and from `subscription.deleted`), the Friday
table's churn column is read by hand and says so.

Trap: a row with `proAutoRenew=false` and an Active Stripe subscription is
not a churned customer, it is a person who tried to cancel and could not.
Treat it as a refund owed, not a renewal earned.

**From the next stripe-webhook deploy (built 2026-09-12 evening):** the
handler writes `pro_subscription_cancelled` with `scheduled: true` and
`cancel_at` / `period_end` when `customer.subscription.updated` flips
`cancel_at_period_end`, `pro_subscription_reactivated` when it flips back,
and `pro_subscription_cancelled {ended: true}` when the subscription ends;
each row carries `days_since_purchase`. `proAutoRenew` is then Stripe's
truth again, and the churn column is read from these rows, by username,
`reason='stripe_webhook'`, **and only rows with
`coalesce(m->>'matched_by', 'customer') = 'customer'`** (2026-12-07, #454): a
cancel or end of a subscription no account holds carries the person's
username too, and is a duplicate subscription being cleaned up, not a payer
leaving. Read those (`matched_by` = `subscription_metadata` /
`checkout_session` / null) beside the column as "duplicates closed". Until the deploy lands (and the endpoint
subscribes to `customer.subscription.updated`), the dashboard remains the
source. Rows from before the deploy do not exist: sab3r's and jeromezhao's
cancellations stay dashboard facts.

## `home_door`

People by `aid` whose `landing_view` (`reason='landing'`) carries `page='home'`
in the window; of those, any `[data-track]` click on the page
(`cta_hero_primary`, `cta_nav_primary`, `cta_set_start_<slug>`,
`cta_set_page_<slug>`, `cta_practice_hub`, `cta_topic`, …), `app_opened`,
`challenge_solved` on ≥1 and on ≥6 distinct ids, `pro_modal_shown`,
`signup_completed`. Baseline 2026-09-06 → 09-12: 185 → hero click 55 (29.7%)
→ app 96 (51.9%) → solved 44 (23.8%) → six 19 (10.3%) → Pro modal 26 →
signups 24. Split by `variant`: `adaptive_tutor_v1` until 2026-09-12 noon,
`company_first_v1` for a few hours, `interview_promise_v1` from the evening
of 2026-09-12; never one series across a rewrite. **The founder's two watch
lines (item 15):** home→app (`app_opened` ÷ `landing_view` page=home, people)
must not fall below 51.9%; modal→checkout (below) must rise from 3.4% — if it
falls, revert.

Traps: `page='home'` rows before 2026-09-06 sit in the 29-day tracking hole
(shared traps above). The company cards link `/app/?src=home&company=<slug>`,
so the arrival stays `home` and the company filter still applies — a
`company:<slug>` arrival is a company page, not the homepage. Any first-run
confound (intake 09-16, quota 09-21) is read against `/sql-exercises/`, the
untouched control door.

## `modal_click_rate`

People shown the Pro modal (`pro_modal_shown`, `reason='milestone_solves'`,
by `aid`) and, of them, people with `pro_plan_clicked` or
`pro_checkout_clicked` in the same window; the rate is clicks ÷ shown.
Baseline 30 days to 2026-09-12: 203 → 7 = **3.4%**. Also the plan mix of the
clicks (annual ÷ all) since the modal sells two plans (2026-09-12). Read
`milestone_solves` only: the `free_quota` reason (from 09-21) and the quiet
early asks (09-29) change who is shown. This is the founder's second watch
line for the homepage and modal rewrite; a fall below 3.4% means revert.

## `header_pro`

The header's Pro button (M-04, flag `headerProButton`, on from 2026-11-22):
"Try Pro free" (or "Pro" with no trial on offer) beside the identity chip for
a non-Pro person with 3+ solves, outside the first-run and lesson shells.
People by `coalesce(aid, username)`, bots and internal accounts out (the
filter in docs/plans/monetization-ideas-2026-11-22.md):

1. `header_pro_shown` (once per browser per person, `onceKey`) — shown;
2. `header_pro_clicked {solves, trialOffered}` — pressed;
3. `pro_plan_clicked` / `pro_checkout_clicked` with `modalReason='header'`
   (or a `pro_modal_shown {reason: 'header'}` followed by a plan click in the
   same session) — plan click;
4. `pro_trial_started` / `pro_purchase_completed` (`reason='stripe_webhook'`,
   joined by username) within 7 days of the press — trial or paid.

Guardrail: `quota_wall` click rate (people shown `free_quota` → plan click)
must not fall below 10% while this rises — the button must add clicks, not
move them. Comparison, not baseline (a new surface): `pricing_link` 26.7%
modal → plan click, `generic` 31.8% (60 days to 2026-11-22).

## `checkout_disputes`

What the paying surface costs us after the money (M-06, 2026-11-22): Stripe
disputes (dashboard → Payments → Disputes; no webhook event is subscribed,
so this is the founder's hand read until one is) and `pro_refunded`
(`reason='stripe_webhook'`) rows, each tagged by whether the charge was a
trial's day-7 conversion (`pro_purchase_completed {after_trial: true}` on the
same customer) and by the reason the buyer gives. Baseline to 2026-11-22:
**0 disputes, 1 refund ever.** The ledger rule from 2026-10-01 stands: a
dispute from a trial conversion turns `checkoutTrial` off the same day.
Guardrail beside it: `trial_funnel` step 1 (modal → trial checkout click).

## `failed_charge_recovery`

Whether a failed charge on a live subscription turns into money (M-01,
2026-11-22: the failure email carries the invoice's own Stripe page and the
portal; the app shows "Your card didn't go through — fix it in Stripe" from
`users.data.billingIssue`). Counts only from the founder's deploy of
`stripe-webhook` and the `billingIssue` migration — before that the email had
no link and the field was never written.

- **Denominator — a failure:** one invoice (`invoice_id`) with at least one
  `pro_payment_failed` row (`reason='stripe_webhook'`) whose
  `billing_reason = 'subscription_cycle'`, `at_checkout` not true. Count the
  invoice once (Stripe writes a row per attempt). `after_trial: true` (from
  the deploy) marks a trial's first charge; earlier rows are told apart by a
  `pro_trial_started` for the same username in the 8 days before.
- **Numerator — recovered:** within 14 days of the invoice's FIRST failure,
  for the same username, a `pro_purchase_completed {after_trial: true}` (a
  trial's first charge), a `pro_renewal_completed` (`applied: false`
  included — the invoice was paid, on a subscription no row holds), or a
  `pro_subscription_status {status: 'active', from_status: 'past_due'}`.
  Report the days to recovery (first failure → first of those rows); the
  target is read at 7 days, the falsification at 14.
- **Beside it (not the verdict):** `email_events` `template='payment_failed'`
  `meta.kind` (`trial_first_charge` | `renewal`) and `meta.invoice_link`
  (false = the email went without the button — investigate any); app events
  `billing_issue_shown {days, isPro, plan}` (once per page session) and
  `billing_issue_clicked` — did the person see and press the in-app link
  before the recovery? Split the recovered by whether a click came first.
- **Never counted:** checkout declines (`billing_reason
  'subscription_create'`, `at_checkout: true`) — that is `trial_funnel` card
  friction, not dunning. Internal accounts and the bot filter as everywhere.

Baseline (2026-10-01 → 11-22, docs/plans/monetization-ideas-2026-11-22.md 1c):
**1 of 3 recovered, median 16 days** — two trial first charges (one recovered
after 16 days, one $99 annual still `past_due`) and one India renewal that
failed with `will_retry: false` (RBI e-mandate). n is tiny; read the
invoices one by one.

## `trial_funnel`

The 7-day card-required trial (flag `checkoutTrial`, on 2026-10-01). People
by `aid` / username, internal accounts excluded:

1. `pro_modal_shown` with `trialOffered: true` → `pro_checkout_clicked` with
   `trial: true` (the modal step; compare with `trialOffered: false` rows,
   which are people who already had a trial or the Payment Link fallback);
2. `pro_checkout_clicked {trial: true}` → `pro_trial_started`
   (`reason='stripe_webhook'`): the trial was started on Stripe's page;
3. of trials whose `trial_end` is at least one day past, the share with
   `pro_purchase_completed {after_trial: true}` (the money), and the share
   with `pro_trial_cancelled`.

Where a trial click goes when it does not become a trial (from 2026-10-02):
`pro_card_setup_failed` (`reason='stripe_webhook'`; `code`, `decline_code`,
`three_d_secure`, `matched_by` metadata | customer | email | null — join an
unmatched row to the `pro_checkout_clicked {trial: true}` before it by time)
is a card Stripe could not set up, 3D Secure included; `pro_checkout_expired`
now carries `trial` (true / false for a server-created session, null for a
Payment Link) and `region`, so an abandoned trial is told apart from an
abandoned purchase. Click → trial started + setup failed + expired should
account for nearly every trial click after a day; the gap is people still
inside the 24-hour session.

`pro_trial_started` is never a purchase and never counts toward payers;
`pro_purchase_completed/stripe_webhook` stays the only money truth, and a
trial's row arrives there on day 7. A failed first attempt is
`pro_payment_failed {at_checkout: true}` (2026-10-01) — card friction at
checkout, by person. Baseline before the trial, 09-22 → 10-01: 13 clickers,
1 paid; `default` price region 0 of 5.

## `checkout_abandonment`

Where a person who clicked a plan stops, people by `aid`, in order:

| step | event | written by |
|---|---|---|
| shown | `pro_modal_shown` (`reason`) | app |
| plan clicked | `pro_plan_clicked` (`plan`) | app |
| email step | `checkout_email_step_shown` (from 2026-09-23), then `checkout_email_captured` / `checkout_email_skipped`, or `modal_dismissed` with `emailStepPending` = the plan (a buyer lost at the step) | app |
| sent to Stripe | `pro_checkout_clicked` | app |
| came back without paying | `pro_checkout_returned` (`outcome`, seconds away) | app, only if they return |
| never came back, session expired | `pro_checkout_expired` (`plan_type`, `email_present`) | stripe-webhook, from the next deploy — needs `checkout.session.expired` on the Stripe endpoint |
| paid | `pro_purchase_completed` (`reason='stripe_webhook'`) | stripe-webhook |

The abandonment point is the last step a person reached. Before
`pro_checkout_expired` exists, "sent to Stripe" with neither a return nor a
purchase is the only signal, and it cannot separate "still deciding" from
"gone". Baseline 30 days to 2026-09-12: 7 clicked, 2 paid, 3 returned
(24 s, 62 s, 25 min), 2 left no trace. Stripe → Payments → Checkout
sessions lists every session with its status (open / complete / expired)
and is the hand read until the deploy. Founder's week-2 item 9.

**The recovery link (M-11, from the founder's deploy of
`create-checkout-session`, `stripe-webhook` and `checkout-abandon`).** Three
steps, people by username, 60-day windows, internal accounts excluded:

| step | read |
|---|---|
| expired | `pro_checkout_expired` (`reason='stripe_webhook'`) sessions; `recovery_url is not null` = sessions that carry a link (every server-created session from the deploy; Payment Link sessions never do) |
| mailed | `email_events` `template='checkout_abandon'`, `event='sent'`; `meta->>'recovery_link' = 'true'` = the button opened Stripe's recovery URL, else today's app link |
| recovered | `pro_trial_started` or `pro_purchase_completed` (`reason='stripe_webhook'`) within 7 days of the send; `metadata->>'recovered_from'` not null = the session was opened from a recovery URL (it names the expired session) |

Baseline (plan M-11, 60 d to 2026-11-22): 7 mailed of 23 expired; 1
trial-or-paid per 112 abandon mails. `stripe_email_present` /
`prefilled_email` / `promotions_consent` on the expired row are booleans
only — no address is ever stored; with `consent_collection` off Stripe does
not return a typed address for an expired session, so `stripe_email_present`
should read ~0. The `stripe_only` entries in `checkout-abandon?dry=1` count
the people only an address typed at Stripe could reach (not mailed:
`MAIL_STRIPE_ONLY_ADDRESSES` is false). Before M-11, `?dry=1` still mailed
segment 1; read no `checkout_abandon` send before the deploy as a dry run.

## `checkout_return`

What a person does on coming back from Stripe unpaid (flag
`checkoutReturnCard`, src/utils/checkout-return.js). People by `aid`, with the
`scorecard-weekly.sql` exclusion block, from their first non-stale return:

| step | event |
|---|---|
| came back within the hour | `pro_checkout_returned` (`stale` false) |
| saw the card | `checkout_return_card_shown` (`plan`, `outcome`, `askReason`, `priceRegion`) |
| pressed the button | `checkout_return_resumed`, then `pro_checkout_clicked` with `resumed: true` |
| said why | `feedback_submitted` `kind = 'checkout_return'`; the answer is `feedback.context.answer` |
| closed it | `checkout_return_dismissed` |
| trial or paid within 7 days | `pro_trial_started` or `pro_purchase_completed` (`reason='stripe_webhook'`), joined through the click's `username` |

`pro_checkout_returned` also fires, with `outcome = left_checkout`, for a person
who paid or started a trial and came back (seen 2026-12-26; the card stays
hidden for them). Leave out a return with a `stripe_webhook` trial or purchase
from the same `username` between the click and the return.

"Clicked again" is any `pro_checkout_clicked` within 24 h of the return, so it
compares with the days before the card. A resumed click carries
`modalReason` `generic` (the page was reloaded): leave `resumed: true` rows out
of any read split by modal reason.

## `activated_note`

The second ask, by email, to registered accounts with six or more solves
and no `stripe_webhook` purchase (136 on 2026-09-12, all with an address).
People by username: `email_events` rows with `template='activated_note'`
(`sent` / `delivered` / `bounced`), `returned_48h` as every campaign is
read, then `pro_modal_shown` with `reason='email_link'` (the CTA opens the
modal directly through `?pro=1`), `pro_plan_clicked` /
`pro_checkout_clicked` after it, and `pro_purchase_completed` within 14 days
of the send. Once per user ever (`users.data.activatedNoteAt`), 40 a run,
nobody who was mailed by any campaign in the prior 7 days. The founder runs
it; nothing schedules it. Founder's week-2 item 8.

## `readiness_funnel`

`/sql-interview-readiness-test/` (from 2026-09-13), people by `aid`:
`landing_view` page=`sql-interview-readiness-test` → `readiness_started`
{company} → `readiness_completed` {company, score, weakest} →
`readiness_plan_clicked` {company, weakest, challengeId} → `readiness_arrived`
in the app (src=readiness) → `challenge_solved` on that challengeId → six
solves → `signup_completed`. Split by `company` (null = no company). The
company score is a weighting of our tagged set, not a measurement of the
company's interview; never quote it as one.

**Count people by `metadata->>'aid'`, never by `username` (2026-11-25).**
Every page event is written by `src/track.js` with `username = 'guest'`
unless the browser holds a signed-in `sqlquest_user`, and `pro_events` has
no `aid` column — the aid lives only in `metadata`. A read that counts
`coalesce(aid, username)` against the column (or `count(distinct username)`)
collapses every anonymous visitor into the single person `guest`: that is how
the 2026-11-24 read reported "readiness_started 4 people (48 events)" when the
same 90 days held **42 distinct aids** (the four "people" were `guest` plus
three signed-in usernames). The page → app join is NOT broken: every
`readiness_*` row carries `metadata.aid`, and `readiness_arrived` (written by
the app, `reason='activation_funnel'`) carries the same aid as the page rows
before it — checked on all six arrivals 2026-09-13 → 11-22.

**Company key.** Until the Health Check release `readiness_started.company` is
the page SLUG (`capital-one`) and `readiness_completed` / `readiness_plan_clicked`
`.company` is the display NAME (`Capital One`) — never join or group the two
steps on `company` without mapping. From that release every step also carries
`companySlug` (the slug, null without a company), `role`
(`data-analyst` | `analytics-engineer` | `data-engineer` | `data-scientist` | null)
and `src` (the `?src=` the visitor arrived with, `[a-z0-9-]`, ≤ 60 chars; the
company pages send `company-<slug>`, a shared result `share`), `goal`
(`interview` | `first-job` | `move-up` | `ai-sql` | `learn` — asked first, so
every starter has one) and `daysOut` (whole days to the interview date, or
weeks × 7 for the other goals; null when not given — never the date).
`readiness_completed` adds `archetype` (true only for a signed archetype
company, the only case with a company-weighted number), `unit`
(`week` | `day`) and `steps` (the roadmap's length). Split by `companySlug`
and `goal` from then on; never compare completion across the release
(the goal questions now sit before item 1).
`readiness_shared {companySlug, role, method}` is the share action on the
result (method `share` | `copy`); no scores, no answers.

**The company door (from the Health Check release).** Rate = people who
`readiness_started` with `src` starting `company-` ÷ people whose
`landing_view` was on a `*-sql-interview` page in the same window, × 100.
Before `src` existed, approximate the numerator as starters whose aid also has
a company-page `landing_view` in the window (the baseline below uses that).

Baseline, 90 days to 2026-11-24 (people by aid; bot fingerprints, `tz` UTC /
`Etc/Unknown`, the listed bot viewports and internal usernames excluded; the
founder's 2026-09-13 walk aid excluded):
- test-page landing people 212 → started 41 (19%) → completed 10 (24% of
  starters) → plan clicked 5 (50% of completers) → arrived in the app 5
  (100% of clickers);
- company-page landing people 1,705 → of them started the test 12
  (**0.70 per 100**), completed 4.

## `seo_page_funnel`

The product half of the weekly SEO dashboard: `scripts/seo-dashboard.sql`.
People by `aid` whose FIRST `landing_view` in the window was on a page,
grouped by page family and by page: opened the app ≤ 7d, solved one ≤ 7d,
signed up ≤ 14d, second session (app_opened on a second calendar day ≤ 14d).
Joined to Search Console on the landing page, never on the query (Google
does not pass it). Rules that read it: docs/plans/seo-measurement-2026-09-13.md
(grow and prune). First run 2026-08-24..08-31 as a check: hubs 96 landed,
25.0% solved one; company pages 81, 9.9%; comparisons 77, 7.8%; blog 53,
3.8% — the homepage is absent from that window by the known 08-05..09-05
tracking hole, not by the query. Weekly task `weekly-seo-dashboard`.

## `hero_cta_test`

`landing_view` rows on page `/` (or the homepage slug track.js writes) whose
metadata carries `ctaTest='hero_cta_v1'`, grouped by `ctaArm`: landing
people (distinct `aid`), `cta_hero_primary` clickers, and people with a
`challenge_solved` (app events, joined on `aid`) within 7 days of their
first armed landing. Armed from 2026-10-04 00:00Z; ignore rows before that
(only `?cta_test=1` preview traffic). Read people, never clicks alone: two
arms send people to a test first, which delays the solve by design — the
7-day window is what makes that fair.

## `company_set_match`

`company_set_match_shown {company, bucket, solvedInSet}` (bucket 'none' =
under five solves) and `company_set_match_next_clicked {company,
challengeId, skill}`, people by `aid`. Read shown-with-a-score → clicked,
and whether the clicked challenge was solved within 24h. Live from the
`companySetMatch` flip (planned 2026-09-16).

## `tool_page_door`

People by `aid` whose first `landing_view` carries `page` in
`/sql-query-checker/`, `/sql-query-explainer/`, `/sql-query-optimizer/`,
`/sql-tools/`, `/datalemur-alternatives/` or `/stratascratch-alternatives/`:
fired `tool_used` (tool pages only), clicked `cta_tool_readiness_*` /
`cta_tool_practice_*` / `cta_alternatives_readiness_*`, solved one within 7
days. `tool_used.kinds` says which checks fire; a rule that fires on most
queries is a false-positive suspect. The query text is never recorded.
Shipped 2026-09-13.

## `question_page_door`

People by `aid` whose first `landing_view` carries `page` starting
`/questions/`: solved one (any `challenge_solved` within 7 days), reached
six, signed up; plus clicks on `cta_question_solve` and
`cta_question_readiness`. App arrivals carry `src=question-<slug>`, so the
solve can also be joined on the source. Read the hub apart from the
question pages, and both against `/sql-exercises/`. GSC indexed count and
impressions for the `/questions/` prefix sit beside it (the SEO dashboard).
Shipped 2026-09-13.

## `company_page_door`

People by `aid` whose first `landing_view` carries `page` ending
`-sql-interview`, grouped by page: solved one, reached six, signed up; plus
the page's clicks (`cta_hero_primary`, `cta_readiness_<slug>`,
`cta_start_set_<slug>`). Read the seven template pages (doordash,
goldman-sachs, walmart, tiktok, linkedin, microsoft, bloomberg — shipped
2026-09-13) apart from the 23 older ones, and both against `/sql-exercises/`.
Search Console impressions per page sit beside it (the SEO dashboard).

**Page → app step (M-02, from 2026-11-22).** Landing people (`landing_view`,
`page` ending `-sql-interview`, by `aid`, bots out) → `app_opened` with the
same `aid` within 1 hour. Baseline **19.1%** (247 / 1,290, 2026-10-08 →
11-22). From 11-22 every company page but Capital One's carries one
`cta_hero_primary` (the 23 older pages gained the tracking that day), whose
words name question 1 — read the click rate per page from that date only.
Guardrail: company arrivals' first-solve rate (27% baseline).

## `trial_notice`

Nobody is charged by surprise (2026-12-10, after an annual trial converted to
$99 for someone who had opened "Manage subscription" on day one; the only
notice she had was two emails the founder wrote by hand — nothing automatic
existed, so a week the founder could not write would have meant no notice). The stripe-webhook sends three transactional emails,
logged in `email_events` with `meta->>subscription_id`
(supabase/functions/stripe-webhook/trial-email.ts):
`trial_started` (at the trial's checkout), `trial_ending` (on Stripe's
`customer.subscription.trial_will_end`, three days before the charge, only
to a trial still set to charge), `trial_cancelled` (when a trialing
subscription is set to cancel). `not_sent` rows carry `why`
(`no_address` | `no_key` | `missing_facts`); `send_failed` is Resend refusing.

1. **Coverage** — of `pro_trial_started` (`reason='stripe_webhook'`) from the
   deploy date, the share with a `trial_started` `sent` row for the same
   subscription id. Target 100%; every miss is read by hand.
2. **Reminder coverage** — of trials whose `trial_end` has passed and that
   were not cancelled, the share with a `trial_ending` `sent` row. Below 100%
   after the deploy usually means the Stripe endpoint is not subscribed to
   `customer.subscription.trial_will_end` (dashboard).
3. **Guardrail: surprise** — of `pro_purchase_completed {after_trial: true}`,
   the share followed within 30 days by `pro_refunded` or a dispute. The 7-day
   trial's own rule stands: one dispute from a trial conversion turns
   `checkoutTrial` off the same day.

Before the deploy there are no rows at all (0 trial emails in the 60 days to
2026-12-10, across 14 Stripe trials) — read from the deploy date only.

## `landing_to_trial`

Per page, from 2026-11-22 (C5). The number C5 is judged by: trials and
purchases per 1,000 landing people on one page.

- **Landing people:** distinct `coalesce(aid, username)` whose FIRST
  `landing_view` carries the page's `page` path. Bots out (README
  fingerprints: `metadata.bot`, the four viewports, `ref:aocr.org`),
  internal usernames out, Asia/Shanghai out.
- **Opened:** the same person's `app_opened` within 1 hour.
- **Trial or paid:** the same person's `pro_trial_started` or
  `pro_purchase_completed` within 28 days of the landing, from
  `stripe-webhook` rows only (the money truth). A person counts once.
- **Rate:** trial-or-paid ÷ landing people × 1,000. Report n beside it; below
  300 landing people, report the counts and call the rate UNREADABLE.
- A blog guide is read together with the company page it feeds: also count
  guide landers whose next `landing_view` is that company page.

## `goal_gate_funnel`

The goal gate (2026-09-25, ledger "every person states a goal before using
the app"). People by aid, internal accounts and localhost aids excluded
(`c39bd4ca5fbb4664…`, the 09-24/25 preview). Shown = `goal_gate_shown`;
completed = `goal_gate_completed` (carries goal, intent, daysOut, targetLevel,
industry, hasCompany, company, status missing | expired | edit, prefilled,
seconds — never the date). Left on the gate = shown, not completed, no later
event from that aid. `status='edit'` rows are the Coach's "Edit goal" and are
read apart.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$)'
    and created_at >= '2026-09-25'
    and coalesce(((metadata #>> '{}')::jsonb)->>'aid', '') not like 'c39bd4ca5fbb4664%'
),
shown as (select pid, min(created_at) t from ev where event = 'goal_gate_shown' and m->>'status' <> 'edit' group by pid),
done as (select distinct on (pid) pid, created_at t, m from ev where event = 'goal_gate_completed' and m->>'status' <> 'edit' order by pid, created_at),
last_ev as (select pid, max(created_at) t from ev group by pid)
select
  count(*) shown,
  count(d.pid) completed,
  round(100.0 * count(d.pid) / nullif(count(*), 0), 1) pct_completed,
  count(*) filter (where d.pid is null and l.t <= s.t + interval '1 minute') left_on_gate,
  percentile_cont(0.5) within group (order by (d.m->>'seconds')::int) median_seconds
from shown s left join done d using (pid) left join last_ev l using (pid);
```

By answer: group `done` by `m->>'goal'`, `m->>'targetLevel'`, `m->>'industry'`
and by bands of `(m->>'daysOut')::int` (≤ 14, ≤ 30, ≤ 90, > 90).
Coverage (the claim's second target) is read from `users.data->'goalProfile'`
for accounts with `lastActive` in the last 7 days — mind the epoch/ISO
mix in `lastActive` (CLAUDE.md, email lifecycle).

## `company_ask_split`

The company ask (2026-09-25, ledger "one question after the first solve").
Population: people with a `company_ask_assigned` row since the flip, by
`arm`. People by aid; internal accounts out; exclude the localhost preview
aids `0da741eb852fc963…` and `f2777777777777777…`, and the production walk
aids `a2a2…` (readiness walk 2026-12-08: `a2a21208…0` to `…4`, all before
any flip; one more pre-flip row, `7aa1339b…` on 2026-09-25, is the
founder's walk — `created_at >= :flip` drops both).

- **Answer rate (ask arm):** people with `intake_answered` (step `company`,
  surface `post_solve`) over people with `intake_shown` (same step/surface).
  Split `value`: a company vs `undecided`. By `askNumber` (1 = first solve,
  2 = third solve). Ignored = shown − answered − `intake_skipped`.
- **Guardrail (both arms):** share of assigned people with a
  `challenge_solved` whose `solvedCount >= 2` within 24 h of assignment.
  Ask arm must not trail control by more than 3 points.
- **first_solve_10m:** read overall as usual (the ask comes after the first
  solve, so the test cannot move it; the founder asked for it anyway).
- **Payoff:** `company_ask_payoff_clicked` by `to` (plan | interview) over
  people who named a company.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$)'
    and created_at >= :flip
),
arm as (select distinct on (pid) pid, m->>'arm' arm, created_at ta from ev where event = 'company_ask_assigned'
        and pid not like '0da741eb852fc963%' and pid not like 'f2777777777777777%' and pid not like 'a2a2%' order by pid, created_at),
shown as (select distinct pid from ev where event = 'intake_shown' and m->>'step' = 'company'),
answered as (select distinct on (pid) pid, m->>'value' v from ev where event = 'intake_answered' and m->>'step' = 'company' order by pid, created_at),
second as (select distinct e.pid from ev e join arm a using (pid) where e.event = 'challenge_solved'
           and (e.m->>'solvedCount')::int >= 2 and e.created_at <= a.ta + interval '24 hours')
select a.arm,
  count(*) assigned,
  count(s.pid) shown,
  count(an.pid) answered,
  count(an.pid) filter (where an.v <> 'undecided') named_company,
  round(100.0 * count(sec.pid) / nullif(count(*), 0), 1) pct_second_solve_24h
from arm a
left join shown s using (pid)
left join answered an using (pid)
left join second sec using (pid)
group by a.arm;
```

## `interview_date_capture`

The interview date asked right after the company ask is answered with a
company (2026-11-24, ledger "the interview date, asked after a company is
named"). Defined BEFORE the code ships (fleet README rule 6b); the code is
a separate PR behind `intakeAfterFirstSolve`, so this reads nothing until
that flag flips. `:flip` = the deploy of the flip commit.

Population: people by `coalesce(aid, username)` with a
`company_ask_assigned` row since `:flip` with `arm = 'ask'`. Leave out
internal accounts, `metadata.bot`, the crawler window sizes and the
founder's walk guests listed in docs/agent/fleet/README.md rule 2, and the
localhost preview aids of `company_ask_split`.

- **Denominator — company answerers:** people in that population with an
  `intake_answered` row, `step = 'company'`, `surface = 'post_solve'`,
  `value <> 'undecided'`. "Not sure yet" and Skip are not in it: the date
  is only ever asked after a company.
- **Numerator — dates captured:** denominator people with an
  `interview_date_captured` row, `source = 'company_ask'`, carrying a
  `daysOut` (an integer 0–365). The event never carries the date itself.
- **Rate** = numerator / denominator.
- **Also report (not the rate):**
  - shown: `intake_shown`, `step = 'interview_date'`,
    `surface = 'post_solve'` (should equal the denominator minus people who
    already had a date on record — a gap is the wiring, check it first);
  - "No date yet": `interview_date_captured` with `none = true`;
  - skipped: `intake_skipped`, `step = 'interview_date'`;
  - ignored = shown − captured (either kind) − skipped;
  - `daysOut` buckets: 0–7, 8–30, 31–90, 91–365 (the 45-day line is the
    `deadlineOffer` copy's);
  - the payoff after the date: `company_ask_payoff_clicked` among
    denominator people, by whether they gave a date.
- **Not this metric:** dates written by the countdown card or the intake
  (`prep_target_set`, `intake_answered step 'date'`). This door only.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and created_at >= :flip
),
arm as (select distinct on (pid) pid from ev
        where event = 'company_ask_assigned' and m->>'arm' = 'ask'
          and coalesce(m->>'bot', 'false') <> 'true'
          and pid not like '0da741eb852fc963%' and pid not like 'f2777777777777777%'
        order by pid, created_at),
named as (select distinct e.pid from ev e join arm using (pid)
          where e.event = 'intake_answered' and e.m->>'step' = 'company'
            and e.m->>'surface' = 'post_solve' and e.m->>'value' <> 'undecided'),
shown as (select distinct pid from ev where event = 'intake_shown'
          and m->>'step' = 'interview_date' and m->>'surface' = 'post_solve'),
dated as (select distinct on (pid) pid, (m->>'daysOut')::int days_out from ev
          where event = 'interview_date_captured' and m->>'source' = 'company_ask'
            and m->>'daysOut' is not null order by pid, created_at),
nodate as (select distinct pid from ev where event = 'interview_date_captured'
           and m->>'source' = 'company_ask' and m->>'none' = 'true'),
skipped as (select distinct pid from ev where event = 'intake_skipped' and m->>'step' = 'interview_date')
select
  count(*) named_company,
  count(s.pid) shown,
  count(d.pid) dated,
  round(100.0 * count(d.pid) / nullif(count(*), 0), 1) pct_dated,
  count(nd.pid) no_date_yet,
  count(sk.pid) skipped,
  count(*) filter (where d.days_out between 0 and 7) d_0_7,
  count(*) filter (where d.days_out between 8 and 30) d_8_30,
  count(*) filter (where d.days_out between 31 and 90) d_31_90,
  count(*) filter (where d.days_out between 91 and 365) d_91_365
from named n
left join shown s using (pid)
left join dated d using (pid)
left join nodate nd using (pid)
left join skipped sk using (pid);
```
Apply the README's hand-dropped crawler rules to `arm` before reading;
they are not all stamped yet.

## `company_direct_split`

A company arrival opens question 1 (B5, 2026-11-22, ledger "a company arrival
opens question 1"). Population: people with a `company_direct_assigned` row
since the flip, by `arm` (`direct` | `list`). People by aid. Leave out
internal accounts, `metadata.bot`, and the crawler window sizes and
fingerprints listed at the top of docs/reads/funnel-2026-11-22.md. t0 = the
assignment row. It fires at the first cold company arrival, after the guest
has loaded.

- **Primary — first_solve_10m from assignment:** share with a
  `challenge_solved` within 10 minutes of t0.
- **Secondary — first run in 10 minutes:** share with a
  `challenge_first_run` within 10 minutes of t0. Do not read
  `open_to_first_run` here: the `direct` arm opens a challenge for everyone,
  so that ratio's denominator is moved by the arm.
- **Guardrails:**
  - share reaching 3 distinct solves within 24 h;
  - people with `pro_plan_clicked`, and trial-or-paid (`stripe_webhook` by
    username) within 14 days, as counts.
- **Check the arm did what it says:** in `direct`, `challenge_opened` with
  `openedFrom = 'company_direct'` within 1 minute of t0 for nearly
  everyone. The exception is a person whose set had nothing open
  (`nextId` null).

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$)'
    and created_at >= :flip
),
arm as (select distinct on (pid) pid, m->>'arm' arm, m->>'company' company, created_at t0
        from ev where event = 'company_direct_assigned' and coalesce(m->>'bot','false') <> 'true'
        order by pid, created_at),
solves as (select e.pid, e.created_at, row_number() over (partition by e.pid order by e.created_at) n
           from ev e where e.event = 'challenge_solved')
select a.arm,
  count(*) assigned,
  round(100.0 * avg((exists (select 1 from solves s where s.pid = a.pid and s.n = 1 and s.created_at <= a.t0 + interval '10 minutes'))::int), 1) pct_solve_10m,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_first_run' and e.created_at between a.t0 and a.t0 + interval '10 minutes'))::int), 1) pct_run_10m,
  round(100.0 * avg((exists (select 1 from solves s where s.pid = a.pid and s.n = 3 and s.created_at <= a.t0 + interval '24 hours'))::int), 1) pct_three_24h,
  count(*) filter (where exists (select 1 from ev e where e.pid = a.pid and e.event = 'pro_plan_clicked' and e.created_at <= a.t0 + interval '14 days')) plan_clickers,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_opened' and e.m->>'openedFrom' = 'company_direct' and e.created_at <= a.t0 + interval '1 minute'))::int), 1) pct_direct_open
from arm a
group by a.arm;
```

## `runnable_starter_split`

A runnable starter in the editor, desktop A/B (`runnableStarter`, builder
2026-11-26; ledger "a runnable starter in the editor"). Defined before the
code ships (fleet README rule 6b). Evidence:
`docs/reads/open-without-run-2026-11-25.md` §1, §4.

- **Population:** people with a `runnable_starter_assigned` row since the
  flip, by `arm` (`starter` | `control`), one row per person (the first,
  by `created_at`). The row fires once per browser, at the person's first
  challenge open that would show an empty editor (no solve yet, no saved
  draft, not #91, not a Debug item, the challenge's solution is not the
  starter itself) on a desktop screen (`innerWidth` ≥ 1024 and a fine
  pointer). Its metadata carries `challengeId` and `viewport`. People by
  `coalesce(((metadata #>> '{}')::jsonb)->>'aid', username)`. Filters: the
  fleet README step 2 bot / internal / walk exclusions. Keep only rows whose
  `viewport` starts `desktop:`.
- t0 = the assignment row.
- **Primary — ran:** share with a `challenge_first_run` for the assigned
  `challengeId` at or after t0, any `via`. `via` is `run` | `submit` |
  `starter`: `starter` is a run of the untouched starter, in either arm
  (control: Run on the empty editor runs the grey placeholder's query;
  `starter` arm: Run on the starter text as placed). From the code PR on,
  `challenge_first_run` also carries `starterArm` (the person's arm, null
  when not in the test). Report the `via` split per arm beside the rate.
- **Secondary — ran within 10 minutes:** the same, `created_at` ≤ t0 + 10
  min (the A05 read's 10-minute cut, §5).
- **Guardrails:**
  - **first solve in the session:** share with a `challenge_solved` (any
    challenge) within 30 minutes of t0. The app has no session id; 30
    minutes after the assignment open is the session proxy. Also report
    within 24 h.
  - **`open_to_first_run` on the challenges after:** of the person's
    `challenge_opened` rows after t0 on other challenges (person-challenge
    pairs), the share with a `challenge_first_run` for the same pair. The
    starter arm must not teach people to wait for a prefilled editor.
  - **untouched-starter submits:** people whose `challenge_first_run` on
    the assigned challenge has `via = 'submit'` and `starterUntouched =
    true` (a field the code PR adds), by arm, as a count. The untouched
    starter graded wrong is a wrong answer the person did not write.
- **Report n per arm**, always. **Split 2×2 by `companyDirectOpen`'s arm:**
  join each person's `company_direct_assigned.arm` (`direct` | `list`, or
  `none` when the person never arrived from a company page) and show the
  arm rates inside each column; never pool across a flip date of either
  test. When `runSubmitNudge` flips, split the guardrails by its arm the
  same way.
- **Read the 11-22 starter claims inside `control` only.** The 12-20 reads
  of "Run on an empty editor runs the starter" and the deep-link swap
  change the same starter; the `starter` arm replaces it.
- **Sample:** baseline 59% (desktop, `open_to_first_run`, 263 / 449, 28 d
  to 2026-11-23); ~110 desktop first-contact openers a week, ~55 per arm.
  +15 points needs ~160 per arm (≈ 3 weeks, **interim read 2026-12-17**);
  +10 points needs ~360 per arm (≈ 6.5 weeks, **final read 2027-01-07**),
  two-sided α 0.05, power 0.8. The interim read is for harm only.
- **Falsification, written before data:** at the final read, if the
  `starter` arm's ran-rate is not ≥ `control` + 5 points, **or** its first
  solve in the session is below `control`'s, the flag goes off. At the
  interim read, `starter` ≥ 10 points below `control` on first solve in
  the session → off the same day.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and created_at >= :flip
),
arm as (select distinct on (pid) pid, m->>'arm' arm, (m->>'challengeId')::int cid, created_at t0
        from ev where event = 'runnable_starter_assigned' and coalesce(m->>'bot','false') <> 'true'
          and m->>'viewport' like 'desktop:%'
        order by pid, created_at),
cd as (select distinct on (pid) pid, m->>'arm' cd_arm from ev
       where event = 'company_direct_assigned' order by pid, created_at)
select a.arm, coalesce(cd.cd_arm, 'none') company_direct,
  count(*) n,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_first_run'
    and (e.m->>'challengeId')::int = a.cid and e.created_at >= a.t0))::int), 1) pct_ran,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_first_run'
    and (e.m->>'challengeId')::int = a.cid and e.created_at between a.t0 and a.t0 + interval '10 minutes'))::int), 1) pct_ran_10m,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_solved'
    and e.created_at between a.t0 and a.t0 + interval '30 minutes'))::int), 1) pct_solve_session,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_solved'
    and e.created_at between a.t0 and a.t0 + interval '24 hours'))::int), 1) pct_solve_24h
from arm a left join cd on cd.pid = a.pid
group by rollup (a.arm, coalesce(cd.cd_arm, 'none'))
order by 1, 2;
```

## `first_run_banner_run_split`

The first challenge's banner runs the query, desktop A/B
(`firstRunBannerRun`, builder 2026-12-07; ledger "the first challenge's
banner runs the query"). Defined before the code ships (fleet README rule
6b), in the same PR as its event.

- **Population:** people with a `first_run_banner_run_assigned` row since
  the flip, by `arm` (`run` | `control`), one row per person (the first, by
  `created_at`). The row fires once per browser, at the first open of #91
  that places the prefilled query (no solve yet, no saved draft) on a
  desktop screen (`innerWidth` ≥ 1024 and a fine pointer), only while the
  first-run banner renders for that open (`showFirstRunSimpleShell &&
  !pathUi.active`, decided on the render after the open), #91 has not
  already run in the same page session, and no built tournament challenger
  supersedes today's first screen. Metadata:
  `challengeId` (always 91), `viewport`, `test`. People by
  `coalesce(((metadata #>> '{}')::jsonb)->>'aid', username)`. Filters: the
  fleet README step 2 bot / internal / walk exclusions (the
  `scripts/scorecard-weekly.sql` base block); keep only `viewport` starting
  `desktop:`.
- t0 = the assignment row.
- **Primary — ran within 10 minutes:** share with a `challenge_first_run`
  for challenge 91 at or before t0 + 10 min, any `via`. From the code PR,
  `challenge_first_run` carries `bannerRunArm` while the flag is on and the
  person holds an arm (absent otherwise — the flag-off row is unchanged).
- **Secondary — ran at all** (any time after t0), and the press count:
  people with `first_run_banner_run_clicked` (the `run` arm's button; it
  calls the same handler as Run, so every press is a run).
- **Guardrails:**
  - **first solve within 30 minutes of t0** (any challenge). On #91 nearly
    every runner solves (baseline below), so a lift in runs should carry into
    solves; a run lift with a solve drop means the output, not the Run
    button, is the problem.
  - `first_run_start_writing` in `control` (today's button), as a count.
- **Report n per arm**, always, and **split 2×2** by the person's
  `first_screen_assigned` arm (the door into #91), and by tournament arm
  (`tArm`) once `firstSessionTournament` is on. `runnableStarter` and
  `companyDirectOpen` never assign at a #91 open; report how many people
  hold an arm of either (they meet those tests on later opens) and read
  their guardrails with this arm split out.
- **Baseline (measured 2026-12-07, 30 days to 12-06):** human people whose
  first app open was in the window, their first challenge open in the first
  2 h being #91 on a desktop screen: **233; ran ≤ 10 min 105 (45.1%); ran
  in the session 113 (48.5%); first solve ≤ 30 min 104 (44.6%)**. 22 pressed
  "Start writing →" (16 of them ran). About 56 a week, ~28 per arm before
  the tournament; fewer after it, when only arm A and non-enrolled people
  can enter.
- **Sample:** +15 points (45 → 60) needs ~170 per arm, two-sided α 0.05,
  power 0.8. ~28 per arm a week at today's rate (before the banner
  condition and the tournament, both of which lower it) → ~6 weeks.
- **When to read (revised 2026-12-07 on the review of #601, before data):**
  - **Primary read** when both arms hold ~170 assigned, or at flip + 56
    days, whichever is first. **Keep** only if the 95% interval for
    (`run` − `control`) on ran-#91-≤-10-min lies entirely above 0; else off.
  - **Cap:** flip + 56 days with either arm under 170 → UNREADABLE, flag
    off, no extension.
  - **One interim harm look**, when both arms first reach 60: if the 95%
    upper bound of (`run` − `control`) on first solve ≤ 30 min is below −5
    points → off the same day. No other outcome look before the primary
    read (no continuous peeking). Assignment counts (arm balance, rows
    still arriving) may be checked any time; they are not outcomes.
- **Other tests:** `runnableStarter` never assigns at a #91 open (it skips
  #91), so the two never share an open. Its reads are split by
  `bannerRunArm` (on `challenge_first_run`) from this flag's flip
  (orchestrator decision 2026-12-07, in the flag-queue row).

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and created_at >= :flip
),
arm as (select distinct on (pid) pid, m->>'arm' arm, created_at t0
        from ev where event = 'first_run_banner_run_assigned' and coalesce(m->>'bot','false') <> 'true'
          and m->>'viewport' like 'desktop:%' and pid not like 'a2a2%'
        order by pid, created_at),
fs as (select distinct on (pid) pid, m->>'arm' fs_arm from ev
       where event = 'first_screen_assigned' order by pid, created_at)
select a.arm, coalesce(fs.fs_arm, 'none') first_screen,
  count(*) n,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_first_run'
    and e.m->>'challengeId' = '91' and e.created_at between a.t0 and a.t0 + interval '10 minutes'))::int), 1) pct_ran_10m,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_first_run'
    and e.m->>'challengeId' = '91' and e.created_at >= a.t0))::int), 1) pct_ran,
  round(100.0 * avg((exists (select 1 from ev e where e.pid = a.pid and e.event = 'challenge_solved'
    and e.created_at between a.t0 and a.t0 + interval '30 minutes'))::int), 1) pct_solve_30m,
  count(*) filter (where exists (select 1 from ev e where e.pid = a.pid and e.event = 'first_run_banner_run_clicked')) pressed_run,
  count(*) filter (where exists (select 1 from ev e where e.pid = a.pid and e.event = 'first_run_start_writing')) pressed_start_writing
from arm a left join fs on fs.pid = a.pid
group by rollup (a.arm, coalesce(fs.fs_arm, 'none'))
order by 1, 2;
```

The `ev` filter above is the short form. Before quoting a number, run the
read through the `scripts/scorecard-weekly.sql` base block (join `person`
where `excl is null`), as the baseline was.

## `pattern_to_checkout`

SQL trap page → paid, end to end (2026-09-25). People by `aid` (the landing
script and the app stamp the same one); internal accounts and localhost out
(analytics are muted on localhost, so the preview writes nothing).

1. **Clicked the mock link on a trap page** — `cta_pattern_mock`
   (`reason='landing'`), `m.page` = the trap page slug, `m.href` carries
   `src=pattern-<slug>`.
2. **Saw the price with the trap as context** — `pro_modal_shown` with
   `reason='pattern_mock'` and `patternSlug`. (A Pro visitor skips this: the
   mock opens — `interview_started` with `interviewId`.)
3. **Chose a plan** — `pro_plan_clicked` with `modalReason='pattern_mock'`
   and `patternSlug`.
4. **Went to Stripe** — `pro_checkout_clicked` with the same two fields.
5. **Paid** — `stripe_webhook` `pro_purchase_completed`, joined by
   **username** (the webhook row has no aid — shared traps), within 24 h of
   step 4.

The founder's names map as: `pattern_link_clicked` (the app's mock → trap
page link, the other direction) is not this funnel's step 1; the entry click
is `cta_pattern_mock`. "pricing_modal_open" = `pro_modal_shown`,
"checkout_started" = `pro_checkout_clicked`. Split every step by
`patternSlug`. Before 2026-09-25 `pro_plan_clicked` / `pro_checkout_clicked`
carried neither `modalReason` nor `patternSlug`; read the funnel from that
date.

## `interview_cohort_funnel`

The Friday table's first block (founder's frame, 2026-09-17: SQL Quest is
interview preparation for people who are job-hunting). Added 2026-10-02 with
the first Friday read that was written (docs/reads/weekly-funnel-2026-10-02.md).
People by `aid`, internal accounts and the crawlers out, two windows (last 7
days, the previous 7).

**Cohort:** a person who, inside the window, has any of — `intent_captured` or
`intake_answered` with intent `interview` / `job_ready`; an
`intake_completed` with `hasDate=true`; a `prep_target_set`; an `app_opened`
whose `arrivalSrc` starts `company:`.

Nine rows, in order: (1) cohort people; (2) with a date (`intake_completed
hasDate=true`, or `prep_target_set` with `daysOut`); (3) with a company named
(`company` on any of the cohort events, or the `company:` arrival);
(4) `interview_tab_viewed`; (5) saw the plan (`prep_readiness_shown` or
`prep_plan_viewed`); (6) `prep_plan_item_opened`; (7) met a Pro item —
`content_lock_reached` with `surface` interview / challenge_quota /
challenge_set, or `pro_modal_shown` with reason milestone_solves / free_quota
/ coach_path / coach_mock; (8) `pro_plan_clicked` or `pro_checkout_clicked`;
(9) paid (`stripe_webhook`, joined by username). Three rates: cohort → with a
date; with a date → opened a plan item; met a Pro item → clicked. The same
nine rows for everyone NOT in the cohort as one comparison column.

Traps (first read, 2026-10-02):

- **Rows 2, 5 and 6 are 0 by construction while `onboardingIntake`,
  `goalMeasure`, `interviewCountdown` and `interviewFirst` are off** — none of
  `intake_*`, `prep_target_set`, `prep_readiness_shown`, `prep_plan_viewed`,
  `prep_plan_item_opened` has ever written a row. The Interview tab's own list
  writes `plan_item_started`, which is a different event and is not row 6.
- **The cohort is window-bound, the person is not.** Intent is captured once;
  a person whose `intent_captured` fell before the window sits in the
  comparison column even though every later event of theirs carries
  `intent: interview`. The 09-19 payer was counted outside the cohort for
  exactly that reason.
- The webhook's purchase row has no `aid`; a payer who used two browsers is
  two people by `aid` and one by username. Count row 9 by username.
- 09-30 16:48 → 20:22 UTC: ~1,340 "people" with tz `UTC`, viewport
  `desktop:1280x720` and `landingSrc='search:google'` opened the app through
  the topic and company pages' deep links and wrote `intent_captured
  {source: link}`, `first_challenge_started` and `content_lock_reached`. The
  `first_solve_10m` crawler filter requires an EMPTY `landingSrc` and does
  not catch them; drop people whose every row is tz `UTC` and who never
  solved (the rule docs/reads/regional-demand-2026-10-01.md used).

## `gsc_page_clicks`

Google clicks, impressions and average position for ONE page, read from
`gsc_daily` (the Search Console pipeline, `scripts/gsc/fetch.mjs`). Registered
2026-11-22 for /sql-rollup-interview-questions/; the snippet claims before it
read the same slice without a named metric.

```sql
-- the page as a whole: the [date, page] slice (query IS NULL)
select sum(clicks) clicks, sum(impressions) impressions,
       round(sum(position * impressions) / nullif(sum(impressions), 0), 1) position
from gsc_daily
where query is null and page = 'https://sqlquest.app/<slug>/'
  and date between :start and :start + 27;
-- per query on the page: the [date, query, page] slice
select query, sum(clicks), sum(impressions) from gsc_daily
where query is not null and page = 'https://sqlquest.app/<slug>/'
  and date between :start and :start + 27 group by 1 order by 3 desc;
```

- **The window starts when Google starts showing the page**, not on the ship
  date: `:start` is the first date the page slice has an impression (or the
  date URL Inspection reports it indexed, if the founder recorded one). Ship
  date + 28 days on a page Google found two weeks late reads two weeks of data.
- **Never add the slices together.** The page slice, the query slice and the
  query×page slice each count the same clicks once (CLAUDE.md, Search Console
  data pipeline). The query×page slice also omits anonymised queries, so its
  sum is BELOW the page slice — read the page slice for the total.
- Search Console lags about two days; the last two dates in the table can
  still grow. Read with a window ending at least three days before the read.
- Position is impression-weighted (the query above), never a plain average of
  daily positions.

## `case_round_funnel`

The Metrics & Case Round's funnel (`metrics-case-round`), from the first time
a person opens it to money (2026-11-22; named `content_funnel` in the PR
until 2026-11-25, renamed because main's `content_funnel` above is the
per-landing-page funnel). People by `aid` (the landing script and the app
stamp the same one); internal accounts out (shared filters). Scope every
step to the set:

1. **Entered** — `interview_started` with
   `interviewId = 'metrics-case-round'`. Split by `preview` (true: a free
   person on the free questions; false: Pro, the whole set) and by door:
   `cta_case_round` (`reason='landing'`, `m.page` = the company page) before
   it within 30 minutes is the page door; none is the in-app door (the
   Interview tab).
2. **Finished the free part** — `interview_completed` with the same
   `interviewId` and `questions` = the mock's `freeQuestionCount` (3 on
   2026-11-25).
3. **Saw the ask** — `pro_modal_shown` with `reason = 'case_round'`, fired
   when the free run ends. A page link to this set opens the free run, so it
   never produces a `mock_link` row.
4. **Went to Stripe** — `pro_checkout_clicked` with `modalReason =
   'case_round'`.
5. **Trial or paid** — `pro_trial_started` or `pro_purchase_completed`
   (`reason='stripe_webhook'`), joined by **username** (the webhook row has
   no aid) within 24 h of step 4.

```sql
-- step 1, people per door, the window :start .. :start + 27
with e as (
  select distinct aid, ((metadata #>> '{}')::jsonb)->>'preview' as preview
  from pro_events
  where event = 'interview_started'
    and ((metadata #>> '{}')::jsonb)->>'interviewId' = 'metrics-case-round'
    and created_at >= :start and created_at < :start + 28
)
select preview, count(*) from e group by 1;
-- step 3
select count(distinct aid) from pro_events
where event = 'pro_modal_shown'
  and ((metadata #>> '{}')::jsonb)->>'reason' = 'case_round'
  and created_at >= :start and created_at < :start + 28;
```

- Born 2026-11-22 (this PR). Before it, no `case_round` row exists; the
  comparison for step 3 → 5 is `reason = 'interview_locked'` over the same
  window.
- Small n: read people, never rates, below 20 entries.

## `gsc_ai_queries`

Google clicks, impressions and impression-weighted position for every search
query that contains the word "ai", site-wide. Registered 2026-11-25 (C2/G1),
before the change it judges, for the ledger claim on /sql-for-the-ai-era/ and
/blog/validate-ai-generated-sql/. It is the query half of that claim; the page
half is `gsc_page_clicks` on the two URLs.

```sql
-- the [date, query] slice only (page IS NULL); "ai" as a whole word
select sum(clicks) clicks, sum(impressions) impressions,
       round(sum(position * impressions) / nullif(sum(impressions), 0), 1) position,
       count(distinct query) queries
from gsc_daily
where query is not null and page is null
  and query ~* '\mai\M'
  and date between :start and :start + 27;
-- which pages carry them: the [date, query, page] slice, for context only
select page, sum(clicks), sum(impressions) from gsc_daily
where query is not null and page is not null and query ~* '\mai\M'
  and date between :start and :start + 27 group by 1 order by 3 desc;
```

- **Whole word.** `\mai\M` matches "ai", "ai-generated" and "ai engineer", and
  not "mail", "chain", "maintain" or "detail". Never `ilike '%ai%'`.
- **Never add the slices together** (as in `gsc_page_clicks`). The query
  slice is the total; the query×page slice omits anonymised queries.
- **Chat-turn queries count.** Long, conversational queries ("how to govern
  ai-generated sql before it reaches production") are assistants grounding on
  a page (G1). They are in the total on purpose: being the page an assistant
  reads is the point, even when Google shows no click.
- Baseline, 28 days 2026-10-25 → 2026-11-21 (read 2026-11-25): 247
  impressions, 1 click, position 3.4.
- Search Console lags about two days: end the window at least three days
  before the read.

## `topic_funnel`

C6's metric (2026-11-22). Per SQL topic: of the people who arrived through
that topic's doors, how many solved one of the topic's questions within 7
days. A topic is a slug (`dml`, `ddl`, `set-operations`, …) with two parts
written down in its research read (`docs/reads/topic-<slug>-<date>.md`):
its **doors** (the `src` values its guide, hub and question cards carry:
`topic-<slug>`, `challenges-<slug>`, `question-<question slug>`) and its
**question set** (challenge ids).

The door is `arrivalSrc` on the person's first `app_opened` (first touch, as
in `door_solve_rate`). A person counts once per topic.

```sql
-- :doors  = the topic's src values, e.g. ARRAY['topic-dml','challenges-dml']
-- :ids    = the topic's question set as text, e.g. ARRAY['325','326','327','328','329']
WITH ev AS (
  SELECT COALESCE(((metadata #>> '{}')::jsonb)->>'aid', username)  AS pid,
         event, created_at,
         ((metadata #>> '{}')::jsonb)->>'arrivalSrc'                AS door,
         ((metadata #>> '{}')::jsonb)->>'challengeId'               AS cid
  FROM pro_events
  WHERE event IN ('app_opened', 'challenge_solved')
    AND created_at >= :since AND created_at < :until
    AND <shared filters>
),
arrived AS (
  SELECT pid, min(created_at) AS at FROM ev
  WHERE event = 'app_opened' AND door = ANY(:doors)
  GROUP BY pid
),
solved AS (
  SELECT DISTINCT a.pid FROM arrived a
  JOIN ev s ON s.pid = a.pid AND s.event = 'challenge_solved'
   AND s.cid = ANY(:ids) AND s.created_at BETWEEN a.at AND a.at + interval '7 days'
)
SELECT (SELECT count(*) FROM arrived) AS arrived,
       (SELECT count(*) FROM solved)  AS solved_one,
       round(100.0 * (SELECT count(*) FROM solved) / NULLIF((SELECT count(*) FROM arrived), 0), 0) AS pct;
```

Read beside it: `challenge_solve_through` per question in the set (any door),
against the median of its difficulty band. Under 20 arrivals a topic is
`UNREADABLE`. Bot traffic: apply the rendering-crawler filter (shared
traps); a topic door is exactly the `?challenge=…&src=…` link shape those
crawlers followed.

## `feedback_capture`

The asked feedback prompts (E2, 2026-11-22; `src/utils/feedback-prompts.js`)
and the widget, counted per person and per kind. Registered with flags
`exitReasonAsk`, `stuckAsk`, `day2Ask`.

- **shown** — people with `feedback_prompt_shown {kind, trigger}`.
- **answered** — people with `feedback_submitted` whose `kind` is the same
  (from 2026-11-22 every `feedback_submitted` carries `kind`; the widget is
  `open`). Rate = answered ÷ shown, per kind. `feedback_prompt_skipped` is
  the explicit no; a prompt neither answered nor skipped was walked past.
- **reasons** — rows in `public.feedback` with `context->>'kind'` = the kind
  in the window (the text itself is read in the daily read, never averaged).

```sql
-- per kind, the window [:from, :to)
with ev as (
  select coalesce(aid, username) who, event,
         (metadata #>> '{}')::jsonb ->> 'kind' kind
  from pro_events
  where event in ('feedback_prompt_shown', 'feedback_submitted', 'feedback_prompt_skipped')
    and created_at >= :from and created_at < :to
)
select kind,
       count(distinct who) filter (where event = 'feedback_prompt_shown')   shown,
       count(distinct who) filter (where event = 'feedback_submitted')      answered,
       count(distinct who) filter (where event = 'feedback_prompt_skipped') skipped
from ev group by kind order by kind;

select context->>'kind' kind, context->>'trigger' trig, count(*)
from feedback where created_at >= :from and created_at < :to group by 1, 2;
```

- Apply the fleet's bot and internal-account filters (fleet README, Data).
- `exit_reason` answers are one tap, `stuck` / `day2` are typed: compare each
  kind to its own target, never a pooled rate.
- **Before the fix (2026-11-23 → the deploy of `fix/exit-reason-once`), count
  answers by distinct people**, never by `feedback_submitted` rows or
  `feedback` rows. Until then the card was not cleared after an answer: it
  re-mounted after every Pro modal close and asked again with no new
  `feedback_prompt_shown`, so one person wrote three exit rows to one shown
  (docs/reads/funnel-2026-11-24.md §1) and rows ÷ shown read above 100%.
  From the deploy, an answer or a skip ends `exit_reason` in that browser
  (`sqlquest_fbp_exit_done_at`) and one show records at most one answer, for
  all three kinds.
- `context.themeHint` is a guess for the one-tap rows; the theme that counts
  is the one the daily read assigns.
- Rows written while the 20260907 quote-consent migration is unapplied still
  land (PostgREST drops unknown keys); `context` is jsonb and was always there.
## `feedback_context`

The 💬 widget's challenge context and its tutor redirect (E2, IR-2,
2026-11-23; `src/utils/feedback-context.js`, flag `feedbackContext`).
Registered with the ledger claim "a feedback row says which challenge".

- **context share** — `feedback_submitted` rows with `kind='open'` and
  `screen='quests'` that carry `challengeId`, over all such rows. The event
  carries the id and `diagnosisKind`, never the query; the query is in
  `public.feedback.context->>'lastQuery'` (anon cannot read it back).
- **redirect rate** — people with `feedback_tutor_redirect` ÷ people with
  `feedback_opened {screen:'quests'}`. `helpWasOpen` says whether Help was
  already open (the link then only scrolls).

```sql
-- the window [:from, :to)
with ev as (
  select coalesce(aid, username) who, event, (metadata #>> '{}')::jsonb m
  from pro_events
  where event in ('feedback_opened', 'feedback_submitted', 'feedback_tutor_redirect')
    and created_at >= :from and created_at < :to
)
select
  count(*) filter (where event = 'feedback_submitted' and m->>'kind' = 'open' and m->>'screen' = 'quests') sent_on_quests,
  count(*) filter (where event = 'feedback_submitted' and m->>'kind' = 'open' and m->>'screen' = 'quests' and m->>'challengeId' is not null) with_challenge,
  count(distinct who) filter (where event = 'feedback_opened' and m->>'screen' = 'quests') opened_on_quests,
  count(distinct who) filter (where event = 'feedback_tutor_redirect') took_tutor
from ev;

select created_at, context->>'challengeId' cid, context->>'diagnosisKind' dx,
       context->>'queryTruncated' cut, message
from feedback where created_at >= :from and created_at < :to
  and coalesce(context->>'kind', 'open') = 'open' order by created_at desc;
```

- Apply the fleet's bot and internal-account filters (fleet README, Data).
- `screen='quests'` also covers the other Practice sub-tabs (exercises,
  speed run), where no challenge id is expected; a missing id there is not a
  failure.
- n is tiny: read the verbatims, never a rate on fewer than 10 rows.

- **Kind `purchase_reason`** (registered 2026-11-24, before flag
  `purchaseReasonAsk` ships in #241; rule 6b). Shown → answered is the same
  per-person count as the other kinds, `kind = 'purchase_reason'`; the
  window starts at the deploy of #241, never earlier (the kind did not
  exist). Two extra rules:
  - **Denominator check, the arm is broken:** every person in
    `feedback_prompt_shown {kind: 'purchase_reason'}` must have a
    `pro_purchase_completed` or `pro_trial_started` row (client or
    `stripe_webhook`) on the same UTC day or the day before. One person
    without one is a bug, not a data point — report it by name and read
    nothing else.
  - **Answers** are the one-tap ids (`interview_soon`, `company_sets`, `tutor`,
    `mock_interviews`, `other`) in `feedback.context->>'answer'` plus the optional
    line. With a handful of buyers a month, list them per person; never a
    share on fewer than 5 shown.

```sql
-- purchase_reason: people shown with no purchase or trial start that day
-- or the day before (expected: zero rows)
with shown as (
  select distinct coalesce(aid, username) who, username, created_at::date d
  from pro_events
  where event = 'feedback_prompt_shown'
    and (metadata #>> '{}')::jsonb ->> 'kind' = 'purchase_reason'
    and created_at >= :from and created_at < :to
)
select s.* from shown s
where not exists (
  select 1 from pro_events p
  where p.event in ('pro_purchase_completed', 'pro_trial_started')
    and (coalesce(p.aid, p.username) = s.who or p.username = s.username)
    and p.created_at::date between s.d - 1 and s.d
);
```

## `feedback_reply_hint`

Whether the 💬 widget's reply line gets question-askers to leave an email
(registered 2026-11-24, before the reply expectation ships in #241; rule
6b). The widget then shows "Want a reply? Add your email above." under a
question-like message with no email, and, after a send with an email,
"Thanks — we read every message. Any reply goes to the email you left."

- **Question-like** = `looksLikeQuestion` in `src/utils/feedback-reply.js`
  (a "?", or a message opening with how / why / what / nasıl / nasil /
  neden). From the deploy of #241, `feedback.context->>'questionLike'` and
  `feedback_submitted.questionLike` carry it; for rows before, apply the
  same rule to `feedback.message` by hand (the baseline did).
- **with_email** = question-like widget rows (`context->>'kind'` = `open`,
  or null before 2026-11-22) whose `contact` holds an email
  (`hasReplyEmail`: `^[^\s@]+@[^\s@]+\.[^\s@]+$`). Read from
  `public.feedback`, not from `gaveContact` on the event, which is true for
  any contact text.
- **Rate** = with_email ÷ question-like rows, per person (one row per
  sender per day). `replyHintShown` splits it: of the senders who saw the
  hint while typing, how many then added an email before Send — a row with
  `questionLike = true`, `replyHintShown = false` and an email is one who
  added it (the hint is computed at Send).
- **Baseline** (2026-11-23, internal accounts excluded, since 2026-07-01):
  8 widget rows, 1 question-like, 0 of them with an email.

```sql
select date_trunc('week', created_at) wk,
       count(*) filter (where (context->>'questionLike')::boolean)       question_like,
       count(*) filter (where (context->>'questionLike')::boolean
                         and contact ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$')    with_email,
       count(*) filter (where (context->>'replyHintShown')::boolean)     hint_at_send
from feedback
where coalesce(context->>'kind', 'open') = 'open'
  and created_at >= :from and created_at < :to
group by 1 order by 1;
```

- Apply the fleet's bot and internal-account filters (fleet README, Data).
- n is tiny (1 question-like row in five months): report counts and read
  the verbatims; never a rate on fewer than 5 question-like rows.
- The reply line itself promises nothing (A1 REVISE on #241): what it
  is judged by is whether an email arrives with the question, not whether
  a reply went out — that is `feedback_loop.reply_sent`.

## `feedback_loop`

What happens to a message after it arrives (registered 2026-11-23,
`docs/plans/feedback-system-2026-11-23.md`). `feedback_capture` counts what
comes in; this counts whether anyone answered. The 69-day unread security
report is the failure it exists to catch.

- **read_24h**: the share of new `feedback` rows (every kind) that E1 read
  within 24 hours of `created_at`. Source: the laptop's E1 log
  (`~/.claude/sqlquest-cs-log.json`, `read_at` per row id). Target 100%.
- **reply_drafted_24h**: the share of rows with `contact` that have a reply
  draft within 24 hours. Same log, `drafted_at`.
- **reply_sent**: the share of those drafts the founder sent. Gmail `in:sent`
  to the contact after `drafted_at`, logged as `sent_at`. This is the founder's
  number; the agents cannot move it.
- **security_same_day**: security- or abuse-flagged rows that reached the
  founder report on the same day ÷ such rows. Target 100%, every time.
- **closed_loop**: `FB-…` BACKLOG items that shipped and whose reporter (with
  contact) got a "you asked, it's live" draft ÷ shipped `FB-…` items.

Read weekly by B2 (Fridays). n is tiny: report counts, never only rates.
The log stays on the laptop because it holds contacts; the weekly read
reports only counts.

## `uiux_findings`

Critical + major findings in one full run of the UI/UX audit (`npm run uiux`,
`scripts/smoke/uiux-audit.mjs`; A4, `docs/agent/fleet/A4-uiux.md`).
Registered 2026-11-22. Not a people-metric: it counts layout defects on the
built site, so it needs no bot filter and no Supabase read.

```
npm run build && npx serve public -l 4321
npm run uiux -- --base http://localhost:4321 --repo-report
# findings.json → .totals.critical + .totals.major
```

- **One run** = every sitemap page (`/questions/` sampled to 5) + the 13 app
  screens in `appScenarios()`, × 6 viewports × 2 themes (1,596 runs on
  2026-11-22). A finding is deduplicated per page × viewport × theme ×
  selector; selectors are signatures, so one CSS rule broken on 60 pages is
  ~60–700 findings, not one. Read the trend and the critical count; never
  compare a run whose surface list changed (a new page adds its own findings)
  without saying so.
- **Critical** = U1 U2 U7 U8 (sideways scroll, a control off screen or cut
  off, a primary button covered, a modal's primary unreachable on 375×667).
  The target for critical is 0, always.
- Run it against a local build of the commit being read, never against a
  preview with different flags. The quota-wall and first-screen arms are
  pinned by the harness, so A/B tosses do not move it.
- Baseline 2026-11-22 (main at 523aa1d): critical **56**, major **20,506**
  → `uiux_findings` **20,562**. With the six fix PRs (#143–#147, #149) merged
  on a scratch branch: critical 0, major 13,707.

### Per-engine split (`uiux_findings` by engine, registered 2026-11-22)

The daily run (`.github/workflows/uiux-daily.yml`) audits the browser ×
device matrix (`--matrix devices`, eight rows, `DEVICE_MATRIX`), and
`findings.json` carries `.engines` = critical / major / minor per engine.

```
npm run uiux -- --base http://localhost:4321 --matrix devices --repo-report
# findings.json → .engines.chromium and .engines.webkit, each critical + major
```

- `uiux_findings[chromium]` = critical + major on the four Chromium rows
  (Chrome 1366, Chrome 1920, Pixel 7, Galaxy S9+); `uiux_findings[webkit]` =
  the same on the four WebKit rows (Safari 1440, iPhone SE, iPhone 15 Pro,
  iPad Mini). Read the two as separate series: the rows differ (sizes,
  checks U15–U17 run on WebKit only), so the totals are not comparable to
  each other, only each to itself.
- **Never compare a device-matrix count with the viewport-matrix baseline
  above.** Different rows, different checks (U13–U18 exist only from this
  date). The 20,562 baseline stays the viewport series.
- A row that did not run (`.skipped`, e.g. WebKit not installed) makes that
  engine's number **UNREADABLE** for the run, never zero.
- These are engine emulations, not devices (A4-uiux.md, "The honest limit").
- Baseline 2026-11-22, Chromium rows only (WebKit not installable in the
  cloud session; its first number is the first daily Actions run), source at
  main 9b46fd7 without #143–#147/#149, 134 surfaces, 1,072 runs:
  **critical 228, major 13,654** → `uiux_findings[chromium]` **13,882**
  (minor 310). Critical: 222 on Galaxy S9+ (320 px), 6 on Pixel 7, 0 on the
  desktop rows. U13–U18: 0. Two false positives were corrected in the
  harness before this count, each with a fixture: U14 had flagged a
  bounded auto scroller, and U13 a `min-h-screen` shell stretched by its
  content (32 hits).
## `bing_crawled_share` / `linked_page_impressions`

Whether pages given internal links get crawled and shown (2026-11-22, C1).
Defined for the related-links pass (`scripts/build-related-links.mjs`, read
`docs/reads/internal-links-2026-11-22.md`), and reusable for any later
linking pass: fix the page set in the claim, never after.

**`bing_crawled_share`**: of a fixed set of URLs, the share whose
`bing_url_status.last_crawled` is on or after the deploy date. The inspector
walks the sitemap stalest-first, 150 URLs a day, so read it no earlier than
four days after the deploy and use the row's `checked_at` to confirm it was
checked after the deploy. A URL with no row or a `checked_at` before the
deploy is **unknown**, not uncrawled: report it apart.

```sql
-- :set = the claim's URL list; :deploy = the merge's deploy date
select count(*) filter (where s.last_crawled >= :deploy)               as crawled_since,
       count(*) filter (where s.checked_at >= :deploy)                 as checked_since,
       count(*)                                                        as in_set,
       avg(s.anchor_count) filter (where s.checked_at >= :deploy)      as bing_anchor_count
from unnest(:set::text[]) u(url)
left join bing_url_status s on s.url = u.url;
```

`anchor_count` is Bing's own count of links it knows to the URL. Compare it
with the baseline row's value, never with our built-site count (Bing counts
external links too).

**`linked_page_impressions`**: Google impressions for the same set, from
`gsc_daily`'s **page slice only** (`query is null and page is not null`;
never summed with another slice), 28 days after the deploy against the 28
days before. Pages with zero impressions in both windows are counted, not
dropped: going from 0 to anything is the point.

Traps:
- `/weekly/` is re-rendered by `npm run build:weekly`, which changes its
  lastmod; a crawl after a weekly refresh is not evidence for the link.
- `/datalemur-karsilastirma/` is Turkish. Read Google's impressions for it
  without a country filter, and do not compare its clicks with the English
  pages'.
- Baselines are read on the laptop (the cloud session has no production
  data). A claim made from a cloud session states "baseline: laptop read"
  and the laptop writes it before the read date.

## `debug_pack_purchases`

The Debug pack (founder's decision 2026-11-23, PR #251; built in PR #253,
dark behind `debugPack`): the 12-item Debug set sold on its own, $9 once
(India $3), Pro includes it. Registered 2026-11-23, before any data, for the
ledger claim "the Debug pack". Read from the `debugPack` flip, never across
it; nothing before the flip can be a pack purchase.

**Numerator — pack purchases.** `pro_events` rows with
`event = 'debug_pack_purchased'` and `reason = 'stripe_webhook'` (the only
money truth), counted per **username**, once each (a redelivered event never
writes a second row — the webhook is idempotent on the session id; a
`debug_pack_duplicate` row is a second payment for the same thing and is
NOT a purchase). Subtract usernames with a later `debug_pack_refunded` row
whose `metadata->>'full' = 'true'`. Split by `metadata->>'region'`
(`default` | `IN`) and report `metadata->>'amount'` summed per region.

**Read beside it — Pro from a Debug lock.** People whose `pro_plan_clicked`
(`reason = 'activation_funnel'`) carries `metadata->>'modalReason' =
'debug_lock'` and `metadata->>'product'` absent (a Pro plan, not the pack),
then a `stripe_webhook` `pro_purchase_completed` or `pro_trial_started` for
the same **username** within 24 h of the click (the webhook row has no aid —
shared traps). The same count with `modalReason = 'free_quota'` is the
second series the cannibalisation rule reads.

**Funnel, for context (not the verdict).** Shown the card:
`pro_modal_shown` with `metadata->>'debugPackOffered' = 'true'` (people by
aid). Clicked it: `pro_plan_clicked` with `metadata->>'product' =
'debug_pack'`. Session made: `debug_pack_checkout_started`
(`reason = 'checkout_session'`); refused: `debug_pack_checkout_failed`
(`stage = 'debug_pack_unconfigured'` means a price secret is missing — a
setup bug, not a buyer). Expired: `debug_pack_checkout_expired`
(`stripe_webhook`).

**Verdict (28 days after the flip), from the ledger, written before data:**
- HIT: ≥ 3 pack purchases, and Pro purchases from `debug_lock` +
  `free_quota` not below the 30 days before the flip.
- MISS (withdraw the pack, Debug stays inside Pro): Pro purchases from
  `debug_lock` + `free_quota` together below the 30 days before the flip
  while pack purchases rise (#251's cannibalisation rule); or zero pack
  purchases with ≥ 20 people shown the card.
- FLAT: anything else — say so, do not round it to a hit.

Traps:
- Internal accounts (`isInternalAccount` patterns) and localhost are out;
  analytics are muted on localhost.
- `pro_checkout_clicked` rows with `product = 'debug_pack'` are pack clicks.
  Any Pro checkout-click series read after the flip must exclude them (the
  checkout-abandon sender already does).
- n will be small (about 52 real new people a week in late November), so
  read the rows, not a rate.

## `debug_hub_search`

The search half of the Debug hub `/sql-debugging-practice/` (PR #256, generated
only while `debugQuestions` is on). Registered 2026-11-23, before the page
exists, for the ledger claim in #256. Read from the `debugQuestions` flip,
never across it. Baseline 0.

**Google.** `gsc_daily`, the page slice only (`query IS NULL AND page =
'https://sqlquest.app/sql-debugging-practice/'`): sum impressions and clicks
over the 28 days after the flip. The query×page slice is read beside it for
WHICH queries (the primary cluster: sql debugging practice / exercises, fix
the sql query, find the bug, common sql mistakes interview, "what's wrong
with my query"), never added to the page slice. GSC lands 2–3 days late:
read on day 31.

**Bing.** `bing_stats` page slice for the same URL. Its rows are WEEKLY
buckets (a date is the seven days ending on it), so report whole weeks only
and never mix them with GSC days.

**Indexed.** GSC URL Inspection "Submitted and indexed", and on Bing either
a `bing_url_status` crawl after the flip or URL Inspection by hand.

**Cannibalisation guard.** `/blog/validate-ai-generated-sql/` page-slice GSC
impressions in the same 28 days against its prior 28 days.

**Product half (context, not the verdict).** `seo_page_funnel` for
`landing_view` rows on the page, and `/app/` arrivals with `src=seo-debug`.

**Verdict (from #256, written before data):**
- HIT: at least 300 GSC impressions and at least 5 clicks, and indexed on both engines.
- MISS, noindex through `src/data/seo-prune.json`: under 100 GSC
  impressions; or validate-ai-generated-sql down more than 30% on its prior
  28 days.
- Anything between: INCONCLUSIVE; read again at 56 days.

## `web_vitals`

Real-user page speed, measured with Google's `web-vitals` library (founder's
go 2026-11-24, "önerdiklerini kur ve kullan"). Registered 2026-11-24, before
the code (rule 6b; the code is the next PR), for the ledger claim "real-user
speed is measured". The question it exists to answer: do slow loads explain
the mobile funnel gap — landed → first solve, desktop 20.1% vs mobile 3.2%
(AN read 2026-11-24)? Read from the deploy of the code PR, never across it.
Baseline: nothing (the app's own `lcpMs` on `app_opened`, metric `app_boot`,
is /app only, one row per browser per day, and has no INP or CLS).

**The event.** `web_vital`, one row per metric per page load, metadata:

| key | value |
|---|---|
| `name` | `LCP` \| `INP` \| `CLS` \| `FCP` \| `TTFB` |
| `value` | ms, rounded to an integer; CLS unitless, rounded to 4 decimals |
| `rating` | `good` \| `needs-improvement` \| `poor` — the library's own thresholds (LCP 2.5 s / 4 s, INP 200 / 500 ms, CLS 0.1 / 0.25, FCP 1.8 / 3 s, TTFB 0.8 / 1.8 s) |
| `page` | the same slug `landing_view` carries (`home`, `sql-exercises`, `questions/<slug>`…); `app` for /app |
| `device` | `mobile` when `innerWidth` < 768 at send time, else `desktop` — the same cut as the `mobile:` band of `open_to_first_run`. Tablets fold into `desktop`; the row's `viewport` stamp splits them when it matters |
| `navType` | the library's `navigationType`: `navigate` \| `reload` \| `back-forward` \| `back-forward-cache` \| `prerender` \| `restore` |
| `lib` | the library version (`6.2.3` at birth) — a version change is a series break |

Plus what each door already stamps: on static pages (`reason = 'landing'`,
`src/track.js`) `aid`, `page`, `variant`, `utm`, `landingSrc`, `tz`,
`viewport`, `ctaArm`; on /app (`reason = 'activation_funnel'`,
`trackActivationEvent`) `aid`, `arrivalSrc`, `landingSrc`, `intent`, `tz`,
`viewport`, `solvedCount`, `isGuest`. (2026-11-27: isGuest on app_opened is unreliable before the deploy of fix/app-opened-isguest (2026-11-27 or later: date it as the first day with 5+ `app_opened` rows whose `isGuest` is `'true'`); use username LIKE 'guest_%' instead.
See Shared filters.)

**Never on the row:** the referrer (`ref`, which can carry another site's
query string — dropped for this event only), the user agent, any URL or
query string, the library's `entries` (DOM nodes) or attribution data (the
attribution-free build is the one loaded, so there is no CSS selector to
leak). Nothing typed by the person.

**Sample: every page load, no sampling.** All pages that carry `track.js`
(every static page: landing pages, blog, `/questions/`, company pages) and
the first load of /app (one document per SPA session; later in-app
navigation is not a page load and writes nothing). At this traffic (~50 real
new people a day) sampling would leave no mobile cell readable. The library
is loaded lazily — after `load`, at the first idle moment — from the site's
own origin (`/web-vitals.js`, exact-pinned), so it never competes with the
page it measures.

**One row per metric per page load.** The first report the library makes
for each metric wins; later reports of the same metric (CLS and INP grow
until the page is hidden; a back-forward-cache restore starts new ones) are
dropped. LCP and CLS therefore report at the first input or the first time
the page is hidden; INP only exists when there was an interaction; TTFB and
FCP report as soon as they are known. A page closed before the idle-time
load writes nothing — that loss is what the ledger claim's coverage check
measures.

**Not sent at all** (the library is not even loaded): a user agent that
`track.js`'s `isBot()` / the app's `hardBotBrowser()` catches, `webdriver`,
localhost, a soft crawler fingerprint (`SOFT_FINGERPRINTS` in `track.js`,
`botSignals` in the app — stamped rows for other events, but here nothing),
and an internal account (`isInternalAccount` on the stored username, the
`src/utils/leagues.js` rule). The read still applies every filter of
`docs/agent/fleet/README.md` step 2, because the crawlers named there by
hand (UTC landing crawler, `desktop:1024x1024`, `app1lang`) are not stamped.

**How to read it.** Metadata is double-encoded: `m = (metadata #>> '{}')::jsonb`.

1. **p75 by device and page**, per metric, over the window:

   ```sql
   WITH v AS (
     SELECT (metadata #>> '{}')::jsonb AS m, created_at
     FROM pro_events
     WHERE event = 'web_vital' AND created_at >= :start
   )
   SELECT m->>'name' AS metric, m->>'device' AS device, m->>'page' AS page,
          count(*) AS n,
          percentile_cont(0.75) WITHIN GROUP (ORDER BY (m->>'value')::numeric) AS p75,
          avg(((m->>'rating') = 'good')::int) AS good_share
   FROM v
   WHERE m->>'bot' IS NULL
   GROUP BY 1, 2, 3
   HAVING count(*) >= 30
   ORDER BY 1, 2, n DESC;
   ```

   Report `app` plus the ten pages with the most `landing_view` rows. A cell
   under n = 30 is reported as its n only, never as a p75.
2. **Joined to the funnel by `aid`: open → first run by LCP band.** A
   person's band is the rating of their first `web_vital` LCP row on `app`
   (the page they practise on): good ≤ 2.5 s, needs-improvement ≤ 4 s,
   poor > 4 s. Within each device × band: people with a first-contact
   `challenge_opened`, and the share of them with a `challenge_first_run`
   for the same challenge — exactly `open_to_first_run`'s mobile-band
   definition, with the band as one more split. Device is the
   `web_vital` row's own `device`.
3. **Coverage** (the ledger check): of `landing_view` rows in the window
   (bot and crawler filters applied), the share whose `aid` has a
   `web_vital` LCP row with the same `page` within 30 minutes after it.
   Beside it, the same share over `landing_engaged` rows — renderers that
   run the script but never paint for a person sit in the first
   denominator, not the second.

**Decision rule, written before the data.**
- Speed is a candidate cause of the mobile gap if the mobile LCP p75 on
  `app` is > 4.0 s (poor) **and** mobile open → first run in the `good`
  band is at least twice the `poor` band's, n ≥ 30 people per band → open
  a speed task for the mobile /app shell (what the `app_boot` split says it
  waits on).
- Speed does not explain the gap if the mobile LCP p75 on `app` is ≤ 2.5 s,
  or the bands' rates are within each other's noise → say so in the read,
  and keep the mobile plan on layout (`mobileRunBar`, `mobileOneLayer`).
- Anything between: report the numbers and n; read again at 28 days.

Traps:
- `created_at` is client time (shared traps above); a `web_vital` row can
  land after the session's other rows, because LCP and CLS wait for a page
  hide. Join by `aid`, never by row order.
- INP can under-read: interactions before the library loads are seen only
  if they took ≥ 104 ms (the browser's buffered event-timing floor).
- The landing pages and /app are measured by the same library but from
  different documents; never blend `app` into a "site" p75.

## `interview_pass_test`

The one-time Interview Pass against today's subscription (investor plan
A06; design `docs/plans/interview-pass-test-2026-11-25.md`). Registered
2026-11-25, in its own commit, before any code, flag or Stripe object
exists (rule 6b). Nothing before the flip can be a pass purchase. Read
only from the flip date, never across it.

**Who is counted (the denominator).** People are `coalesce(aid, username)`.
An eligible visitor is a browser with an `interview_pass_arm_assigned` row
whose `status = 'enrolled'`, written at the browser's first app open inside
the enrolment window. The arm is fixed at that moment, before anyone sees a
price, so the treatment cannot change who is counted. Then remove:
- internal accounts and `metadata.bot`, plus the crawler viewports and
  fingerprints in the shared filters above and in
  docs/reads/funnel-2026-11-22.md;
- people whose `pro_modal_shown` ever carried `priceRegion = 'IN'`. India
  sees the India control prices in both arms; its own test is a separate,
  later hypothesis;
- usernames with a `stripe_webhook` `pro_purchase_completed` or
  `pro_trial_started` dated before their enrolment (past payers). The app
  should never enrol them. This filter is a second check, and a non-zero
  count here is a bug to report.

**The money (the numerator).** Only `reason = 'stripe_webhook'` rows, joined
to the person through the **username**. Webhook rows carry no `aid` (see
`purchases`). Each person has a **45-day horizon** that starts at their own
enrolment. The 45 days cover a trial's day-7 charge, the 7-day money-back
window after it, a monthly plan's first renewal (day 30, or day 37 after a
trial) and a week of retries.
- `pro_purchase_completed`: `+ amount_cents`. This includes a trial's
  `after_trial` charge and a `plan_type = 'pass_60d'` purchase.
- `pro_renewal_completed`: `+ amount_cents`. Every renewal row carries it
  from the deploy of stripe-webhook #454 (the founder's); a renewal row
  written before that has none — price it from the plan's price for the
  person's region and say so in the read.
- `applied: false` purchase and renewal rows (#454: a paid invoice on a
  subscription no account holds) **count** — the person paid. Report how
  many there were per arm beside the verdict. Count an `invoice_id` once.
- `pro_refunded`: `- amount_refunded_cents`, both full and partial.
- Disputes: `- (disputed amount + the $15 Stripe dispute fee)`. This is a
  hand read from Stripe → Disputes until the endpoint sends
  `charge.dispute.created`.
- Stripe processing fees are left out in both arms. Amounts are USD, since
  sessions are created with Adaptive Pricing off. A Payment Link fallback
  row in another currency is converted at the charge's own
  `balance_transaction` rate and flagged.

**Primary: net revenue per eligible visitor (NRPV), per arm** =
sum of the person's net cents in the horizon ÷ eligible visitors in the arm.

**Secondary, per arm (context for the verdict):**
1. **Payment conversion.** Payers ÷ eligible. A payer has at least one
   `pro_purchase_completed` in the horizon and no full refund of it, counted
   as a distinct payer (`purchases` → "Distinct payers"). Split
   by plan (`pass_60d` / `monthly` / `annual`) and by path (direct, or
   after a trial).
2. **Refunds.** Full refunds ÷ purchases, by plan. Also days from purchase
   to refund.
3. **Usage.** For each payer: distinct active days (`app_opened`) and
   distinct solves (`challenge_solved`) in days 1–30 and 31–60 after the
   purchase, by plan. The read runs once the last payer reaches day 60.
4. **Support load.** `feedback` rows plus support@ threads about billing,
   refund, renewal or cancelling, per payer, counted by hand. Read the
   verbatims and do not aggregate them.
5. **The Stripe page.** `pro_checkout_started` → paid, and
   `pro_checkout_expired`, by `plan`. Add `pro_payment_failed
   {at_checkout}` and `pro_card_setup_failed` (3D Secure) by plan.
6. **Balance and guardrails.** Enrolled per arm, which must be within
   45–55% by day 2. `pro_modal_shown` people ÷ eligible (the modal's
   triggers are the same in both arms, so a gap here is a bug). Plan
   clicks ÷ modal viewers.
7. **After the pass (descriptive, read at day 120).** Pass holders who buy
   again, or subscribe, within 30 days of their pass expiring.

```sql
-- :start / :end = enrolment window. Run on or after :end + 45 days.
with ev as (
  select event, reason, username, created_at, (metadata #>> '{}')::jsonb m
  from pro_events
  where created_at >= :start - interval '400 days'   -- past-payer lookback
    and created_at <  :end + interval '45 days'
),
bad as (
  select distinct coalesce(m->>'aid', username) pid from ev
  where m->>'bot' is not null
     or m->>'viewport' in ('tablet:800x600','desktop:1280x1200','desktop:1919x992')
     or m->>'landingSrc' = 'ref:aocr.org'
     or coalesce(username,'') ~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
),
enrolled as (
  select coalesce(m->>'aid', username) pid, min(m->>'arm') arm, min(created_at) t0
  from ev
  where event = 'interview_pass_arm_assigned' and m->>'status' = 'enrolled'
    and created_at >= :start and created_at < :end
  group by 1
),
india as (
  select distinct coalesce(m->>'aid', username) pid from ev
  where event = 'pro_modal_shown' and m->>'priceRegion' = 'IN'
),
-- one username per person: the first real username an enrolled aid wrote
who as (
  select distinct on (m->>'aid') m->>'aid' pid, username
  from ev
  where m->>'aid' is not null and username is not null and username <> 'guest'
    and m->>'ipArm' is not null
  order by m->>'aid', created_at
),
money as (
  select username, created_at, event, m->>'plan_type' plan,
         -- applied:false rows count (the person paid); a renewal from before
         -- the #454 deploy has no amount: coalesce 0, then price it by hand
         case when event in ('pro_purchase_completed','pro_renewal_completed')
                then coalesce((m->>'amount_cents')::int, 0)
              when event = 'pro_refunded'
                then -coalesce((m->>'amount_refunded_cents')::int, 0) end cents,
         (event = 'pro_refunded' and m->>'full' = 'true') full_refund
  from ev
  where reason = 'stripe_webhook'
    and event in ('pro_purchase_completed','pro_renewal_completed','pro_refunded','pro_trial_started')
),
past_payer as (
  select distinct w.pid from enrolled e join who w on w.pid = e.pid
  join money mo on mo.username = w.username
  where mo.event in ('pro_purchase_completed','pro_trial_started') and mo.created_at < e.t0
),
per_person as (
  select e.pid, e.arm,
         coalesce(sum(mo.cents) filter (where mo.event <> 'pro_trial_started'), 0) net_cents,
         bool_or(mo.event = 'pro_purchase_completed') bought,
         bool_or(mo.full_refund) refunded,
         string_agg(distinct mo.plan, ',') filter (where mo.event = 'pro_purchase_completed') plans
  from enrolled e
  left join who w on w.pid = e.pid
  left join money mo on mo.username = w.username
                    and mo.created_at >= e.t0 and mo.created_at < e.t0 + interval '45 days'
  where e.pid not in (select pid from bad)
    and e.pid not in (select pid from india)
    and e.pid not in (select pid from past_payer)
  group by 1, 2
)
select arm,
       count(*)                                              eligible,
       count(*) filter (where bought and not refunded)       payers,
       count(*) filter (where plans like '%pass_60d%')       pass_buyers,
       count(*) filter (where plans like '%annual%')         annual_buyers,
       count(*) filter (where plans like '%monthly%')        monthly_buyers,
       count(*) filter (where refunded)                      full_refunds,
       round(sum(net_cents) / 100.0, 2)                      net_usd,
       round(sum(net_cents) / 100.0 / nullif(count(*), 0), 4) nrpv_usd
from per_person
group by arm
order by arm;
```

Also run `select count(*) from past_payer`. It should be 0.

**The verdict (written before the data; copied from the plan, which owns
the reasoning).** Payers will be few. At ~2 payments a month, 12 weeks of
enrolment gives roughly 3 payers per arm, so read the rows, not a p-value.
Also report a bootstrap P(NRPV_pass > NRPV_control) over people, 10,000
resamples, as a number, never as a gate.
- **ADOPT** (the pass takes the monthly card's place for the default
  region) only if all four hold: NRPV_pass ≥ 1.2 × NRPV_control;
  payers_pass ≥ payers_control − 1; full refunds of passes ≤ 20% of pass
  sales; annual buyers in the pass arm ≥ annual buyers in control − 1.
- **REVERT** if any one holds: NRPV_pass ≤ 0.8 × NRPV_control;
  payers_pass ≤ payers_control − 3; annual buyers in the pass arm ≤ annual
  buyers in control − 2; pass full-refund rate > 30% (with at least 3
  passes sold).
- **INCONCLUSIVE** otherwise. Extend enrolment once, by 8 weeks, under the
  same rules, and do one combined read. If it is still inconclusive, today's
  plans stay. The test must earn the change.
- No early winner. The only reads before the end are the safety stops in
  the plan (§8).

Traps:
- The client-side duplicate `pro_purchase_completed`
  (`reason = 'activation_funnel'`, username `guest`) doubles revenue if the
  reason filter is dropped (see `purchases`).
- The achievement id `interview_pass` (src/data/config.js, "Hired!") is not
  this product. The plan type is `pass_60d`. Never filter events on the
  string `interview_pass`.
- A pass row whose `plan_type` reads `quarterly` (90 days, auto-renew on)
  is the webhook's amount fallback: $59 is ≥ $49. Treat it as an access bug
  and a stop (plan §8), not as a quarterly sale.
- Read the free-quota holdout (`fqArm`) before this test, never inside it.
  The test starts after the founder's quota decision. If the free tier
  changes during enrolment, read the parts before and after the change
  separately and never pool them.
- The static pages (homepage pricing, the company pages) show $29 / $99 in
  both arms. That is a known confound and it is the same in both arms.

## `outcome_ask_answer`

The in-app outcome ask (First 90 Days F1,
`docs/plans/first-90-days-2026-11-25.md`). Defined 2026-11-25, before the
code ships (rule 6b). The events it reads do not exist yet; the measure PR
adds them:
- `outcome_ask_shown {surface: 'coach'|'interview_tab', trigger: 'date_passed'|'return_21d'}`
  is written once per person per 30 days when the line is on screen;
- the answer is the existing `interview_outcome`, with `source='in_app'`
  and `outcome` ∈ passed | failed | moved ("not yet" is `moved`).

**Primary:** of the people with `outcome_ask_shown` in the window, the share
with an `interview_outcome {source:'in_app'}` within 7 days, split by
`outcome`. **Secondary:** of the people who answered `passed`, the share with
`post_hire_status_set {status:'hired'}` within 7 days (the offer ask's
take-up). People are `coalesce(aid, username)`. Internal accounts,
`metadata.bot` and the crawler fingerprints in the fleet README rule 2 are out.

Traps:
- Read `source='in_app'` apart from `source='link'` (the email). Never sum
  the two into one answer rate: their denominators differ (shown vs sent).
- `moved` here means "not yet". The email's `moved` also means "I never had
  one". Read it as its own line, never as a miss.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :from and created_at < :to + interval '7 days'
    and event in ('outcome_ask_shown', 'interview_outcome', 'post_hire_status_set')
),
shown as (select pid, min(created_at) t0 from ev
          where event = 'outcome_ask_shown' and created_at < :to group by pid),
ans as (select distinct on (s.pid) s.pid, e.m->>'outcome' outcome, e.created_at ta
        from shown s join ev e on e.pid = s.pid and e.event = 'interview_outcome'
          and e.m->>'source' = 'in_app' and e.created_at between s.t0 and s.t0 + interval '7 days'
        order by s.pid, e.created_at),
hired as (select distinct a.pid from ans a join ev e on e.pid = a.pid
          and e.event = 'post_hire_status_set' and e.m->>'status' = 'hired'
          and e.created_at between a.ta and a.ta + interval '7 days'
          where a.outcome = 'passed')
select count(*) shown,
       count(a.pid) answered_7d,
       count(*) filter (where a.outcome = 'passed') passed,
       count(*) filter (where a.outcome = 'failed') failed,
       count(*) filter (where a.outcome = 'moved')  not_yet,
       (select count(*) from hired) passed_to_hired
from shown s left join ans a using (pid);
```

**Baseline (2026-11-25):** the ask does not exist. `interview_outcome` has 0
rows ever (the email sender never ran). Eligible population: ~14 interview
or job-ready people a month come back 14+ days after stating the intent
(76 in the 120 days to 11-25). **Decision rule:** the plan's §8, F1.

## `ticket_door`

The ticket-1 Coach card for people who look like "first job" (First 90 Days
F2). Defined 2026-11-25, before the code ships (rule 6b). New event:
`ticket_card_shown {source: 'analyst_day_one'|'job_ready'|'hired'}`, written
once per person per day when the card is on screen. The rest are existing
events: `ticket_opened {ticketId, index, locked}`, `ticket_solved`.

**Primary:** of the people with `ticket_card_shown` in the window, the share
with an unlocked `ticket_opened` within 7 days, and of those, the share with
`ticket_solved` for the same `ticketId`. Split by `source`; never one
blended rate. **Secondary (F3):** locked opens (`locked: true`) → a
`pro_plan_clicked` within 30 minutes. **Guardrail:** `reach_6_rate` of
card-shown people against the same goal's people in the 28 days before the
flip. Same people rule and filters as `outcome_ask_answer`.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :from and created_at < :to + interval '7 days'
    and event in ('ticket_card_shown', 'ticket_opened', 'ticket_solved', 'pro_plan_clicked')
),
shown as (select distinct on (pid) pid, m->>'source' src, created_at t0 from ev
          where event = 'ticket_card_shown' and created_at < :to order by pid, created_at),
opened as (select distinct s.pid, e.m->>'ticketId' tid from shown s join ev e on e.pid = s.pid
           and e.event = 'ticket_opened' and coalesce(e.m->>'locked', 'false') <> 'true'
           and e.created_at between s.t0 and s.t0 + interval '7 days'),
solved as (select distinct o.pid from opened o join ev e on e.pid = o.pid
           and e.event = 'ticket_solved' and e.m->>'ticketId' = o.tid),
locked as (select e.pid, e.created_at tl from ev e where e.event = 'ticket_opened' and e.m->>'locked' = 'true'),
locked_click as (select distinct l.pid from locked l join ev e on e.pid = l.pid
                 and e.event = 'pro_plan_clicked' and e.created_at between l.tl and l.tl + interval '30 minutes')
select s.src, count(distinct s.pid) shown,
       count(distinct o.pid) opened_7d,
       count(distinct so.pid) solved,
       count(distinct l.pid) locked_openers,
       count(distinct lc.pid) locked_to_plan_click
from shown s
left join opened o using (pid) left join solved so using (pid)
left join locked l using (pid) left join locked_click lc using (pid)
group by s.src;
```

**Baseline (2026-11-25):** 0 ticket opens by non-internal people since the
tickets shipped on 2026-10-04. Audience: 226 job-ready solvers in 90 days;
28 people chose Analyst Day-One in 90 days. **Decision rule:** the plan's
§8, F2 and F3.

## `stack_content_reach`

Whether the current-stack content can be reached at all (Moving up U1,
`docs/plans/moving-up-current-stack-2026-11-25.md`). Defined 2026-11-25. Per
28-day window, distinct people (`coalesce(aid, username)`, same filters as
above) with:
- a `challenge_opened` on the Debug set (ids 331–342);
- a `challenge_opened` on the DDL/DML items (ids 325–329, 355–359; extend
  the list when C6 adds items, in its own PR);
- a `dialect_notes_opened` (any challenge).

Each set is read on its own; never summed into one reach. A person who opens
both sets counts in both.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :from and created_at < :from + interval '28 days'
    and event in ('challenge_opened', 'dialect_notes_opened')
)
select
  count(distinct pid) filter (where event = 'challenge_opened' and m->>'challengeId' ~ '^[0-9]+$'
                              and (m->>'challengeId')::int between 331 and 342) debug_openers,
  count(distinct pid) filter (where event = 'challenge_opened' and m->>'challengeId' ~ '^[0-9]+$'
                              and ((m->>'challengeId')::int between 325 and 329
                                   or (m->>'challengeId')::int between 355 and 359)) ddl_dml_openers,
  count(distinct pid) filter (where event = 'dialect_notes_opened') dialect_note_openers
from ev;
```

**Baseline (2026-11-25):** Debug 0 and DDL/DML 0. No `challenge_opened`
above id 321 has been recorded since 2026-11-15, internal traffic included,
so check reachability before reading anything. Dialect notes: 96 people in
the 90 days to 11-25. **Decision rule:** the plan's §8, U1.

## `at_work_share`

Who already works with SQL (Moving up U2). Defined 2026-11-25, before the
code ships (rule 6b). It needs one new value of an existing event:
`intent_captured {intent: 'at_work'}`.

**Primary:** of the people with an `intent_captured` in the window (their
latest answer in it), the share whose answer is `at_work`. **Secondary,**
per intent value: the share reaching 6 distinct solves within 28 days of the
answer (`reach_6_rate`'s solve definition), and the webhook payers among
them by username. People, filters and crawler rules as above. Only people
with at least one `challenge_solved` in the window count; this drops the
crawlers that answer nothing else.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, username, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :from and created_at < :to + interval '28 days'
    and event in ('intent_captured', 'challenge_solved')
),
answer as (select distinct on (pid) pid, m->>'intent' intent, created_at ta from ev
           where event = 'intent_captured' and created_at < :to and m->>'intent' is not null
           order by pid, created_at desc),
solves as (select a.pid, count(distinct e.m->>'challengeId') n from answer a join ev e on e.pid = a.pid
           and e.event = 'challenge_solved' and e.created_at between a.ta and a.ta + interval '28 days'
           group by a.pid),
payers as (select distinct username from pro_events
           where reason = 'stripe_webhook' and event = 'pro_purchase_completed' and created_at >= :from),
usernames as (select distinct pid, username from ev)
select a.intent, count(distinct a.pid) answered,
       round(100.0 * count(distinct a.pid) / sum(count(distinct a.pid)) over (), 1) pct_of_answers,
       count(distinct a.pid) filter (where s.n >= 6) reached_6,
       count(distinct u.username) filter (where u.username in (select username from payers)) payers
from answer a join solves s using (pid)
left join usernames u on u.pid = a.pid
group by a.intent order by answered desc;
```

**Baseline (2026-11-25):** the answer does not exist. The intake's role
field is on 12 rows, so there is no current measure of employed users.
Volume check (this query, answers 10-01 → 10-29): 241 solvers answered,
interview 119 (49%), job_ready 62, learning 60; so 10% `at_work` would be
about 24 people per 28 days, and the window is readable.
**Decision rule:** the plan's §8, U2. Guardrail: `first_solve_10m`, because
the intent question is on the first screen.

## `moving_up_goal`

The "Moving up" and "SQL with AI" Coach goals (Moving up U3/U4), if the
founder approves them. Defined 2026-11-25. It is `coach_goal_to_step`
restricted to the new goal ids (`moving-up`, `sql-with-ai`; the exact ids
are fixed in the goal PR and must match here), with the same two sources:
- **record:** `users.data.coachState.goalId`, and `stepsCompleted` length
  ≥ 1 and ≥ 5;
- **events:** `goal_selected {goalId}` → a non-placement `coach_step_started`
  within 14 days.

Read per goal id beside Analyst Day-One in the same window. Never as one
"new goals" rate.

```sql
select data->'coachState'->>'goalId' goal,
       count(*) holders,
       count(*) filter (where jsonb_typeof(data->'coachState'->'stepsCompleted') = 'array'
                        and jsonb_array_length(data->'coachState'->'stepsCompleted') >= 1) one_step,
       count(*) filter (where jsonb_typeof(data->'coachState'->'stepsCompleted') = 'array'
                        and jsonb_array_length(data->'coachState'->'stepsCompleted') >= 5) five_steps
from users
where jsonb_typeof(data->'coachState') = 'object'
  and data->'coachState'->>'goalId' in ('moving-up', 'sql-with-ai', 'analyst-day-one')
  and (data->'coachState'->>'startedAt')::timestamptz >= :flip
  and username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$|demo|admin)'
group by 1;
```

**Baseline (2026-11-25, all time, record):** the two goals do not exist.
Comparison: Analyst Day-One 15 of 64 holders with ≥ 1 step; Fundamentals 9
of 85; Interview Prep 1 of 67. **Decision rule:** the plan's §8, U3/U4.

## `first_session_tournament`

The first-session tournament's decision metric. Plan:
`docs/plans/first-session-tournament-2026-11-26.md` §5. Defined 2026-11-26,
before any code (fleet README rule 6b). The read query is
`scripts/tournament-read.sql`, shipped in the tournament's PR 1, before any
arm changes behaviour.

- **Population.** People with a `tournament_assigned` row, one per person
  (the first, by `created_at`), by `arm` **and** `armVersion`. Never pool
  across versions, or across a change of `TOURNAMENT_SLOTS`; inside a
  stratum, never across a change of its `weightsVersion`.
  - Person = `coalesce(((metadata #>> '{}')::jsonb)->>'aid', username)`.
  - Humans only: the exclusion block of `scripts/scorecard-weekly.sql`
    (#387), every rule, applied to the person's rows at any time.
  - t0 = the assignment row's `created_at`. A person counts only when
    t0 + 7 days ≤ the read time (eligible).
  - Every client row of an enrolled browser carries `tArm` / `tArmV`. Use
    them only to cross-check the assignment row, never in place of it.
- **Decision metric.** The share of eligible people with **6 or more
  distinct `challengeId`s** on `challenge_solved` rows in [t0, t0 + 7 d].
  Mock answers do not count.
  - Baseline 11.8%: new human app openers 2026-10-05 → 11-18, 108 of 915;
    desktop 13.0%, mobile 0 of 84.
- **Secondary (reported, never decisive).**
  - **quota wall in 7 d:** a `content_lock_reached` with `wall =
    'free_quota'` or a `pro_modal_shown` with `reason = 'free_quota'` in
    [t0, t0 + 7 d]. Read only where the person's `fqArm` is not `holdout`.
    Baseline 5.2%.
  - **plan click in 7 d:** `pro_plan_clicked` or `pro_checkout_clicked`.
    Baseline 1.5%.
  - **trial / paid in 30 d:** `reason = 'stripe_webhook'` rows
    `pro_trial_started` / `pro_purchase_completed`, joined through any
    non-guest username the person's rows carry. Each webhook username is
    credited to one person (the earliest t0), as in
    `docs/reads/funnel-by-segment-2026-11-26.md`. Trials and payments are
    separate columns, never summed into "revenue". Baseline 4 + 3 in 915.
- **Guardrails.**
  - **`first_solve_10m`:** a `challenge_solved` in [t0, t0 + 10 min].
    Baseline 23.3%.
  - **`second_session_7d`:** any non-landing row on a later UTC day than
    t0, within 7 days. Baseline 16.0%.
- **Strata (2026-11-26, founder: "kişinin profilini anlamadan onu bir
  gruba alamayız. profile göre gruba almalıyız").** The app reads a
  profile at the first open (`buildVisitorProfile`, src/utils/tournament.js:
  door, company, interview-target, device, country if cached, price
  region, language, timezone bucket, landing-before, readiness band; no
  PII), the profile puts the person in ONE of four strata, and the arm is
  drawn at random INSIDE the stratum (FNV + murmur3 over
  `${aid}:first_session_tournament_v1:${stratum}`, the stratum's weights).
  The arm is never chosen from the profile — that would make arm and
  profile one variable. `tournament_assigned` carries `stratum`, `profile`,
  `weights`, `weightsVersion`, `draw` and `reason` (a sentence: "interview-
  target (Capital One page) · desktop → stratum IT-D; equal weights A/B/D;
  hash draw 0.41 → B").
  - **IT-D / IT-M / NI-D / NI-M**: interview-target (a company page, a
    `?company=` link, the readiness test or its stored result, the Capital
    One blog — #409's entry definition, read from the URL before the app
    stamps `arrivalSrc`) × desktop (or an unreadable device) / phone or
    tablet. Four only: ~23 new people a day.
  - **Expected volume** (first app openers 2026-10-05 → 11-22, cheap human
    filter, scaled to #409's ~161 a week): IT-D ~28 a week, IT-M ~5, NI-D
    ~116, NI-M ~12. Per arm at three arms: ~9, ~1.6, ~39, ~4 a week.
  - A row written before the profile existed is placed by its arrival door
    and viewport band (the read's cohort block).
- **Per-stratum read** (query 4 of the read file + `tournament-posteriors.mjs
  --strata`): every stratum × arm, at the stratum's current
  `weightsVersion`, with P(best in stratum). **Elimination and promotion
  stay pooled** (no stratum alone reaches 150 per arm in time). Once any
  stratum is routed, the pool is **post-stratified** (each stratum weighted
  by its share of eligible people), never the plain pool.
- **Routing rule (written before the data).** A stratum is routed to an arm
  only when that arm has **P(best in the stratum) ≥ 0.95 on two
  consecutive Friday reads** with **≥ 100 eligible per arm in that
  stratum**. Routing is an orchestrator decision row that adds the stratum
  to `TOURNAMENT_STRATUM_WEIGHTS` with the winner at **≤ 80%**; every other
  active arm keeps a share (**≥ 20% explores**, `TOURNAMENT_MIN_EXPLORE`;
  a table that breaks it is ignored and the test fails). A weights change
  bumps the stratum's `version` and restarts its per-arm counts. At the
  volumes above only NI-D can reach 100 per arm within ~3 weeks of launch;
  IT-D needs ~11 weeks; IT-M and NI-M are explore-only in practice.
- **People, one row each** (`scripts/tournament-people.sql`): a hashed
  8-character person, the date, the stratum, the profile fields, the arm,
  the reason and the progress (first run, first solve, solves in 7 d,
  quota wall, plan click, trial / paid in 30 d). It feeds a founder-visible
  page.
- **Splits on every read:**
  - **segment.** Interview-target is the first half of the logged stratum
    (above). A row with no stratum falls back to the entry version of
    #409's segment A: the first `app_opened`'s `arrivalSrc` is a company
    page (`*-sql-interview`), `company:<Name>`, `blog-capital-one` or
    `readiness`. Everyone else is the other segment.
  - **device band** (`viewport` prefix on the assignment row).
  - **`fqArm`** (2×2 with the freeQuota holdout).
  - **stratum.**
- **Posteriors.** Beta(1 + successes, 1 + failures) per arm, uniform prior,
  20,000 Monte-Carlo draws, computed from the query's per-arm counts:
  P(worst among challengers) and P(better than control). The rules,
  written before the data, are in the plan §5.5. In short:
  - nothing is decided until every challenger has 150 eligible;
  - eliminate at P(worst) ≥ 0.80, or the lowest posterior mean 6 weeks
    after a challenger's start;
  - promote at P(better than control) ≥ 0.95 (two consecutive Friday reads
    if the orchestrator accepts the amendment);
  - harm stop: `first_solve_10m` ≥ 10 points below control at 100 per arm;
  - control is never eliminated.
- **Report n per arm, always.**

Core SQL (the decision metric; the read file adds the secondaries, the
guardrails and the splits). `human` is the `person` CTE of
scorecard-weekly.sql with `excl IS NULL`:

```sql
WITH evp AS (
  SELECT e.event, e.reason, e.username, e.created_at, x.m,
         COALESCE(x.m->>'aid', e.username) AS pid
  FROM public.pro_events e
  CROSS JOIN LATERAL (SELECT (e.metadata #>> '{}')::jsonb AS m) x
),
-- facts / person: copied verbatim from scripts/scorecard-weekly.sql base:begin..base:end
asg AS (
  SELECT DISTINCT ON (e.pid) e.pid, e.created_at AS t0,
         e.m->>'arm' AS arm, e.m->>'armVersion' AS v, e.m->>'arrivalSrc' AS door
  FROM evp e JOIN person p ON p.pid = e.pid AND p.excl IS NULL
  WHERE e.event = 'tournament_assigned'
  ORDER BY e.pid, e.created_at
)
SELECT a.arm, a.v,
  count(*) AS eligible,
  count(*) FILTER (WHERE s.n >= 6) AS six_in_7d
FROM asg a
LEFT JOIN LATERAL (
  SELECT count(DISTINCT e.m->>'challengeId') AS n
  FROM evp e
  WHERE e.pid = a.pid AND e.event = 'challenge_solved'
    AND e.created_at >= a.t0 AND e.created_at <= a.t0 + interval '7 days'
) s ON true
WHERE a.t0 + interval '7 days' <= now()
GROUP BY 1, 2 ORDER BY 1, 2;
```

## `single_path_split`

Arm B's diagnostics inside the tournament (`B_single_path`; plan §3).
**It never decides anything**: `first_session_tournament` decides. It
explains why arm B won or lost, and it re-measures the ladder's
thresholds. Defined 2026-11-26, before the code.

- **Population.** People whose `tournament_assigned.arm =
  'B_single_path'`, by `armVersion`, humans only (as above). t0 = the
  assignment.
- **Event names as built (arm B's PR, 2026-11-26).** The orchestrator's
  brief renamed the arm's events; this section reads them as:
  `ladder_question_resolved` = `tournament_ladder_step` (`q, rung,
  challengeId, outcome, secs, wrongs, hint, nextRung, trigger`; `trigger`
  is `wrongs` / `timer` on a B3 step-down, null on a solve — so
  `path_stepdown_clicked` = the rows with a trigger; a "shown" row is not
  logged); `path_plan_built` = `tournament_plan_shown`; `path_next_clicked`
  = `tournament_path_next` (`from: line | verdict | ladder_end`);
  `path_tabs_revealed` = `tournament_tabs_revealed`; `path_plan_end_shown`
  = `tournament_plan_end_shown`. `placement_completed {source: 'ladder'}`
  keeps its name.
- **Ladder funnel:**
  - share with `ladder_question_resolved` for q = 1, 2, 3, 4;
  - share with `placement_completed {source: 'ladder'}` (the ladder
    ended);
  - the median minutes from t0 to the ladder's end.
- **Tier mix:** `placement_completed.levelId` among ladder-enders. Compare
  with `placement_mix`'s quiz tiers.
- **Stuck rate per rung:**
  - share of `ladder_question_resolved` with `outcome = 'stuck'`, by
    `rung` and `challengeId`;
  - `path_stepdown_clicked / path_stepdown_shown`, by `trigger`.
- **Threshold check:** the p50 / p75 of `secs` for `solved` + `fast`
  outcomes per `challengeId`, against T0 = 150 s, T1 = 300 s, T2 = 420 s.
  Re-set the thresholds once (with a version bump) if a rung's `fast`
  share is outside 25–60%.
- **Plan uptake:** of people with `path_plan_built`:
  - share with ≥ 1 `path_next_clicked`;
  - median `k` at 7 days;
  - share reaching `path_plan_end_shown`.
  Split by `goalId` and by whether `fillN > 0`.
- **Tabs:** `path_tabs_revealed` reach. Of people revealed, the share whose
  next challenge open after the reveal came from `path_next_clicked` (the
  plan) rather than the list.
  The reveal is NOT the ladder's end (walk fix, 2026-11-26, before any
  data): it fires at the 3rd plan step after the ladder, "All steps", or
  no free step left — split by `trigger` (`plan_steps` / `all_steps` /
  `plan_end`). Sign-up prompts are held on the ladder, so
  `signup_prompt_shown` for arm B lands at the ladder's end, at most one.
- **Splits:** segment (interview-target vs other), device band, `fqArm`.
- **Report n always.** At ~8 arm-B people a day, rung-level rows under 20
  are directional only.

## `ai_limit_ask`

The guest's signup ask when the tutor runs out (`ai-tutor` 429 with
`plan: 'guest'`, five calls a day). Defined 2026-11-27 with the fix that
first counts it (A3; `docs/reads/errors-2026-11-27.md`). Before that the
ask opened with no event, so there is no before: never read across the
deploy.

- **Event.** `signup_prompt_shown {promptReason: 'ai_limit'}` (sent by
  `triggerSignupPrompt`; at most one per open of the modal).
- **Coverage check.** Against `function_edge_logs` for `ai-tutor` with
  status 429 from a guest: each guest 429 day with a call through the
  inline Help or a lesson should carry one `ai_limit` row for that person.
  A 429 with no row means the ask did not open (the modal was already up,
  or the caller is not a guest in the client).
- **Conversion.** Share of `ai_limit` askers (by
  `coalesce(meta->>'aid', username)`) with `signup_completed` within 24 h,
  humans only (fleet README, Data). n will be tiny: read the people, do
  not compute a rate under 10.
- **Traps.** `signup_prompt_shown` also carries `third_solve`,
  `first_challenge` and other reasons; always filter by `promptReason`.
  The live nudge's own 429 (`#nudge` bucket) never opens this ask.

## `plan_steps_done_7d`

Did people follow the personal roadmap? It attributes the tournament arms'
results to the roadmap; it never decides (`first_session_tournament`
decides). Plan: `docs/plans/personalized-roadmap-2026-11-26.md` §8. Engine:
`src/utils/personal-roadmap.js`. Defined 2026-11-26, in the engine's PR,
**before** any code that logs `path_plan_built` (fleet README rule 6b: the
engine is not wired, and the arms' PRs that measure it come after).
**As built (arm B's PR, 2026-11-26): the event is `tournament_plan_shown`**
(`length, dailyCount, wallAt, planDays, k, planIds, proSteps, recompute,
profile`; `planIds` are strings, a mock as `mock:<id>`), and each plan step
solved after it logs `tournament_plan_step_done {challengeId, stepIndex, k,
n, wallAt, day}`. Read `path_plan_built` below as `tournament_plan_shown`.
Arm D (its PR, 2026-11-26) logs the same two, after
`tournament_sprint_shown {doorCompany}` and `tournament_sprint_set {company,
companySource: door | tap | undecided | learning | skipped, goal: interview |
learning, days: 7 | 14 | null, daysSource: tap | no_date | skipped,
planKind}`; its `tournament_tabs_revealed` fires when the first day's count
is done or at the first solve of day 2. Split D's read on `goal` — a
learner's fundamentals sprint and a company sprint are different plans.
Walk fixes (2026-11-26, before any data): a company link's opened question
is the plan's step 1 (`planIds[0]`, part `lead`); with no readiness band the
level is assumed (`profile.levelSource` = `default` on the first
`tournament_plan_shown`), the first two plan steps solved are read with the
ladder's thresholds, `tournament_sprint_level {levelId, outcomes}` fires at
the second, and a `tournament_plan_shown {recompute: true}` follows with
`profile.levelSource = 'sprint_probe'` (or `readiness` when the band set
it). Read N, `wallAt` and the level from the LAST `tournament_plan_shown`.

- **Population.** People with a `path_plan_built` row whose
  `tournament_assigned.arm` is a plan arm (`B_single_path`,
  `D_interview_sprint`, later `C_proof_first`), by arm **and** armVersion,
  humans only (the `first_session_tournament` exclusion block). t0 = the
  person's first `path_plan_built`. Eligible when t0 + 7 d ≤ the read time.
- **The plan.** `planIds` on that first row: the challenge ids in order. A
  later row with `recompute: true` replaces the set from its own time on.
  Ids solved before t0 are not counted.
- **Per person.**
  - `done` = distinct `challengeId`s on `challenge_solved` in
    [t0, t0 + 7 d] that are in the plan;
  - `all` = distinct `challengeId`s solved in the same window;
  - adherence = done / all (people with all = 0 count in the zero row,
    never in the ratio).
- **Reported per arm × stratum.** The four strata are #409's entry
  segment (interview-target: the first `app_opened`'s `arrivalSrc` is a
  company page, `company:<Name>`, `blog-capital-one` or `readiness`; else
  other) × the device band (desktop, or phone + tablet, from the assignment
  row's `viewport`). Report:
  - n;
  - median `done`;
  - share with `done ≥ 6`;
  - share with `done ≥ wallAt` (reached the 10th free solve on the plan);
  - median adherence.
- **Personalization slices** (`scope`, `targetKind`, `level`,
  `levelSource`, `focusSource`, `deadlineSource` from the row's `profile`
  block) are listed as n only, and directional. At ~8 people per arm a day,
  a slice is a handful a month. Never decide on one.
- **How it is read** (written before the data):
  - **An arm wins or loses on the decision metric with adherence ≥ 60%:**
    the roadmap is part of the cause.
  - **The result comes with adherence < 40%:** people did not follow the
    plan, and the arm's result says nothing about the roadmap's content.
    The presentation (the arm) is the suspect, not the engine.
  - **Adherence ≥ 60% and `done ≥ 6` below control's 6+ in 7 days in the
    same stratum:** following the plan produces fewer solves than the free
    product. Open the slices of that stratum before the next replacement.
- **Report n always.** Under 20 per cell is directional only.

```sql
WITH evp AS (
  SELECT e.event, e.created_at, x.m, COALESCE(x.m->>'aid', e.username) AS pid
  FROM public.pro_events e
  CROSS JOIN LATERAL (SELECT (e.metadata #>> '{}')::jsonb AS m) x
),
-- person: the human filter, copied from scripts/scorecard-weekly.sql
plan AS (
  SELECT DISTINCT ON (pid) pid, created_at AS t0, m->'planIds' AS ids, (m->>'wallAt')::int AS wall_at
  FROM evp WHERE event = 'tournament_plan_shown' AND COALESCE(m->>'recompute','false') <> 'true'
  ORDER BY pid, created_at
),
asg AS (
  SELECT DISTINCT ON (pid) pid, m->>'arm' AS arm, m->>'armVersion' AS v,
         CASE WHEN m->>'arrivalSrc' ~ '(-sql-interview$|^company:|^blog-capital-one$|^readiness$)' THEN 'interview' ELSE 'other' END AS seg,
         CASE WHEN split_part(m->>'viewport','x',1)::int >= 1024 THEN 'desktop' ELSE 'phone_tablet' END AS dev
  FROM evp WHERE event = 'tournament_assigned' ORDER BY pid, created_at
),
solves AS (
  SELECT p.pid,
         count(DISTINCT e.m->>'challengeId') AS all_n,
         count(DISTINCT e.m->>'challengeId') FILTER (WHERE p.ids ? (e.m->>'challengeId')) AS done
  FROM plan p JOIN evp e ON e.pid = p.pid AND e.event = 'challenge_solved'
   AND e.created_at >= p.t0 AND e.created_at <= p.t0 + interval '7 days'
  GROUP BY p.pid
)
SELECT a.arm, a.v, a.seg, a.dev, count(*) AS n,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY COALESCE(s.done,0)) AS median_done,
  avg((COALESCE(s.done,0) >= 6)::int) AS share_done6,
  avg((COALESCE(s.done,0) >= p.wall_at)::int) AS share_to_wall,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY s.done::numeric / NULLIF(s.all_n,0)) AS median_adherence
FROM plan p JOIN asg a USING (pid) LEFT JOIN solves s USING (pid)
WHERE p.t0 + interval '7 days' <= now()
GROUP BY 1,2,3,4 ORDER BY 1,2,3,4;
```

`planIds` must be logged as a JSON array of **strings** for the `?`
operator above (or the read casts each element); the arm PR that writes
the event pins the shape in its test.

## `segment_mix`

**What share of people are in each canonical segment, and how each converts.**
Defined 2026-11-27 in the PR that adds the `seg` stamp (fleet README rule
6b: the stamp is a measurement and changes no funnel step, so nothing this
metric reads is graded by the same PR). Segment: `segmentOf` in
`src/utils/segment.js` — interview_dated, interview_company,
interview_general, job_ready, at_work, learner, unknown, first match wins,
the #409 table's order (`docs/reads/funnel-by-segment-2026-11-26.md`).

- **Stamp.** Every client `pro_events` row carries `seg` (the label) and
  `segV` (rule version) from 2026-11-27; never the company, the date or the
  profile. The signed-in account keeps `users.data.segment = {seg, at, v}`
  (`at` = when the label last changed). Never pool across `segV`.
- **Primary.** Of the week's new human openers (first `app_opened` ever in
  the week; scorecard-weekly's human filter), the share per `seg`:
  - **entry** = the `seg` on the first `app_opened` (fair at every step);
  - **latest** = the last `seg` on any row (read from the plan click on:
    intent is asked after the first solve, so it is selected on solving).
- **Secondary, per seg** (scripts/scorecard-weekly.sql Query 5):
  `first_solve_10m`, six distinct solves in 7 days, a plan click in 7 days,
  trial and paid from `stripe_webhook` through the #409 bridge (each webhook
  username credited to one person, the earliest first open). n per cell
  always; under 20 is directional.
- **`unstamped`** = a row without `seg` (before 2026-11-27, or a cached old
  bundle). It should fall to ~0 within a week of the deploy; if it does not,
  the stamp is broken, not the segment.
- **Baseline (approximate, re-derived 2026-11-27).**
  `scripts/segment-mix-baseline.sql` re-derives the segment from events that
  existed before the stamp, for the 637 humans with an `app_opened`
  2026-10-28 → 11-27 (ever version: any signal up to 11-27):
  unknown 51.5% (328) · interview_company 25.7% (164) · job_ready 8.0% (51) ·
  learner 8.0% (51) · interview_general 6.8% (43) · interview_dated 0 ·
  at_work 0. Approximate: the first-open profile is read from `arrivalSrc`,
  the Coach goal from `users.data` and `goal_selected`; `at_work` is not an
  answer anyone can give yet (#376, dark), and a future `prepTarget.date` is
  set on almost no account (#409: 7 in all of `users`).
- **How it is read** (written before the stamped data):
  - The first stamped week's `latest` mix more than 10 points off this
    baseline in any segment → check the stamp (a module-load profile that
    does not match `arrivalSrc`) before reading any rate.
  - `unknown` is the size of "left before anyone asked"; a change there is
    the intent ask's reach, not the traffic mix.
  - Senders switch to `users.data.segment` only after two stamped weeks agree
    with this re-derivation (`docs/plans/segment-adoption-2026-11-27.md`).

## `daily_challenge_use`

Defined 2026-11-27, in the PR that adds its two events, before any read
(rule 6b). From B1's read `docs/reads/retention-drivers-2026-11-27.md`: the
daily challenge is one of the few free things left after the quota, and
"did the daily in session 1" could not be read because it had no event.

- **Events** (`reason = 'activation_funnel'`, so they carry the shared /app
  stamps: `aid`, `arrivalSrc`, `landingSrc`, `tz`, `viewport`, `isGuest`):
  - `daily_challenge_opened {date, difficulty, state}` — the daily modal was
    shown (`openDailyChallenge`, after its no-challenge / no-database
    return; it is the only place that shows the daily, so every door into
    it — the notifications, the quota wall's free path — goes through it).
    `date` is the daily's own day string (`YYYY-MM-DD`, reset 11:00 GMT+3,
    the key of `completedDailyChallenges`), never the person's local date.
    `difficulty` is the tier it opens on (the saved one, else the selected
    or recommended tier: `Easy` | `Medium` | `Hard`). `state`: `fresh`,
    `resumed` (saved progress) or `done` (already completed today — the
    completion screen).
  - `daily_challenge_solved {date, difficulty, practice}` — the core SQL
    step was submitted and matched the expected result
    (`submitDailyChallenge`). Not the warm-up or the insight step, and not
    the "Complete Challenge" click that awards XP. `difficulty` is the tier
    of the challenge that was solved. `practice` is true when today's daily
    was already completed or is in practice mode.
- **Definition:** of people (`coalesce(aid, username)`) with an
  `app_opened` in the window, the share with a `daily_challenge_opened`,
  and of those, the share with a `daily_challenge_solved` with
  `practice = false` for the same `date`. Count distinct person-`date`
  pairs, never rows: a resubmit of a correct query writes a second
  `daily_challenge_solved`, and every reopen writes another
  `daily_challenge_opened`. Split by `isGuest`, by first session vs later,
  by `difficulty`.
- **Start date:** the deploy of fix/app-opened-isguest (the first day with
  5+ `daily_challenge_opened` rows). There is no before; the
  `completedDailyChallenges` map in `users.data` covers synced accounts only
  and is not this series.
- **Traps:** a daily done before the deploy and reopened after writes
  `state = 'done'` with no `solved` row — count it as an open, not a solve.
  Apply the bot and internal filters (Shared filters; fleet README, Data).
- No target: this is a measurement, read first by B1 two weeks after the
  start date.

## `practice_plan_lead_open`

Does the Learning Path's "Your <Company> plan" card send a company target to
that company's lead questions? Defined 2026-11-29 for the ledger claim "a
Stripe plan leads with Stripe's six card-ledger questions", whose first
metric (`interview_prep_funnel`, `prep_plan_item_opened`) reads a surface a
Stripe target does not normally see. The card a Stripe target sees is the
one built by `buildPracticePlan` (src/utils/practice-plan.js); its Today
list leads with `planLeadIds` (src/data/company-plan-leads.js) from the PR
that defined this metric. Each tap on a Today item writes
`plan_item_started {challengeId, skill, company, daysLeft}`, with `company`
= the plan's scoped company as the person spelled it (compare lower-case).

People are `coalesce(aid, username)`, shared filters, `metadata.bot` out.

- **Primary:** of people whose first `plan_item_started` naming the company
  falls in the window, the share whose first such tap is on a lead id. For
  Stripe the playable leads are 280, 286, 292, 293, 294 (298 is a locked
  Hard and the card never plans it).
- **Rows:** all `plan_item_started` rows naming the company, and those on a
  lead id (descriptive).
- **Baseline (read 2026-11-29, 60 days to that date):** 47 people / 53 rows
  tapped the card, companies Amazon, Revolut, Shopify, Snowflake, Wise;
  **Stripe 0 people, 0 rows**. There is no before-share to compare to.

**Confound.** n is tiny: expect 0–3 Stripe people by any read date, so the
verdict is `UNREADABLE` unless n ≥ 5; read the person's own words instead.
`streak_solve_started {from: 'plan'}` opens the same plan's first Today item
(the streak card's "Solve one now") and is the secondary door; count it
separately, never added.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where event = 'plan_item_started'
    and username !~* '^(test|demo|admin|qa)[0-9]*$' and username <> 'sqlquest'
    and username not ilike '%fabletest%' and username not ilike 'linktest%'
    and username not ilike 'internalroutine%' and username <> 'elena'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and lower(((metadata #>> '{}')::jsonb)->>'company') = lower(:company)   -- 'Stripe'
    and created_at >= :start and created_at < :end
),
firsts as (select distinct on (pid) pid, m->>'challengeId' cid from ev order by pid, created_at)
select
  (select count(*) from firsts)                                             people,
  (select count(*) from firsts where cid = any(:lead_ids))                  first_tap_on_lead,
  round(100.0 * (select count(*) from firsts where cid = any(:lead_ids))
        / nullif((select count(*) from firsts), 0), 1)                      pct_first_tap_on_lead,
  (select count(*) from ev)                                                 rows_all,
  (select count(*) from ev where m->>'challengeId' = any(:lead_ids))        rows_on_lead;
-- :lead_ids for Stripe = array['280','286','292','293','294']
```

## `milestone_company_copy`

**Does the 6-solve milestone ask sell better to company people when it names
their company?** Defined 2026-11-29 in the PR that adds the flag
(`companyMilestoneCopy`, dark), before any data. Decision row:
docs/agent/fleet/orchestrator-decisions.md, 2026-11-29.

- **Population.** People whose `pro_modal_shown` has `reason =
  'milestone_solves'` and `seg = 'interview_company'` (the stamp, from
  2026-11-27), bots and internal accounts out (shared filters). The copy only
  shows at the 6 tier; a person's FIRST `milestone_solves` modal is that tier
  (10 steps aside under the quota; 25 / 50 come later and are untouched), so
  the read keys on it.
- **Primary.** modal → plan: of those people, the share with a
  `pro_plan_clicked` (`modalReason = 'milestone_solves'`) within 30 minutes of
  the modal, split on `companyCopy` (true / false-or-absent). Before/after,
  not an A/B: ≈ 17 company people reach 6 solves a month.
- **Event.** `pro_modal_shown` carries `companyCopy` (bool) and `companySlug`
  (lower-case, hyphenated company name) from this PR; never the date. A row
  with `companyCopy` absent is from a bundle before this PR.
- **Baseline.** 6% (3 of 48 interview_company people, milestone → plan,
  docs/reads/segment-profiles-2026-11-28.md).
- **Reads.** 28 and 56 days after the flip. Under 20 people with
  `companyCopy = true` → directional only.
- **Guardrails.** refunds and disputes (`checkout_disputes`), from
  `stripe_webhook` only; trial → paid for people who saw the company copy.
- **Confounds.** `freeQuotaHoldout` changes the line's wording (quota vs Hard
  phrasing) but both arms see company copy — never split this read on the
  holdout arm as if it were the treatment. `deadlineOffer` keeps its headline
  inside 45 days: report `deadline = true` rows separately.

```sql
WITH shown AS (
  SELECT DISTINCT ON (coalesce(m->>'aid', username))
         coalesce(m->>'aid', username) pid, created_at at,
         coalesce((m->>'companyCopy')::boolean, false) company_copy
  FROM (SELECT username, created_at, (metadata #>> '{}')::jsonb m FROM pro_events
        WHERE event = 'pro_modal_shown' AND created_at >= :since AND <shared filters>) e
  WHERE m->>'reason' = 'milestone_solves' AND m->>'seg' = 'interview_company'
  ORDER BY coalesce(m->>'aid', username), created_at
), clicked AS (
  SELECT DISTINCT coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, created_at
  FROM pro_events
  WHERE event = 'pro_plan_clicked' AND created_at >= :since AND <shared filters>
    AND ((metadata #>> '{}')::jsonb)->>'modalReason' = 'milestone_solves'
)
SELECT s.company_copy, count(*) people,
       count(*) FILTER (WHERE EXISTS (SELECT 1 FROM clicked c WHERE c.pid = s.pid
         AND c.created_at BETWEEN s.at AND s.at + interval '30 minutes')) plan_clicked
FROM shown s GROUP BY 1 ORDER BY 1;
```

## `india_checkout_completion`

**Do India-priced people who click a plan pay?** Defined 2026-11-30 with the
`indiaPayNow` flag (India pays now, no 7-day trial), before any data.
Decision: docs/agent/fleet/orchestrator-decisions.md, 2026-11-30, "India
gets a pay-now checkout with no trial".

- **Population.** People (`coalesce(meta->>'aid', username)`) with a
  `pro_checkout_clicked` whose `priceRegion = 'IN'`, first such click in the
  window; the humans-only block of `scripts/scorecard-weekly.sql` (written
  with `CASE WHEN` / `COALESCE`, never `WHERE NOT (a OR b)` — the NULL trap
  in docs/reads/india-checkout-2026-11-28.md, "How it was read").
- **Completed.** A `pro_purchase_completed` with `reason = 'stripe_webhook'`
  for any username that person's client rows carry, within 24 h of the
  first India click. `stripe_webhook` is the only money truth. Report
  `pro_trial_started` separately: after the flip an India session cannot
  start one, so a row there means the `INDIA_PAY_NOW` secret is not set (or
  the function was not deployed with the gate).
- **Window.** From the flip: the PR that sets `indiaPayNow: true` together
  with the function secret `INDIA_PAY_NOW=true` (the build ships dark, both
  halves off). If the secret lands later than the client flag, start at the
  later of the two and say so.
- **Baseline.** 0 of 10 India-priced people who reached a trial session,
  2026-09-30 → 2026-11-28 (docs/reads/india-checkout-2026-11-28.md §2; that
  read counted a trial start as a completion too).
- **Read.** At 10 India-priced people after the window opens, or
  flip + 28 days, whichever comes first. Under 5 people by 12-28 → UNREADABLE,
  extend to 10 people.
- **Secondary.** `pro_payment_failed {at_checkout: true}` per India person
  (card declines now land on the session itself, on-session), and
  `pro_checkout_returned.secondsAway`. Guardrail: the first India renewal at
  day 30 — an `invoice.payment_failed` there is the off-session problem
  again.

```sql
WITH clicks AS (
  SELECT coalesce(m->>'aid', username) pid, min(created_at) at
  FROM (SELECT username, created_at, (metadata #>> '{}')::jsonb m FROM pro_events
        WHERE event = 'pro_checkout_clicked' AND created_at >= :since AND <humans only>) e
  WHERE m->>'priceRegion' = 'IN'
  GROUP BY 1
), names AS (
  SELECT DISTINCT coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, username
  FROM pro_events WHERE created_at >= :since - interval '1 minute' AND username IS NOT NULL
), paid AS (
  SELECT username, created_at FROM pro_events
  WHERE event = 'pro_purchase_completed' AND reason = 'stripe_webhook' AND created_at >= :since
)
SELECT count(*) india_clickers,
       count(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM names n JOIN paid p ON p.username = n.username
         WHERE n.pid = c.pid AND p.created_at BETWEEN c.at AND c.at + interval '24 hours')) completed
FROM clicks c;
```

## `pro_welcome`

**Do new Pro accounts start a Pro item in their first 24 hours?** Defined
2026-12-01 in the PR that adds the flag (`proWelcomeStep`, dark), before
any data. Ledger: "the first step after checkout".

- **Population.** New Pro accounts: a username's FIRST `pro_trial_started`,
  or its first `pro_purchase_completed` without `after_trial = true`
  (`reason = 'stripe_webhook'`, the only money truth), in the window.
  Internal usernames out (`^(test|qa_|fabletest|linktest|internalroutine|
  sqlquest$|elena$)`). Webhook rows are real Stripe events, so the bot
  filters do not apply; the client rows are joined by username.
- **Primary.** Share of those accounts with a Pro item opened within 24 h
  of the webhook row: `challenge_opened` whose `challengeId` is a Hard that
  is not a free preview (11, 23, 24, 30, 50, 86 on 2026-12-01 — re-read
  `freePreview` from src/data/challenges.js) or in a signed archetype set
  (Capital One 275–284, Revolut 300–311), or `interview_started` with
  `isFree` and `preview` false.
- **Secondary.** `pro_welcome_shown` / `pro_welcome_clicked` by `nextKind`
  and `choice` (rows exist only after the flip).
- **Guardrails.** (1) cancellation scheduled within 24 h of the start
  (`pro_trial_cancelled` with `scheduled = true`, by username); (2) trial →
  paid on day 7 (`pro_purchase_completed {after_trial: true}`) among trials
  whose `trial_end` has passed.
- **Baseline** (60 days to 2026-12-01): primary 4 / 11 (36%); any practice
  in 24 h 9 / 11; cancellation scheduled ≤ 24 h 2 / 11; trial → paid on
  day 7 1 / 9 matured.
- **Design.** Before/after on the dated flip (merge time in flag-queue row
  23), not an A/B: about 5 new Pro accounts a month. Under 8 accounts in
  the read window → UNREADABLE.
- **Confounds.** `checkoutTrial`, regional prices, `indiaPayNow` (#499, if
  merged) and any company-door change move WHO buys; report the door and
  region next to the rate.

```sql
WITH starts AS (
  SELECT DISTINCT ON (username) username, event, created_at t0
  FROM pro_events
  WHERE reason = 'stripe_webhook' AND created_at >= :since AND created_at < :until
    AND username IS NOT NULL
    AND username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    AND (event = 'pro_trial_started'
      OR (event = 'pro_purchase_completed'
          AND coalesce(((metadata #>> '{}')::jsonb)->>'after_trial', 'false') <> 'true'))
  ORDER BY username, created_at
), client AS (
  SELECT username, event, created_at, (metadata #>> '{}')::jsonb md FROM pro_events
  WHERE created_at >= :since AND coalesce(reason, '') <> 'stripe_webhook'
    AND username IN (SELECT username FROM starts)
)
SELECT count(*) AS new_pro,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM client c WHERE c.username = s.username
    AND c.created_at BETWEEN s.t0 AND s.t0 + interval '24 hours'
    AND ((c.event = 'challenge_opened'
          AND (((c.md->>'difficulty') = 'Hard' AND (c.md->>'challengeId')::int NOT IN (11,23,24,30,50,86))
               OR (c.md->>'challengeId')::int BETWEEN 275 AND 284
               OR (c.md->>'challengeId')::int BETWEEN 300 AND 311))
      OR (c.event = 'interview_started' AND coalesce(c.md->>'isFree', 'false') = 'false'
          AND coalesce(c.md->>'preview', 'false') = 'false')))) AS pro_item_24h,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM pro_events x WHERE x.username = s.username
    AND x.reason = 'stripe_webhook' AND x.event = 'pro_trial_cancelled'
    AND ((x.metadata #>> '{}')::jsonb)->>'scheduled' = 'true'
    AND x.created_at BETWEEN s.t0 AND s.t0 + interval '24 hours')) AS cancel_scheduled_24h
FROM starts s;
```

## `educator_invite_funnel`

**Do the teachers we invite by hand take the Pro we promised, look at what
we asked, and send students?** Defined 2026-12-15 in the PR that adds
educator invites (`educatorInvites`), before any data. Founder's go in chat
the same day ("evet kur, 6 ay olsun"); the educator model is
`docs/agent/objectives.md` (mission) and the memory note "educators: paid
platform + student discount".

- **Unit.** One invited teacher (`public.educator_invites`, one row per
  email). Never summed with pilot seats: a pilot is an institution, an
  invite is one person we wrote to.
- **Primary: claimed.** Invites with `claimed_at` within 14 days of their
  own `created_at` ÷ invites created. `educator_invites` is the truth,
  service role only. `pro_events.educator_pro_granted` is written by the
  same function (reason `educator`) and should match it row for row; a gap
  means the client's copy failed, not the grant.
- **Secondary: looked.** Of the claimed, the share with
  `educator_welcome_clicked {choice: 'next'}` or any `challenge_solved` in
  the 7 days after their own `claimed_at`.
- **The point: students.** People whose `arrivalSrc` is the teacher's
  `src` (`scripts/educator-read.sql`), registered, solved 1+ / 10+, and
  trials and purchases from `stripe_webhook` only. MRR is the rule; a
  teacher who claims and sends nobody is a cost, not a channel.
- **Per-teacher verdict (written 2026-12-17, before any student had
  arrived).** `scripts/educator-read.sql` gives one row per teacher, an
  invite with no students included, and a `verdict`: **invest** at 1+ paid
  student (custom sets and the founder's time go there first);
  **low_touch** at 30+ days since the invite with under 10 people through
  the link (no further asks, no custom builds); **reading** otherwise. The
  teacher's own account (`educator_invites.claimed_by`) is never counted as
  a student. `tests/educator-read.test.js` binds the thresholds here to the
  script.
- **Funnel, for the "why".** `educator_welcome_shown` → `educator_welcome_clicked
  {choice: next | set_order | later | close}` → `educator_link_copied` →
  `feedback` rows with `context.topic = 'course_set'` (the course order,
  read by hand).
- **No baseline:** the grant was manual before this, and nobody had
  claimed. The first read is the baseline.

```sql
-- claimed per invite (service role)
SELECT name, src, focus, created_at::date AS invited, claimed_at::date AS claimed,
       claimed_at < created_at + interval '14 days' AS claimed_14d
FROM educator_invites ORDER BY created_at;
```

## `pilot_activation`

**Do the people an institution hands a pilot code to take the seat and
practise?** Defined 2026-12-01 in the PR that adds pilot seat codes
(`pilotCodes`, dark), before any data. Decision row:
docs/agent/fleet/orchestrator-decisions.md, 2026-11-30, "(a) P1 pilots as
drafted". Runbook: docs/plans/pilot-codes.md.

- **Unit.** One code (`public.pilot_codes`), i.e. one institution's pilot.
  Never summed across codes: each has its own size and its own send date.
- **Primary — seats taken.** `pilot_redemptions` rows for the code ÷
  `pilot_codes.seats`, read **14 days after the code was sent** to the
  institution (the send date is recorded in `docs/outreach/partners.md`; it
  is not in the database). `pilot_redemptions` is the truth, service role
  only. Never count `pro_events.pilot_redeemed` instead: `pro_events` takes
  anon inserts.
- **Secondary — practised.** Of the redeemed accounts, the share with at
  least one `challenge_solved` in the 30 days after their own `redeemed_at`
  (internal accounts out, shared filters), read 30 days after the 14-day
  read.
- **Funnel, for the "why" only.** `pilot_link_opened` (a browser that
  opened `?pilot=`, no code in it) → `signup_prompt_shown {promptReason:
  'pilot'}` → `signup_completed` → seat. `pilot_redeem_failed {reason}`
  names every refusal the app showed (`full`, `expired`, `paid_pro` …).
- **Guardrail.** Tutor spend: pilot accounts are Pro at the monthly cap
  (50 a day). The decision row's rule: > 60% of a code's seats taken in its
  first week, or the tutor budget alarm, caps new pilots at 20 seats.
- **No baseline:** there has never been a pilot. The first two reads ARE
  the baseline; the decision row expects about a third of seats.

```sql
-- seats taken per code (run with the service role)
SELECT c.org, c.seats, count(r.username) AS redeemed,
       round(100.0 * count(r.username) / c.seats, 1) AS pct_taken,
       count(r.username) FILTER (WHERE r.redeemed_at < :sent_at + interval '14 days') AS redeemed_14d
FROM pilot_codes c LEFT JOIN pilot_redemptions r USING (code)
WHERE c.code = :code
GROUP BY c.code, c.org, c.seats;

-- practised within 30 days of their own redemption
SELECT count(*) AS redeemed,
       count(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM pro_events e
         WHERE e.username = r.username AND e.event = 'challenge_solved'
           AND e.created_at >= r.redeemed_at AND e.created_at < r.redeemed_at + interval '30 days'
       )) AS solved_30d
FROM pilot_redemptions r
WHERE r.code = :code;
```

## `first_question_door`

**Does a content page's named first question take its readers into a
question?** Defined 2026-12-02 in the PR that names one on
`/sql-query-explainer/` (challenge 168) and `/turkce-sql-ogren/` (challenge
91), from C8's lever 3 (`docs/reads/c8-traffic-2026-12-02.md`). The company
pages carry the same click (`cta_first_question`) and are read under
`company_page_door`; this metric is for the non-company pages.

- **Landing people.** Distinct `coalesce(aid, username)` whose first
  `landing_view` in the window carries the page's `page` (the slug, no
  slashes). Human by fleet README rule 2 — the person rules of Query 1 in
  `scripts/scorecard-weekly.sql` (one matching row marks the whole browser).
  Report Google landers (`landingSrc` `search:google…`) beside the total.
- **Page → app.** The same person's `app_opened` within 1 hour of the
  landing (the `company_page_door` M-02 shape).
- **Clicked.** A `cta_first_question` row (`reason='landing'`) with the
  same `page`.
- **Opened the question.** The same person's `challenge_opened` with
  `challengeId` = the named id within 1 hour of the click. This is the
  headline count: people a week who reached the named question from the page.
- **Ran / solved.** `challenge_first_run` within 24 hours and
  `challenge_solved` within 7 days, on any challenge.
- Never sum the two pages: each has its own audience and its own baseline.
  Below 12 landing people on a page, report the counts and call the rate
  UNREADABLE.

## `interview_debrief`

**Do the people who tell us how the screen went also tell us what it
asked — and let us quote it?** Defined 2026-12-02 in the PR that adds the
card (`interviewDebrief`, dark), before any data (lane R1: our own users as
the first-hand source for company interview research).

Events (none carries the answer's words or the interview date — the words
stay in the `feedback` row, which anon cannot read back):
- `interview_debrief_shown {outcome, hasCompany, daysSince}` — once per
  arrival, when the card is on screen (never under the offer ask or the Pro
  modal, never in a timed mock). Armed only by the outcome door
  (`interview_outcome {source:'link'}`) on `passed` / `failed`.
- `interview_debrief_submitted {outcome, hasCompany, consent, length}` —
  `consent` is the quote box (default off), `length` a bucket
  (`1-49` · `50-199` · `200-499` · `500+`).
- `interview_debrief_skipped {outcome, hasCompany, via: skip|close}`.
- The row itself: `feedback` with `context->>'kind' = 'interview_debrief'`,
  `context->>'trigger' = 'outcome_note'`, `context->>'company'`,
  `quote_consent` / `quote_consent_at` (null unless ticked). This table is
  the truth for "submitted" and "consented"; the event is the funnel.

**Primary:** shown → submitted, people (`coalesce(aid, username)`).
**Secondary:** submitted with `quote_consent is true` — the count of
quotable first-hand reports, by company. Internal accounts, `metadata.bot`
and the fleet README rule 2 fingerprints are out.

Traps:
- The denominator is tiny by construction: the card needs a click on the
  outcome note, which needs a date on record. On 2026-12-02 one registered
  account had ever had a date (`users.data.prepTarget.date`; 44 had a
  company) and the note had never been sent. Report counts; below 5 shown,
  call the rate UNREADABLE.
- A consent is per row, stamped when the box was ticked. Never treat a
  person's earlier consent (the widget's) as covering a debrief row.
- If #374's `outcomeDebriefAsk` also ships, its `outcome_debrief` kind is a
  different question ("what do you wish you had practised"); never sum the
  two kinds.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :from and created_at < :to + interval '1 day'
    and event in ('interview_debrief_shown', 'interview_debrief_submitted', 'interview_debrief_skipped')
)
select count(distinct pid) filter (where event = 'interview_debrief_shown')     as shown,
       count(distinct pid) filter (where event = 'interview_debrief_submitted') as submitted,
       count(distinct pid) filter (where event = 'interview_debrief_submitted' and m->>'consent' = 'true') as submitted_consent,
       count(distinct pid) filter (where event = 'interview_debrief_skipped')   as skipped
from ev;

-- the rows (service role): what came up, by company, quotable or not
select created_at::date, context->>'company' as company, context->>'outcome' as outcome,
       quote_consent, char_length(message) as len
from feedback
where context->>'kind' = 'interview_debrief' and created_at >= :from
order by created_at;
```

## `followup_reach`

**Of the people the interviewer's follow-up is shown to, how many try it —
and how many finish both steps?** Defined 2026-12-07 in the PR that adds
the card (`challengeFollowUps`, dark; FB-2026-11-29-2), before any data.

**Two anchors from 2026-12-10** (FB-2026-12-10-1): 362 (the Stripe set) and
376 ("How Many Rows Will This Join Return?", hr_projects — reached from
/sql-join-interview-questions/ and its /questions/ page, so first visitors
can meet it). Every read is split by `challengeId`; never sum the two.
Where this section says "362", read "the anchor". The guardrail on
`followup_load_failed` is per anchor, against that anchor's solvers with
the flag on.

Events (src/app.jsx; pure half src/utils/challenge-follow-ups.js), each
with `challengeId` and `step` (1 or 2):
- `followup_shown {challengeId, step}` — step 1 when a correct Submit on
  the anchor (362) opens the card; step 2 when step 1 is answered right.
  A correct re-submit while the follow-up is open or finished does not
  fire it again; reopening the challenge resets it, so a person can be
  shown step 1 more than once — count people, not rows.
- `followup_submitted {challengeId, step, correct, kind}` — every graded
  answer; `kind` is the diagnosis kind on a miss (`row_count`,
  `cell_values`, `runtime_error`, …), null when right. A Submit of the
  query that was last accepted (the solve's, or the previous step's),
  equal up to whitespace and a trailing semicolon, is NOT graded and sends
  nothing — the card says "Change your query for the follow-up" (review
  of #605: a double-click after the solve read as a wrong attempt).
- `followup_completed {challengeId, step, final}` — a step answered right;
  `final: true` on the last step.
- `followup_load_failed {challengeId, step: 1}` — public/follow-ups.js
  failed twice (the first try and one retry 2 s later; a request with no
  answer after 10 s counts as a failure), so no card opened;
  at most once per page (2026-12-08, after a net::ERR_TIMED_OUT on A2's
  phone re-walk). Not a denominator event: a person here was never shown
  step 1. Count it beside `followup_shown` — if it is more than a few
  percent of solvers of 362 with the flag on, the bundle's delivery is the
  problem, not the card.

**Primary — attempt share:** people with `followup_shown {step: 1}` who
have any `followup_submitted` on the same challenge within 24 h of it,
over people shown step 1. People = `coalesce(aid, username)`.
**Secondary:** shown step 1 → `followup_completed {step: 1}`; shown step 1
→ `followup_completed {final: true}`; median submits per completed step
(from `followup_submitted`).
**Guardrail (counts, not a rate at this n):** people shown step 1 who solve
another challenge within 24 h, against 362's solvers in the same window
who were never shown it (none before the flip; read it as counts).

Traps:
- n is tiny by construction: the card exists on one challenge. 362 was
  opened by 3 people and solved by 0 from 12-04 (the Stripe set's flip) to
  12-07 (bots and internal accounts out). Report counts; under 5 people
  shown step 1, the rate is UNREADABLE, never FLAT.
- A follow-up is not a solve: it writes no `challenge_solved`, no attempt
  and no XP. Never add `followup_completed` to a solve count, and never
  read a 362 solve-through change as the card's (the card appears after
  the solve).
- `followup_shown` fires when the state opens (step 1: once
  public/follow-ups.js has loaded after the solve), which renders the card
  under the verdict. It is NOT a seen-on-screen event: the same correct
  Submit can open the first-solve milestone (Pro) modal, the signup prompt
  or the intent ask over the page, and the card is then behind it. Read
  "shown" as "opened"; if the attempt share looks low, split shown people
  by whether `pro_modal_shown` / `signup_prompt_shown` fired within a
  minute of it before concluding anything. A Run does not hide the card;
  leaving the challenge, Skip and PostgreSQL mode do.

```sql
with ev as (
  select coalesce(((metadata #>> '{}')::jsonb)->>'aid', username) pid, event, created_at,
         (metadata #>> '{}')::jsonb m
  from pro_events
  where username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
    and created_at >= :from and created_at < :to + interval '1 day'
    and event in ('followup_shown', 'followup_submitted', 'followup_completed')
),
shown as (
  select pid, m->>'challengeId' cid, min(created_at) at
  from ev where event = 'followup_shown' and m->>'step' = '1' group by 1, 2
)
select s.cid,
       count(distinct s.pid) as shown_step1,
       count(distinct s.pid) filter (where exists (
         select 1 from ev e where e.pid = s.pid and e.event = 'followup_submitted'
           and e.m->>'challengeId' = s.cid and e.created_at between s.at and s.at + interval '24 hours')) as attempted,
       count(distinct s.pid) filter (where exists (
         select 1 from ev e where e.pid = s.pid and e.event = 'followup_completed'
           and e.m->>'challengeId' = s.cid and e.m->>'step' = '1')) as completed_step1,
       count(distinct s.pid) filter (where exists (
         select 1 from ev e where e.pid = s.pid and e.event = 'followup_completed'
           and e.m->>'challengeId' = s.cid and e.m->>'final' = 'true')) as completed_all
from shown s group by s.cid;
```

## `trial_activation`

Is a Stripe trial USED in its first two days? (The trial start card,
`trialStartCard`, 2026-12-08; ledger "the trial start card".) People by
username, internal accounts out (`!~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'`).

- **Trial starter:** the person's first `pro_trial_started` row with
  `reason='stripe_webhook'` (the webhook is the only truth that a trial
  started; the client's `redirect_return` row is not counted). Its
  `created_at` is the trial start.
- **Primary — activated in 48 h:** 3 or more distinct challenges FIRST solved
  (`challenge_solved`, `metadata.challengeId`) by the same username within
  48 hours of the start. `challenge_solved` fires on a first solve only —
  exactly what the card counts (`trialSolveCount`). **`metadata` is a JSON
  string in a jsonb column on these rows**: read it as
  `(metadata #>> '{}')::jsonb ->> 'challengeId'`; `metadata->>'challengeId'`
  is NULL and silently reads every trial as 0 solves.
- **Money, beside it:** of trials whose end is at least a day past, the share
  with `pro_purchase_completed {after_trial: true}` (the day-7 charge that
  went through) and the share with `pro_trial_cancelled {scheduled: true}`;
  scheduled within 48 h of the start is the card's guardrail (it carries a
  "Manage subscription" link).
- **The card itself:** `trial_start_card_shown {daysLeft, hasTarget, solves}`
  (once a day per browser per person), `trial_start_card_clicked {choice:
  challenge | manage, challengeId?, fromCompany?, …}`,
  `trial_start_card_dismissed`. Click-through = people with a `challenge`
  click / people shown.
- Trials are few (13 in the 60 days to 12-08): read people, name them in the
  read, and never quote a rate without its n. Before/after on the flip date,
  not an A/B.

```sql
with t as (
  select username, min(created_at) started_at
  from pro_events
  where event = 'pro_trial_started' and reason = 'stripe_webhook' and username is not null
    and username !~* '^(test|qa_|fabletest|linktest|internalroutine|sqlquest$|elena$)'
    and created_at >= :from and created_at < :to + interval '1 day'
  group by username
),
ev as (
  select username, created_at,
         (case when jsonb_typeof(metadata) = 'string' then (metadata #>> '{}')::jsonb else metadata end) ->> 'challengeId' cid
  from pro_events where event = 'challenge_solved' and created_at >= :from
),
s as (
  select t.username, t.started_at,
         count(distinct ev.cid) filter (where ev.created_at < t.started_at + interval '48 hours') solves_48h
  from t left join ev on ev.username = t.username and ev.created_at >= t.started_at
  group by 1, 2
)
select count(*) starters,
       count(*) filter (where solves_48h >= 3) activated_48h,
       count(*) filter (where started_at < now() - interval '8 days') matured,
       count(*) filter (where started_at < now() - interval '8 days' and exists (
         select 1 from pro_events p where p.username = s.username and p.event = 'pro_purchase_completed'
           and p.reason = 'stripe_webhook' and p.created_at > s.started_at
           and ((case when jsonb_typeof(p.metadata) = 'string' then (p.metadata #>> '{}')::jsonb else p.metadata end) ->> 'after_trial') = 'true')) paid_day7
from s;
```

Baseline (60 days to 2026-12-08, read-only Supabase MCP): 13 starters,
**9 activated in 48 h (69%)**; 10 matured, 2 paid on day 7.

## `concept_set_use`

Defined 2026-12-09, in the PR that adds its two events, before any read
(rule 6b). The "Interview concepts" card on the Interview tab opens the
Warm-Up questions tagged `concept: true` (w131-w136 at the start: index
cost, SCAN vs SEARCH, filter before the join, NOT IN with a NULL,
micro-partition pruning, QUALIFY) on demand; the daily Warm-Up shows them
only when the rotation comes round. `src/utils/concept-set.js`.

- **Events** (`reason = 'activation_funnel'`, so they carry the shared /app
  stamps: `aid`, `arrivalSrc`, `landingSrc`, `tz`, `viewport`, `isGuest`,
  `solvedCount`):
  - `concept_set_opened {total, answeredBefore, via}` — the set opened in
    the Warm-Up modal. `total` is the set's size at that moment (it grows
    when a question is tagged — never compare counts across a change in
    `total` without saying so), `answeredBefore` how many of it this browser
    had already got right, `via` `card` (the Interview tab card) or `again`
    (the done screen's "Go through it again").
  - `concept_question_answered {qid, correct}` — one pick in the set. A
    question can be answered again on a later open, so count distinct
    person-`qid` pairs for reach and rows only for volume.
- **Definition:** of people (`coalesce(aid, username)`) with an
  `interview_tab_viewed` in the window, the share with a
  `concept_set_opened {via: 'card'}`; of those, the share with 3+ distinct
  `qid` in `concept_question_answered`, and the share of first answers per
  `qid` that are `correct` (a question nobody gets right, or everybody does,
  is a content read, not a product one).
- **Start date:** the deploy of feat/interview-concept-set. Baseline 0: the
  events did not exist, and warm-up answers in the daily modal are not
  logged per question, so there is no before.
- **Traps:** the set shares the Warm-Up's answered record
  (`sqlquest_warmup_answered`) and its +5 XP on a first right answer — a
  question answered right in the daily Warm-Up counts in `answeredBefore`
  and gives no XP in the set. Not a challenge: it never moves
  `solvedCount`, the free quota or `challenge_solved`. Apply the bot and
  internal filters (Shared filters).

## `join_questions_page`

The landing funnel of /sql-join-interview-questions/ (registered 2026-12-09
with the page; ledger "a page for SQL join interview questions"), read beside
the same funnel on /challenges/joins/ in the same window — the comparison
page, so a site-wide swing moves both. A funnel of **people** (`aid`), each
step a subset of the one before, every step within 7 days of the landing:

1. **landed**: the person's first `landing_engaged` on the page in the window
   (`page` = `sql-join-interview-questions`, or `challenges/joins` for the
   comparison; `track.js` derives `page` from the path). `landing_engaged`,
   not `landing_view`, so a renderer that never touches the page is not a
   person (`landing_people`);
2. **app open**: an `app_opened` by the same `aid` after the landing. The
   door split rides beside it: `arrivalSrc = 'join-questions'` (the page's
   own links) vs anything else;
3. **first run**: a `challenge_first_run` (any challenge) after the landing;
4. **solve**: a `challenge_solved` (any challenge) after the landing. The
   cited-question split (`challengeId` in `JQ_CHALLENGES`,
   src/data/sql-join-questions.js) is reported beside it.

Excluded on top of the shared filters: any aid with `metadata.bot`, internal
browsers (the `internal` CTE of `landing_click_through`), and the rendering
crawler fingerprints of the shared traps. The search half is
`gsc_page_clicks` on `https://sqlquest.app/sql-join-interview-questions/`
(page slice for the totals, query × page slice for "anti join" / "join fan
out" / "join interview" queries).

```sql
-- :d = deploy date; window :d .. :until (:until at most today - 7 days for a full 7-day tail)
WITH ev AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid'  AS aid, event, created_at,
         ((metadata #>> '{}')::jsonb)          AS m
  FROM pro_events
  WHERE event IN ('landing_engaged', 'app_opened', 'challenge_first_run', 'challenge_solved')
    AND created_at >= :d AND created_at < :until + interval '7 days'
    AND <shared filters>
    AND coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
),
landed AS (
  SELECT m->>'page' AS page, aid, min(created_at) AS at
  FROM ev
  WHERE event = 'landing_engaged' AND aid IS NOT NULL
    AND m->>'page' IN ('sql-join-interview-questions', 'challenges/joins')
    AND created_at < :until
  GROUP BY 1, 2
),
step AS (
  SELECT l.page, l.aid,
    bool_or(e.event = 'app_opened')                                          AS opened,
    bool_or(e.event = 'app_opened' AND e.m->>'arrivalSrc' = 'join-questions') AS opened_from_page,
    bool_or(e.event = 'challenge_first_run')                                 AS ran,
    bool_or(e.event = 'challenge_solved')                                    AS solved,
    bool_or(e.event = 'challenge_solved'
            AND e.m->>'challengeId' IN ('372','377','154','374','19','376','373','149','375','378','379')) AS solved_cited
  FROM landed l
  LEFT JOIN ev e ON e.aid = l.aid AND e.created_at >= l.at AND e.created_at < l.at + interval '7 days'
  GROUP BY 1, 2
)
SELECT page, count(*) AS landed,
       count(*) FILTER (WHERE opened)           AS app_open,
       count(*) FILTER (WHERE opened_from_page) AS app_open_via_page_link,
       count(*) FILTER (WHERE opened AND ran)   AS first_run,
       count(*) FILTER (WHERE opened AND solved) AS solved,
       count(*) FILTER (WHERE solved_cited)     AS solved_a_cited_question,
       round(100.0 * count(*) FILTER (WHERE opened) / nullif(count(*), 0), 0) AS app_open_pct
FROM step GROUP BY page ORDER BY page;
```

- **Under 10 landers on the page the rate is not read** (report the counts,
  verdict UNREADABLE for the rate). The comparison page has more traffic;
  compare rates only, never counts.
- `app_opened` fires once per browser per UTC day: a person who already had
  the app open that day and then reads the page shows no app open. That
  under-counts both pages the same way; it is why the read is a comparison.
- Keep the challenge id list equal to `JQ_CHALLENGES`; if the page's cards
  change, the list changes with them and the claim says so.

## `roadmap_page`

The landing funnel of /data-analyst-roadmap/ (registered 2026-12-10 with the
page; ledger "a data analyst roadmap that ends at the interview"), and its
money read against the company pages — the second opinion's test from the
2026-12-09 design doc ("a roadmap attracts people with no date, who don't
pay"). A funnel of **people** (`aid`), each step a subset of the landing,
every step within 7 days of it:

1. **landed**: the person's first `landing_engaged` on the page in the window
   (`page` = `data-analyst-roadmap`; `track.js` derives it from the path).
   `landing_engaged`, not `landing_view`, so a renderer that never touches
   the page is not a person (`landing_people`);
2. **app open**: an `app_opened` by the same `aid` after the landing. Door
   split beside it: `arrivalSrc = 'roadmap'` (the page's own links) vs
   anything else;
3. **first run**: a `challenge_first_run` (any challenge) after the landing,
   counted among the app openers;
4. **readiness start**: a `readiness_started` by the same `aid` after the
   landing. **Not** a subset of step 3: the page links the readiness test
   directly (`cta_roadmap_readiness`, `cta_roadmap_readiness_box`), so a
   person can start it without opening the app. Reported beside the
   app-open → first-run chain, never multiplied into it.

The click half rides beside it: `cta_roadmap_practice`,
`cta_roadmap_stage_app {stage}`, `cta_roadmap_app`, `cta_roadmap_readiness*`
per landing person, so a stage that sends nobody is visible.

Excluded on top of the shared filters: any aid with `metadata.bot`, internal
browsers (the `internal` CTE of `landing_click_through`), and the rendering
crawler fingerprints of the shared traps. The search half is
`gsc_page_clicks` on `https://sqlquest.app/data-analyst-roadmap/` (page
slice), and the assistant half is `ai:*` `landingSrc` on the landing row
(Gemini strips everything; read it as a floor).

```sql
-- :d = deploy date; window :d .. :until (:until at most today - 7 days for a full 7-day tail)
WITH ev AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid'  AS aid, event, created_at,
         ((metadata #>> '{}')::jsonb)          AS m
  FROM pro_events
  WHERE event IN ('landing_engaged', 'app_opened', 'challenge_first_run', 'readiness_started')
    AND created_at >= :d AND created_at < :until + interval '7 days'
    AND <shared filters>
    AND coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
),
landed AS (
  SELECT aid, min(created_at) AS at,
         bool_or(m->>'landingSrc' LIKE 'ai:%') AS from_ai
  FROM ev
  WHERE event = 'landing_engaged' AND aid IS NOT NULL
    AND m->>'page' = 'data-analyst-roadmap'
    AND created_at < :until
  GROUP BY 1
),
step AS (
  SELECT l.aid, l.from_ai,
    bool_or(e.event = 'app_opened')                                     AS opened,
    bool_or(e.event = 'app_opened' AND e.m->>'arrivalSrc' = 'roadmap')  AS opened_from_page,
    bool_or(e.event = 'challenge_first_run')                            AS ran,
    bool_or(e.event = 'readiness_started')                              AS readiness
  FROM landed l
  LEFT JOIN ev e ON e.aid = l.aid AND e.created_at >= l.at AND e.created_at < l.at + interval '7 days'
  GROUP BY 1, 2
)
SELECT count(*)                                   AS landed,
       count(*) FILTER (WHERE from_ai)            AS landed_from_ai,
       count(*) FILTER (WHERE opened)             AS app_open,
       count(*) FILTER (WHERE opened_from_page)   AS app_open_via_page_link,
       count(*) FILTER (WHERE opened AND ran)     AS first_run,
       count(*) FILTER (WHERE readiness)          AS readiness_start,
       round(100.0 * count(*) FILTER (WHERE opened) / nullif(count(*), 0), 0) AS app_open_pct
FROM step;
```

**The money read (the second opinion's test).** From `content_funnel`
(28- and 60-day rows; per-page numbers go by mail only, never into a commit):
`trial_or_purchase` per 1,000 `landing_people` on `data-analyst-roadmap`
against the same ratio pooled over every company page (`page LIKE
'%-sql-interview'`), summed counts first, ratio second — never an average of
per-page ratios. The ledger records the verdict and which side of the line
the roadmap fell, not the per-page counts.

- **Under 10 landers the rates are not read** (report the counts, verdict
  UNREADABLE for every rate). Under 1,000 landers the money ratio is a count
  of trials and purchases (0, 1, 2 …) beside the company pages' ratio, read
  as "any or none", never as a rate.
- `app_opened` fires once per browser per UTC day: a person who had the app
  open that day and then reads the page shows no app open. Read
  `app_open_via_page_link` beside it.
- `content_funnel` credits the first page landed on inside the window; a
  person who landed on a company page first and the roadmap second is the
  company page's. That favours the company pages in the money comparison,
  which is the conservative direction for this claim.

## `phone_loop`

Defined 2026-12-10, in the PR that adds its events, before any read (rule
6b). The phone practice loop (flag `phoneQuickLoop`, dark; ledger "a phone
practice loop with no typing"): on a phone, a card on the Coach and the
challenge list opens five tap-only items generated from the bank.
`src/utils/phone-loop.js`.

- **Events** (`reason = 'activation_funnel'`, so they carry the shared /app
  stamps: `aid`, `arrivalSrc`, `landingSrc`, `tz`, `viewport`, `isGuest`,
  `solvedCount`, `tArm`):
  - `phone_loop_card_shown {surface}` — the card rendered, once per page
    session per surface (`coach` | `list`). The denominator of the door.
  - `phone_loop_started {via, items, kinds, challengeIds}` — a loop built
    and opened; `via` `card` | `again`.
  - `phone_loop_answered {kind, correct, position, challengeId, qid, skill,
    variantKind}` — one tap; `kind` `pick_query` | `row_count` | `spot_bug` |
    `concept`; `variantKind` names the mistake picked on a wrong answer.
    Never the query or the option text.
  - `phone_loop_finished {score, total, weakestSkill, shownIds, targetId,
    targetVia}` — the fifth item answered and "See my score" pressed.
    `shownIds` is the size of this browser's list of challenges whose
    solution a loop has put on screen (`sqlquest_phone_loop_shown_v1`,
    capped at 200); `targetId` the challenge both CTAs point at (unsolved,
    curriculum order, on the weakest skill touched — `targetVia`
    `weakest_skill` — else the curriculum's next, `curriculum`; never one in
    that list or in this loop), null when nothing is left.
  - `phone_loop_cta {choice, score, …}` — `laptop` (with `how`: `share` |
    `copy` | `shown` | `cancelled`, and `challengeId`), `try_here` (with
    `challengeId`), `again`, `close` (with `at`: the item number, or `end`).
- **Primary: first-session graded interaction, new phone openers.**
  People (`aid`) whose FIRST `app_opened` is on a `mobile:` viewport with
  `returning` false, no `uaBot` / `wd` / `bot`, and not the `langs = 2`
  no-`landingSrc` crawler, shared filters applied; the share with at least
  one graded event in the first session (events of that `aid` from the first
  `app_opened` on, a gap over 30 minutes ends the session). Graded events:
  `challenge_solved`, `challenge_error_pattern`, `challenge_errored`,
  `placement_completed`, `quiz_answered`, `concept_question_answered`,
  `daily_challenge_solved`, `followup_submitted` and, from the flip,
  `phone_loop_answered`. Baseline 2026-11-12 → 12-09: **30 / 110 = 27.3%**.
- **Guardrail: first-session `challenge_solved`, same population.** Baseline
  **20 / 110 = 18.2%**.
- **Secondary (the door):** `phone_loop_card_shown` people → `started` →
  5 answered (`finished`) → each `cta` choice; and of `try_here` clickers the
  share with a `challenge_first_run` in the same session.

```sql
-- :from / :until = the window of FIRST app opens; events read to :until + 1 day
WITH ev AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, event, created_at, ((metadata #>> '{}')::jsonb) AS m
  FROM pro_events
  WHERE created_at >= :from - interval '1 day' AND created_at < :until + interval '1 day'
    AND username !~* '^(test|demo|admin|qa)[0-9]*$' AND username <> 'sqlquest' AND username NOT ILIKE '%fabletest%'
    AND username NOT ILIKE 'linktest%' AND username NOT ILIKE 'internalroutine%' AND username <> 'elena'
),
first_open AS (SELECT DISTINCT ON (aid) aid, created_at AS at, m FROM ev WHERE event = 'app_opened' AND aid IS NOT NULL ORDER BY aid, created_at),
openers AS (
  SELECT aid, at FROM first_open
  WHERE at >= :from AND at < :until AND m->>'viewport' LIKE 'mobile:%' AND coalesce(m->>'returning','false') = 'false'
    AND coalesce(m->>'uaBot','false') <> 'true' AND coalesce(m->>'wd','false') <> 'true' AND coalesce(m->>'bot','false') <> 'true'
    AND NOT (coalesce(m->>'langs','') = '2' AND m->>'landingSrc' IS NULL)
    AND NOT EXISTS (SELECT 1 FROM pro_events p WHERE ((p.metadata #>> '{}')::jsonb)->>'aid' = first_open.aid
                    AND p.event = 'app_opened' AND p.created_at < :from - interval '1 day' AND p.created_at > '2026-07-01')
),
gaps AS (
  SELECT e.aid, e.event, e.created_at,
    CASE WHEN e.created_at - lag(e.created_at) OVER (PARTITION BY e.aid ORDER BY e.created_at) > interval '30 minutes' THEN 1 ELSE 0 END AS brk
  FROM ev e JOIN openers o ON o.aid = e.aid AND e.created_at >= o.at
),
sess AS (SELECT *, sum(brk) OVER (PARTITION BY aid ORDER BY created_at) AS s FROM gaps),
per AS (
  SELECT aid,
    bool_or(s = 0 AND event IN ('challenge_solved','challenge_error_pattern','challenge_errored','placement_completed','quiz_answered',
                                'concept_question_answered','daily_challenge_solved','followup_submitted','phone_loop_answered')) AS graded,
    bool_or(s = 0 AND event = 'challenge_solved') AS solved,
    bool_or(s = 0 AND event = 'phone_loop_started') AS looped
  FROM sess GROUP BY 1
)
SELECT count(*) AS openers,
  count(*) FILTER (WHERE graded) AS graded, round(100.0 * count(*) FILTER (WHERE graded) / nullif(count(*), 0), 1) AS graded_pct,
  count(*) FILTER (WHERE solved) AS solved, round(100.0 * count(*) FILTER (WHERE solved) / nullif(count(*), 0), 1) AS solved_pct,
  count(*) FILTER (WHERE looped) AS started_a_loop
FROM per;
```

- **Start date:** the merge of the flip PR (flag-queue row 31), never the
  build PR: dark, the events cannot fire. Before/after, not an A/B.
- **Traps:** the window of first opens must end at least one day before the
  read (a session still open is not over). A loop answer is not a solve: it
  never moves `solvedCount`, `challenge_solved` or the free quota, so read
  the guardrail on `challenge_solved` only. The card yields to a built
  tournament challenger (`tournamentSupersedesNow()`), so split by `tArm`
  when the tournament is live. A tablet (768–1023) never sees the card.

## `profile_review_use`

**Of active Pro users, how many run a LinkedIn profile fit review — and
does it stay inside the tutor's budget?** Defined 2026-12-10 in the PR that
builds it (`profileFitReview`, dark; spec r2 of the get-hired design doc,
founder-approved 2026-12-10), before any data.

Events (src/profile-review/entry.jsx, src/app.jsx), never profile text,
never a per-area score:
- `profile_review_opened {}` — a Pro account opens the panel from the card.
- `profile_review_locked {}` — a free account presses the locked card's
  "See Pro" (the Pro modal opens with reason `profile_review`).
- `profile_review_submitted {hasJd, source: pdf|text, targetSource}` — the
  precheck passed and the request left the browser.
- `profile_review_completed {gaps, scoreBand: low|mid|high, used}` — the
  server answered with a result (`used` = this month's count after it).
- `profile_review_failed {reason}` — any status other than ok, from the
  precheck (`too_short`, `no_target`), the PDF reader (`pdf_unreadable`) or
  the server (`limit_reached`, `busy_today`, `pro_required`,
  `session_required`, `not_a_profile`, `unavailable`, …).

**Primary — use:** distinct registered Pro accounts (internal accounts
excluded, `isInternalAccount`) with ≥1 `profile_review_completed` in the 30
days after the flip, over distinct Pro accounts with ≥1 `pro_events` row in
the same window. Target ≥ 30% (design doc success criterion).

**Secondary:** completed / submitted (should be ≥ 85%; below that read
`profile_review_failed` by reason); free accounts' `profile_review_locked`
→ `pro_plan_clicked` with `modalReason = 'profile_review'` within 24 h.

**Guardrail — spend:** the function logs `[usage] {fn: "profile-review",
input, output}` per call; the daily count is `ai_usage` username
`#profile_review`. Tokens for profile-review stay under 20% of the tutor
workspace's monthly budget; above it the flag goes off the same day.
`busy_today` failures mean the global daily ceiling (60) was met.

**Traps.** The result lives only in the browser (localStorage), so there is
no server table of results to count — count events. `not_a_profile` gives
the quota back once a month per account; a second one counts.


## `cancel_path`

**Does a press on Cancel / Manage reach Stripe, and does a cancel get
done?** Defined 2026-12-10 in the PR that builds the one-click door
(`supabase/functions/billing-portal`, `src/utils/billing-portal.js`), before
any data. Why: a trial customer pressed Cancel a minute after starting, met
the portal's LOGIN link (email, then an emailed code), never got through,
and was charged $99 on day 7. Stripe recorded nothing, and neither did we:
the old path logged the click and no outcome.

Events (`reason='subscription'`, src/app.jsx `openManageSubscription`):
- `manage_subscription_clicked {intent, surface, via}` — written in the
  click, before the outcome. `via` is the path **attempted**: `session` for
  a signed-in registered account with a session token, `login_link`
  otherwise (a guest, no token). `surface` is `trial_ending` / `trial_start`
  for the two trial lines, null for the profile buttons. Born 2026-09-03;
  `via` and `surface` from this PR.
- `manage_subscription_opened {intent, via, error, tab}` — when the tab was
  sent somewhere. `via = 'session'`: a portal session from billing-portal
  (for `intent = 'cancel'`, Stripe's cancel flow on the subscription).
  `via = 'login_link'`: the fallback, with `error` saying why (`guest`,
  `no_session`, `no_customer`, `session_required`, `unavailable`,
  `timeout` (6 s), `network`, `bad_url`, `tab_closed`, `http_<n>` —
  `http_404` or `network` before the deploy means the function is not
  deployed). `tab: false` means the popup
  was blocked and the app page itself went to Stripe.
- `manage_subscription_returned {result}` — the person came back to
  `/app/?billing=cancelled` (the cancel flow completed) or
  `?billing=returned` (they left the portal by its back link). Only a
  session can produce it; the login link has no return URL.

**The truth is Stripe's:** `pro_trial_cancelled` / `pro_subscription_cancelled
{scheduled: true}` from stripe-webhook (`reason='stripe_webhook'`, the
`matched_by` rule above). `returned {cancelled}` is the person seeing it
done; the webhook row is it being done.

**Primary — reach:** of registered (non-guest) `manage_subscription_opened`
rows after the function is deployed, the share with `via = 'session'`.
**Secondary — done:** of people with `manage_subscription_clicked {intent:
'cancel'}`, the share with a `pro_trial_cancelled` or
`pro_subscription_cancelled {scheduled: true}` row within 1 hour (by
username).

```sql
-- reach: where the opened tabs went (registered accounts only)
SELECT ((metadata #>> '{}')::jsonb)->>'intent' AS intent,
       ((metadata #>> '{}')::jsonb)->>'via'    AS via,
       ((metadata #>> '{}')::jsonb)->>'error'  AS error,
       count(*) AS opens, count(DISTINCT username) AS people
FROM pro_events
WHERE event = 'manage_subscription_opened' AND username NOT LIKE 'guest%'
  AND created_at >= :since AND <shared filters>
GROUP BY 1, 2, 3 ORDER BY 1, 2, 3;

-- done: cancel clicks followed by Stripe's cancellation within 1 hour
SELECT c.username, c.created_at AS clicked_at,
       ((c.metadata #>> '{}')::jsonb)->>'via' AS via,
       min(s.created_at) AS stripe_cancelled_at
FROM pro_events c
LEFT JOIN pro_events s
  ON s.username = c.username AND s.reason = 'stripe_webhook'
 AND (s.event = 'pro_trial_cancelled'
      OR (s.event = 'pro_subscription_cancelled' AND ((s.metadata #>> '{}')::jsonb)->>'scheduled' = 'true'))
 AND s.created_at BETWEEN c.created_at AND c.created_at + interval '1 hour'
WHERE c.event = 'manage_subscription_clicked'
  AND ((c.metadata #>> '{}')::jsonb)->>'intent' = 'cancel'
  AND c.created_at >= :since
GROUP BY 1, 2, 3 ORDER BY 2;
```

**Traps.** n is a handful a month: read rows, not rates, until 20+. A
`login_link` row with `error = 'no_customer'` is a paying person whose
account row does not hold the Stripe customer (bought as a guest and signed
in to an older account) — a fix by hand, not noise. Before the deploy every
registered row is `login_link` with `error` `http_404` or `network` (an
undeployed function may fail the CORS preflight, which reads as `network`);
read from the deploy date. `error = 'tab_closed'` means the person closed
the blank tab before the answer came, and nothing was opened (its `via` is `none`, so it never counts toward reach). Only
`intent = 'cancel'` opens Stripe's cancel flow: the Pro panel's "Cancel
subscription" button; "Change plan or card", the profile's "Manage
subscription" and the trial lines send `manage` (portal home).

## `review_invites`

Every paying customer is invited to review SQL Quest on Trustpilot the same
way, at the same moment (2026-12-11). Trustpilot's guidelines forbid choosing
who is asked; the founder's rule is that nobody is asked before they have
paid, and nobody twice. The stripe-webhook sends `first_payment_thanks`
(supabase/functions/stripe-webhook/first-payment-email.ts) once per person
ever, on the first payment — `pro_purchase_completed` (`reason =
'stripe_webhook'`), the paid checkout or the after-trial charge — with the
Trustpilot AFS address in BCC when the secret `TRUSTPILOT_AFS_BCC` is set.
`email_events.meta->>trustpilot_invite` says whether the invitation rode on
it; `meta->>source` is `checkout` | `pending_checkout` | `after_trial` |
`unapplied`; `not_sent` rows carry `why` (`no_address` | `prior_payer` — a
returning buyer, never thanked "for joining"). A `sending` row is written
before each mail call (the dedupe's claim): count people by `sent`, never by
rows. A person with a `sending` row and no `sent` / `send_failed` row is
UNKNOWN (the worker died mid-send) — not sent, not missing; it blocks a
resend by design. Known open edge: two webhook invocations at the same
moment could both pass the read; a partial unique index on
`(template, lower(email))` would close it (a migration for the founder). A $0 checkout (100% coupon) is not a payment and sends nothing.

1. **Coverage** — of `pro_purchase_completed` rows after the deploy date,
   the share whose person has a `first_payment_thanks` row with `event =
   'sent'`. Internal accounts are excluded from both sides. Target 100%.
2. **Invited** — of those sent, the share with `trustpilot_invite = true`.
   Below 100% only by `emailOptOut` (or the secret unset).
3. **Reviews** — Trustpilot Business → Manage reviews: reviews whose source
   is "Automatic Feedback Service" (Trustpilot labels them; there is no API
   on the free plan, so this is a hand read), over invited.

Traps: the four review requests the founder wrote by hand on 2026-12-10/11
(and one more on 12-07) are outside this — they were sent from Gmail, not
the webhook. Those five people already paid, so the webhook never invites
them unless one of them pays a first time again under a new account. A
review that Trustpilot holds as "pending" (the first one, 2026-12-11) shows in
Business, not on the public page.

## `return_first_run`

**Clarity A/B (`clarityFirstScreen`; plan
`docs/plans/clarity-first-screen-2026-12-12.md`; ledger "clarity: one next
step and a progress line").** The question the change answers: when a
returning person opens the app, do they know where to start?

Of people in scope (a person with at least one solve, opening the app on a
later UTC day than their first `app_opened`; `clarityInScope` in
`src/utils/next-step.js`), counted **once per person** on their first
in-scope day (the day of `clarity_assigned`): the share with a
`challenge_first_run` (or, as a cross-check, any `challenge_run`) within 30
minutes of that day's first `app_opened`. People by `aid`. Split by `clArm`
(`clarity` / `control`) and always 2×2 with `fqArm` (the free-quota holdout
is live until its 2027-01-02 read). Same crawler filter and internal-account
exclusions as `second_session_7d`.

- **Events, all from the flip, all carrying `clArm`:**
  - `clarity_assigned {arm, solves, tab}`, once per person: this is the
    denominator;
  - `clarity_next_shown {source: goal|resume|path|curriculum|daily|free_paths, kind, skill, difficulty}`,
    once per person per day;
  - `clarity_next_started {source, kind}`;
  - `clarity_fold_opened {surface: guide|quests}`.
- **Baseline:** read by the laptop for in-scope people over 2026-11-14 →
  12-12. Before the flip there is no `clarity_assigned`, so the baseline's
  denominator is people with ≥ 1 prior solve and an `app_opened` on a later
  UTC day, at their first such day. No arm, one number.
- **Traps:**
  - `app_opened` fires once per browser per UTC day, so a person whose tab
    stayed open across midnight has no row that day. Count only days with
    an `app_opened` in both arms. The bias is the same in both arms.
  - Never pool across `clArm` values or across the holdout's arms.
  - A person enrolled in tournament arm B/D is never in scope (their
    `pathUi` reshapes these screens). If one shows up with a `clArm`, it is
    a bug to report, not a row to count.

## `return_next_7d`

The `second_session_7d` question asked one session later, for the clarity
A/B. Of people with `clarity_assigned` at least 7 days before the read: the
share with another `app_opened` on a later UTC day, at most 7 days after the
`clarity_assigned` day. Split by `clArm`, 2×2 with `fqArm`; the same filter
as `return_first_run`. The baseline is the same population read the same way
over 2026-11-14 → 12-05 (laptop).

- **Guardrails for the same A/B:**
  - `practice_next_day` (solver-days, registered) is not lower in `clarity`;
  - `modal_click_rate` and `pro_checkout_clicked` per in-scope person are
    not lower in `clarity`, because the fold must not hide the ways to Pro;
  - `clarity_fold_opened` days / `clarity_next_shown` days in `clarity`:
    above 50% means the fold hides something people need, and under 10% at
    6 weeks means the next change can remove the least-opened block.

## `tutoring_door`

The 1:1 session door (defined 2026-12-13, in the PR that adds its events,
before the flag flips — rule 6b; flag `tutoringDoor`, ledger "the 1:1
session door"). A funnel of **people**, by `surface` (`stuck`,
`mock_result`, `coach`) and in total:

1. **shown**: a `tutoring_door_shown` row (written once per browser session
   per surface while the card renders);
2. **clicked**: a `tutoring_door_clicked` after their first shown;
3. **request**: for a click with `hasLink = false`, a `feedback` row with
   `topic = 'tutoring'` from the same username within 30 minutes of the
   click; for `hasLink = true` the click itself is the last step the app can
   see (the booking happens on the founder's calendar and is counted by
   hand).

Beside the funnel, never in it: `tutoring_door_dismissed` people.

A person is `((metadata #>> '{}')::jsonb)->>'aid'`; rows with no aid are
dropped. Shared filters and the fleet's bot filters apply; internal accounts
out. Every row carries `surface`, `hasLink`, `solves`, `pro`.

```sql
-- :d = the flip date; window d .. d + 28 days
WITH ev AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid'     AS aid,
         ((metadata #>> '{}')::jsonb)->>'surface' AS surface,
         event, created_at
  FROM pro_events
  WHERE event IN ('tutoring_door_shown', 'tutoring_door_clicked', 'tutoring_door_dismissed')
    AND created_at >= :d AND created_at < :d + interval '28 days'
    AND <shared filters>
    AND coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
)
SELECT surface,
       count(DISTINCT aid) FILTER (WHERE event = 'tutoring_door_shown')     AS shown,
       count(DISTINCT aid) FILTER (WHERE event = 'tutoring_door_clicked')   AS clicked,
       count(DISTINCT aid) FILTER (WHERE event = 'tutoring_door_dismissed') AS dismissed
FROM ev WHERE aid IS NOT NULL
GROUP BY ROLLUP (surface);
```

Requests are read from `feedback` (`topic = 'tutoring'`) as verbatims, not
aggregated: n will be small.

## `practice_company_filter`

The Practice tab's company dropdown (defined 2026-12-17, in the PR that adds
it; design review B1, ledger "the company filter comes first"). A count of
**people**, by `company`:

1. **picked**: a `practice_company_filter` row with a non-null `company`
   (`from = 'practice_filter'`; a pick back to "All companies" writes
   `company = null` and is not counted);
2. **opened**: of them, a `challenge_opened` whose `challengeId` is tagged
   with that company (`src/data/challenge-companies.js`) within 30 minutes of
   the pick;
3. **solved**: a correct solve of such a challenge within the same day.

There is no baseline row: the twelve buttons this replaced wrote no event.
The first 14 days after merge are the baseline for themselves; the read
compares days 15–28 against them, and Capital One + Revolut picks against
the rest (the two sets the old buttons did not list).

A person is `((metadata #>> '{}')::jsonb)->>'aid'`; rows with no aid are
dropped. Shared filters and the fleet's bot filters apply; internal accounts
out. A `?company=` arrival sets the same filter without this event, so this
metric is the in-app choice only — never sum it with company-page arrivals.

```sql
-- :d = the merge date
WITH pick AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid'     AS aid,
         ((metadata #>> '{}')::jsonb)->>'company' AS company,
         created_at
  FROM pro_events
  WHERE event = 'practice_company_filter'
    AND created_at >= :d AND created_at < :d + interval '28 days'
    AND ((metadata #>> '{}')::jsonb)->>'company' IS NOT NULL
    AND <shared filters>
    AND coalesce(((metadata #>> '{}')::jsonb)->>'bot', 'false') <> 'true'
)
SELECT company,
       count(DISTINCT aid)                                     AS picked,
       count(DISTINCT aid) FILTER (WHERE created_at < :d + interval '14 days') AS picked_days_1_14,
       count(DISTINCT aid) FILTER (WHERE created_at >= :d + interval '14 days') AS picked_days_15_28
FROM pick WHERE aid IS NOT NULL
GROUP BY ROLLUP (company)
ORDER BY picked DESC;
-- opened / solved: join pick to challenge_opened and the solve rows on aid,
-- 30 minutes / same day, keeping challengeIds tagged with pick.company.
```

## `skillmap_two_blocks`

Coach viewers who go on to a challenge, and whether the Skillmap's own button
is the door (design review B3, 2026-12-17).

- Denominator: people (aid in metadata) with `coach_tab_viewed` in the window,
  at their first view.
- Numerator: of those, people with `challenge_opened` within 1 day of it.
- Side reads: people with `skillmap_next_clicked` {skill, surface} and
  `skillmap_start_clicked` {surface}, `surface='coach_skillmap'`.

```sql
WITH e AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, event, created_at FROM pro_events
  WHERE created_at >= :since AND event IN ('coach_tab_viewed','challenge_opened','skillmap_next_clicked','skillmap_start_clicked') AND <shared filters>
), v AS (SELECT aid, min(created_at) t FROM e WHERE event='coach_tab_viewed' AND aid IS NOT NULL GROUP BY aid)
SELECT (SELECT count(*) FROM v) AS viewers,
       (SELECT count(DISTINCT v.aid) FROM v JOIN e ON e.aid=v.aid AND e.event='challenge_opened' AND e.created_at BETWEEN v.t AND v.t + interval '1 day') AS opened_1d,
       (SELECT count(DISTINCT aid) FROM e WHERE event='skillmap_next_clicked') AS next_clickers,
       (SELECT count(DISTINCT aid) FROM e WHERE event='skillmap_start_clicked') AS start_clickers;
```

## `challenge_second_open`

Does a person who opens one challenge go on to another (design review B4,
2026-12-17: a menu that stays on screen and a way back from a challenge).

- Denominator: people (aid in metadata) with `challenge_opened` in the window,
  at their first open.
- Numerator: of those, people with another `challenge_opened` more than 5 s
  and at most 1 day after the first.
- Side read: people with `header_back_clicked` {challengeId, drill} (phone
  only).

```sql
WITH e AS (
  SELECT ((metadata #>> '{}')::jsonb)->>'aid' AS aid, created_at FROM pro_events
  WHERE created_at >= :since AND event = 'challenge_opened' AND <shared filters>
), f AS (SELECT aid, min(created_at) t FROM e WHERE aid IS NOT NULL GROUP BY aid)
SELECT (SELECT count(*) FROM f) AS openers,
       (SELECT count(DISTINCT f.aid) FROM f JOIN e ON e.aid = f.aid
          AND e.created_at > f.t + interval '5 seconds' AND e.created_at <= f.t + interval '1 day') AS second_open_1d;
```
