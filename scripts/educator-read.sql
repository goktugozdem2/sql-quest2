-- Per-educator table (2026-12-15, one row per teacher from 2026-12-17).
-- Each educator gets /app/?src=edu_<name>; the app keeps that src in
-- localStorage and stamps it as metadata.arrivalSrc on every pro_events row
-- the browser writes after.
--
-- One row per teacher: every row of educator_invites, plus any edu_ src that
-- brought someone without an invite row. A teacher who sent nobody still
-- shows, with zeros; that is the read.
--
-- Columns
--   invited / claimed     the invite row (claimed = the teacher's own
--                         account exists and took the Pro grant)
--   days_in               days since the invite (or the first arrival)
--   people                usernames seen with that arrivalSrc, the
--                         teacher's own account excluded (a guest who signs
--                         up later shows as two names until the merge; read
--                         `registered` for people)
--   registered, solved_1, solved_10
--   trials, paid, usd     stripe_webhook only: money truth
--                         (docs/data-driven-product.md)
--   verdict               the rule written 2026-12-17, before any data
--                         (docs/agent/metrics.md `educator_invite_funnel`):
--                           invest    : 1+ paid student
--                           low_touch : 30+ days in and under 10 people
--                           reading   : otherwise
--
-- metadata is double-encoded JSON (a string): unwrap with
-- ((metadata #>> '{}')::jsonb), as scripts/funnel-report.sql does.
-- educator_invites is service role only, so this runs linked, never as anon.
-- Names and emails stay in the database; this file holds none.
-- Read-only. Run: supabase db query --linked -f scripts/educator-read.sql
with ev as (
  select event, username, reason, created_at, ((metadata #>> '{}')::jsonb) as m
  from public.pro_events
),
teacher as (
  select src, created_at as invited, claimed_by, claimed_at
  from public.educator_invites
),
door as (
  select m->>'arrivalSrc' as src, username, min(created_at) as first_seen
  from ev
  where m->>'arrivalSrc' like 'edu\_%'
    and username is not null
  group by 1, 2
),
student as (
  select d.*
  from door d
  left join teacher t on t.src = d.src
  where t.claimed_by is distinct from d.username
),
solves as (
  select username, count(distinct m->>'challengeId') as solved
  from ev
  where event = 'challenge_solved'
  group by 1
),
paid as (
  select username,
         bool_or(event = 'pro_trial_started')      as trial,
         bool_or(event = 'pro_purchase_completed') as bought,
         coalesce(sum((m->>'amount_cents')::int)
                    filter (where event = 'pro_purchase_completed'), 0) / 100.0 as usd
  from ev
  where reason = 'stripe_webhook'
    and event in ('pro_purchase_completed', 'pro_trial_started')
  group by 1
),
per_src as (
  select s.src,
         count(*)                                                as people,
         count(*) filter (where s.username not like 'guest\_%')  as registered,
         count(*) filter (where coalesce(v.solved, 0) >= 1)      as solved_1,
         count(*) filter (where coalesce(v.solved, 0) >= 10)     as solved_10,
         count(*) filter (where p.trial)                         as trials,
         count(*) filter (where p.bought)                        as paid,
         coalesce(sum(p.usd), 0)                                 as usd,
         min(s.first_seen)                                       as first_arrival
  from student s
  left join solves v using (username)
  left join paid p   using (username)
  group by s.src
),
src_all as (
  select src from teacher
  union
  select src from per_src
)
select a.src,
       t.invited::date                                             as invited,
       t.claimed_at::date                                          as claimed,
       (current_date - coalesce(t.invited, x.first_arrival)::date) as days_in,
       coalesce(x.people, 0)     as people,
       coalesce(x.registered, 0) as registered,
       coalesce(x.solved_1, 0)   as solved_1,
       coalesce(x.solved_10, 0)  as solved_10,
       coalesce(x.trials, 0)     as trials,
       coalesce(x.paid, 0)       as paid,
       coalesce(x.usd, 0)        as usd,
       case
         when coalesce(x.paid, 0) >= 1 then 'invest'
         when current_date - coalesce(t.invited, x.first_arrival)::date >= 30
              and coalesce(x.people, 0) < 10 then 'low_touch'
         else 'reading'
       end as verdict
from src_all a
left join teacher t on t.src = a.src
left join per_src x on x.src = a.src
order by paid desc, people desc, invited;
