-- Pilot seat codes (2026-12-01).
--
-- Why: on 2026-11-30 two free pilots were approved (orchestrator, founder-
-- delegated; docs/agent/fleet/orchestrator-decisions.md, "(a) P1 pilots as
-- drafted") — Fullstack Academy (one cohort, up to 30 people, 3 months) and
-- Georgia Tech MSA career services (up to 50 students, 3 months). Pro is
-- server-owned (20260914100000: sq_save_user keeps every plan field), so a
-- seat could only be granted by hand in SQL, one person at a time.
--
-- What:
--   * public.pilot_codes — one row per code: the organisation, the seat cap,
--     the Pro term in days (counted from each redemption) and the date after
--     which the code stops opening seats. The founder inserts the rows
--     (docs/plans/pilot-codes.md); no code or organisation is in this file.
--   * public.pilot_redemptions — one row per (code, account), unique, so an
--     account takes one seat of a code, once.
--   * public.sq_claim_pilot_seat(p_code, p_username) — the grant. Locks the
--     code row (FOR UPDATE), so two people pressing for the last seat cannot
--     both get it; re-checks every rule the edge function's pure half
--     (supabase/functions/_shared/pilot-code.ts) checked before calling; then
--     inserts the redemption and MERGES the plan keys into users.data
--     (data || jsonb_build_object(...)) under the user row's lock, so a save
--     landing at the same moment cannot be overwritten with a stale blob.
--     Plan keys written: proStatus true, proType 'pilot', proExpiry (ISO,
--     UTC, ms), proAutoRenew false, proGrantReason 'pilot:<org>'. They are
--     server-owned keys: sq_save_user keeps them from the row.
--
-- Who can call it: the service role only. RLS is on for both tables with no
-- policy, and anon / authenticated have nothing on either table or on the
-- function. Nothing here touches a users trigger, and nothing is revoked
-- from anon that a users trigger calls (CLAUDE.md, "Database writes").
--
-- Statuses (bound to PILOT_STATUSES in _shared/pilot-code.ts by
-- tests/pilot-code.test.js): ok, not_found, expired, already_redeemed, full,
-- account_required, paid_pro, already_pro_longer.
--
-- Apply:     supabase db query --linked -f supabase/migrations/20261201100000_pilot_codes.sql
-- Roll back: supabase/manual/20261201_pilot_codes_rollback.sql
-- Replica:   supabase/manual/pilot-codes-replica-test.sql (local Postgres only)

begin;

create table if not exists public.pilot_codes (
  code        text primary key check (code ~ '^[A-Z0-9][A-Z0-9-]{3,39}$'),
  org         text not null check (length(btrim(org)) between 1 and 80),
  seats       int  not null check (seats between 1 and 500),
  term_days   int  not null check (term_days between 1 and 366),
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);
alter table public.pilot_codes enable row level security;
revoke all on public.pilot_codes from anon, authenticated;

create table if not exists public.pilot_redemptions (
  code         text not null references public.pilot_codes (code),
  username     text not null,
  redeemed_at  timestamptz not null default now(),
  pro_expiry   timestamptz not null,
  unique (code, username)
);
create index if not exists pilot_redemptions_username_idx on public.pilot_redemptions (username);
alter table public.pilot_redemptions enable row level security;
revoke all on public.pilot_redemptions from anon, authenticated;

create or replace function public.sq_claim_pilot_seat(p_code text, p_username text)
returns table (status text, org text, pro_expiry timestamptz, seats_left int, term_days int)
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  c       public.pilot_codes%rowtype;
  u       public.users%rowtype;
  v_code  text := upper(btrim(coalesce(p_code, '')));
  v_now   timestamptz := now();
  v_used  int;
  v_type  text;
  v_exp   timestamptz;
  v_live  boolean;
  v_until timestamptz;
begin
  select * into c from public.pilot_codes pc where pc.code = v_code for update;
  if not found then
    return query select 'not_found'::text, null::text, null::timestamptz, null::int, null::int;
    return;
  end if;
  if c.expires_at <= v_now then
    return query select 'expired'::text, c.org, null::timestamptz, null::int, c.term_days;
    return;
  end if;
  if exists (select 1 from public.pilot_redemptions r where r.code = c.code and r.username = p_username) then
    return query select 'already_redeemed'::text, c.org, null::timestamptz, null::int, c.term_days;
    return;
  end if;
  select count(*) into v_used from public.pilot_redemptions r where r.code = c.code;
  if v_used >= c.seats then
    return query select 'full'::text, c.org, null::timestamptz, 0, c.term_days;
    return;
  end if;

  select * into u from public.users uu where uu.username = p_username for update;
  if not found or p_username like 'guest\_%' then
    return query select 'account_required'::text, c.org, null::timestamptz, null::int, c.term_days;
    return;
  end if;

  v_type := u.data->>'proType';
  begin
    v_exp := nullif(u.data->>'proExpiry', '')::timestamptz;
  exception when others then
    v_exp := null;
  end;
  v_live := coalesce(u.data->>'proStatus', '') = 'true'
            and (v_type = 'lifetime' or (v_exp is not null and v_exp > v_now));
  if v_live and (v_type in ('monthly', 'annual', 'lifetime', 'quarterly') or coalesce(u.data->>'proTrial', '') = 'true') then
    return query select 'paid_pro'::text, c.org, null::timestamptz, null::int, c.term_days;
    return;
  end if;
  v_until := v_now + make_interval(days => c.term_days);
  if v_live and v_exp >= v_until then
    return query select 'already_pro_longer'::text, c.org, null::timestamptz, null::int, c.term_days;
    return;
  end if;

  insert into public.pilot_redemptions (code, username, redeemed_at, pro_expiry)
  values (c.code, p_username, v_now, v_until);

  update public.users uu
     set data = coalesce(uu.data, '{}'::jsonb) || jsonb_build_object(
           'proStatus', true,
           'proType', 'pilot',
           'proExpiry', to_char(v_until at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
           'proAutoRenew', false,
           'proGrantReason', 'pilot:' || c.org
         ),
         updated_at = v_now
   where uu.username = p_username;

  return query select 'ok'::text, c.org, v_until, c.seats - v_used - 1, c.term_days;
end;
$function$;

revoke all on function public.sq_claim_pilot_seat(text, text) from public;
revoke all on function public.sq_claim_pilot_seat(text, text) from anon, authenticated;
grant execute on function public.sq_claim_pilot_seat(text, text) to service_role;

commit;
