# V58.41.3 — Runtime audit and opt-in deployed-site monitoring

## Added
- `npm run audit:runtime` scans static HTML for image dimensions, explicit image priority, and script-loading attributes. Produces `reports/runtime-performance.json`. Findings are advisory to avoid breaking dependencies.
- `npm run monitor:health` performs a bounded HTTPS GET health check with timeout and limited retries, writing `reports/deployed-health.json` and failing on unhealthy responses.
- GitHub Actions workflow `.github/workflows/portfolio-health.yml` runs every six hours **only if** repository variable `PORTFOLIO_HEALTH_URL` is configured; otherwise it skips. A failed health check fails the job for Actions notifications.
- Production build includes runtime audit alongside existing generated CSS repair, image audit, asset checks and tests.

## Explicit limits
- JavaScript minification/code splitting has not been enabled: safely transforming the many legacy scripts requires bundler integration and browser regression testing.
- Supabase query/pagination rewrites have not been performed without authenticated integration tests and schema validation.
- Live monitoring requires the site URL variable and GitHub Actions enabled. It reports problems but does not modify production or redeploy.
- Full Node 24 build and end-to-end mobile/browser verification are outstanding.
