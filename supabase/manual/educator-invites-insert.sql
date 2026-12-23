-- Template: add invited teachers (the founder runs this; it is never
-- committed with real rows — the repository is public).
--
-- Copy this file OUTSIDE the repository, replace the example rows, run:
--   supabase db query --linked -f <your copy>
--
-- email     the address the teacher said they would sign up with (lower case)
-- name      first name, as the welcome screen greets them
-- src       their attribution code, edu_<name>: the same code as the link
--           their students get (sqlquest.app/app/?src=edu_<name>)
-- focus     what we asked them to judge, one of:
--             general          no specific ask
--             company_sets     "which company-set questions look like the work"
--             beginners        "is it too hard for people just starting"
--             interview_habit  "does it train the habit an interview needs"
-- term_days 182 (six months, founder 2026-12-15) unless decided otherwise
--
-- Re-running is safe: an email already on the list is left as it is.

insert into public.educator_invites (email, name, src, focus, term_days) values
  ('teacher@example.com', 'Example', 'edu_example', 'general', 182)
on conflict (email) do nothing;

-- Who has claimed so far:
-- select name, src, focus, claimed_by, claimed_at, pro_expiry
--   from public.educator_invites order by claimed_at desc nulls last;
