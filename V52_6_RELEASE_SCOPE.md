# V52.6 — Preview safety and unsaved cover media

This release improves the unpublished public-page preview with an in-memory, unsaved cover image and prevents search indexing of the preview. The preview is explicitly owner-initiated and does not publish changes. This is **not** a complete implementation of the requested production system.

## Outstanding work
- Server-side PDF page rendering, permanent gallery media storage and gallery records
- Durable, authenticated background AI job orchestration and recovery
- Cloud autosave with conflict handling
- Full component-by-component Admin redesign and browser-based end-to-end verification
- Production environment and database migration verification

## Test status
Existing suite: 165 pass, 2 fail due missing dependencies in this runtime. Added 3 preview safety tests. Do not deploy as a complete production release.
