-- V48: Run in the SAME Supabase project as the existing portfolio_projects table.
-- Safe to run more than once. Existing published projects and testimonials are unchanged.
-- This adds optional owner-authored structured case-study content; existing RLS applies.
ALTER TABLE public.portfolio_projects
  ADD COLUMN IF NOT EXISTS case_study jsonb;
COMMENT ON COLUMN public.portfolio_projects.case_study IS
  'Optional structured project review (problem, objectives, role, data_sources, approach, solution, impact, impact_verified, evidence, limitations, learnings).';
