# Portfolio V49.2 — Vercel build regression fix

## Verified production failure
Deployment: `dpl_73WFy1c2D4j19dnQGp5arKU2VJV1`, GitHub `IDjosh-Git/Dataportfolio`, commit `4abb12e`.

Vercel's test run passed 129 of 130 checks. The sole failure was `scripts/test-v46-maintenance.mjs` (archived SQL migrations). Its old check counted SQL files in `docs/migrations` if the folder existed. Vercel's `.vercelignore` removes `*.sql` files, but may leave an empty/partial directory, making the count fail and terminating `npm run build`.

## Fix
- `scripts/test-v46-maintenance.mjs` no longer requires archived SQL files inside a Vercel build workspace.
- It still checks for 14+ historic SQL scripts in a full local source tree when present.
- It verifies the built-in V48 schema contract in `lib/v48-migration.mjs`, which is included during Vercel builds.
- Does not change runtime code, styling, API keys, public AI, uploads, project data, authentication or database.

## Verification
- `npm run build` using the complete archive: **130 / 130 passed**.
- `VERCEL=1 npm run build` with the `docs/migrations/` folder present but all `.sql` files removed: **130 / 130 passed**.
- `VERCEL=1 npm run build` with the entire `docs/` folder absent: **130 / 130 passed**.
- Fresh extract of the release archive and successful build required before distributing.

## Deploy
1. Download V49.2 and extract it.
2. Replace the contents of the existing GitHub repo `IDjosh-Git/Dataportfolio` (main branch) with the source files from the ZIP. Avoid creating an extra nested directory around `package.json`.
3. Commit/push to `main` and let Vercel build the updated commit.
4. Inspect the new deployment build log. It should report 130 passing tests and READY. Do not redeploy the previous failed SHA.

To apply only this fix, replace `scripts/test-v46-maintenance.mjs` in the repo with the patched file. No Supabase migration or environment-variable changes are required **for this build-test fix**.

## AI uploads unchanged
The V49.1 support for up to 4 files, 15 MB each / 40 MB combined, is retained. Files above the original small-request limit use the private `portfolio-ai-private` Supabase bucket. Ensure the V49.1 private storage migration has been applied to use larger uploads.
