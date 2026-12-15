-- Educator invites: Pro opens the moment an invited teacher's account exists
-- (2026-12-15, founder's go in chat: "evet kur, 6 ay olsun").
--
-- Why: on 2026-12-13/14 a short list of teachers was written to by hand on
-- LinkedIn. Several answered with the email they would sign up with, and
-- each was told "sign up with that email and I'll turn Pro on the same day".
-- Pro is server-owned (20260914100000: sq_save_user keeps every plan field),
-- so until now that meant the founder running SQL by hand, hours after the
-- moment the teacher first looked. This makes the grant immediate.
--
-- What:
--   * public.educator_invites — one row per invited email: the teacher's
--     first name, their own attribution code (src, `edu_<name>`, the same
--     one their students' link carries), what we asked them to judge
--     (focus, a fixed key the welcome screen turns into words), the Pro
--     term in days (182 = six months), and, once claimed, which account
--     took it and when. The founder inserts the rows by hand
--     (supabase/manual/educator-invites-insert.sql is the template); no
--     email or name is in this repository — it is public.
--   * public.sq_claim_educator_invite(p_username, p_token) — the grant.
--     Called by the app after a sign-in or a registration. It answers only
--     to a browser that holds this account's session token (minted by the
--     account-login edge function after a correct password; checked here
--     exactly as sq_load_account checks it), so the anon key alone cannot
--     claim anything for anyone. It reads the account's OWN email from the
--     row (never one the caller sends), locks the invite, and grants once:
--     an invite claimed by one account answers 'not_invited' to every other
--     account, the same answer as an email that was never invited, so the
--     function cannot be used to learn who is on the list.
--     The plan keys are MERGED into users.data under the row's lock
--     (data || jsonb_build_object(...)), the pilot-seat pattern
--     (20261201100000): proStatus true, proType 'educator', proExpiry
--     (ISO, UTC, ms), proAutoRenew false, proGrantReason 'educator:<src>'.
--     An account already Pro for longer keeps the later end date. A paying
--     account (or a Stripe trial) is never touched: status 'paid_pro', and
--     the invite stays unclaimed.
--     One pro_events row, event 'educator_pro_granted', reason 'educator',
--     metadata {src, focus, term_days} — never the email.
--
-- Why not "only after the email is verified": measured 2026-12-15, 9 of 54
-- Supabase Auth sign-ups since 2026-11-01 ever confirmed their address, and
-- the auth-modal register path writes emailVerified true without a check.
-- Gating on confirmation would have withheld the promise from most of the
-- teachers it was made to. The exposure instead: someone who saw a teacher's
-- address in the LinkedIn thread registers with it first. They get six
-- months of Pro, once (the invite is then claimed), and the real teacher
-- meets "this email is already registered" and writes to us. Accepted.
--
-- Statuses (bound to EDUCATOR_CLAIM_STATUSES in src/utils/educator-invite.js
-- by tests/educator-invite.test.js): ok, already_claimed, not_invited,
-- paid_pro, account_required, token_invalid.
--
-- Who can call it: anon and authenticated (the browser), with a valid
-- session token. The tables: nobody but the service role (RLS on, no policy,
-- revoked). Nothing here touches a users trigger, and nothing is revoked from
-- anon that a users trigger calls (CLAUDE.md, "Database writes").
--
-- Apply:     supabase db query --linked -f supabase/migrations/20261215120000_educator_invites.sql
-- Roll back: supabase/manual/20261215_educator_invites_rollback.sql
-- Replica:   supabase/manual/educator-invites-replica-test.sql (local Postgres only)

begin;

create table if not exists public.educator_invites (
  email       text primary key check (email = lower(btrim(email)) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name        text not null check (length(btrim(name)) between 1 and 60),
  src         text not null check (src ~ '^edu_[a-z0-9_]{2,40}$'),
  focus       text not null default 'general'
              check (focus in ('general', 'company_sets', 'beginners', 'interview_habit')),
  term_days   int  not null default 182 check (term_days between 1 and 366),
  created_at  timestamptz not null default now(),
  claimed_by  text unique,
  claimed_at  timestamptz,
  pro_expiry  timestamptz
);
alter table public.educator_invites enable row level security;
revoke all on public.educator_invites from anon, authenticated;

create or replace function public.sq_claim_educator_invite(p_username text, p_token text)
returns table (status text, name text, src text, focus text, pro_expiry timestamptz, term_days int)
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  u       public.users%rowtype;
  i       public.educator_invites%rowtype;
  v_email text;
  v_now   timestamptz := now();
  v_type  text;
  v_exp   timestamptz;
  v_live  boolean;
  v_until timestamptz;
begin
  if p_username is null or p_username = '' or p_username like 'guest\_%' then
    return query select 'account_required'::text, null::text, null::text, null::text, null::timestamptz, null::int;
    return;
  end if;

  -- The session token: the same check sq_load_account makes (20260923100000).
  if p_token is null or p_token = '' or not exists (
       select 1 from public.account_sessions s
        where s.username = p_username
          and s.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
     ) then
    return query select 'token_invalid'::text, null::text, null::text, null::text, null::timestamptz, null::int;
    return;
  end if;

  select * into u from public.users uu where uu.username = p_username for update;
  if not found then
    return query select 'account_required'::text, null::text, null::text, null::text, null::timestamptz, null::int;
    return;
  end if;

  v_email := lower(btrim(coalesce(nullif(u.email, ''), u.data->>'email', '')));
  if v_email = '' then
    return query select 'not_invited'::text, null::text, null::text, null::text, null::timestamptz, null::int;
    return;
  end if;

  select * into i from public.educator_invites ei where ei.email = v_email for update;
  if not found or (i.claimed_by is not null and i.claimed_by <> p_username) then
    return query select 'not_invited'::text, null::text, null::text, null::text, null::timestamptz, null::int;
    return;
  end if;
  if i.claimed_by = p_username then
    return query select 'already_claimed'::text, i.name, i.src, i.focus, i.pro_expiry, i.term_days;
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
    return query select 'paid_pro'::text, i.name, i.src, i.focus, null::timestamptz, i.term_days;
    return;
  end if;

  v_until := v_now + make_interval(days => i.term_days);
  if v_live and v_exp > v_until then
    v_until := v_exp;
  end if;

  update public.educator_invites ei
     set claimed_by = p_username, claimed_at = v_now, pro_expiry = v_until
   where ei.email = i.email;

  update public.users uu
     set data = coalesce(uu.data, '{}'::jsonb) || jsonb_build_object(
           'proStatus', true,
           'proType', 'educator',
           'proExpiry', to_char(v_until at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
           'proAutoRenew', false,
           'proGrantReason', 'educator:' || i.src
         ),
         updated_at = v_now
   where uu.username = p_username;

  insert into public.pro_events (event, username, reason, metadata)
  values ('educator_pro_granted', p_username, 'educator',
          jsonb_build_object('src', i.src, 'focus', i.focus, 'term_days', i.term_days));

  return query select 'ok'::text, i.name, i.src, i.focus, v_until, i.term_days;
end;
$function$;

revoke all on function public.sq_claim_educator_invite(text, text) from public;
grant execute on function public.sq_claim_educator_invite(text, text) to anon, authenticated, service_role;

commit;
