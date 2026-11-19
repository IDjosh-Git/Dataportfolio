# V58.41.2 — Additional performance and recovery improvements

- Replaced the large Josh loader PNG reference on public HTML pages with a **lossless WebP** copy. Original PNG remains as source/fallback. Original: 1,523,024 bytes; WebP: 1,013,660 bytes (~33.4% smaller).
- Build adds `optimize:html`: idempotent lazy-loading/async-decoding hints on noncritical static HTML images, preserving logos, loader, hero and high-priority imagery.
- Build adds `check:optimized`: ensures optimized loader references and size are correct.
- GitHub Actions npm install uses bounded network retries and explicit dev dependencies; failed builds upload available JSON diagnostics.
- Existing preflight, generated CSS recovery, performance audit, production checks and test gate remain enabled.

## Not safe to claim complete
JavaScript minification and chunking, dynamic Supabase pagination/query rewrites, server-side cache policy tuning, live Vercel deployment retry, and automated correction of arbitrary build errors are **not implemented**. Those changes require runtime/browser integration tests and/or authenticated infrastructure. No production deployment was performed. Do not blindly modify Supabase queries, authentication, environment secrets or app source in a failure handler.
