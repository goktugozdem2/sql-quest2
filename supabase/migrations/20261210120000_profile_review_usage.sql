-- LinkedIn profile fit review: the monthly quota (2026-12-10).
--
-- Why: the founder's spec (get-hired design doc r2, approved 2026-12-10) —
-- an in-app review of a person's LinkedIn profile against their own target,
-- Pro only, 3 a calendar month (UTC), no extra charge. The quota must hold
-- on the server: a client count is a suggestion, and every review spends
-- Anthropic budget from the tutor's $10 workspace.
--
-- What:
--   * public.profile_review_usage — one row per (username, month), month the
--     first day of the UTC calendar month. `used` counts reviews taken;
--     `given_back` counts quota returned for a not-a-profile answer (once a
--     month — the edge function gives back on a server-side failure too, but
--     that path does not touch `given_back`).
--   * public.sq_take_profile_review(p_username, p_month, p_limit) — takes one
--     review atomically: inserts the row or increments `used` only while
--     used < p_limit; returns the new `used`, or NULL at the limit. Two tabs
--     pressing at once cannot get a fourth (the ON CONFLICT … WHERE shape of
--     increment_ai_usage, 20261016100000).
--   * public.sq_give_back_profile_review(p_username, p_month, p_reason) —
--     returns one review: reason 'server' (our failure) always; reasons
--     'not_a_profile' and 'bad_answer' (an answer outside the shape — both
--     can be provoked from the pasted text) only while given_back = 0 this
--     month, one give-back between them (stops a loop of free model calls). Returns the new `used`, or NULL
--     when nothing was given back.
--
-- Nothing of the profile or the result is stored here or anywhere on the
-- server (spec r2 fix 2): only the count.
--
-- Who can call it: the service role only (the `profile-review` edge
-- function). RLS on, no policy; anon / authenticated have nothing on the
-- table or the functions. Nothing here touches a users trigger.
--
-- Apply:     supabase db query --linked -f supabase/migrations/20261210120000_profile_review_usage.sql
-- Roll back: supabase/manual/20261210_profile_review_usage_rollback.sql
-- Probe:     supabase/manual/profile-review-usage-probe.sql (rolled back)

begin;

create table if not exists public.profile_review_usage (
  username    text not null check (length(username) between 2 and 64),
  month       date not null check (extract(day from month) = 1),
  used        int  not null default 0 check (used >= 0),
  given_back  int  not null default 0 check (given_back >= 0),
  updated_at  timestamptz not null default now(),
  primary key (username, month)
);
alter table public.profile_review_usage enable row level security;
revoke all on public.profile_review_usage from anon, authenticated;

create or replace function public.sq_take_profile_review(p_username text, p_month date, p_limit int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_used int;
begin
  if p_username is null or p_month is null or p_limit is null or p_limit < 1 then
    return null;
  end if;
  insert into public.profile_review_usage (username, month, used, updated_at)
  values (p_username, p_month, 1, now())
  on conflict (username, month) do update
    set used = profile_review_usage.used + 1,
        updated_at = now()
    where profile_review_usage.used < p_limit
  returning used into v_used;
  return v_used;  -- NULL: the row existed and was already at the limit
end;
$$;

create or replace function public.sq_give_back_profile_review(p_username text, p_month date, p_reason text)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_used int;
begin
  if p_reason = 'server' then
    update public.profile_review_usage
       set used = used - 1, updated_at = now()
     where username = p_username and month = p_month and used > 0
    returning used into v_used;
  elsif p_reason in ('not_a_profile', 'bad_answer') then
    update public.profile_review_usage
       set used = used - 1, given_back = given_back + 1, updated_at = now()
     where username = p_username and month = p_month and used > 0 and given_back = 0
    returning used into v_used;
  end if;
  return v_used;
end;
$$;

revoke all on function public.sq_take_profile_review(text, date, int) from public, anon, authenticated;
revoke all on function public.sq_give_back_profile_review(text, date, text) from public, anon, authenticated;
grant execute on function public.sq_take_profile_review(text, date, int) to service_role;
grant execute on function public.sq_give_back_profile_review(text, date, text) to service_role;

commit;
