# V54 production candidate

This release includes the V53 Studio redesign and completes durable background AI processing. It fixes PDF.js 6 loading-task cleanup, keeps editor steps intact after saves, replaces popup previews with an unpublished in-page public renderer, hides review submission in that preview, and avoids empty external links. Background and project deletion use accessible in-page confirmations. Public attachment visibility is explicitly explained in the media editor.

Build using Node 24: `npm ci`, then `npm run build`. The build runs all validation and tests. The release candidate passed 219 tests locally and on Vercel.

Server setup and recovery: see `docs/background-ai-operations.md` and `docs/background-ai-schema.sql`. Supabase Edge Function source is in `supabase/functions/portfolio-ai-runner/index.ts`. The worker authenticates with a server-only secret and persists section checkpoints without storing user access tokens.

The live browser-to-server checks used synthetic data. They covered owner login, cloud recovery, PDF report upload and two gallery images, stored media on reopening, the real unpublished public preview, Gemini processing across two sections with the editor closed, and recovered suggestions that preserved manual title and summary. The portfolio was not promoted to production. See the accompanying deployment readiness report for exact evidence and outstanding rollout checks.

A draft project record is private. Its manually attached cover/report/gallery files use the public portfolio-media bucket and must be cleared for sharing. AI processing sources use a separate private bucket. Do not confuse these two upload controls.

The stable protected staging callback uses server-only project-scoped automation access stored in Supabase Vault, so background processing does not depend on an expiring preview share link. At the approved rollout, configure the final callback URL, rerun a real background job on that target, verify public publishing and rollback, and inspect security/health notices before declaring production readiness.
