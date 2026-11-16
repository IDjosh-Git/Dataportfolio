-- One shared palette for the public portfolio and owner dashboard.
-- Existing public SELECT and owner-only UPDATE RLS policies on
-- public.portfolio_profile are intentionally retained, unchanged.
-- For new deployments: run this in the existing project's SQL editor.
ALTER TABLE public.portfolio_profile
  ADD COLUMN IF NOT EXISTS active_palette text NOT NULL DEFAULT 'solara';
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'portfolio_profile_active_palette_check'
      AND conrelid = 'public.portfolio_profile'::regclass
  ) THEN
    ALTER TABLE public.portfolio_profile
      ADD CONSTRAINT portfolio_profile_active_palette_check
      CHECK (active_palette IN ('wine', 'blue', 'orange', 'solara', 'agency'));
  END IF;
END $$;
