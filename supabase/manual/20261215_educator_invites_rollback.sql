-- Roll back supabase/migrations/20261215120000_educator_invites.sql.
--
-- Drops the claim function and the invites table. Teachers already granted
-- KEEP their Pro: the grant wrote plan keys into users.data, and this file
-- does not take them back (a teacher mid-term is not punished for a
-- rollback). To end those grants early, run the commented block first — it
-- is a decision, not part of the rollback.
--
--   -- update public.users u
--   --    set data = u.data || jsonb_build_object('proStatus', false),
--   --        updated_at = now()
--   --  where u.data->>'proType' = 'educator';
--
-- Run: supabase db query --linked -f supabase/manual/20261215_educator_invites_rollback.sql

begin;

drop function if exists public.sq_claim_educator_invite(text, text);
drop table if exists public.educator_invites;

commit;
