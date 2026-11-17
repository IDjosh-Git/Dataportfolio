# Portfolio V55 — consolidated release and audit notes

## Scope
Premium admin UI and Theme Studio, without changing public portfolio appearance or backend logic.

## Current mobile header contract
At viewport widths up to 700px, the four admin header controls (admin appearance, Theme Studio, public preview and sign out) appear in **one horizontal row** of four equal columns. Controls are at least 44px tall. Theme feedback is fixed-position, outside normal layout flow, and cannot push header controls. Desktop retains its horizontal toolbar.

## CSS ownership and conflict handling
`styles/pages/owner.css` contains legacy baseline rules; the final `styles/shared/portfolio-v55-theme-studio.css` owns the current mobile header layout and status positioning. `styles/shared/portfolio-v55-premium-admin.css` owns premium admin appearance. `scripts/bundle-styles.mjs` bundles these in explicit order. The superseded standalone header override has been folded into Theme Studio and removed. Do not reintroduce old two-column or stacked mobile header rules.

## Active pages — retained after route audit
- `index.html`: public homepage
- `owner.html`: authenticated admin workspace
- `case-study.html`: linked from homepage, admin and preview
- `questions.html`: linked FAQ route
- `reset-password.html`: referenced by authentication recovery flow
- `admin/index.html` and `owner/index.html`: compatibility redirects, retained to avoid breaking existing links
No page was deleted because no unused HTML route could be verified. `site/` is the deployment mirror produced from `public/` and is not an obsolete copy.

## Earlier work consolidated
- V55 premium navy/violet admin, colourful metrics, improved forms and responsive surfaces
- Admin appearance icon toggle and separate website Theme Studio
- Palette preview and website display mode controls
- Fixed-position theme feedback
- CSS compatibility changes restoring the typography layer order

## Validation and limitations
CSS bundling, asset versioning, site synchronization and runtime checks succeeded. Targeted mobile header tests: 4/4 passed. Full suite: 175 passed, 15 failed (190 total); review `v55_consolidated_tests.log` in the package before deployment. Live authenticated visual checks, publishing, database operations and cross-browser verification cannot be claimed from source-only tests. Test mobile widths 320, 360, 375, 390, 430 and 700px, plus 768, 1024, 1280 and 1920px. Node 24 is specified by package.json; current environment may differ.
