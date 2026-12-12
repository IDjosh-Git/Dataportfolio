-- V16: Add Mint Circuit as a permitted palette without changing any saved selection.
-- Existing portfolio_profile RLS policies and permissions remain untouched.
ALTER TABLE public.portfolio_profile
  DROP CONSTRAINT IF EXISTS portfolio_profile_active_palette_check;
ALTER TABLE public.portfolio_profile
  ADD CONSTRAINT portfolio_profile_active_palette_check
  CHECK (active_palette IN ('wine', 'blue', 'orange', 'solara', 'agency', 'mint'));
