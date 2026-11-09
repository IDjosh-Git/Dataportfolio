# Portfolio V13: Review moderation permission repair (9 November 2026)

## Confirmed cause
In Supabase project `hotysnqorkqbiconjskl`, `public.project_reviews` existed and contained one approved review. RLS and owner-only SELECT/UPDATE/DELETE policies existed, but the PostgreSQL `authenticated` role did **not** have a table SELECT grant or UPDATE/DELETE permissions. PostgREST therefore denied the admin Reviews query before applying the policies.

## Repair
The file `portfolio-review-permissions-fix-20261109.sql` restores SELECT, UPDATE only for `status` and `reviewed_at`, and DELETE to the `authenticated` role. Owner-only RLS policies continue to enforce authorization. `anon` does **not** get SELECT or DELETE rights on the private review table. Existing reviews are unchanged. The migration was applied and privileges were verified via the connected Supabase service.

## Frontend
The admin review loader now awaits a bounded request, gives an actionable permission/session/connection error, resets pagination on failed requests, and keeps the existing review actions. This is a defensive improvement; the missing SQL grants were the confirmed cause.

## Deployment
The live DB repair requires no frontend deployment. To ship updated user-facing diagnostics, deploy the generated `public/` folder on Vercel or `site/` on Netlify after running `npm run build`. No service-role key or reviewer data is added to source.

## Verify in the dashboard
Sign in as the configured owner, open Visitor Reviews, and click Refresh. The existing approved review should appear under All reviews or Approved. A browser-level authenticated session verification was not performed by the automated checks.
