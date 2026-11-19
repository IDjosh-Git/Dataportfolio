# V58.41.6 — Final available offline improvements

## Implemented
- Added explicit intrinsic width and height to 0 static HTML image tags where the local image file could be inspected. This helps prevent layout shifts.
- Added opt-in strict performance budgets: set `PORTFOLIO_ENFORCE_BUDGET=1` during `npm run audit:performance` to fail CI when advisory thresholds are exceeded.
- Extended existing Playwright smoke tests to detect uncaught local browser exceptions across mobile and desktop routes.
- Preserved existing caching, pagination, CSS repair, image optimization, Vercel preflight and health-monitoring features.

## Not implemented / not verified
- JavaScript minification and code splitting require a reviewed minifier dependency and a full browser regression run. npm registry access is unavailable here (EAI_AGAIN), so no package or lockfile was modified.
- Authenticated Supabase end-to-end tests require a dedicated staging Supabase environment and test account; none were available. No production credentials or data were used.
- Full Node 24 build and Playwright browser execution remain blocked by the local Node 22 runtime and unavailable dependencies. GitHub Actions workflow is included for running those checks on Node 24 after pushing.
- Live site monitoring requires configuring `PORTFOLIO_HEALTH_URL` in GitHub Actions variables. No deployment was made.

## Files changed
- Static HTML pages: intrinsic image dimensions where inspectable
- `scripts/audit-performance.mjs`
- `browser-tests/smoke.spec.cjs`
