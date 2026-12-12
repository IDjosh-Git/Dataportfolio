-- Run in the same Supabase database as public.portfolio_projects.
-- Public visitors can INSERT pending reviews but cannot read reviewer emails or pending content.
create table if not exists public.project_reviews (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.portfolio_projects(id) on delete cascade,
 reviewer_name text not null check (char_length(btrim(reviewer_name)) between 2 and 80),
 reviewer_email text not null check (char_length(btrim(reviewer_email)) between 5 and 254 and reviewer_email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 rating smallint not null check (rating between 1 and 5),
 title text check (title is null or char_length(title) <= 120),
 body text not null check (char_length(btrim(body)) between 20 and 1000),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),
 reviewed_at timestamptz
);
create index if not exists project_reviews_project_status_created_idx on public.project_reviews(project_id,status,created_at desc);
alter table public.project_reviews enable row level security;
revoke all on public.project_reviews from anon, authenticated;
grant insert (project_id,reviewer_name,reviewer_email,rating,title,body) on public.project_reviews to anon,authenticated;
-- Only allow reviews for existing published projects; status/default cannot be supplied via granted columns.
drop policy if exists visitor_insert_pending_review on public.project_reviews;
create policy visitor_insert_pending_review on public.project_reviews for insert to anon,authenticated
with check (status='pending' and exists (select 1 from public.portfolio_projects p where p.id=project_id and p.is_published=true));
-- A view owned by the migration owner (not a public role) deliberately exposes only approved, non-sensitive fields.
-- PostgreSQL views execute as their owner by default; do not set security_invoker=true for this view.
create or replace view public.project_public_reviews with (security_barrier=true) as
select id,project_id,reviewer_name,rating,title,body,created_at
from public.project_reviews where status='approved'
and exists(select 1 from public.portfolio_projects p where p.id=project_id and p.is_published=true);
revoke all on public.project_public_reviews from public;
grant select on public.project_public_reviews to anon,authenticated;
-- Moderation (Supabase SQL Editor, trusted account only):
-- UPDATE public.project_reviews SET status='approved', reviewed_at=now() WHERE id='<review_uuid>';
-- The service-role API key must NEVER be embedded in public JavaScript.
