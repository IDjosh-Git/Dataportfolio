# V58.39.20 Deployment guard

- Vercel is configured to install the exact lockfile dependency graph with `npm ci --include=dev` so browser-oriented regression tests can import `jsdom`.
- The build starts with `check:environment`, which checks Node 24 and the presence of jsdom, pdf-lib, and pdfjs-dist before modifying generated assets.
- All original test suites and CSS parity assertions remain enabled.
- Verified locally: CSS manifest, CSS bundling, static assets, production-readiness, CSS parity. Full `npm run build` is not verified because the local runner is Node 22.16.0 and npm dependency installation failed here. Validate a Vercel preview build before production promotion.
