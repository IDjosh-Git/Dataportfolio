# Portfolio release notes

## V58.41.27 - Admin and public responsive design

- Refine section headings, guidance, cards, and action layouts across the remaining Studio editors.
- Improve public collection spacing, credential grids, touch targets, forms, and short landscape menus.
- Adjust case study, FAQ, and password reset layouts on small screens. Application scripts and form markup are unchanged.

## V58.41.26 - Admin Homepage editor

- Group the Homepage editor into Hero, Profile card, Featured project, and Quick stats with section links and responsive fields.
- Keep the existing preview and independent save actions for homepage content and quick stats.

## V58.41.25 - Admin Dashboard

- Give the Dashboard one heading with clear project and skill actions, followed by a responsive metric grid.
- Group recent projects and the featured case study, with workspace status and publishing diagnostics below.

## V58.41.24 - Loader reliability

- Keep the public loader visible until readiness, including slow theme requests. Clean up completed loaders before a history restore.
- Provide a fallback when the public loader script cannot start, and show the reload action when the Studio startup script is unavailable.

## V58.41.23 - Cleaner admin layout

- Space Published Projects cards apart on a single workspace canvas. Project actions wrap on narrow screens.
- Flatten the Homepage editor and shared admin layout wrappers. Keep individual project cards, saved entries, and form controls distinct.

## V58.41.22 - Consistent public theme

- Restore the last confirmed published palette and mode before first paint, then check for changes.
- Use neutral startup colors. On a first visit with unavailable theme settings, use a neutral fallback.

## V58.41.21 - Public theme on startup

- The public pages wait for the published palette and mode before revealing their content.
- The page still opens using fallback appearance if the settings request fails.

## V58.41.20 - Admin theme on startup

- Reveal the admin workspace after the saved appearance loads. Use a steady loading screen based on the locally saved admin light or dark mode.
- Allow the workspace to open with fallback appearance if the settings request fails.

## V58.41.19 - Public page cleanup

- Removed hidden sections copied from the original single-page portfolio. Each public route now contains its own content.
- Skill cards open the Projects page with the selected search term. Home still loads the featured project and includes the video player.
- The FAQ, case-study, account recovery, and admin routes remain available.

## V58.41.18 — Public page loading

- Cover the outgoing page during same-origin document navigation. The incoming loading screen uses a solid background that matches the public theme.
- Keep in-page links and downloads outside the cover. Clear the cover when navigation is canceled or when a cached page is restored.

## V58.41.17 — Admin theme and keyboard corrections

- Dark-mode error messages, review ratings, and destructive review actions now follow the admin theme. Native checkboxes and radio buttons inherit the admin color scheme.
- The vertical section list uses Up and Down arrow keys at all widths. The mobile drawer cycles Tab focus through its tabbable controls.

## V58.41.16 — Saved list contrast

- Saved Certificates and Skills now follow the actual admin light/dark toggle. Their rows, text, and controls use the admin theme colors independently of the public site theme.

## V58.41.15 — Admin fixes and lean package

- The admin sidebar stays fixed while the page scrolls. The navigation menu scrolls independently when space is limited.
- Saved Certificates and Skills use dark-mode surfaces, text, borders, and button colors.
- The admin opens on Dashboard. Back and Forward still navigate sections during a visit.
- The Node.js 24 build passed 312 tests and nine route checks. Edge checks used sample data. Live sign-in and deployment remain unverified.
- The lean package omits the generated site mirror. Its regeneration matched the original byte for byte, and all nine route checks passed.

## V58.41.14 — Vercel CSS checksum correction

- Updated the five CSS checksums after the root zoom fix and kept the CSS parity test active.

## V58.41.13 — Root zoom fix

- Removed page-root scale and entrance animations. Component animations and portfolio themes were preserved.

## Historical release record

The entries below describe their respective releases. Use the README for current setup instructions.

### RELEASE NOTES V58 41 10

#### V58.41.10 — Asset size optimization

- Resized the loader logo PNG and WebP from 1254×1254 to 320×320, appropriate for its 144×144 CSS display at 2× pixel density.
- Preserved transparency and retained both file formats for compatibility with existing build checks.
- WebP reduced from 1,013,660 bytes to 27,698 bytes; PNG reduced from 1,523,024 bytes to 134,701 bytes.
- No source code, vendor PDF runtime, or deployment workflows removed.
- `node scripts/verify-optimized-assets.mjs` passed on Node 22. Full Node 24 build and browser testing remain outstanding.

### V58 41 8 RELEASE NOTES

#### V58.41.8 — Staging authentication verification hardening

##### Change
- Hardened the opt-in staging Playwright smoke test. Missing environment variables now fail rather than silently skip the job.
- Requires an explicit HTTPS production URL and rejects staging tests aimed at the same origin.
- Checks that successful login actually reveals the admin dashboard, hides the login panel, and exposes dashboard navigation. Previously the test could pass after a failed login unless the specific text "Invalid login credentials" appeared.
- Keeps the test read-only and closes the browser context even after assertion failures.

##### Verification limitations
- Syntax verified using the locally available Node 22 runtime. Node 24 CI, authenticated staging tests, production build, and browser smoke tests must run in GitHub Actions with dependencies and staging secrets configured.
- No claims of complete JavaScript code splitting, production minification, Supabase query optimisation, or automatic repair of arbitrary Vercel failures.

### V58 41 7 RELEASE NOTES

#### V58.41.7 — Browser-tested JS optimization and staging test harness

Added a generated-output-only JavaScript whitespace minifier using Terser (mangling and compression disabled), and a CI path that runs the browser smoke suite against minified scripts. CI re-fingerprints static assets after minification. The minification step is **CI verification only**; it is not yet enabled in the Vercel production build because the project's lockfile does not include Terser. Browser verification must pass before enabling it for production.

Added an opt-in staging-only Admin authentication smoke test. Configure the GitHub `staging` environment, `PORTFOLIO_STAGING_URL` and `PORTFOLIO_PRODUCTION_URL` variables, and `PORTFOLIO_TEST_EMAIL`/`PORTFOLIO_TEST_PASSWORD` secrets. The test avoids modifying production records. It does not yet cover every project-editor/certificate workflow.

Full Node 24 builds, CI Playwright execution, and authenticated staging verification require GitHub Actions to run. Advanced Supabase query rewrites and JavaScript code splitting are not claimed complete because they require workload profiling and application-specific integration tests.

### V58 41 6 RELEASE NOTES

#### V58.41.6 — Final available offline improvements

##### Implemented
- Added explicit intrinsic width and height to 0 static HTML image tags where the local image file could be inspected. This helps prevent layout shifts.
- Added opt-in strict performance budgets: set `PORTFOLIO_ENFORCE_BUDGET=1` during `npm run audit:performance` to fail CI when advisory thresholds are exceeded.
- Extended existing Playwright smoke tests to detect uncaught local browser exceptions across mobile and desktop routes.
- Preserved existing caching, pagination, CSS repair, image optimization, Vercel preflight and health-monitoring features.

##### Not implemented / not verified
- JavaScript minification and code splitting require a reviewed minifier dependency and a full browser regression run. npm registry access is unavailable here (EAI_AGAIN), so no package or lockfile was modified.
- Authenticated Supabase end-to-end tests require a dedicated staging Supabase environment and test account; none were available. No production credentials or data were used.
- Full Node 24 build and Playwright browser execution remain blocked by the local Node 22 runtime and unavailable dependencies. GitHub Actions workflow is included for running those checks on Node 24 after pushing.
- Live site monitoring requires configuring `PORTFOLIO_HEALTH_URL` in GitHub Actions variables. No deployment was made.

##### Files changed
- Static HTML pages: intrinsic image dimensions where inspectable
- `scripts/audit-performance.mjs`
- `browser-tests/smoke.spec.cjs`

### V58 41 5 VERIFICATION

#### V58.41.5 — Browser regression and release gate

##### Implemented
- Nine public routes now have automated HTML and static asset reference checks, integrated into the production build.
- New GitHub Actions Chromium browser smoke workflow runs at 390px mobile and 1366px desktop, checking page loads, titles, visible body and horizontal overflow. The workflow runs on pull requests or manually, not automatically on production.
- Existing production-readiness, generated CSS recovery, image hints, performance auditing and optional deployed-site health checks remain unchanged.

##### Verified in the provided execution environment
- Nine static route checks: **passed**.
- Production readiness check: **passed**.
- Runtime audit: 9 pages, **83 advisory findings**.
- Asset audit: 90 assets, **6 advisory warnings**.
- New scripts: Node syntax checks **passed**.

##### Not verified / not changed
- Full production build under Node 24: **not run here** (local Node is 22, dependencies absent).
- Chromium browser tests: **not run here** (the new CI workflow runs them after code is pushed to GitHub).
- Authenticated Admin and Supabase workflows: **not verified** without test accounts and staging backend.
- JavaScript minification/code splitting: **not implemented**; requires per-script compatibility tests, particularly for legacy global scripts.
- Live site health monitoring: **not enabled** until GitHub Actions and `PORTFOLIO_HEALTH_URL` repository variable are configured.
- No deployment, production changes, credential access, or database mutations were performed.

A successful Vercel build is not equivalent to end-to-end verification. Review CI browser failures and run authenticated staging tests before calling the release fully production-verified.

### V58 41 4 RELEASE

#### V58.41.4 — Additional real optimizations

- Admin project reads are now paginated (200 rows per request), with stable ordering and bounded page count. Previously Supabase could silently truncate large result sets at its configured response cap.
- Added short-lived browser caching for static assets with stale-while-revalidate; HTML continues to require revalidation.
- Added automated static regression tests for pagination and caching.
- Retains previous CSS repair, image optimization, audit, and opt-in uptime monitoring.

##### Not completed / not verified
- No JS minification or code splitting: bundling the legacy script graph safely requires an audited dependency map and browser regression tests.
- No full Node 24 build: Node 24 and installed dependencies are unavailable in this environment.
- No authenticated Supabase performance tests or mobile E2E browser tests.
- No autonomous production deployment or database repair. Health monitoring reports failures only.

### V58 41 3 RELEASE

#### V58.41.3 — Runtime audit and opt-in deployed-site monitoring

##### Added
- `npm run audit:runtime` scans static HTML for image dimensions, explicit image priority, and script-loading attributes. Produces `reports/runtime-performance.json`. Findings are advisory to avoid breaking dependencies.
- `npm run monitor:health` performs a bounded HTTPS GET health check with timeout and limited retries, writing `reports/deployed-health.json` and failing on unhealthy responses.
- GitHub Actions workflow `.github/workflows/portfolio-health.yml` runs every six hours **only if** repository variable `PORTFOLIO_HEALTH_URL` is configured; otherwise it skips. A failed health check fails the job for Actions notifications.
- Production build includes runtime audit alongside existing generated CSS repair, image audit, asset checks and tests.

##### Explicit limits
- JavaScript minification/code splitting has not been enabled: safely transforming the many legacy scripts requires bundler integration and browser regression testing.
- Supabase query/pagination rewrites have not been performed without authenticated integration tests and schema validation.
- Live monitoring requires the site URL variable and GitHub Actions enabled. It reports problems but does not modify production or redeploy.
- Full Node 24 build and end-to-end mobile/browser verification are outstanding.

### V58 41 2 OPTIMIZATION

#### V58.41.2 — Additional performance and recovery improvements

- Replaced the large Josh loader PNG reference on public HTML pages with a **lossless WebP** copy. Original PNG remains as source/fallback. Original: 1,523,024 bytes; WebP: 1,013,660 bytes (~33.4% smaller).
- Build adds `optimize:html`: idempotent lazy-loading/async-decoding hints on noncritical static HTML images, preserving logos, loader, hero and high-priority imagery.
- Build adds `check:optimized`: ensures optimized loader references and size are correct.
- GitHub Actions npm install uses bounded network retries and explicit dev dependencies; failed builds upload available JSON diagnostics.
- Existing preflight, generated CSS recovery, performance audit, production checks and test gate remain enabled.

##### Not safe to claim complete
JavaScript minification and chunking, dynamic Supabase pagination/query rewrites, server-side cache policy tuning, live Vercel deployment retry, and automated correction of arbitrary build errors are **not implemented**. Those changes require runtime/browser integration tests and/or authenticated infrastructure. No production deployment was performed. Do not blindly modify Supabase queries, authentication, environment secrets or app source in a failure handler.

### V58 41 1 AUTOMATION

#### V58.41.1 — Automated optimization and safe Vercel recovery

The build now runs a Node 24 and dependency preflight, regenerates CSS deterministically from the maintained manifest, and produces a read-only asset-size audit in `reports/performance-audit.json`. It preserves existing asset checks and full test suite.

Known safe fix: regenerate generated CSS when stale. Missing dependencies, runtime mismatches and unknown errors are detected and fail the build rather than being hidden or patched blindly. Use `npm ci --include=dev` on Node 24.

Not implemented: automatic image conversion, JS minification, production deployment retries, runtime monitoring, and general self-healing of unknown Vercel errors. Those require separate testing.

### V58 40 7 8 9 RELEASE

#### V58.40.7–9 — Admin experience improvements

- Mobile-first dashboard shortcut grid, accessible 44px actions, narrow-screen overflow controls and drawer close after section selection.
- Dashboard quick navigation to projects, library, skills and settings; existing KPI, featured-case-study, publishing audit and recent project data retained.
- Keyboard section search (/ and Ctrl/Cmd+K), Escape clear, notification region and form edit protection on page unload for ordinary editors.
- Project and certificate forms excluded from generic dirty tracking to avoid conflicting with existing draft/autosave systems.
- No analytics or backend data was fabricated. No new database migration.

Limitations: existing content library filtering, async save success notification wiring, and full browser/Node24 integration testing require further work.

### V58 40 4 PREMIUM THEME SELECTOR

#### V58.40.4 — Premium Theme Studio selector

Rebuilt the existing Theme Studio presentation with five mini website previews, selected-state indicators, modern typography, responsive two-column mobile cards, improved actions, and keyboard focus visibility. The existing preview/apply/reset and public-mode handlers remain intact. No additional themes or retired palette definitions were introduced.

Validation: CSS manifest, bundling, asset checks, production-readiness and CSS parity. Full Node 24 browser suite not run in this environment.

### V58 40 3 THEME CLEANUP

#### V58.40.3 — Five-theme cleanup

Active public themes: Signature Orange (`orange`), Executive Blue (`blue`), Emerald Professional (`mint`), Royal Plum (`galactic`), Classic Black (`monochrome`). Admin retains its independent Signature Orange identity.

- Removed 412 obsolete palette-specific CSS rules from the maintained CSS source and regenerated all five public CSS bundles.
- Removed obsolete palette-specific inline loader accents and obsolete first-paint defaults.
- Site bootstrap now normalizes historical stored theme IDs at the boundary; legacy saved preferences cannot activate retired CSS palettes. The normalization aliases are intentionally retained for backward compatibility with existing database records, not as selectable themes.
- Retained feature names and DOM classes such as `solara-runway` and `wine-quick-action` where they describe existing components, not palettes. Renaming them would risk unrelated functionality.
- Existing generic component colours, status colours, chart colours, and non-theme assets were not indiscriminately deleted; those are not old selectable theme palettes.
- Added a regression test for the five-theme contract and regenerated the CSS hash baseline.

Verification: theme cleanup regression tests, CSS hash parity, stylesheet manifest, static assets, and production readiness checks pass. Full suite not passing in the provided Node 22 environment (project requires Node 24 and missing jsdom); browser regression and Vercel production build not completed. No live deployment performed.

### V58 40 2 RELEASE NOTES

#### V58.40.2 — Five Premium Themes & Transparent Josh Loader

- Theme Studio now offers Signature Orange, Executive Blue, Emerald Professional, Royal Plum and Classic Black.
- Existing public palette IDs are retained in the CSS/bootstrap for backwards compatibility with previously published values. The five choices use existing persisted IDs (`orange`, `blue`, `mint`, `galactic`, `monochrome`), so no database migration is needed.
- A legacy selected theme remains rendered on the live public site until a new choice is explicitly applied. Legacy options are mapped to a nearest available preview in the Studio.
- Semantic light/dark colour overrides are centralized in `public/premium-five-themes.css`; Admin and public mode preferences remain separate.
- The Josh PNG is already alpha-transparent. Both its logo mount and its enclosing card have been stripped of backgrounds, borders, and box shadows. A translucent full-screen blurred overlay remains for readability.
- No production deployment was performed.

### UNIFIED RELEASE V58 40 0

#### V58.40.0 — Unified Premium Release

Single consolidated source package based on V58.39.24. Earlier fixes remain in this codebase; do not overlay older ZIP files.

##### Changes
- Shared frosted-glass loader stylesheet across public pages and owner Studio. No rotating halo or icon motion.
- Consistent fallback IJ mark and cross-tab cache of last published uploaded logo path.
- Logo only becomes visible after image load; SVG fallback remains until then.
- Retains certificate form draft, responsive checkbox layout, admin navigation, theme studio and deployment guard.

##### Deployment
- Requires Node 24.x and `npm ci --include=dev`.
- Run `npm run build` in a clean Node 24 environment; validate preview deployment and Supabase write paths before production promotion.
- This source release does not imply production deployment or guarantee against external network failures.

### V58 39 22 RELEASE NOTES

#### V58.39.22 — Certificate editor stability and premium loading

- Preserve in-progress certificate form on profile refresh, tab backgrounding, and same-tab reload via sessionStorage. Badge file selection must be reselected after an actual reload due to browser security.
- Place Save certification immediately after the entry form, with saved certifications below it.
- Make read-only authentication and profile fetch resilient to a single transient network failure; never blindly retry database writes or uploads.
- Provide operation-specific connection error messages while retaining entered values.
- Polish the admin page loader for narrow screens and reduced-motion preferences.
- Tests: focused editor and CSS parity; stylesheet, asset and production readiness checks. Full Vercel deployment not verified.

### V58 39 20 DEPLOYMENT GUARD

#### V58.39.20 Deployment guard

- Vercel is configured to install the exact lockfile dependency graph with `npm ci --include=dev` so browser-oriented regression tests can import `jsdom`.
- The build starts with `check:environment`, which checks Node 24 and the presence of jsdom, pdf-lib, and pdfjs-dist before modifying generated assets.
- All original test suites and CSS parity assertions remain enabled.
- Verified locally: CSS manifest, CSS bundling, static assets, production-readiness, CSS parity. Full `npm run build` is not verified because the local runner is Node 22.16.0 and npm dependency installation failed here. Validate a Vercel preview build before production promotion.

### V58 39 7 INTERMEDIATE BACKGROUND FIX

#### V58.39.7 — Project editor intermediate background fix

Baseline: V58.39.5. Restores the original AI Draft panel, consent area, suggestions and project section backgrounds (reverts the V58.39.6 visual cleanup).

Only the redundant tab-page surface and outer project form wrapper surface are made transparent, retaining the individual project editor section cards. No HTML or JavaScript changes.

The change is scoped to `#panel-project` and `#projectForm`, not other admin pages.

### V58 39 5 SHARED LOADER FIX

#### V58.39.5 — Shared admin/public loader fix

- Replaced separate Studio loader markup and animation classes with the public portfolio's `site-load-brand` component structure and `premium-loader-*` animation rules.
- Removed legacy `styles/pages/owner.css` startup visuals that overrode the newer loader and generated an additional square/progress effect.
- Removed the old stylesheet rule that hid `.site-load-indicator` during Studio startup.
- Kept the Studio's readiness gate, 15-second timeout, error message and Reload Studio recovery.
- Preserved admin light/dark appearance and theme-palette accent tokens.
- Updated loader regression tests and CSS parity baseline for the intentional owner CSS change.

Verification: 49/49 V58 regression tests passed; 230/239 full local tests passed, 9 blocked by missing `jsdom` package. CSS bundle, static assets, production readiness and release-output checks passed. Full Node 24/Vercel browser verification outstanding.

### V58 39 4 RELEASE NOTES

#### V58.39.4 — Theme Studio and Admin Loader

- Enlarged desktop Theme Studio to a 900px maximum, with a three-column palette grid and no internal vertical scrollbar. On mobile, the existing viewport-constrained sheet retains scrolling only where required to access controls.
- Updated the admin startup markup to use the same brand loader component class names as the public site, including the themed animated progress track. Preserved startup readiness, timeout and reload recovery.
- Updated the loader regression test for the shared class names, and refreshed the CSS hash regression baseline for the intentional admin stylesheet change.
- The source has not been browser-verified or fully built with Node 24; jsdom-dependent tests are unavailable in this local environment.

### V58 39 3 BUILD AUDIT

#### V58.39.3 — Build regression audit

Source: V58.39.2. This patch updates stale tests to reflect already-implemented UI changes; it does not alter runtime HTML, JavaScript, or CSS.

Updated tests:
- `test-admin-publishing-paths.mjs`: match current skills metadata update expression.
- `test-v39-studio-mobile.mjs`: recognize the consolidated Theme Studio layer in the owner stylesheet manifest.
- `test-v40-premium-studio.mjs`: assert the current View Site label and staged Apply Theme workflow instead of the superseded immediate-publish message.
- `test-v50-professional-identity.mjs`: recognize the current single-certification form without the old Add button; retain existing credential editing checks.
- `test-v55-mobile-header.mjs`: recognize the current `admin-toolbar-v5830` header class.

Verification in this environment (Node 22.16, without installed dependencies):
- Focused updated tests: 33 passed, 0 failed.
- `npm run build`: 227 tests passed, 9 failed solely because the `jsdom` dependency is not installed locally.
- `npm ci --offline` could not install dependencies because packages are not cached. This is not evidence of a Vercel dependency failure.
- Full Node 24 build remains unverified. Run `npm ci && npm run build` in Vercel or a Node 24 environment before production release.

### V58 39 2 BUILD FIX NOTES

#### V58.39.2 — Consolidated CSS regression test compatibility

Fixed four historical tests that asserted the presence/order of individual stylesheet filenames inside `scripts/bundle-styles.mjs`, although V58.39 merged those styles into `styles/shared/admin-canonical-design.css`.

Updated tests:
- scripts/test-v58-28-premium-colour.mjs
- scripts/test-v58-30-admin-toolbar.mjs
- scripts/test-v58-33-responsive.mjs
- scripts/test-v58-34-colour-refinement.mjs

Tests now verify that the complete original CSS source blocks remain present and correctly ordered within the canonical stylesheet, and that the current admin Theme Studio layer is included in the manifest. No application behaviour, styles or Supabase code was changed.

Local validation: 19/19 focused tests pass; CSS manifest, CSS bundling, static asset (248 references), production readiness, release output checks pass. Full suite: 214 pass, 19 fail due to unavailable optional dependencies under local Node 22.16; Node 24 Vercel build is not yet verified.

### V58 39 CLEANUP REPORT

#### V58.39 Codebase Cleanup — Safe CSS Consolidation

- Merged nine sequential admin design layers into `styles/shared/admin-canonical-design.css` in their exact cascade order.
- Merged the adjacent V58.37 Theme Studio and V58.38 style consolidation layers into `styles/shared/admin-theme-studio-current.css`.
- Removed old layer files only when no other script, test or stylesheet references them.
- Preserved all JavaScript, HTML, Supabase configuration, assets and build checks.
- Added a SHA-256 regression test for all five generated CSS bundles against V58.38.
- Scope intentionally conservative: JavaScript deduplication and legacy HTML removal deferred until runtime dependency auditing is available.

### PROFILE V57 RELEASE

#### V57 Professional Profile upgrade

##### Scope
- Existing About / Professional Profile page refined without changing homepage structure.
- Added public career timeline and achievement cards from existing `about_sections` data, managed through the existing About Me admin editor.
- Format career roles one per line: `Role | Organization | Dates | Outcome`.
- Format achievements one per line: `Achievement | Description`.
- Unstructured legacy narrative entries continue rendering as expandable text cards.
- Existing professional portrait and summary are retained; contact, projects and conditional CV actions are available.
- Existing certifications gallery remains the single certificate presentation, not duplicated in profile sections.
- Responsive layout and reduced-motion support added.

##### Checks
- CSS bundling, asset versioning, public/site synchronization, JS syntax and runtime checks completed.
- No database migration required; uses existing `portfolio_profile.about_sections`.
- Authenticated live save and browser visual QA have not been performed.

### V56 CERTIFICATE GALLERY NOTES

#### V56 Certificate Gallery — scoped update

- Homepage sections and navigation are unchanged.
- Public certifications retain the existing Supabase `portfolio_profile.site_copy['profile.certifications']` source, owner-controlled visibility, featured-first ordering and initial three-card display.
- Certificate images use a large, contained (uncropped) media region and can be enlarged in an accessible, Escape-dismissible dialog.
- Added responsive one/two/three-column card presentation, refined typography, verification actions, image fallback and optional 90-day issue-date "New" indicator.
- Existing admin upload, save, reorder, visibility and featured controls remain intact.
- The public page refreshes saved data through its existing profile-loading mechanism; a full live Supabase write/read and browser visual test is still required before claiming production verification.

##### Single certificate presentation cleanup
- Removed the old standalone Certification profile tile from the public homepage.
- Removed the legacy Certification headline field from Profile Details and legacy Credentials narrative editor from About.
- The gallery is now the only public certificate presentation; existing saved legacy fields are not deleted from the database.
- The Certifications Manager can still import an older single certificate on initial load, allowing the owner to migrate it by adding an issuer and saving.
- Existing homepage sections, apart from the duplicate certificate tile, remain unchanged.

### V55 RELEASE AND AUDIT

#### Portfolio V55 — consolidated release and audit notes

##### Scope
Premium admin UI and Theme Studio, without changing public portfolio appearance or backend logic.

##### Current mobile header contract
At viewport widths up to 700px, the four admin header controls (admin appearance, Theme Studio, public preview and sign out) appear in **one horizontal row** of four equal columns. Controls are at least 44px tall. Theme feedback is fixed-position, outside normal layout flow, and cannot push header controls. Desktop retains its horizontal toolbar.

##### CSS ownership and conflict handling
`styles/pages/owner.css` contains legacy baseline rules; the final `styles/shared/portfolio-v55-theme-studio.css` owns the current mobile header layout and status positioning. `styles/shared/portfolio-v55-premium-admin.css` owns premium admin appearance. `scripts/bundle-styles.mjs` bundles these in explicit order. The superseded standalone header override has been folded into Theme Studio and removed. Do not reintroduce old two-column or stacked mobile header rules.

##### Active pages — retained after route audit
- `index.html`: public homepage
- `owner.html`: authenticated admin workspace
- `case-study.html`: linked from homepage, admin and preview
- `questions.html`: linked FAQ route
- `reset-password.html`: referenced by authentication recovery flow
- `admin/index.html` and `owner/index.html`: compatibility redirects, retained to avoid breaking existing links
No page was deleted because no unused HTML route could be verified. `site/` is the deployment mirror produced from `public/` and is not an obsolete copy.

##### Earlier work consolidated
- V55 premium navy/violet admin, colourful metrics, improved forms and responsive surfaces
- Admin appearance icon toggle and separate website Theme Studio
- Palette preview and website display mode controls
- Fixed-position theme feedback
- CSS compatibility changes restoring the typography layer order

##### Validation and limitations
CSS bundling, asset versioning, site synchronization and runtime checks succeeded. Targeted mobile header tests: 4/4 passed. Full suite: 175 passed, 15 failed (190 total); review `v55_consolidated_tests.log` in the package before deployment. Live authenticated visual checks, publishing, database operations and cross-browser verification cannot be claimed from source-only tests. Test mobile widths 320, 360, 375, 390, 430 and 700px, plus 768, 1024, 1280 and 1920px. Node 24 is specified by package.json; current environment may differ.

### CERTIFICATION GALLERY RELEASE

#### V56 — Certification Gallery Consolidation

- Public homepage structure unchanged.
- Managed `portfolio_profile.site_copy['profile.certifications']` is the sole certificate-gallery data source.
- Removed the legacy single-text certification fallback from the admin editor and removed obsolete public summary toggling.
- Certificate manager retains add/edit/remove, order, featured, visibility, image upload, credential URL, and save verification.
- After save, editor is rebuilt from the verified stored records, avoiding stale image-path state on subsequent saves.
- Added a public gallery shortcut from the admin manager.
- Failed certificate image loading falls back to the existing emblem and disables the broken enlarge action.
- CSS bundle, asset versioning, mirror synchronization, runtime checks passed; 7 targeted tests passed.

##### Verification still required in deployment
- Authenticate as owner, upload an image, save, reload admin, open public portfolio and confirm the card, badge and verification link.
- Confirm storage bucket public read policy, profile RLS update permissions and CDN propagation.
- Exercise hidden, featured, reordered and deleted credentials against live database.

### Earlier consolidated release notes

##### V58.38 — Admin presentation consolidation

- Ensured the current composed admin page header is the only visible hero; retained hidden historical headings for event-handler compatibility.
- Applied the existing page-specific accent colours to the actual visible hero, not only legacy header selectors.
- Suppressed redundant page background imagery and decorative layers; retained the current admin surface hierarchy.
- Preserved all form bindings, navigation, Theme Studio, and loaders.
- Added a regression test for the single-hero presentation contract.

##### V58.30 — Compact Admin Header Toolbar (2026-11-18)

- Refined the four existing top-right admin actions: compact sun/moon toggle, Theme Studio trigger, violet View Site action, and secondary Sign Out action.
- Preserved original DOM IDs, palette dialog, admin appearance storage, public site link, Supabase sign-out, and unsaved-change protection.
- Added responsive toolbar styling with keyboard focus and reduced-motion support, scoped to the private admin; public pages and project/certification/skill forms are unchanged.
- Added targeted toolbar regression tests. No live Vercel deployment or full Node 24 build was performed.

##### V58.29 — Certifications and Skills, original-form workflow

- Reused existing certification and skills editor field components and existing Supabase profile storage.
- One draft form per section; successful create clears the form; edit loads the selected record; saved items are listed below with edit and confirmed delete.
- Save failures retain the draft. Other admin sections and Projects remain unchanged.
- Requires Node 24 full build and browser/Supabase smoke test before production.

##### V58 — Public five-page navigation

- Public routes: `/` (Home), `/profile.html` (Professional Profile), `/projects.html` (Projects), `/certifications.html` (Certifications), `/contact.html` (Contact).
- Navigation and footer/CTA anchor links map to page routes; legacy `/#about`, `/#projects`, `/#contact`, `/#profile`, `/#capabilities`, and `/#what-i-do` should be handled by the route bootstrap when visited.
- Public pages use the same shared HTML data components and existing publishing scripts; **no Supabase schema or admin change**.
- Home displays hero, featured work, YouTube and AI; Profile displays About, services, competencies, education, career history and achievements; Projects displays project gallery; Certifications displays the managed certificate gallery; Contact displays the existing contact form.
- Certification cards continue to use `profile.certifications` stored as a **flat key** in `portfolio_profile.site_copy`. Badge image storage remains in the existing `portfolio-media` bucket.
- The certification gallery is moved to a top-level section in the shared public DOM so it can be shown exclusively on the Certifications page. All credentials are visible on that page.
- The admin dashboard remains unchanged, including theme studio and profile editors.
- Responsive navigation is generated from a single five-route mapping; old section links in shared content are translated to route links.

##### V57 — Professional profile

- Premium profile styles, career timeline, achievements, education, skills and optional CV action.
- Existing About Me admin fields remain the source of truth.

##### V56 — Certification manager and gallery

- Managed certification entries, image display with contain-fit, issuer/verification details, responsive grid and image viewer.
- No separate legacy certification store should be introduced.

##### V55 — Premium admin and Theme Studio

- Responsive premium admin experience, unified theme handling and public Theme Studio settings.
- Preserve owner access and existing content publishing behavior.

##### V58.1 — Lean source distribution

- The ZIP contains the maintained `public/` source assets only; the generated `site/` mirror is deliberately excluded from distribution.
- `npm run build` recreates `site/` from `public/` and runs runtime, configuration, and regression checks.
- Vercel publishes `public/` and ignores `site/`; Netlify now runs `npm run build` and publishes the generated `site/` mirror.
- Do not manually edit `site/`; edit source assets and rebuild. This is a packaging optimization, not a redesign.

##### Validation and deployment

- Run `npm run build` from the repository root.
- Manually verify all five routes on desktop/mobile, authenticated admin edits, image loading, contact submission, cross-page links, old shared anchors and browser back/forward navigation before production deployment.
- This package is **not deployed** to the live Vercel site.

##### V58.2 — Vercel build CSS ordering fix (17 November 2026)
- Fixed `styles/manifest.json`: the `portfolio-owner.css` bundle now loads `portfolio-v55-theme-studio.css` before `portfolio-v50-2-typography.css`, retaining the single typography contract as the final layer.
- Rebuilt CSS bundles using `npm run bundle:css`.
- Verified the two previously failing test files (`test-v50-2-typography.mjs` and `test-v50-3-owner-login.mjs`): 11 tests passed, 0 failed.
- No public page structure, Supabase data, authentication logic, or certificate records changed.
- Full `npm run build` and Vercel preview deployment still require verification; no production deployment was performed.

##### V58.3 — Theme Studio regression contract correction (17 November 2026)
- Updated the two obsolete regression assertions in `scripts/test-v40-premium-studio.mjs` and `scripts/test-v41-theme-sheet.mjs` to reflect the intentional V55 Theme Studio feature: nine palette choices and two public-site default display-mode controls (Light/Dark).
- Preserved the existing owner-only admin appearance toggle, published website default controls, Theme Studio markup, and application logic. No UI controls were deleted and no security or persistence code was changed.
- The two affected test files pass together: 9/9 tests. Full test run in the local Node 22 environment: 173 passed, 14 failed (dependency/runtime checks require the package's Node 24 and installed dependencies). Run `npm ci && npm run build` with Node 24 before deployment.
- This corrects a stale test contract rather than masking a genuine regression. Production deployment was not performed.

##### V58.4 — Test contract and build verification cleanup (17 November 2026)
- Updated `scripts/test-v39-studio-mobile.mjs` to expect the intentional V55 Theme Studio layer in the owner CSS bundle, while retaining the typography layer last. This preserves actual styling behavior; no application CSS or UI logic was removed.
- Regenerated the Netlify `site/` mirror locally from `public/` to validate the V47 mirror assertions. The mirror is generated by `npm run sync-site` and intentionally excluded from the lean source ZIP.
- Local Node 22.16 test execution: 181 passed, 9 test-file load failures. The nine remaining failures are missing installed packages (`jsdom` and `pdf-lib`), not failed assertions. An attempted `npm ci` did not complete within the environment timeout. No tests were disabled or skipped to hide these failures.
- **Release gate:** On Node 24, run `npm ci && npm run build`; require a clean full run before deploying. Production was not modified.

##### V58.5 — Admin colour consistency and consolidation (17 November 2026)
- Introduced one admin-only semantic colour contract at `styles/shared/portfolio-v58-5-admin-colour-system.css`, wired into the owner bundle before the required final typography layer. Light/dark palettes now share the same semantic tokens for surfaces, text, borders, actions, sidebar, form fields, tables and focus states.
- Explicit admin `data-admin-mode` selection overrides legacy `data-studio-mode` colour values; public `data-palette` and public Theme Studio settings are untouched. Preserved the four-action mobile header and admin interaction code.
- Updated the stylesheet manifest regression assertion to include the intentional new admin layer and added three focused tests (`scripts/test-v58-5-admin-colour.mjs`). All 20 focused tests passed. Runtime and config checks passed. Full local Node test run: 184 passed and 9 test files failed to load due to unavailable optional test dependencies, not verified assertions; Node 24 `npm ci && npm run build` is still the release gate.
- Archived historical release-only documents under `docs/archive/release-notes/`, retaining their full contents while making this file the sole active release log. README references this document. No data migration or live deployment performed.

##### V58.6 — Unified admin appearance and premium palette selector (17 November 2026)
- Removed the duplicate text-labelled “Light workspace / Dark workspace” control and its separate `portfolio-studio-mode` preference. The existing sun/moon icon (`#adminModeIcon`) is the single admin appearance switch, persisted under `portfolio-admin-appearance-v55`. Public Theme Studio remains independent.
- Removed legacy `data-studio-mode` colour overrides so the admin semantic colour contract responds to `html[data-admin-mode]` only.
- Added a consolidated visual enhancement layer (`portfolio-v58-6-theme-controls.css`) for premium palette cards, selected-state checkmarks and a refined dropdown chevron.
- Preserved all nine public palettes, public light/dark defaults, mobile four-action header, routes, data publishing and Supabase integration. `public/` remains the source; `site/` is generated during build.

##### V58.7 — Admin colour scope verification
- Fixed the mobile Theme Studio appearance portal inheriting fallback light colours in dark admin mode. It now receives the existing shared admin semantic tokens for both modes.
- Preserved the single sun/moon appearance icon, premium palette selector, and all five public pages.
- Confirmed source-level checks; live browser rendering still requires deployment verification.

##### V58.8 — Premium dropdown consistency
- Unified admin single-select chevrons, sizing, spacing and focus styling in one shared CSS layer.
- Matched light/dark chevron contrast, Theme Studio and mobile navigation; preserved native select accessibility and multiple-select behaviour.
- No changes to the public palette settings, data, or backend.

##### V58.9 — Vercel stylesheet manifest regression fix

- Updated the V39 Studio mobile stylesheet manifest test to include the intentional `portfolio-v58-8-premium-dropdowns.css` layer between the admin theme controls and the final typography layer.
- Retained the exact expected list to detect accidental page-irrelevant CSS and ordering regressions.
- Regenerated the stylesheet bundles and Netlify `site/` mirror for verification; the distribution retains the lean `public/` source and generates `site/` during build.
- Local Node 22 check: 185 tests passed; 9 browser/PDF-related test files could not load because `jsdom`/`pdf-lib` dependencies are not installed. `npm ci --offline` was blocked by uncached packages. The required Node 24 `npm ci && npm run build` verification must run in CI before production promotion.

##### V58.10 — Admin appearance regression test repair

- Corrected the admin redesign browser-test fixture to evaluate `admin-mode-v55.js`, the production script responsible for the icon-only admin appearance switch. Previously the fixture clicked an icon whose handler was never loaded, producing a false failure in Vercel.
- Strengthened the test to verify the icon changes admin light/dark mode in both directions without altering the public website theme.
- Preserved production scripts, the premium dropdown styling, public pages and Supabase integration.


###### V58.12 — Admin contrast and first-paint audit
- Aligned private dashboard card surfaces, foreground text, sidebar navigation and icon contrast with the existing light/dark semantic admin tokens.
- Bootstrapped the persisted private admin appearance in the HTML head before the first paint, preventing the opposite mode from appearing while the admin script initializes.
- Applied theme-aware contrast to the Studio startup screen and owner page loader without coupling admin appearance to the public website palette.
- Preserved the single sun/moon admin toggle, Theme Studio controls, page structure, and backend behaviour.
- Note: screenshots show an INP warning concerning `input#loginPassword`; this is a performance diagnostic, not proof of a login failure. It requires live performance profiling to diagnose.


##### V58.13 — Unified premium loading experience
- Replaced five public-page full-screen 3D loading overlays with a single lightweight, nonblocking, theme-accent top progress line. The indicator appears only if loading lasts longer than 180ms and disappears immediately on DOM readiness; no simulated percentages or minimum animation delay.
- Retained one admin startup/authentication gate and removed the redundant public loader from the owner page. Added readable light/dark workspace startup colours, progress treatment, reduced-motion handling, and existing recovery link.
- Consolidated public loader styling in the existing final shared stylesheet and admin startup styling in the existing owner stylesheet; no additional independent CSS bundle or release-notes file.
- Existing gallery loading placeholders and error/retry handling remain unchanged.


##### V58.14 — Admin colour consolidation and build checks
- Replaced legacy V55 fixed sidebar, header, card, form and KPI colours with the semantic admin palette.
- Centralized both admin and detached mobile Theme Studio portal tokens in the existing V58.5 colour layer; removed the duplicate V58.7 portal palette declarations.
- Normalized navigation search and admin card contrast for light/dark appearance. Public theme palettes remain separate.
- Updated portal colour regression to verify a single source of truth.
- The original structural styles and typography order are preserved.
- Build/test verification depends on installing the project's locked Node 24 dependencies; do not treat missing local dependencies as passing tests.


##### V58.15 — Admin contrast cascade correction
- Corrected the actual CSS build order: the private semantic admin colour contract now compiles after the legacy V55 skin.
- Explicitly normalised KPI card backgrounds/text and sidebar labels/icons in both modes; replaced remaining legacy border colours in core admin surfaces with semantic tokens.
- No public palette, backend, or navigation behaviour changes.


##### V58.16 — Final admin colour contract cleanup
- Removed the duplicated colour-system layer from the owner bundle manifest; it is appended once, after the V55 structural skin, as the final private admin contract.
- Replaced legacy V55 hard-coded KPI stripe, focus, active-nav and button-shadow colours with semantic tokens.
- Added mode-aware KPI stripe and shadow tokens, and standardized navigation descendants, KPI labels, editor forms, modal labels and detached Theme Studio portal.
- Preserved public palette isolation, the icon-only appearance toggle, premium dropdowns, mobile layout and the unified loader.
- Retained structural styles and all existing test files; this is not a browser-verified audit of every screen.

##### V58.17 — Dark sidebar contrast in both admin modes
- Scoped a single dark navigation colour contract to the admin rail, independent of the workspace appearance.
- Corrected navigation labels/icons, selected and hover states, search input and placeholder, headings, mobile drawer, and footer.
- Kept the colour contract in the existing final stylesheet; no extra CSS bundle layer.
- Preserved the public website, admin sun/moon control and premium dropdowns.


##### V58.18 — Public navigation first-paint and loader
- Authored the final five-page desktop and mobile navigation in each public HTML file; removed runtime DOM replacement that briefly exposed the old seven-link menu.
- Kept internal section links mapped to their maintained public pages; disabled obsolete hash-section active-navigation tracking on multipage documents.
- Added a small, theme-aware first-paint guard and an inline fallback for the delayed 3px progress indicator. Navigation is revealed at DOMContentLoaded; loader completes after the next frame.
- No admin dashboard changes.


###### V58.19 — Public first-paint and fixed admin sidebar controls
- Public five-page startup keeps the main region concealed only until DOM parsing completes; the existing 3px progress line is visible during that short startup, avoiding fragmented first paint without waiting for images or external APIs.
- Admin sidebar collapse/expand and active selection use fixed sidebar colours in both workspace modes, including hover/focus states.
- Kept a single admin colour contract and existing public loader implementation.


###### V58.20 — Branded public first-paint loader
- Display the existing portfolio mark during initial first-paint stabilization on all five public pages, with the published custom logo automatically taking precedence when available.
- Match light/dark loader backgrounds and label contrast; retain the slim progress indicator and reduced-motion handling.
- Reuse the existing `data-brand-logo` branding controller rather than introducing a second logo configuration.

##### V58.21 — Premium animated branded loader and fixed admin rail controls
- Added subtle 3D logo float, animated halo and ambient aura to the existing five-page loader; retained reduced-motion support and theme contrast.
- Strengthened fixed dark-rail selection and collapse-button selectors to prevent light workspace rules from recolouring them.
- Preserved the existing single CSS colour contract and lean ZIP layout.

##### V58.22 — Professional Profile layout and contrast
- Included the previously unbundled V57 career and achievements styles in the maintained public profile CSS layer.
- Reordered the profile summary so professional facts precede the dynamic career and proven-contributions sections.
- Applied accessible light/dark surface and text tokens to achievements, career history, headings and descriptions; responsive two-column cards become single-column on narrow screens.
- Retained admin-managed profile content, CV link, public navigation and existing theme palettes.
- Verified CSS bundle generation and 13 targeted profile/typography tests; browser and full Vercel build remain unverified.

##### V58.23 — Production stabilization and source hygiene

- Retained `public/` as the single Vercel static output directory. `site/` remains a generated Netlify mirror and is excluded from the source archive.
- Added `scripts/check-static-assets.mjs` to check local CSS/JS references across every HTML page and require all five generated CSS bundles. The check is dependency-free and runs after CSS generation, asset versioning, and site synchronization, before the existing runtime/configuration/test checks.
- Kept all existing functional tests, Supabase integration, public pages, admin interface, and theme/loader assets. No unverified deletion of historical CSS or JS was made.
- Local verification: CSS bundling, asset fingerprinting, site synchronization, and static asset validation passed (9 HTML pages, 248 local CSS/JS references). Full `npm run check`: 191 passed, 9 failed to load in this Node.js 22.16.0 environment with missing dependencies; Node.js 24 and clean `npm ci` are required for release signoff. Offline `npm ci` was blocked by an uncached `zip-stream` package. Vercel deployment and browser visual tests were not completed.

##### V58.24 — Codebase consolidation and build-graph guard

- Added `scripts/check-style-manifest.mjs` as a dependency-free, pre-bundle validation of the five authoritative stylesheet bundles. It detects missing source modules, duplicate shared/page layers, unexpected bundle names, and invalid source paths.
- Enforced the single final admin colour contract: the V55 structural skin and V58.5 semantic colour contract must not also appear in the shared manifest, because the bundler deliberately appends them once, in that order.
- Wired `npm run check:styles` into `npm run build` before CSS generation, so manifest regressions fail with actionable diagnostics instead of producing a visually inconsistent deployment.
- Preserved all existing features and retained legacy modules whose runtime references have not been conclusively ruled out. This is a safe consolidation pass, not an unverified mass deletion of historical code.
- Rebuilt CSS, versioned static assets, regenerated the Netlify mirror and verified 248 local CSS/JS references across nine HTML pages. The generated `site/` mirror is excluded from the lean ZIP.
- Validation: 11 targeted stylesheet tests passed. Full local test suite: 191 passed, 9 failed to load due to missing dependencies in Node.js 22.16.0; production Node.js 24 verification and browser checks remain outstanding.


##### V58.25 — Production hardening (2026-11-18)

- Added `scripts/check-production-readiness.mjs` and `npm run check:production` to validate the declared Node.js 24 runtime, package-lock root dependencies, Vercel static output configuration, all five public pages, and their shared navigation before the test suite.
- Kept the full automated test suite in the build; no tests were disabled or assertions weakened.
- Confirmed stylesheet manifest, CSS bundling, asset versioning, generated-site synchronization and static asset reference validation in the available local environment.
- The current local Node runtime is 22.16.0 and dependency installation timed out; the full Node.js 24 Vercel build and browser-based visual checks remain outstanding. This release must not be described as production-certified until those checks pass.
- Continued lean source packaging without the generated `site/` mirror.

##### V58.26 — Node 24 release verification workflow

- Added `.github/workflows/production-readiness.yml` to run `npm ci` and the existing full production build under Node.js 24 on pull requests and pushes to `main`.
- Added `npm run check:environment` to report missing test dependencies or incorrect Node runtime explicitly, rather than interpreting module-loading failures as application assertion failures.
- Added `npm run verify:release` for a local clean-environment gate. No tests were removed or bypassed.
- The provided execution environment uses Node 22.16.0 and cannot complete dependency installation, so a fully passing Node 24 build and Vercel preview remain unverified.

##### V58.27 — Release verification coverage
- Strengthened GitHub Actions to run `npm run verify:release` under Node.js 24 after `npm ci`.
- Added a dependency-free final output check for five public pages, five generated CSS bundles and PDF vendor files.
- Kept the existing test suite intact. A local Node.js 22 environment cannot certify the Node.js 24 build; the GitHub Actions and Vercel build logs provide that verification.
- No changes to application visuals, Supabase or admin behavior.

##### V58.28 — Premium admin colour quality
- Added a final, admin-only premium colour layer to the maintained CSS bundling pipeline, after the V58.5 semantic contract.
- Refined light workspace to pearl surfaces and deep ink; dark workspace to layered midnight/slate surfaces. Kept the navigation rail permanently midnight in both modes.
- Added royal-violet selected navigation, visible hover/focus states, subtle card elevation, accessible foreground tokens and reduced-motion support.
- Kept public Theme Studio palettes isolated from private admin colours. No changes to data, Supabase, authentication or page routes.
- Added three regression tests covering layer ordering, palette isolation, dark sidebar and focus behaviour.
- Validation: targeted admin colour tests 7/7; stylesheet manifest, asset references and release output checks passed locally. Full Node.js 24 build and visual browser review remain unverified.

##### V58.31 — Admin dark-mode canvas continuity
- Fixed the private admin document root, body, owner shell and visible workspace to share the correct dark canvas colour. This prevents the light-coloured underlay from appearing beneath the workspace on short pages or during scrolling.
- Added matching light-mode canvas restoration on theme toggle.
- Preserved V58.30 header controls, V58.29 forms, public site themes and all existing data workflows.
- Added focused regression checks for full-canvas colour continuity.

##### V58.32 — Sidebar Search and Expand/Collapse Refinement
- Retained the existing admin navigation, sidebar toggle, search field and section handlers.
- Added a compact search button in collapsed desktop navigation that expands the rail and focuses the original search field.
- Added Ctrl/Cmd+K alongside the existing `/` keyboard shortcut; shortcuts do not run while the admin is hidden.
- Added a visible no-results message and improved sidebar focus/hover contrast in both admin workspace themes.
- Preserved sidebar preference in local storage and the existing mobile drawer behaviour; added reduced-motion-safe transitions.
- Added focused regression tests for the integration; no Supabase or project editor logic changed.
- Node.js 24 end-to-end build and real browser visual verification remain outstanding.


##### V58.33 — Cross-device responsive refinement
- Added admin-only viewport constraints, responsive header actions, mobile form and card layout safeguards, overflow containment for tables and dialogs, touch targets, compact 320–380px layout and short-screen drawer scrolling.
- Preserved original form markup, sidebar handlers, appearance controls and Supabase workflows.
- Added five targeted static regression tests. Real-device and full Node 24 verification are still required.


##### V58.34 — Premium multi-accent admin visual refinement
- Added page-specific accent colours for dashboard, projects, skills, profile, homepage, settings and media while retaining midnight sidebar and violet primary actions.
- Restyled existing section headings into compact tinted headers; no editor markup or persistence handlers replaced.
- Reduced redundant card outlines/shadows, flattened extra tab-page background images and kept existing V58.31 canvas correction.
- Preserved responsive layout, keyboard search, mobile drawer, certifications and skills auto-clear behaviour.
- Verification covers static styles, CSS bundle, assets and package integrity; actual browser and live Supabase verification remain outstanding.

##### V58.35 — Unified Portfolio / Admin Startup Loader
- Replaced the legacy text-only owner startup screen with the same branded 3D floating mark, halo and aura used on the public portfolio.
- Matched dark/light loader surfaces, reduced-motion behaviour, and responsive centring.
- Preserved the existing session/design readiness gate and failure/reload recovery.
- The admin loader retains its status text and supports the uploaded branding logo when available.

##### V58.37 — Theme Studio preview and explicit publishing
- Added separate staged public palette and light/dark mode controls with preview, Reset preview and Apply Theme.
- No public appearance writes occur when choosing swatches or display mode; only Apply writes to the existing Supabase portfolio_profile record.
- Admin appearance remains separately controlled by the header toggle.
- Publishing confirms both mode and palette; errors retain the draft for retry.
- Improved mobile action controls and accessible status messaging.

### Earlier release summary

This history records the purpose of the former notes; the current instructions and validation scope above supersede their older setup commands, test counts and unfinished-feature statements.

| Releases | Consolidated changes |
| --- | --- |
| V32 | Compact project discovery, curated/show-all views, search/category filtering and accessible responsive cards |
| V33–V35 | Profile experience and contact refinements; hero/gallery improvements; clearer separation of the public site and Studio; navigation and unsaved-change handling |
| V36–V38 | Mobile/keyboard-safe AI panel, growing composers and welcome area; profile supporting-line controls with Automatic/Custom/Hidden modes |
| V39–V45 | Mobile Studio cleanup, unified workspace and appearance controls, theme-selector placement, editable logo/initials, same-tab navigation, discreet Studio entry and calmer surfaces |
| V46 | Source/layout maintenance, CSS delivery, reduced-motion/touch behaviour, generated-mirror exclusions and archived migration contracts |
| V47 | Unified public assistant, curated FAQ, video search/gallery, contact integration/fallback and touch-friendly layouts |
| V48 | Structured case-study fields, owner-confirmed impact, approved client quotations and separation from moderated visitor ratings |
| V49–V49.2 | Owner-only Gemini drafting, private large-source uploads, MIME/size/authentication guards and build-safe migration contracts |
| V50–V50.5 | Professional identity, certifications and toolkit metadata; typography/contact/sign-in refinements; grouped project/AI review and per-field approvals |
| V50.6–V50.9.1 | Real cross-format extraction, section-level retries, mixed-file reliability, source provenance, evidence guards and extraction review; deployment compatibility fixes |
| V51.0–V51.8 | Provider/quota diagnostics, narrative completeness, About layout, full-form review, visual-first dashboard analysis and conservative claim handling |
| V52.0–V52.7 | Admin alignment and guided steps; local recovery, unpublished preview and initial PDF gallery support; earlier notes identified incomplete cloud/server features |
| V52.8–V52.9 continuation | Reliability regressions corrected; cloud draft revision handling, private recovery, preview/media lifecycle and required storage/review grants |
| V53 | Complete 12-section Studio redesign, organised writing/profile forms, real project search/filtering, independent workspace appearance and responsive navigation |
| V54 | Durable server jobs and source retention, real browser/storage/Gemini checks, PDF.js cleanup, in-page preview/confirmation, guided-step preservation, refreshed shortcut handling and returning-session initialisation |
| V54.1 | Plain-text narratives across generation, editing, recovery, saves and public rendering; PDF gallery schema contract fixes excluded-SQL Vercel builds |
| Documentation consolidation | One current README replaces 57 former note/log files; executable SQL, application source and existing test coverage are retained |

When updating an existing checkout, use a clean source folder or remove superseded release-note documents so copying files over an old folder does not leave duplicate notes behind. Preserve the repository's Git history, untracked local secrets and any unrelated work when transferring the clean package.
