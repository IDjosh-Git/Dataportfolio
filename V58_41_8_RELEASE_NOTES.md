# V58.41.8 — Staging authentication verification hardening

## Change
- Hardened the opt-in staging Playwright smoke test. Missing environment variables now fail rather than silently skip the job.
- Requires an explicit HTTPS production URL and rejects staging tests aimed at the same origin.
- Checks that successful login actually reveals the admin dashboard, hides the login panel, and exposes dashboard navigation. Previously the test could pass after a failed login unless the specific text "Invalid login credentials" appeared.
- Keeps the test read-only and closes the browser context even after assertion failures.

## Verification limitations
- Syntax verified using the locally available Node 22 runtime. Node 24 CI, authenticated staging tests, production build, and browser smoke tests must run in GitHub Actions with dependencies and staging secrets configured.
- No claims of complete JavaScript code splitting, production minification, Supabase query optimisation, or automatic repair of arbitrary Vercel failures.
