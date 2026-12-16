-- Per-educator read (2026-12-15). Each educator gets /app/?src=edu_<name>;
-- the app keeps that src in localStorage and stamps it as
-- metadata.arrivalSrc on every pro_events row the browser writes after.
-- People = usernames seen with that arrivalSrc (a guest who signs up later
-- shows as two names until the merge; read the registered row).
-- Money truth is stripe_webhook only (docs/data-driven-product.md).
-- metadata is double-encoded JSON (a string): unwrap with
-- ((metadata #>> '{}')::jsonb), as scripts/funnel-report.sql does.
-- Read-only. Run: supabase db query --linked -f scripts/educator-read.sql
with ev as (
  select event, username, reason, created_at, ((metadata #>> '{}')::jsonb) as m
  from public.pro_events
),
door as (
  select m->>'arrivalSrc' as src, username, min(created_at) as first_seen
  from ev
  where m->>'arrivalSrc' like 'edu\_%'
    and username is not null
  group by 1, 2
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
         bool_or(event = 'pro_purchase_completed') as bought
  from ev
  where reason = 'stripe_webhook'
    and event in ('pro_purchase_completed', 'pro_trial_started')
  group by 1
)
select d.src,
       count(*)                                                   as people,
       count(*) filter (where d.username not like 'guest\_%')     as registered,
       count(*) filter (where coalesce(s.solved, 0) >= 1)         as solved_1,
       count(*) filter (where coalesce(s.solved, 0) >= 10)        as solved_10,
       count(*) filter (where p.trial)                            as trials,
       count(*) filter (where p.bought)                            as paid,
       min(d.first_seen)                                          as first_arrival
from door d
left join solves s using (username)
left join paid p   using (username)
group by d.src
order by people desc;
