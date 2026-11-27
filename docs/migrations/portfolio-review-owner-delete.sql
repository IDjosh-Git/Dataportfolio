-- Apply once to the existing Supabase database (already applied on 2026-10-31).
-- Allows only the authenticated portfolio owner to use the existing Delete action.
-- Anonymous visitors retain INSERT-pending-only access and public approved-only read.
GRANT DELETE ON TABLE public.project_reviews TO authenticated;
DROP POLICY IF EXISTS project_reviews_owner_delete ON public.project_reviews;
CREATE POLICY project_reviews_owner_delete ON public.project_reviews
  FOR DELETE TO authenticated
  USING ((select auth.jwt()->>'email') = 'esoterikjoshua@gmail.com');
