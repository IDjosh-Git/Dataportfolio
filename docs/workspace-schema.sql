-- Additive recovery schema for the confirmed DataLearning portfolio owner.
-- No published rows are modified. Recovery never grants public/anonymous reads.
begin;
alter table public.portfolio_projects add column if not exists case_study jsonb;
alter table public.portfolio_projects add column if not exists media_gallery jsonb not null default '[]'::jsonb;
create table if not exists public.portfolio_workspace_state (
 user_id uuid not null references auth.users(id) on delete cascade,
 key text not null check (length(key) between 1 and 180),
 value jsonb not null check (octet_length(value::text)<=1048576),
 revision uuid not null default gen_random_uuid(),
 updated_at timestamptz not null default now(),
 primary key(user_id,key)
);
alter table public.portfolio_workspace_state enable row level security;
revoke all on public.portfolio_workspace_state from anon;
grant select,insert,update,delete on public.portfolio_workspace_state to authenticated;
create policy portfolio_workspace_owner on public.portfolio_workspace_state for all to authenticated
 using (user_id=(select auth.uid()) and user_id='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid)
 with check (user_id=(select auth.uid()) and user_id='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('portfolio-ai-private','portfolio-ai-private',false,15000000,
 array['application/pdf','image/jpeg','image/png','image/webp','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/csv','text/plain','text/markdown'])
 on conflict(id) do nothing;
create policy portfolio_ai_recovery_read on storage.objects for select to authenticated
 using (bucket_id='portfolio-ai-private' and (storage.foldername(name))[1]=(select auth.uid())::text and (select auth.uid())='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid);
create policy portfolio_ai_recovery_upload on storage.objects for insert to authenticated
 with check (bucket_id='portfolio-ai-private' and (storage.foldername(name))[1]=(select auth.uid())::text and (select auth.uid())='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid);
create policy portfolio_ai_recovery_delete on storage.objects for delete to authenticated
 using (bucket_id='portfolio-ai-private' and (storage.foldername(name))[1]=(select auth.uid())::text and (select auth.uid())='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid);
commit;
