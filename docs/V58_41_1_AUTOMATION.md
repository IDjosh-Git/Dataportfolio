# V58.41.1 — Automated optimization and safe Vercel recovery

The build now runs a Node 24 and dependency preflight, regenerates CSS deterministically from the maintained manifest, and produces a read-only asset-size audit in `reports/performance-audit.json`. It preserves existing asset checks and full test suite.

Known safe fix: regenerate generated CSS when stale. Missing dependencies, runtime mismatches and unknown errors are detected and fail the build rather than being hidden or patched blindly. Use `npm ci --include=dev` on Node 24.

Not implemented: automatic image conversion, JS minification, production deployment retries, runtime monitoring, and general self-healing of unknown Vercel errors. Those require separate testing.
