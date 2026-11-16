-- LEGACY OPTIONAL MIGRATION. The current release stores its default mode in site_copy.
-- Do not run this SQL for the admin Website theme controls.
-- Publish one shared default color mode for every device (existing admin RLS remains intact).
-- Execute once in Supabase SQL Editor for this portfolio database.
ALTER TABLE public.portfolio_profile
  ADD COLUMN IF NOT EXISTS active_theme_mode text NOT NULL DEFAULT 'dark';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint
    WHERE conname = 'portfolio_profile_active_theme_mode_check'
      AND conrelid = 'public.portfolio_profile'::regclass)
  THEN
    ALTER TABLE public.portfolio_profile ADD CONSTRAINT portfolio_profile_active_theme_mode_check
      CHECK (active_theme_mode IN ('light', 'dark'));
  END IF;
END $$;
