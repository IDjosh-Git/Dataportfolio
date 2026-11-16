-- V19: add the ninth neutral palette without changing existing records.
-- Run once against the existing Supabase portfolio database.
-- The original RLS policies and selected active_palette value remain unchanged.
ALTER TABLE public.portfolio_profile
 DROP CONSTRAINT IF EXISTS portfolio_profile_active_palette_check;
ALTER TABLE public.portfolio_profile
 ADD CONSTRAINT portfolio_profile_active_palette_check
 CHECK (active_palette IN ('wine','blue','orange','solara','agency','mint','galactic','alpine','monochrome'));
