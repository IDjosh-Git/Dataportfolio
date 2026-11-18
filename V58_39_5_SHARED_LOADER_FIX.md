# V58.39.5 — Shared admin/public loader fix

- Replaced separate Studio loader markup and animation classes with the public portfolio's `site-load-brand` component structure and `premium-loader-*` animation rules.
- Removed legacy `styles/pages/owner.css` startup visuals that overrode the newer loader and generated an additional square/progress effect.
- Removed the old stylesheet rule that hid `.site-load-indicator` during Studio startup.
- Kept the Studio's readiness gate, 15-second timeout, error message and Reload Studio recovery.
- Preserved admin light/dark appearance and theme-palette accent tokens.
- Updated loader regression tests and CSS parity baseline for the intentional owner CSS change.

Verification: 49/49 V58 regression tests passed; 230/239 full local tests passed, 9 blocked by missing `jsdom` package. CSS bundle, static assets, production readiness and release-output checks passed. Full Node 24/Vercel browser verification outstanding.
