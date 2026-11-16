# V51.1 — Conservative source-package consolidation

- Removed `site/` from the distributed source ZIP. It is an exact generated mirror of `public/` and is recreated by `npm run sync-site` during `npm run build`.
- Moved historical `PORTFOLIO_V*.md` release notes into `docs/release-history/` for a cleaner project root; no application source files or runtime routes were changed.
- Retained `public/` production assets and `styles/` maintained CSS sources: the build regenerates page CSS and the `site/` mirror. These are not interchangeable duplicates.
- Retained all regression tests, API handlers, configurations, and dependencies.

## Build and deployment

Run `npm ci && npm run build` in a Node 24 environment. The build recreates `site/` before `check-config` and tests run. Vercel continues serving `public/`.

The source package does not contain the generated mirror; it is not a prebuilt deployment bundle. Do not deploy the ZIP without running the configured build.
