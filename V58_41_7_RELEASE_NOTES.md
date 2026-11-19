# V58.41.7 — Browser-tested JS optimization and staging test harness

Added a generated-output-only JavaScript whitespace minifier using Terser (mangling and compression disabled), and a CI path that runs the browser smoke suite against minified scripts. CI re-fingerprints static assets after minification. The minification step is **CI verification only**; it is not yet enabled in the Vercel production build because the project's lockfile does not include Terser. Browser verification must pass before enabling it for production.

Added an opt-in staging-only Admin authentication smoke test. Configure the GitHub `staging` environment, `PORTFOLIO_STAGING_URL` and `PORTFOLIO_PRODUCTION_URL` variables, and `PORTFOLIO_TEST_EMAIL`/`PORTFOLIO_TEST_PASSWORD` secrets. The test avoids modifying production records. It does not yet cover every project-editor/certificate workflow.

Full Node 24 builds, CI Playwright execution, and authenticated staging verification require GitHub Actions to run. Advanced Supabase query rewrites and JavaScript code splitting are not claimed complete because they require workload profiling and application-specific integration tests.
