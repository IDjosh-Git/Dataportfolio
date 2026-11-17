# V52.7 — PDF Gallery foundation (not production certified)

## Implemented
- Owner opt-in PDF-to-JPEG page rendering in browser using the pinned `pdfjs-dist` dependency. Up to 12 pages, maximum 15 MB PDF. Rendering occurs locally before saving.
- Gallery preview thumbnails and per-page image upload to `portfolio-media` on explicit Save only.
- `media_gallery` JSONB column migration; public case-study image gallery with path validation and safe DOM creation.
- Cleanup of previous gallery assets after confirmed successful project update, and cleanup of newly uploaded assets when a save fails.
- Three targeted static regression tests.

## Required before use
1. Run `npm ci` with Node 24. Build copies pdfjs browser modules to `public/vendor` and `site/vendor`.
2. Apply `docs/migrations/portfolio-v52-7-pdf-gallery.sql` to the correct Supabase project. Existing storage owner policies must allow `gallery/` uploads and deletes.
3. Verify a real PDF end-to-end in a staging deployment, including browser rendering, storage access, RLS, published gallery, and rollback.

## Not yet completed / not certified
- Persistent server-side resumable AI jobs, cloud autosave with conflict handling, comprehensive admin module redesign and browser E2E coverage.
- Live Supabase schema/storage policy inspection, Node 24 build, staging deployment and production validation.
- Unpublished PDF gallery images in the exact preview (text and cover preview remain available).

Do not deploy this package as a production-ready release without the above verification.
