-- V18: Permit both newly supplied visual palettes while preserving current selection.
-- No existing profile data or row-level security policies are changed.
ALTER TABLE public.portfolio_profile
 DROP CONSTRAINT IF EXISTS portfolio_profile_active_palette_check;
ALTER TABLE public.portfolio_profile
 ADD CONSTRAINT portfolio_profile_active_palette_check
 CHECK (active_palette IN ('wine','blue','orange','solara','agency','mint','galactic','alpine'));
