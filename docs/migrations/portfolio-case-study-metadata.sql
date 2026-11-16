-- Apply to the same Supabase project as portfolio_projects.
-- New fields are optional; do not invent reviews or ratings.
ALTER TABLE public.portfolio_projects
 ADD COLUMN IF NOT EXISTS review_rating numeric(3,2),
 ADD COLUMN IF NOT EXISTS review_count integer NOT NULL DEFAULT 0,
 ADD COLUMN IF NOT EXISTS client_review jsonb,
 ADD COLUMN IF NOT EXISTS project_prompt text;
