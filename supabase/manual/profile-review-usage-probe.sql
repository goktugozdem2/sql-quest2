-- Probe for 20261210120000_profile_review_usage.sql. Everything rolls back.
--
-- Run AFTER the migration is applied:
--   supabase db query --linked -f supabase/manual/profile-review-usage-probe.sql
-- Expect the NOTICE lines below and no ERROR. Nothing persists.
begin;

-- 1. anon can neither read the table nor call the functions.
set local role anon;
do $$
begin
  begin
    perform 1 from public.profile_review_usage limit 1;
    raise exception 'PROBE FAIL: anon read profile_review_usage';
  exception when insufficient_privilege then
    raise notice 'probe 1a ok: anon cannot read the table';
  end;
  begin
    perform public.sq_take_profile_review('probe_user', date '2026-12-01', 3);
    raise exception 'PROBE FAIL: anon called sq_take_profile_review';
  exception when insufficient_privilege then
    raise notice 'probe 1b ok: anon cannot take a review';
  end;
end $$;
reset role;

-- 2. the service role takes 3, is refused the 4th, gets one back once for
--    not_a_profile, not twice, and always for server.
set local role service_role;
do $$
declare v int;
begin
  v := public.sq_take_profile_review('probe_user', date '2026-12-01', 3); if v <> 1 then raise exception 'PROBE FAIL take1 %', v; end if;
  v := public.sq_take_profile_review('probe_user', date '2026-12-01', 3); if v <> 2 then raise exception 'PROBE FAIL take2 %', v; end if;
  v := public.sq_take_profile_review('probe_user', date '2026-12-01', 3); if v <> 3 then raise exception 'PROBE FAIL take3 %', v; end if;
  v := public.sq_take_profile_review('probe_user', date '2026-12-01', 3); if v is not null then raise exception 'PROBE FAIL take4 %', v; end if;
  v := public.sq_give_back_profile_review('probe_user', date '2026-12-01', 'not_a_profile'); if v <> 2 then raise exception 'PROBE FAIL giveback1 %', v; end if;
  v := public.sq_give_back_profile_review('probe_user', date '2026-12-01', 'not_a_profile'); if v is not null then raise exception 'PROBE FAIL giveback2 %', v; end if;
  v := public.sq_give_back_profile_review('probe_user', date '2026-12-01', 'bad_answer'); if v is not null then raise exception 'PROBE FAIL bad_answer shares the bucket %', v; end if;
  v := public.sq_give_back_profile_review('probe_user', date '2026-12-01', 'server'); if v <> 1 then raise exception 'PROBE FAIL server %', v; end if;
  v := public.sq_take_profile_review('probe_user', date '2027-01-01', 3); if v <> 1 then raise exception 'PROBE FAIL new month %', v; end if;
  raise notice 'probe 2 ok: limit, give-backs and month rollover behave';
end $$;
reset role;

rollback;
