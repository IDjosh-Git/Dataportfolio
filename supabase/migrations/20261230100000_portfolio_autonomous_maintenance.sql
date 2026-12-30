-- Explicit scope for owner and the internal service role; never expose other buckets.
create function public.portfolio_storage_inventory()
returns table(bucket_id text, name text, bytes bigint, mime text, version text)
language sql stable security definer set search_path = ''
as $$
 select o.bucket_id::text,o.name::text,(o.metadata->>'size')::bigint,
        o.metadata->>'mimetype',
        coalesce(o.updated_at,o.created_at)::text || ':' || coalesce(o.metadata->>'eTag','')
 from storage.objects o
 where ((select auth.uid())='06657d27-e92c-4cca-bb32-488d8271dcfe'::uuid or (select auth.role())='service_role')
 and o.owner_id='06657d27-e92c-4cca-bb32-488d8271dcfe'
 and o.bucket_id in ('portfolio-media','portfolio-ai-private')
 order by o.bucket_id,o.name limit 501
$$;
revoke all on function public.portfolio_storage_inventory() from public,anon,authenticated;
grant execute on function public.portfolio_storage_inventory() to authenticated,service_role;
create table public.portfolio_storage_maintenance (
 user_id uuid primary key references auth.users(id) on delete cascade,
 lease_id uuid, lease_until timestamptz,
 last_run timestamptz, last_error text, archive_total integer not null default 0,
 archive_verified integer not null default 0, last_backup text,
 last_publication timestamptz, updated_at timestamptz not null default now()
);
alter table public.portfolio_storage_maintenance enable row level security;
revoke all on public.portfolio_storage_maintenance from public,anon,authenticated;
grant select,insert,update on public.portfolio_storage_maintenance to authenticated,service_role;
create policy portfolio_maintenance_owner on public.portfolio_storage_maintenance for all to authenticated
using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
