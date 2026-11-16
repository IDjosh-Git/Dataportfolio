-- Applied to existing Supabase portfolio_profile table (main row), on 2026-10-31.
-- Existing RLS permits public reads and only the signed-in owner to edit.
alter table public.portfolio_profile
 add column if not exists homepage_stats jsonb not null
 default '[{"label":"Published projects","value":"12"},{"label":"Experience since","value":"2025"},{"label":"Industry categories","value":"8"}]'::jsonb;
-- For a new install, add the constraint after checking whether it already exists.
do $$ begin
 if not exists (select 1 from pg_constraint where conname='portfolio_profile_homepage_stats_shape' and conrelid='public.portfolio_profile'::regclass) then
  alter table public.portfolio_profile add constraint portfolio_profile_homepage_stats_shape
  check (jsonb_typeof(homepage_stats)='array' and jsonb_array_length(homepage_stats)=3
    and not jsonb_path_exists(homepage_stats, '$[*] ? (!exists(@.label) || !exists(@.value) || @.label.type() != "string" || @.value.type() != "string")'));
 end if;
end $$;
