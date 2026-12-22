-- Roll back 20261210120000_profile_review_usage.sql.
-- Turn `profileFitReview` off first: with the table gone the edge function
-- answers `unavailable` to every review.
begin;
drop function if exists public.sq_give_back_profile_review(text, date, text);
drop function if exists public.sq_take_profile_review(text, date, int);
drop table if exists public.profile_review_usage;
commit;
