-- Durable owner-only AI jobs. Worker credentials are configured separately in Vault.
begin;
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public,anon,authenticated;
create extension if not exists pg_net with schema extensions;
create table public.portfolio_ai_jobs (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 editor_key text not null check(length(editor_key) between 1 and 120),
 input jsonb not null check(octet_length(input::text)<100000),
 state jsonb not null default '{"fileIndex":0,"chunkOffset":0,"steps":0}'::jsonb check(octet_length(state::text)<500000),
 status text not null default 'queued' check(status in ('queued','running','completed','failed','cancelled')),
 error text,attempts integer not null default 0,
 lease_token uuid,lease_until timestamptz,next_attempt timestamptz not null default now(),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '24 hours'
);
alter table public.portfolio_ai_jobs enable row level security;
revoke all on public.portfolio_ai_jobs from anon,authenticated;
grant select on public.portfolio_ai_jobs to authenticated;
grant insert(owner_id,editor_key,input) on public.portfolio_ai_jobs to authenticated;
grant update(status) on public.portfolio_ai_jobs to authenticated;
grant all on public.portfolio_ai_jobs to service_role;
create policy portfolio_ai_job_read on public.portfolio_ai_jobs for select to authenticated using(owner_id=(select auth.uid()) and owner_id='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid);
create policy portfolio_ai_job_create on public.portfolio_ai_jobs for insert to authenticated with check(owner_id=(select auth.uid()) and owner_id='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid);
create policy portfolio_ai_job_control on public.portfolio_ai_jobs for update to authenticated using(owner_id=(select auth.uid()) and owner_id='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid) with check(owner_id=(select auth.uid()) and status in ('queued','cancelled'));
create index portfolio_ai_jobs_due on public.portfolio_ai_jobs(status,next_attempt) where status in ('queued','running');
create index portfolio_ai_jobs_owner on public.portfolio_ai_jobs(owner_id,editor_key,created_at desc);
create function portfolio_private.validate_ai_job() returns trigger language plpgsql security invoker set search_path='' as $$
declare source jsonb; total bigint:=0;
begin
 perform pg_advisory_xact_lock(hashtext(new.owner_id::text));
 if (select count(*) from public.portfolio_ai_jobs where owner_id=new.owner_id and created_at>now()-interval '24 hours')>=10 then raise exception 'Daily background job limit reached'; end if;
 if (select count(*) from public.portfolio_ai_jobs where owner_id=new.owner_id and status in ('queued','running'))>=2 then raise exception 'Finish or cancel an existing background job first'; end if;
 if coalesce(new.input->>'consent','')<>'true' or jsonb_typeof(new.input->'sources') is distinct from 'array' or jsonb_array_length(new.input->'sources') not between 1 and 4 then raise exception 'Processing consent and 1-4 private sources are required'; end if;
 if length(coalesce(new.input->>'context',''))>4000 or length(coalesce(new.input->>'reviewedText',''))>12000 then raise exception 'Background context exceeds limits'; end if;
 for source in select value from jsonb_array_elements(new.input->'sources') loop
  if coalesce(source->>'path','') !~ ('^'||new.owner_id::text||'/[a-fA-F0-9-]{36}/[a-zA-Z0-9_.-]{1,90}$') or (source->>'path') like '%..%' then raise exception 'Invalid owner source path'; end if;
  if coalesce((source->>'size')::bigint,0) not between 1 and 15000000 then raise exception 'Source size exceeds limit'; end if;
  total:=total+(source->>'size')::bigint;
 end loop;
 if total>40000000 then raise exception 'Combined source size exceeds 40 MB'; end if;
 return new;
end $$;
create trigger validate_portfolio_ai_job before insert on public.portfolio_ai_jobs for each row execute function portfolio_private.validate_ai_job();
create function portfolio_private.control_ai_job() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.status='queued' and old.status='failed' and new.owner_id=(select auth.uid()) then new.attempts:=0;new.error:=null;new.next_attempt:=now();new.lease_token:=null;new.lease_until:=null;end if;
 new.updated_at:=now();return new;
end $$;
create trigger control_portfolio_ai_job before update of status on public.portfolio_ai_jobs for each row execute function portfolio_private.control_ai_job();
create table portfolio_private.worker_settings(singleton boolean primary key default true check(singleton),callback_url text not null,enabled boolean not null default false);
revoke all on portfolio_private.worker_settings from public,anon,authenticated;
create function public.portfolio_worker_configuration() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if coalesce(auth.jwt()->>'role','')<>'service_role' then raise insufficient_privilege; end if;
 return (select jsonb_build_object('url',s.callback_url,'enabled',s.enabled,'secret',(select decrypted_secret from vault.decrypted_secrets where name='portfolio_worker_key'),'preview_bypass',(select decrypted_secret from vault.decrypted_secrets where name='portfolio_worker_preview_access')) from portfolio_private.worker_settings s where singleton);
end $$;
revoke all on function public.portfolio_worker_configuration() from public,anon,authenticated;
grant execute on function public.portfolio_worker_configuration() to service_role;
create function public.portfolio_claim_ai_job() returns setof public.portfolio_ai_jobs language sql security invoker set search_path='' as $$
 update public.portfolio_ai_jobs set status='failed',error='Repeated worker timeouts. Retry the saved job to continue.' where status='running' and lease_until<now() and attempts>=5;
 update public.portfolio_ai_jobs j set status='running',lease_token=gen_random_uuid(),lease_until=now()+interval '180 seconds',attempts=attempts+1,updated_at=now(),error=null
 where j.id=(select id from public.portfolio_ai_jobs where attempts<5 and expires_at>now() and ((status='queued' and next_attempt<=now()) or (status='running' and lease_until<now())) order by created_at for update skip locked limit 1)
 returning j.*;
$$;
revoke all on function public.portfolio_claim_ai_job() from public,anon,authenticated;
grant execute on function public.portfolio_claim_ai_job() to service_role;
create function portfolio_private.invoke_ai_worker() returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from portfolio_private.worker_settings where enabled) then return; end if;
 if exists(select 1 from public.portfolio_ai_jobs where status in ('queued','running','cancelled') or expires_at<now()) then
  perform net.http_post(url:='https://hotysnqorkqbiconjskl.supabase.co/functions/v1/portfolio-ai-runner',headers:=jsonb_build_object('content-type','application/json','x-portfolio-worker',(select decrypted_secret from vault.decrypted_secrets where name='portfolio_worker_key')),body:='{}'::jsonb,timeout_milliseconds:=120000);
 end if;
end $$;
revoke all on function portfolio_private.invoke_ai_worker() from public,anon,authenticated;
commit;
