-- Idowu Joshua portfolio: additive, rerunnable migration only.
-- Execute this file ONCE on the existing Supabase project if not already applied.
-- Do not run the original supabase-setup.sql or recreate any RLS policies.
ALTER TABLE public.portfolio_profile
  ADD COLUMN IF NOT EXISTS site_copy jsonb NOT NULL DEFAULT '{}'::jsonb;
-- Existing public profile SELECT and owner-only UPDATE policies also protect this column.
