-- Expand the published palette allowlist while retaining legacy keys.
ALTER TABLE public.portfolio_profile
  DROP CONSTRAINT portfolio_profile_active_palette_check,
  ADD CONSTRAINT portfolio_profile_active_palette_check
    CHECK (active_palette IN ('wine', 'blue', 'orange', 'solara', 'agency', 'mint', 'galactic', 'alpine', 'monochrome', 'teal'));
