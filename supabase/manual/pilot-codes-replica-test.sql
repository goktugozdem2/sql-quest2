-- Replica test for migration 20261201100000_pilot_codes.sql.
-- LOCAL Postgres only:  psql -v ON_ERROR_STOP=1 -d <scratch db> -f this file
-- (run from the repo root). Recreates the roles and the users table shape it
-- needs, applies the migration, and asserts: the seat cap, one seat per
-- account per code, an expired code, a guest, a paying account, an account
-- already Pro for longer, the merge into users.data (other keys kept), and
-- the grants (service role only). Every code below is a made-up fixture.
\set ON_ERROR_STOP 1
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if;
end $$;
drop function if exists sq_claim_pilot_seat(text, text);
drop table if exists pilot_redemptions cascade;
drop table if exists pilot_codes cascade;
drop table if exists users cascade;
create table users (
  username text primary key, password_hash text, salt text, data jsonb,
  email text, created_at timestamptz default now(), updated_at timestamptz default now()
);
-- Supabase's default: a new table in public is granted to anon and
-- authenticated. Recreate it, so the migration's revokes are what is tested.
alter default privileges in schema public grant all on tables to anon, authenticated;
\i supabase/migrations/20261201100000_pilot_codes.sql
alter default privileges in schema public revoke all on tables from anon, authenticated;

insert into users (username, password_hash, data) values
  ('ada',   'h', '{"xp": 120, "solvedChallenges": [91, 92]}'),
  ('bo',    'h', '{"xp": 5}'),
  ('cy',    'h', '{}'),
  ('payer', 'h', jsonb_build_object('proStatus', true, 'proType', 'annual', 'proExpiry', to_char(now() + interval '200 days', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))),
  ('stripetrial', 'h', jsonb_build_object('proStatus', true, 'proType', 'monthly', 'proTrial', true, 'proExpiry', to_char(now() + interval '5 days', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))),
  ('longref', 'h', jsonb_build_object('proStatus', true, 'proType', 'referral_trial', 'proExpiry', to_char(now() + interval '400 days', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))),
  ('shortref', 'h', jsonb_build_object('proStatus', true, 'proType', 'trial', 'proExpiry', to_char(now() + interval '3 days', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))),
  ('lapsed', 'h', jsonb_build_object('proStatus', true, 'proType', 'monthly', 'proExpiry', '2026-01-01T00:00:00Z')),
  ('guest_1790000000000', null, '{}');

insert into pilot_codes (code, org, seats, term_days, expires_at) values
  ('TWO-SEATS-TEST', 'Fixture Org', 2, 90, now() + interval '30 days'),
  ('CLOSED-TEST',    'Fixture Org', 10, 90, now() - interval '1 day'),
  ('WIDE-TEST',      'Fixture Two', 50, 90, now() + interval '30 days');

do $$
declare r record; d jsonb;
begin
  -- the code's own check refuses a lower-case or too-short code on insert
  begin
    insert into pilot_codes (code, org, seats, term_days, expires_at) values ('abc', 'x', 1, 1, now() + interval '1 day');
    assert false, 'a malformed code must be refused by the check';
  exception when check_violation then null;
  end;

  -- unknown code
  select * into r from sq_claim_pilot_seat('NOPE-NOPE', 'ada');
  assert r.status = 'not_found', r::text;

  -- first seat: ok, case and spaces normalised, one seat left
  select * into r from sq_claim_pilot_seat('  two-seats-test ', 'ada');
  assert r.status = 'ok' and r.seats_left = 1 and r.org = 'Fixture Org' and r.term_days = 90, r::text;
  assert r.pro_expiry between now() + interval '89 days 23 hours' and now() + interval '90 days 1 hour', r::text;
  select data into d from users where username = 'ada';
  assert d->>'proStatus' = 'true' and d->>'proType' = 'pilot' and d->>'proAutoRenew' = 'false', d::text;
  assert d->>'proGrantReason' = 'pilot:Fixture Org', d::text;
  assert d->>'proExpiry' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$', d::text;
  -- the merge kept the progress keys
  assert (d->>'xp')::int = 120 and d->'solvedChallenges' = '[91, 92]'::jsonb, d::text;

  -- one seat per account per code: the second press is refused and takes no seat
  select * into r from sq_claim_pilot_seat('TWO-SEATS-TEST', 'ada');
  assert r.status = 'already_redeemed', r::text;
  assert (select count(*) from pilot_redemptions where code = 'TWO-SEATS-TEST') = 1;

  -- and the unique key holds even past the function
  begin
    insert into pilot_redemptions (code, username, pro_expiry) values ('TWO-SEATS-TEST', 'ada', now());
    assert false, 'a second redemption row for the same account must be refused';
  exception when unique_violation then null;
  end;

  -- second seat: ok, none left
  select * into r from sq_claim_pilot_seat('TWO-SEATS-TEST', 'bo');
  assert r.status = 'ok' and r.seats_left = 0, r::text;

  -- the cap: a third account is refused and its row is untouched
  select * into r from sq_claim_pilot_seat('TWO-SEATS-TEST', 'cy');
  assert r.status = 'full', r::text;
  assert (select count(*) from pilot_redemptions where code = 'TWO-SEATS-TEST') = 2;
  assert (select data from users where username = 'cy') = '{}'::jsonb;

  -- a closed code
  select * into r from sq_claim_pilot_seat('CLOSED-TEST', 'cy');
  assert r.status = 'expired', r::text;

  -- a guest row, and a name with no row
  select * into r from sq_claim_pilot_seat('WIDE-TEST', 'guest_1790000000000');
  assert r.status = 'account_required', r::text;
  select * into r from sq_claim_pilot_seat('WIDE-TEST', 'nobody');
  assert r.status = 'account_required', r::text;

  -- a paying account is never touched (annual, and a Stripe trial on monthly)
  select * into r from sq_claim_pilot_seat('WIDE-TEST', 'payer');
  assert r.status = 'paid_pro', r::text;
  assert (select data->>'proType' from users where username = 'payer') = 'annual';
  select * into r from sq_claim_pilot_seat('WIDE-TEST', 'stripetrial');
  assert r.status = 'paid_pro', r::text;

  -- already Pro past the pilot's end: refused; a shorter free Pro: replaced
  select * into r from sq_claim_pilot_seat('WIDE-TEST', 'longref');
  assert r.status = 'already_pro_longer', r::text;
  select * into r from sq_claim_pilot_seat('WIDE-TEST', 'shortref');
  assert r.status = 'ok', r::text;
  assert (select data->>'proType' from users where username = 'shortref') = 'pilot';

  -- a lapsed subscription is not live: it gets the seat
  select * into r from sq_claim_pilot_seat('WIDE-TEST', 'lapsed');
  assert r.status = 'ok', r::text;

  -- refusals took no seat on WIDE-TEST: only shortref and lapsed hold one
  assert (select count(*) from pilot_redemptions where code = 'WIDE-TEST') = 2;

  -- grants: service role only
  assert has_function_privilege('service_role', 'sq_claim_pilot_seat(text,text)', 'execute');
  assert not has_function_privilege('anon', 'sq_claim_pilot_seat(text,text)', 'execute'), 'anon must not execute';
  assert not has_function_privilege('authenticated', 'sq_claim_pilot_seat(text,text)', 'execute'), 'authenticated must not execute';
  assert not has_table_privilege('anon', 'pilot_codes', 'select'), 'anon must not read codes';
  assert not has_table_privilege('anon', 'pilot_redemptions', 'insert'), 'anon must not write redemptions';
  assert not has_table_privilege('authenticated', 'pilot_codes', 'select'), 'authenticated must not read codes';

  raise notice 'pilot codes replica test: all assertions passed';
end $$;
