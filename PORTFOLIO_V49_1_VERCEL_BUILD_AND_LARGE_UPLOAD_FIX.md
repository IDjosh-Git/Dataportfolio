# Portfolio V49.1 — Vercel Build Repair & Larger AI Project Files

## What was broken

Vercel deliberately excludes `docs/` using `.vercelignore`, but `scripts/test-v48-project-impact.mjs` previously read `docs/migrations/portfolio-v48-structured-case-study.sql` unconditionally. Thus `npm run build` failed with `ENOENT` on Vercel even though a full ZIP source build succeeded locally.

**Fixed:** V48's SQL schema contract is now also maintained at `lib/v48-migration.mjs`, which is always present during builds. The V48 test checks it and compares against the human-readable migration only when `docs/` is available. The new V49.1 migration has the same protected build contract in `lib/v49-storage-migration.mjs`. The database migration documents remain included in this source ZIP for manual Supabase administration. They are *not* executed during Vercel builds.

**Reproduced and verified:** `VERCEL=1 npm run build` with the entire `docs/` directory removed passed 130 tests. A full local build with `docs/` present also passed 130 tests.

## Upload changes

- Small documents (up to 2.65 MB total after image optimisation) continue to use the original in-memory Gemini request. **No storage setup is required** for small-file analysis.
- Larger documents use the signed-in owner's **private `portfolio-ai-private` Supabase Storage bucket**, bypassing the 4.5 MB Vercel Function request-body limit. The app uploads the original file directly to Supabase and sends only its scoped path to `/api/project-draft`.
- The server verifies the JWT and exact owner identity, path, type and *actual storage-reported file size*, creates a short-lived signed URL and sends that URL to Gemini. Source files are **not placed in the public `portfolio-media` bucket**.
- The client and server both attempt to delete the temporary private files once analysis completes or fails. This is **best-effort**: a crashed browser/network or interrupted function could leave temporary objects; review the private bucket periodically if necessary.
- New limits: **up to 4 files, maximum 15 MB per file, 40 MB combined**. Gemini token, processing-time and free-tier quotas remain independently applicable.
- Every draft remains unpublished until the owner approves it. Impact claims still require verification.

## Required once for larger uploads: Supabase Storage migration

1. Open the **same Supabase project** connected to Portfolio Studio.
2. Open **SQL Editor**.
3. Execute **`docs/migrations/portfolio-v49-private-ai-inputs.sql`** (also provided separately as `Portfolio_V49_1_Private_AI_Upload_Migration.sql`). It creates a **private** bucket, restricts size/type, and installs owner-folder-scoped upload, read and delete RLS policies.
4. Check **Storage → portfolio-ai-private**: ensure the bucket is **Private**, not Public.
5. Keep your existing `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `GEMINI_API_KEY`, `STUDIO_OWNER_EMAIL` and (preferably) `STUDIO_OWNER_USER_ID` in Vercel. No Supabase service-role secret is needed.
6. Redeploy this updated **V49.1 source**, rather than redeploying an older failed V49 build.
7. Sign in as the owner → Projects → Create with AI. Try a non-confidential PDF of 3–5 MB. Verify that suggestions appear, the project remains in Draft, and temporary file entries disappear from the private bucket.

The **V48 case-study migration** (`docs/migrations/portfolio-v48-structured-case-study.sql`) is still separately required if you haven't run it already and you plan to save structured case-study fields. V49.1's storage migration does not replace it.

## Deployment

For your existing Vercel project **dataportfolio**, the intended build settings remain:

- Root directory: repository root
- Framework preset: Other / static
- Build command: `npm run build`
- Output directory: `public`

Upload/commit the new source files including `lib/v48-migration.mjs`, `lib/v49-storage-migration.mjs`, `lib/project-draft.mjs`, `public/owner-project-draft.js`, `public/owner.html` and the revised tests. **Do not replace only the HTML page**, because this bug is in the build tests and the larger-upload workflow needs both browser and server updates.

The ZIP is a full project source; it can be deployed using the Vercel CLI or the existing connected Git repository. It has not been deployed to your production site from this environment.

## Validation scope

- 130/130 Node build/regression tests passed both with and without `docs/` (with `VERCEL=1`).
- Mock backend exercised owner JWT, verified storage metadata, signed-URL generation, Gemini request, source references and deletion.
- Offline browser test uploaded a simulated 3 MB PDF directly to the private storage mock, sent a small path-only API request, received a suggestion, removed the source file and had no 390px overflow.
- Live Gemini, Supabase private storage, Vercel deployment and production publishing were **not** tested using real credentials.

**Privacy:** Gemini's unpaid API tier may be used to improve Google services. This storage path is not a replacement for appropriate data-processing arrangements for confidential client reports. Use redacted or non-confidential documents unless you have suitable terms and permission.
