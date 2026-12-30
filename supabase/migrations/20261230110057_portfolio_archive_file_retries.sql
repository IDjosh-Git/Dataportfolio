alter table public.portfolio_storage_maintenance
  add column archive_retries jsonb not null default '{}'::jsonb,
  add constraint portfolio_archive_retries_object
    check (jsonb_typeof(archive_retries) = 'object');
