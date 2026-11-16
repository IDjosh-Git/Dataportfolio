-- V49.1: run in the SAME Supabase project before analysing documents larger than 2.65 MB.
-- Temporary AI source files must NEVER be placed in the public portfolio-media bucket.
-- This private bucket is owner-folder scoped, with a 15 MB per-file limit.
-- Existing media, projects, users and case-study data are untouched.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('portfolio-ai-private','portfolio-ai-private',false,15000000,
        ARRAY['application/pdf','image/jpeg','image/png','image/webp','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/csv','text/plain','text/markdown']::text[])
ON CONFLICT (id) DO UPDATE SET
  public=false,
  file_size_limit=EXCLUDED.file_size_limit,
  allowed_mime_types=EXCLUDED.allowed_mime_types;

-- Any authenticated account can access ONLY its own folder. The Vercel AI endpoint
-- separately verifies STUDIO_OWNER_EMAIL / STUDIO_OWNER_USER_ID before processing.
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Portfolio AI temporary owner upload') THEN
  CREATE POLICY "Portfolio AI temporary owner upload"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (bucket_id='portfolio-ai-private'
      AND (storage.foldername(name))[1]=(SELECT auth.uid())::text
      AND owner_id=(SELECT auth.uid())::text);
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Portfolio AI temporary owner read') THEN
  CREATE POLICY "Portfolio AI temporary owner read"
    ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id='portfolio-ai-private'
      AND (storage.foldername(name))[1]=(SELECT auth.uid())::text
      AND owner_id=(SELECT auth.uid())::text);
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Portfolio AI temporary owner delete') THEN
  CREATE POLICY "Portfolio AI temporary owner delete"
    ON storage.objects FOR DELETE TO authenticated
    USING (bucket_id='portfolio-ai-private'
      AND (storage.foldername(name))[1]=(SELECT auth.uid())::text
      AND owner_id=(SELECT auth.uid())::text);
 END IF;
END $$;
