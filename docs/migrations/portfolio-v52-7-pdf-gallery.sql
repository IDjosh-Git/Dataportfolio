-- Apply in the same Supabase project. Existing portfolio_projects RLS policies remain in force.
ALTER TABLE public.portfolio_projects ADD COLUMN IF NOT EXISTS media_gallery jsonb NOT NULL DEFAULT '[]'::jsonb;
COMMENT ON COLUMN public.portfolio_projects.media_gallery IS 'Owner-reviewed public PDF screenshot paths in portfolio-media storage';
