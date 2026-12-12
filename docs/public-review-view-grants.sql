-- The security-invoker public review view needs SELECT on its safe underlying columns.
-- Reviewer email and moderation timestamps remain private. Existing approved-only RLS remains in force.
begin;
do $$ begin
 if not (select relrowsecurity from pg_class where oid='public.project_reviews'::regclass) then
  raise exception 'Review RLS must remain enabled';
 end if;
 if not exists (select 1 from pg_policies where schemaname='public' and tablename='project_reviews' and policyname='project_reviews_public_approved_read' and qual like '%approved%' and qual like '%is_published%') then
  raise exception 'Approved published-project review policy is required';
 end if;
end $$;
grant select(id,project_id,reviewer_name,rating,title,body,created_at,status) on public.project_reviews to anon;
commit;
