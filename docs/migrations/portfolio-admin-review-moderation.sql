-- Execute AFTER portfolio-visitor-reviews.sql in Supabase SQL Editor.
-- Owner-only access is enforced in Postgres RLS, not solely in the browser.
-- Update the email below if the registered admin email changes.
revoke select, update, delete on public.project_reviews from anon;
grant select, update (status, reviewed_at) on public.project_reviews to authenticated;
drop policy if exists project_reviews_owner_select on public.project_reviews;
create policy project_reviews_owner_select on public.project_reviews
for select to authenticated using ((select auth.jwt()->>'email') = 'esoterikjoshua@gmail.com');
drop policy if exists project_reviews_owner_update on public.project_reviews;
create policy project_reviews_owner_update on public.project_reviews
for update to authenticated
using ((select auth.jwt()->>'email') = 'esoterikjoshua@gmail.com')
with check ((select auth.jwt()->>'email') = 'esoterikjoshua@gmail.com');
-- No DELETE permission: use Reject to hide reviews while retaining an audit trail.
-- The existing anonymous approved-only public view continues serving the case study.
