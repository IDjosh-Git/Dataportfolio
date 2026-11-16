-- Additive and safe to run more than once. Keeps existing profiles, skills, and RLS policies.
-- Run ONLY in the Supabase project used by Idowu Joshua's portfolio.
ALTER TABLE public.portfolio_profile
  ADD COLUMN IF NOT EXISTS skill_descriptions jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS skill_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS about_sections jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Verify columns without exposing user data:
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'portfolio_profile'
  AND column_name IN ('short_bio', 'skills', 'skill_descriptions', 'skill_metadata', 'about_title',
                      'about_intro', 'about_bio', 'about_services', 'about_value', 'about_sections')
ORDER BY column_name;
