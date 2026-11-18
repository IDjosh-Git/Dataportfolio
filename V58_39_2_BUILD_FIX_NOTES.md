# V58.39.2 — Consolidated CSS regression test compatibility

Fixed four historical tests that asserted the presence/order of individual stylesheet filenames inside `scripts/bundle-styles.mjs`, although V58.39 merged those styles into `styles/shared/admin-canonical-design.css`.

Updated tests:
- scripts/test-v58-28-premium-colour.mjs
- scripts/test-v58-30-admin-toolbar.mjs
- scripts/test-v58-33-responsive.mjs
- scripts/test-v58-34-colour-refinement.mjs

Tests now verify that the complete original CSS source blocks remain present and correctly ordered within the canonical stylesheet, and that the current admin Theme Studio layer is included in the manifest. No application behaviour, styles or Supabase code was changed.

Local validation: 19/19 focused tests pass; CSS manifest, CSS bundling, static asset (248 references), production readiness, release output checks pass. Full suite: 214 pass, 19 fail due to unavailable optional dependencies under local Node 22.16; Node 24 Vercel build is not yet verified.
