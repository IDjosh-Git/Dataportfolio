-- Additive and isolated from existing application, auth and library tables.
create table public.portfolio_storage_connections (
 user_id uuid primary key references auth.users(id) on delete cascade,
 refresh_ciphertext text not null,
 google_email text not null,
 updated_at timestamptz not null default now()
);
create table public.portfolio_storage_assets (
 user_id uuid not null references auth.users(id) on delete cascade,
 asset_key text not null,
 provider text not null check (provider in ('drive','cloudflare')),
 intent text not null check (intent in ('private','public-media','backup')),
 category text not null,
 name text not null,
 mime text not null,
 bytes bigint not null check (bytes > 0 and bytes <= 52428800),
 sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
 drive_file_id text,
 parent_id text,
 verified boolean not null default false,
 created_at timestamptz not null default now(),
 primary key (user_id,asset_key)
);
create table public.portfolio_cdn_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 manifest jsonb not null,
 modified_on text not null,
 pending_manifest jsonb,
 lease_id uuid,
 lease_until timestamptz,
 updated_at timestamptz not null default now()
);
alter table public.portfolio_storage_connections enable row level security;
alter table public.portfolio_storage_assets enable row level security;
alter table public.portfolio_cdn_state enable row level security;
revoke all on public.portfolio_storage_connections, public.portfolio_storage_assets, public.portfolio_cdn_state from public, anon, authenticated;
grant select, insert, update, delete on public.portfolio_storage_connections, public.portfolio_storage_assets, public.portfolio_cdn_state to authenticated, service_role;
create policy storage_connections_own on public.portfolio_storage_connections for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy storage_assets_own on public.portfolio_storage_assets for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy cdn_state_own on public.portfolio_cdn_state for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
-- No security-definer function or public read policy. Refresh tokens are additionally encrypted
-- with an independent production-only key before they are ever written to this table.
