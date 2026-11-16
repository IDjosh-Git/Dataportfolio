# Portfolio V48 — Project Reviews & Verified Impact

## Change summary
- Per-project narrative: Problem → Approach → Solution → Impact → Evidence, with optional role, objectives, provenance, limitations, learnings.
- Hide unfilled content; no generic unsupported claims or invented impact metrics. Original case-study descriptions remain available and render for old projects.
- Studio authoring: ten optional structured fields, live contents preview and explicit accuracy/publication confirmation for outcomes.
- Confirmed impacts are owner-attested; not independent third-party certification.
- Existing cover screenshots, PDF reports and approved external demos are linked from project evidence.
- Updated contextual project facts from actual saved fields. Sidebar navigation only links to visible sections.
- All established authentication, project identity, media storage, testimonials, moderator workflows, palettes and responsive behavior remain unchanged.

## Database upgrade
Run `docs/migrations/portfolio-v48-structured-case-study.sql` in the existing portfolio Supabase SQL editor to add one nullable JSONB column. Existing projects do not require data migration. Existing edit flows work before migration unless new structured fields are requested. New case-study saves report a setup warning before file upload if the column is unavailable. No database migration was executed as part of preparing this package.

## Verification
- `npm run build`: **119/119** tests passed, including five dedicated V48 tests.
- Responsive layout: existing four pages, 36 viewport checks, zero horizontal overflow.
- Dynamic case-study browser mock: 320, 390, 768, 1440px with confirmed claims shown, unconfirmed claims hidden, legacy projects supported, no runtime exceptions.
- Studio case-study editor checked at 390 and 1440px.
- Live owner save, RLS and production Supabase operations were not exercised; verify after applying the migration.

## Deployment
Use the existing Vercel project `dataportfolio`. Build with `npm run build`, deploy project root with `vercel deploy --prod` or commit and push to existing repository. The `site/` directory is generated for Netlify and is excluded from the compact ZIP. V47 is retained as rollback source.
