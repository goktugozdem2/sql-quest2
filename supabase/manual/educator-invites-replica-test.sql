-- Replica test for migration 20261215120000_educator_invites.sql.
-- LOCAL Postgres only:  psql -v ON_ERROR_STOP=1 -d <scratch db> -f this file
-- (run from the repo root). Recreates the roles and the table shapes it
-- needs (users, account_sessions, pro_events), applies the migration, and
-- asserts: no token / a wrong token / another account's token are refused;
-- a guest; an uninvited email; the grant (six months, merged into
-- users.data with the other keys kept, one pro_events row); a second call
-- (already_claimed, no second row); another account with the same email
-- cannot take a claimed invite and is told only 'not_invited'; a paying
-- account is left alone and its invite stays open; an account Pro for
-- longer keeps the later end; the email comes from the row, upper case and
-- the legacy data->>'email' included; and the grants. Every email below is a
-- made-up fixture on example.com.
\set ON_ERROR_STOP 1
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if;
end $$;
drop function if exists sq_claim_educator_invite(text, text);
drop table if exists educator_invites cascade;
drop table if exists account_sessions cascade;
drop table if exists pro_events cascade;
drop table if exists users cascade;
create table users (
  username text primary key, password_hash text, salt text, data jsonb,
  email text, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table account_sessions (
  username text not null, token_hash text not null primary key,
  created_at timestamptz not null default now(), last_used_at timestamptz not null default now()
);
create table pro_events (
  id bigserial primary key, event text not null, username text, reason text,
  metadata jsonb default '{}'::jsonb, created_at timestamptz default now()
);
alter default privileges in schema public grant all on tables to anon, authenticated;
\i supabase/migrations/20261215120000_educator_invites.sql
alter default privileges in schema public revoke all on tables from anon, authenticated;

insert into users (username, password_hash, email, data) values
  ('teach',   'h', 'teach@example.com', '{"xp": 40, "solvedChallenges": [91]}'),
  ('copycat', 'h', 'teach@example.com', '{}'),
  ('upper',   'h', 'Upper.Case@Example.com', '{}'),
  ('legacy',  'h', null, '{"email": "legacy@example.com"}'),
  ('payer',   'h', 'payer@example.com', jsonb_build_object('proStatus', true, 'proType', 'annual', 'proExpiry', to_char(now() + interval '200 days', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))),
  ('longpro', 'h', 'longpro@example.com', jsonb_build_object('proStatus', true, 'proType', 'pilot', 'proExpiry', to_char(now() + interval '300 days', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))),
  ('nobody',  'h', 'nobody@example.com', '{}'),
  ('guest_1790000000000', null, null, '{}');

insert into account_sessions (username, token_hash)
select u, encode(sha256(convert_to('tok-' || u, 'UTF8')), 'hex')
  from unnest(array['teach', 'copycat', 'upper', 'legacy', 'payer', 'longpro', 'nobody']) as u;

insert into educator_invites (email, name, src, focus, term_days) values
  ('teach@example.com',      'Tea',    'edu_tea',    'company_sets', 182),
  ('upper.case@example.com', 'Up',     'edu_up',     'beginners',    182),
  ('legacy@example.com',     'Leg',    'edu_leg',    'general',      182),
  ('payer@example.com',      'Pay',    'edu_pay',    'general',      182),
  ('longpro@example.com',    'Long',   'edu_long',   'general',      182);

do $$
declare r record; d jsonb; n int; exp_ts timestamptz;
begin
  -- the table's checks
  begin
    insert into educator_invites (email, name, src) values ('Mixed@Example.com', 'x', 'edu_x');
    assert false, 'an email not in lower case must be refused';
  exception when check_violation then null;
  end;
  begin
    insert into educator_invites (email, name, src) values ('x@example.com', 'x', 'teacher_x');
    assert false, 'a src without the edu_ prefix must be refused';
  exception when check_violation then null;
  end;
  begin
    insert into educator_invites (email, name, src, focus) values ('y@example.com', 'y', 'edu_y', 'anything');
    assert false, 'an unknown focus must be refused';
  exception when check_violation then null;
  end;

  -- refused: no token, a wrong token, another account's token
  select * into r from sq_claim_educator_invite('teach', null);
  assert r.status = 'token_invalid', r::text;
  select * into r from sq_claim_educator_invite('teach', 'tok-wrong');
  assert r.status = 'token_invalid', r::text;
  select * into r from sq_claim_educator_invite('teach', 'tok-copycat');
  assert r.status = 'token_invalid', r::text;
  -- a guest, an unknown account
  select * into r from sq_claim_educator_invite('guest_1790000000000', 'tok-x');
  assert r.status = 'account_required', r::text;
  -- not on the list
  select * into r from sq_claim_educator_invite('nobody', 'tok-nobody');
  assert r.status = 'not_invited' and r.name is null, r::text;
  select count(*) into n from pro_events;
  assert n = 0, 'nothing granted yet, so no event';

  -- the grant
  select * into r from sq_claim_educator_invite('teach', 'tok-teach');
  assert r.status = 'ok' and r.name = 'Tea' and r.src = 'edu_tea' and r.focus = 'company_sets' and r.term_days = 182, r::text;
  assert r.pro_expiry between now() + interval '181 days' and now() + interval '183 days', r::text;
  select data into d from users where username = 'teach';
  assert d->>'proStatus' = 'true' and d->>'proType' = 'educator' and d->>'proAutoRenew' = 'false'
     and d->>'proGrantReason' = 'educator:edu_tea', d::text;
  assert d->>'proExpiry' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$', d::text;
  assert (d->>'xp')::int = 40 and d->'solvedChallenges' = '[91]'::jsonb, 'the other keys are kept';
  select count(*) into n from pro_events where event = 'educator_pro_granted' and username = 'teach'
    and metadata = '{"src": "edu_tea", "focus": "company_sets", "term_days": 182}'::jsonb;
  assert n = 1, 'one event, no email in it';
  select count(*) into n from educator_invites where email = 'teach@example.com' and claimed_by = 'teach' and claimed_at is not null;
  assert n = 1, 'the invite is claimed';

  -- a second call: already claimed, nothing granted twice
  select * into r from sq_claim_educator_invite('teach', 'tok-teach');
  assert r.status = 'already_claimed' and r.name = 'Tea' and r.focus = 'company_sets', r::text;
  select count(*) into n from pro_events;
  assert n = 1, 'no second event';

  -- another account with the same email cannot take it, and learns nothing
  select * into r from sq_claim_educator_invite('copycat', 'tok-copycat');
  assert r.status = 'not_invited' and r.name is null, r::text;
  select data into d from users where username = 'copycat';
  assert d->>'proStatus' is null, 'copycat got nothing';

  -- the email comes from the row: upper case, and the legacy data->>'email'
  select * into r from sq_claim_educator_invite('upper', 'tok-upper');
  assert r.status = 'ok' and r.name = 'Up', r::text;
  select * into r from sq_claim_educator_invite('legacy', 'tok-legacy');
  assert r.status = 'ok' and r.name = 'Leg', r::text;

  -- a paying account is left alone; its invite stays open
  select * into r from sq_claim_educator_invite('payer', 'tok-payer');
  assert r.status = 'paid_pro', r::text;
  select data into d from users where username = 'payer';
  assert d->>'proType' = 'annual', d::text;
  select count(*) into n from educator_invites where email = 'payer@example.com' and claimed_by is null;
  assert n = 1, 'the paying account did not consume the invite';

  -- Pro for longer keeps the later end
  select (data->>'proExpiry')::timestamptz into exp_ts from users where username = 'longpro';
  select * into r from sq_claim_educator_invite('longpro', 'tok-longpro');
  assert r.status = 'ok' and r.pro_expiry >= exp_ts - interval '1 second', r::text;
  select data into d from users where username = 'longpro';
  assert d->>'proType' = 'educator' and (d->>'proExpiry')::timestamptz >= exp_ts - interval '1 second', d::text;

  -- grants: the browser may call the function; nobody but the owner touches the table
  assert has_function_privilege('anon', 'sq_claim_educator_invite(text, text)', 'execute'), 'anon may call';
  assert has_function_privilege('authenticated', 'sq_claim_educator_invite(text, text)', 'execute'), 'authenticated may call';
  assert not has_table_privilege('anon', 'educator_invites', 'select'), 'anon cannot read the list';
  assert not has_table_privilege('anon', 'educator_invites', 'insert'), 'anon cannot add to the list';
  assert not has_table_privilege('authenticated', 'educator_invites', 'select'), 'authenticated cannot read the list';
  assert (select relrowsecurity from pg_class where relname = 'educator_invites'), 'RLS is on';

  raise notice 'educator-invites replica test: all assertions passed';
end $$;
