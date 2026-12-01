-- Roll back supabase/migrations/20261201100000_pilot_codes.sql.
--
-- Drops the claim function and both tables. Accounts already granted a seat
-- KEEP their Pro: the grant wrote plan keys into users.data, and this file
-- does not take them back (a pilot person mid-term is not punished for a
-- rollback). To end those seats early, run the commented block below first —
-- it is a decision, not part of the rollback.
--
--   -- update public.users u
--   --    set data = u.data || jsonb_build_object('proStatus', false),
--   --        updated_at = now()
--   --  where u.data->>'proType' = 'pilot';
--
-- Run: supabase db query --linked -f supabase/manual/20261201_pilot_codes_rollback.sql

begin;

drop function if exists public.sq_claim_pilot_seat(text, text);
drop table if exists public.pilot_redemptions;
drop table if exists public.pilot_codes;

commit;
