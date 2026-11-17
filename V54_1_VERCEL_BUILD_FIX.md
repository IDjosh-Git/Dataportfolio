# Vercel build fix — optional PDF gallery SQL archive

The PDF gallery test previously opened `docs/migrations/portfolio-v52-7-pdf-gallery.sql` unconditionally. Vercel excludes `docs/` and `*.sql` through this project's `.vercelignore`, so the Git-connected production build could fail with ENOENT even though the full local source and explicit-file preview passed.

The corrected test imports `V52_PDF_GALLERY_MIGRATION` from `lib/v52-7-migration.mjs`. That build-safe contract is always validated for its expected idempotent schema and safe operations. If the archival SQL document is present, the test also checks that it matches the contract, allowing for Windows/Linux line endings. This follows the existing V48/V49 migration-contract pattern.

Apply both files from the patch at the repository root:

- `lib/v52-7-migration.mjs` — new file; commit it.
- `scripts/test-v52-7-pdf-gallery.mjs` — replace the existing test.

Commit and push those changes, then let Vercel build that new commit. Redeploying the old failing commit without these changes will reproduce the error. Keep `.vercelignore` and `npm run build` intact; the fix does not skip tests or require a database migration to be rerun.

Validation includes a clean Node 24 installation and complete build in a deployment-shaped source tree containing no `docs` directory and no SQL files, followed by a Vercel preview using that same filtered source.
