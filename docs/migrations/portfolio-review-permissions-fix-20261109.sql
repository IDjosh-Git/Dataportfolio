-- Portfolio V13: restore owner-only review moderation Data API grants.
-- Applied to Supabase project hotysnqorkqbiconjskl on 2026-11-09.
-- Safe to re-run: does not modify review records or loosen row-level policies.
-- Other signed-in users remain blocked by existing owner SELECT/UPDATE/DELETE RLS policies.
-- Anonymous visitors retain their previous INSERT-pending and approved-only view access.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class
    WHERE oid = 'public.project_reviews'::regclass AND relrowsecurity
  ) THEN
    RAISE EXCEPTION 'project_reviews must have RLS enabled before access is granted';
  END IF;
  IF (
    SELECT count(*) FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'project_reviews'
      AND policyname IN (
        'project_reviews_owner_select',
        'project_reviews_owner_update',
        'project_reviews_owner_delete'
      )
  ) <> 3 THEN
    RAISE EXCEPTION 'Owner review RLS policies must exist before access is granted';
  END IF;
END $$;

GRANT SELECT ON TABLE public.project_reviews TO authenticated;
GRANT UPDATE(status, reviewed_at) ON TABLE public.project_reviews TO authenticated;
GRANT DELETE ON TABLE public.project_reviews TO authenticated;
