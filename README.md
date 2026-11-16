# Portfolio V50.6 — Gemini File Reliability

Built on the local `Portfolio_V50_5_Consolidated_Edition_20261116.zip`. Preserves the consolidated project form, individual AI approvals and existing site features. See [changelog, setup and verification](PORTFOLIO_V50_6_FILE_RELIABILITY.md).

Use Node 24 and `npm ci --include=dev`, then `npm run build`. For private uploads of large DOCX, XLSX or text files, rerun the updated `docs/migrations/portfolio-v49-private-ai-inputs.sql` in the existing Supabase project (or use the existing Studio migration tool). It updates the private bucket MIME allowlist while preserving owner-folder policies. No project schema change is required. Existing API keys remain server-side; `GEMINI_MODEL` is optional.

# Portfolio V50.5 — Consolidated Edition

The Add/Edit Project form and AI review now share logical content sections. Existing data, authentication, deployment and themes are preserved; no new database migration is required. See [release notes and validation](PORTFOLIO_V50_5_CONSOLIDATED_EDITION.md).

# Portfolio V50.3 — Owner Sign-In Refinement

Improves the Portfolio Studio sign-in layout, readability and feedback on mobile and desktop while preserving Supabase owner authentication, password recovery and V50.2 typography. Fixes a hidden-dashboard display conflict across themes. No new Supabase migration is needed. See `PORTFOLIO_V50_3_OWNER_SIGN_IN_REFINEMENT_RELEASE_NOTES.md`.

# Portfolio V50.2 — Typography & Readability Refinement

Space Grotesk for headings, Inter for body and Studio. Shared responsive typography layer across all five page bundles, cleaned font requests and improved form readability; preserves V50.1 Contact, V50 Spotlight/Certifications/Skills, and V49 Gemini integration. No schema change required. See `PORTFOLIO_V50_2_TYPOGRAPHY_RELEASE_NOTES.md`.

# Portfolio V50.1 — Contact Introduction Cleanup

**V50.1** removes the legacy gradient/card overlay behind **“Have a project in mind? Let's talk.”** and refines contact heading and supporting paragraph spacing across desktop and mobile. The contact form, Email / WhatsApp / LinkedIn shortcuts, AI link and existing themes remain unchanged. No database migration is required. See `PORTFOLIO_V50_1_CONTACT_CLEANUP_RELEASE_NOTES.md`.

# Portfolio V50 — Professional Identity & Featured Tutorial Refinement

**V50** improves Spotlight, About Me, certifications, Tools & Capabilities, and the featured video width while preserving V49.2's Gemini-assisted project drafting and large-file uploader. The new **Certifications Manager** is in Studio → Public Profile; the toolkit/capabilities editor is in Studio → Tools & Skills. This version reuses existing `portfolio_profile.site_copy` and `skill_metadata` fields and introduces **no new Supabase migration**. The earlier V48 and V49.1 migrations remain needed for their respective features. Full documentation: `PORTFOLIO_V50_PROFESSIONAL_IDENTITY_AND_TUTORIAL_RELEASE_NOTES.md`.

# Portfolio V49.2 — Vercel Build Reliability Fix

**V49.2** fixes the Vercel `npm run build` failure in the archived-SQL test (`scripts/test-v46-maintenance.mjs`). It retains V49.1 Gemini-assisted projects and the 15 MB/file, 40 MB total AI upload limit. See `PORTFOLIO_V49_2_VERCEL_BUILD_REGRESSION_FIX.md` for the verified cause and deployment instructions.

# Portfolio V49.1 — AI-Powered Project Studio (Vercel build and upload fixes)

Built from V47. V48 adds optional, owner-editable project-review sections without changing the project identity, deleting existing descriptions, or fabricating metrics. It preserves V47’s AI, FAQ, YouTube, Contact and responsive improvements, administrator authentication, existing published content, and nine palettes. The existing protected Portfolio Studio remains at `/owner.html`.

## V49 private Gemini drafting (new)

Portfolio Studio's Project editor includes optional **Create with AI** from PDF reports and screenshots (up to 15 MB per file / 40 MB combined). This does not replace manual creation and never publishes automatically. Groq remains the existing public AI. A separate Vercel function `api/project-draft.mjs` verifies owner Supabase Auth and calls the Gemini API server-side. Owner confirmation is required for impact claims.

**After uploading this release to Vercel, set `GEMINI_API_KEY`, `STUDIO_OWNER_EMAIL` (and preferably `STUDIO_OWNER_USER_ID`), `SUPABASE_URL`, and `SUPABASE_ANON_KEY` in Vercel Settings → Environment Variables, then redeploy.** Do not copy API keys into client-side HTML, source files or chat. See **`PORTFOLIO_V49_1_VERCEL_BUILD_AND_LARGE_UPLOAD_FIX.md`** for deployment and privacy details. **Files above 2.65 MB use a private Supabase bucket**, which requires running `docs/migrations/portfolio-v49-private-ai-inputs.sql` once. Small files keep working without this new bucket. No project table changes are required for AI drafting.

## V48 structured project case studies

Each project now has a clear **Problem → Approach → Solution → Impact → Evidence** sequence, with optional objectives, personal contribution, data provenance, limitations and learnings. Empty sections are hidden on the public page. Existing descriptions remain visible in an additional narrative section, so older projects require no rewrite.

In **Portfolio Studio → Project editor → Structured case study**, the owner can edit every field, preview the headings, and save using the original project identity. Results may be published only when the owner confirms their accuracy, supporting evidence and publication permission. The website labels these as owner-confirmed, not independently audited. Cover images, report files and project/demo links already attached to projects remain available.

### Required Supabase migration for new fields

Before saving structured case-study fields, execute **`docs/migrations/portfolio-v48-structured-case-study.sql`** in the SQL editor of the **existing** Supabase project. It adds one nullable `jsonb` column (`portfolio_projects.case_study`) and is idempotent. It does not alter current project data, permissions, testimonials or RLS policies. No production database changes were performed while preparing this package.

Without that migration, all existing projects continue displaying correctly, and regular project editing remains functional when no structured fields are supplied. Attempting to save the new fields displays a clear setup error **before** uploading project files; it does not silently discard edits.

### Existing reviews

The existing approved visitor review system and verified client testimonials are preserved. V48 introduces **no new anonymous rating mechanism**; the project-impact narrative is separated from visitor opinions. No outcomes, screenshots, testimonials, project descriptions or scores were invented.

## V47 visitor experience (retained)

- One floating portfolio assistant. The homepage includes one concise launch card; the old duplicate inline composer and FAQ AI form are removed.
- A focused FAQ displays 12 selected questions. All 60 original questions and their answers remain in `public/portfolio-qa.js`, enabling future reuse without deleting their knowledge.
- A featured YouTube lesson plus a responsive video gallery. Search, category filters, published videos, the player, and channel links remain. The competing filmstrip switch and visual up-next queue are retired.
- One contact section with a concise intro, email/WhatsApp/LinkedIn shortcuts and the original validated message form. Its API integration, spam checks, and email-app fallback are intact.
- Improved touch sizing and mobile-friendly responsive columns. The AI launcher moves out of the way over the contact section on small screens, where an in-flow AI launch button stays available; footer docking remains intact.

**Email delivery configuration:** Direct email submission will only be enabled when the existing `/api/contact` endpoint reports configured. Configure the production Resend integration and optional Turnstile secrets through Vercel Environment Variables; no credentials are bundled or invented. If direct delivery is unavailable, the form clearly opens the visitor's email app for manual sending.

**Validation:** `npm run build` runs the regression suite. Offline browser checks also cover mobile/tablet/desktop widths and interactive FAQ, chat, and YouTube flows. Real-device and production Supabase/contact email delivery require checks after deployment.

## Build and validate

Requires Node.js 22 or newer. No package installation is required for the included build scripts.

```bash
npm run build
```

`npm run build` produces the five CSS bundles, updates their asset fingerprints, mirrors `public/` into `site/` for Netlify compatibility, and runs all runtime/configuration checks plus regression tests. It is the same command used by `vercel.json` for Vercel's static deployment.

## Deploy to the existing Vercel project

The existing project is `dataportfolio`, at `https://idjoshportfolio.vercel.app/`. `vercel.json` keeps `outputDirectory: "public"`; do **not** create a new project or deploy the `site/` mirror. Use **one** of the following paths after verifying the project ownership in Vercel:

**Existing Git deployment:** transfer this V50 source into the connected `Dataportfolio` Git repository, commit, and push to the production branch. Vercel's existing Git integration will deploy to the same project. Keep the previous V49 ZIP as a rollback source.

**CLI deployment:** from this folder, use an authenticated local Vercel CLI:

```bash
npm run build
npx vercel link --project dataportfolio
npx vercel deploy --prod
```

Log in through Vercel's official authentication flow when prompted. Never paste a Vercel token into chat or commit secrets. The `.vercelignore` file excludes generated mirrors, historical docs and local development artifacts while retaining the CSS sources, tests and API handlers required by the build. The Supabase SQL migration is for manual administration and is not automatically executed by Vercel.

After release, verify `/`, `/owner.html`, one published case study, one saved profile edit, theme switching, and AI/contact handlers. The production Vercel project may contain environment variables not present in this ZIP; preserve the existing Vercel environment settings.

## Clean structure

- `public/`: single maintained runtime directory, including HTML, JS and generated page CSS.
- `styles/pages/`: maintained page-specific CSS.
- `styles/shared/`: theme-aware common CSS layers used by the manifest; older layers remain only where actively referenced.
- `styles/manifest.json`: page-specific CSS composition, avoiding unnecessary cross-page styles.
- `scripts/`: local build, fingerprinting, validations, and regression tests.
- `api/`, `lib/`: owner-authorised AI endpoints, storage-validated multimodal drafting helpers, and bundled migration-test contracts.
- `docs/history/`: previous version release notes.
- `docs/migrations/`: historical SQL migrations. These were **not run** against production.
- `site/`: Netlify mirror generated by `npm run build`. Excluded from Vercel upload and the compact source ZIP.

### V46 maintenance changes

1. Removed obsolete root-level release notes, review screenshots and redundant environment documentation (original V45 backup remains untouched).
2. Archived all historical SQL migrations and release notes while preserving their source content.
3. Added `.vercelignore` and `.gitignore` to prevent unnecessary upload of the Netlify mirror, local artifacts and secrets.
4. Improved CSS delivery compaction without deleting any used rule or changing its cascade order.
5. Reduced touch-device scroll work by skipping theme parallax on coarse pointers and scheduling case-study progress updates once per animation frame.
6. Kept all other JavaScript, database handlers, HTML pages, palette layers, accessibility states and save flows intact.

**Testing limits:** automated and offline browser checks do not confirm live Supabase writes, external AI/email provider delivery or physical-device responsiveness. These should be checked after deployment.
