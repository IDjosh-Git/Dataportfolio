## V58.38 — Admin presentation consolidation

- Ensured the current composed admin page header is the only visible hero; retained hidden historical headings for event-handler compatibility.
- Applied the existing page-specific accent colours to the actual visible hero, not only legacy header selectors.
- Suppressed redundant page background imagery and decorative layers; retained the current admin surface hierarchy.
- Preserved all form bindings, navigation, Theme Studio, and loaders.
- Added a regression test for the single-hero presentation contract.

## V58.30 — Compact Admin Header Toolbar (2026-11-18)

- Refined the four existing top-right admin actions: compact sun/moon toggle, Theme Studio trigger, violet View Site action, and secondary Sign Out action.
- Preserved original DOM IDs, palette dialog, admin appearance storage, public site link, Supabase sign-out, and unsaved-change protection.
- Added responsive toolbar styling with keyboard focus and reduced-motion support, scoped to the private admin; public pages and project/certification/skill forms are unchanged.
- Added targeted toolbar regression tests. No live Vercel deployment or full Node 24 build was performed.

## V58.29 — Certifications and Skills, original-form workflow

- Reused existing certification and skills editor field components and existing Supabase profile storage.
- One draft form per section; successful create clears the form; edit loads the selected record; saved items are listed below with edit and confirmed delete.
- Save failures retain the draft. Other admin sections and Projects remain unchanged.
- Requires Node 24 full build and browser/Supabase smoke test before production.

# Portfolio consolidated release notes (V55–V58)

This is the **single current release note**. Earlier V55/V56/V57 notes are historical references only.

## V58 — Public five-page navigation

- Public routes: `/` (Home), `/profile.html` (Professional Profile), `/projects.html` (Projects), `/certifications.html` (Certifications), `/contact.html` (Contact).
- Navigation and footer/CTA anchor links map to page routes; legacy `/#about`, `/#projects`, `/#contact`, `/#profile`, `/#capabilities`, and `/#what-i-do` should be handled by the route bootstrap when visited.
- Public pages use the same shared HTML data components and existing publishing scripts; **no Supabase schema or admin change**.
- Home displays hero, featured work, YouTube and AI; Profile displays About, services, competencies, education, career history and achievements; Projects displays project gallery; Certifications displays the managed certificate gallery; Contact displays the existing contact form.
- Certification cards continue to use `profile.certifications` stored as a **flat key** in `portfolio_profile.site_copy`. Badge image storage remains in the existing `portfolio-media` bucket.
- The certification gallery is moved to a top-level section in the shared public DOM so it can be shown exclusively on the Certifications page. All credentials are visible on that page.
- The admin dashboard remains unchanged, including theme studio and profile editors.
- Responsive navigation is generated from a single five-route mapping; old section links in shared content are translated to route links.

## V57 — Professional profile

- Premium profile styles, career timeline, achievements, education, skills and optional CV action.
- Existing About Me admin fields remain the source of truth.

## V56 — Certification manager and gallery

- Managed certification entries, image display with contain-fit, issuer/verification details, responsive grid and image viewer.
- No separate legacy certification store should be introduced.

## V55 — Premium admin and Theme Studio

- Responsive premium admin experience, unified theme handling and public Theme Studio settings.
- Preserve owner access and existing content publishing behavior.

## V58.1 — Lean source distribution

- The ZIP contains the maintained `public/` source assets only; the generated `site/` mirror is deliberately excluded from distribution.
- `npm run build` recreates `site/` from `public/` and runs runtime, configuration, and regression checks.
- Vercel publishes `public/` and ignores `site/`; Netlify now runs `npm run build` and publishes the generated `site/` mirror.
- Do not manually edit `site/`; edit source assets and rebuild. This is a packaging optimization, not a redesign.

## Validation and deployment

- Run `npm run build` from the repository root.
- Manually verify all five routes on desktop/mobile, authenticated admin edits, image loading, contact submission, cross-page links, old shared anchors and browser back/forward navigation before production deployment.
- This package is **not deployed** to the live Vercel site.

## V58.2 — Vercel build CSS ordering fix (17 November 2026)
- Fixed `styles/manifest.json`: the `portfolio-owner.css` bundle now loads `portfolio-v55-theme-studio.css` before `portfolio-v50-2-typography.css`, retaining the single typography contract as the final layer.
- Rebuilt CSS bundles using `npm run bundle:css`.
- Verified the two previously failing test files (`test-v50-2-typography.mjs` and `test-v50-3-owner-login.mjs`): 11 tests passed, 0 failed.
- No public page structure, Supabase data, authentication logic, or certificate records changed.
- Full `npm run build` and Vercel preview deployment still require verification; no production deployment was performed.

## V58.3 — Theme Studio regression contract correction (17 November 2026)
- Updated the two obsolete regression assertions in `scripts/test-v40-premium-studio.mjs` and `scripts/test-v41-theme-sheet.mjs` to reflect the intentional V55 Theme Studio feature: nine palette choices and two public-site default display-mode controls (Light/Dark).
- Preserved the existing owner-only admin appearance toggle, published website default controls, Theme Studio markup, and application logic. No UI controls were deleted and no security or persistence code was changed.
- The two affected test files pass together: 9/9 tests. Full test run in the local Node 22 environment: 173 passed, 14 failed (dependency/runtime checks require the package's Node 24 and installed dependencies). Run `npm ci && npm run build` with Node 24 before deployment.
- This corrects a stale test contract rather than masking a genuine regression. Production deployment was not performed.

## V58.4 — Test contract and build verification cleanup (17 November 2026)
- Updated `scripts/test-v39-studio-mobile.mjs` to expect the intentional V55 Theme Studio layer in the owner CSS bundle, while retaining the typography layer last. This preserves actual styling behavior; no application CSS or UI logic was removed.
- Regenerated the Netlify `site/` mirror locally from `public/` to validate the V47 mirror assertions. The mirror is generated by `npm run sync-site` and intentionally excluded from the lean source ZIP.
- Local Node 22.16 test execution: 181 passed, 9 test-file load failures. The nine remaining failures are missing installed packages (`jsdom` and `pdf-lib`), not failed assertions. An attempted `npm ci` did not complete within the environment timeout. No tests were disabled or skipped to hide these failures.
- **Release gate:** On Node 24, run `npm ci && npm run build`; require a clean full run before deploying. Production was not modified.

## V58.5 — Admin colour consistency and consolidation (17 November 2026)
- Introduced one admin-only semantic colour contract at `styles/shared/portfolio-v58-5-admin-colour-system.css`, wired into the owner bundle before the required final typography layer. Light/dark palettes now share the same semantic tokens for surfaces, text, borders, actions, sidebar, form fields, tables and focus states.
- Explicit admin `data-admin-mode` selection overrides legacy `data-studio-mode` colour values; public `data-palette` and public Theme Studio settings are untouched. Preserved the four-action mobile header and admin interaction code.
- Updated the stylesheet manifest regression assertion to include the intentional new admin layer and added three focused tests (`scripts/test-v58-5-admin-colour.mjs`). All 20 focused tests passed. Runtime and config checks passed. Full local Node test run: 184 passed and 9 test files failed to load due to unavailable optional test dependencies, not verified assertions; Node 24 `npm ci && npm run build` is still the release gate.
- Archived historical release-only documents under `docs/archive/release-notes/`, retaining their full contents while making this file the sole active release log. README references this document. No data migration or live deployment performed.

### Historical release reference archive
- [V55 audit and release](docs/archive/release-notes/V55_RELEASE_AND_AUDIT.md)
- [V56 certificate gallery notes](docs/archive/release-notes/V56_CERTIFICATE_GALLERY_NOTES.md)
- [V56 gallery integration](docs/archive/release-notes/CERTIFICATION_GALLERY_RELEASE.md)
- [V57 profile release](docs/archive/release-notes/PROFILE_V57_RELEASE.md)

## V58.6 — Unified admin appearance and premium palette selector (17 November 2026)
- Removed the duplicate text-labelled “Light workspace / Dark workspace” control and its separate `portfolio-studio-mode` preference. The existing sun/moon icon (`#adminModeIcon`) is the single admin appearance switch, persisted under `portfolio-admin-appearance-v55`. Public Theme Studio remains independent.
- Removed legacy `data-studio-mode` colour overrides so the admin semantic colour contract responds to `html[data-admin-mode]` only.
- Added a consolidated visual enhancement layer (`portfolio-v58-6-theme-controls.css`) for premium palette cards, selected-state checkmarks and a refined dropdown chevron.
- Preserved all nine public palettes, public light/dark defaults, mobile four-action header, routes, data publishing and Supabase integration. `public/` remains the source; `site/` is generated during build.

## V58.7 — Admin colour scope verification
- Fixed the mobile Theme Studio appearance portal inheriting fallback light colours in dark admin mode. It now receives the existing shared admin semantic tokens for both modes.
- Preserved the single sun/moon appearance icon, premium palette selector, and all five public pages.
- Confirmed source-level checks; live browser rendering still requires deployment verification.

## V58.8 — Premium dropdown consistency
- Unified admin single-select chevrons, sizing, spacing and focus styling in one shared CSS layer.
- Matched light/dark chevron contrast, Theme Studio and mobile navigation; preserved native select accessibility and multiple-select behaviour.
- No changes to the public palette settings, data, or backend.

## V58.9 — Vercel stylesheet manifest regression fix

- Updated the V39 Studio mobile stylesheet manifest test to include the intentional `portfolio-v58-8-premium-dropdowns.css` layer between the admin theme controls and the final typography layer.
- Retained the exact expected list to detect accidental page-irrelevant CSS and ordering regressions.
- Regenerated the stylesheet bundles and Netlify `site/` mirror for verification; the distribution retains the lean `public/` source and generates `site/` during build.
- Local Node 22 check: 185 tests passed; 9 browser/PDF-related test files could not load because `jsdom`/`pdf-lib` dependencies are not installed. `npm ci --offline` was blocked by uncached packages. The required Node 24 `npm ci && npm run build` verification must run in CI before production promotion.

## V58.10 — Admin appearance regression test repair

- Corrected the admin redesign browser-test fixture to evaluate `admin-mode-v55.js`, the production script responsible for the icon-only admin appearance switch. Previously the fixture clicked an icon whose handler was never loaded, producing a false failure in Vercel.
- Strengthened the test to verify the icon changes admin light/dark mode in both directions without altering the public website theme.
- Preserved production scripts, the premium dropdown styling, public pages and Supabase integration.


### V58.12 — Admin contrast and first-paint audit
- Aligned private dashboard card surfaces, foreground text, sidebar navigation and icon contrast with the existing light/dark semantic admin tokens.
- Bootstrapped the persisted private admin appearance in the HTML head before the first paint, preventing the opposite mode from appearing while the admin script initializes.
- Applied theme-aware contrast to the Studio startup screen and owner page loader without coupling admin appearance to the public website palette.
- Preserved the single sun/moon admin toggle, Theme Studio controls, page structure, and backend behaviour.
- Note: screenshots show an INP warning concerning `input#loginPassword`; this is a performance diagnostic, not proof of a login failure. It requires live performance profiling to diagnose.


## V58.13 — Unified premium loading experience
- Replaced five public-page full-screen 3D loading overlays with a single lightweight, nonblocking, theme-accent top progress line. The indicator appears only if loading lasts longer than 180ms and disappears immediately on DOM readiness; no simulated percentages or minimum animation delay.
- Retained one admin startup/authentication gate and removed the redundant public loader from the owner page. Added readable light/dark workspace startup colours, progress treatment, reduced-motion handling, and existing recovery link.
- Consolidated public loader styling in the existing final shared stylesheet and admin startup styling in the existing owner stylesheet; no additional independent CSS bundle or release-notes file.
- Existing gallery loading placeholders and error/retry handling remain unchanged.


## V58.14 — Admin colour consolidation and build checks
- Replaced legacy V55 fixed sidebar, header, card, form and KPI colours with the semantic admin palette.
- Centralized both admin and detached mobile Theme Studio portal tokens in the existing V58.5 colour layer; removed the duplicate V58.7 portal palette declarations.
- Normalized navigation search and admin card contrast for light/dark appearance. Public theme palettes remain separate.
- Updated portal colour regression to verify a single source of truth.
- The original structural styles and typography order are preserved.
- Build/test verification depends on installing the project's locked Node 24 dependencies; do not treat missing local dependencies as passing tests.


## V58.15 — Admin contrast cascade correction
- Corrected the actual CSS build order: the private semantic admin colour contract now compiles after the legacy V55 skin.
- Explicitly normalised KPI card backgrounds/text and sidebar labels/icons in both modes; replaced remaining legacy border colours in core admin surfaces with semantic tokens.
- No public palette, backend, or navigation behaviour changes.


## V58.16 — Final admin colour contract cleanup
- Removed the duplicated colour-system layer from the owner bundle manifest; it is appended once, after the V55 structural skin, as the final private admin contract.
- Replaced legacy V55 hard-coded KPI stripe, focus, active-nav and button-shadow colours with semantic tokens.
- Added mode-aware KPI stripe and shadow tokens, and standardized navigation descendants, KPI labels, editor forms, modal labels and detached Theme Studio portal.
- Preserved public palette isolation, the icon-only appearance toggle, premium dropdowns, mobile layout and the unified loader.
- Retained structural styles and all existing test files; this is not a browser-verified audit of every screen.

## V58.17 — Dark sidebar contrast in both admin modes
- Scoped a single dark navigation colour contract to the admin rail, independent of the workspace appearance.
- Corrected navigation labels/icons, selected and hover states, search input and placeholder, headings, mobile drawer, and footer.
- Kept the colour contract in the existing final stylesheet; no extra CSS bundle layer.
- Preserved the public website, admin sun/moon control and premium dropdowns.


## V58.18 — Public navigation first-paint and loader
- Authored the final five-page desktop and mobile navigation in each public HTML file; removed runtime DOM replacement that briefly exposed the old seven-link menu.
- Kept internal section links mapped to their maintained public pages; disabled obsolete hash-section active-navigation tracking on multipage documents.
- Added a small, theme-aware first-paint guard and an inline fallback for the delayed 3px progress indicator. Navigation is revealed at DOMContentLoaded; loader completes after the next frame.
- No admin dashboard changes.


### V58.19 — Public first-paint and fixed admin sidebar controls
- Public five-page startup keeps the main region concealed only until DOM parsing completes; the existing 3px progress line is visible during that short startup, avoiding fragmented first paint without waiting for images or external APIs.
- Admin sidebar collapse/expand and active selection use fixed sidebar colours in both workspace modes, including hover/focus states.
- Kept a single admin colour contract and existing public loader implementation.


### V58.20 — Branded public first-paint loader
- Display the existing portfolio mark during initial first-paint stabilization on all five public pages, with the published custom logo automatically taking precedence when available.
- Match light/dark loader backgrounds and label contrast; retain the slim progress indicator and reduced-motion handling.
- Reuse the existing `data-brand-logo` branding controller rather than introducing a second logo configuration.

## V58.21 — Premium animated branded loader and fixed admin rail controls
- Added subtle 3D logo float, animated halo and ambient aura to the existing five-page loader; retained reduced-motion support and theme contrast.
- Strengthened fixed dark-rail selection and collapse-button selectors to prevent light workspace rules from recolouring them.
- Preserved the existing single CSS colour contract and lean ZIP layout.

## V58.22 — Professional Profile layout and contrast
- Included the previously unbundled V57 career and achievements styles in the maintained public profile CSS layer.
- Reordered the profile summary so professional facts precede the dynamic career and proven-contributions sections.
- Applied accessible light/dark surface and text tokens to achievements, career history, headings and descriptions; responsive two-column cards become single-column on narrow screens.
- Retained admin-managed profile content, CV link, public navigation and existing theme palettes.
- Verified CSS bundle generation and 13 targeted profile/typography tests; browser and full Vercel build remain unverified.

## V58.23 — Production stabilization and source hygiene

- Retained `public/` as the single Vercel static output directory. `site/` remains a generated Netlify mirror and is excluded from the source archive.
- Added `scripts/check-static-assets.mjs` to check local CSS/JS references across every HTML page and require all five generated CSS bundles. The check is dependency-free and runs after CSS generation, asset versioning, and site synchronization, before the existing runtime/configuration/test checks.
- Kept all existing functional tests, Supabase integration, public pages, admin interface, and theme/loader assets. No unverified deletion of historical CSS or JS was made.
- Local verification: CSS bundling, asset fingerprinting, site synchronization, and static asset validation passed (9 HTML pages, 248 local CSS/JS references). Full `npm run check`: 191 passed, 9 failed to load in this Node.js 22.16.0 environment with missing dependencies; Node.js 24 and clean `npm ci` are required for release signoff. Offline `npm ci` was blocked by an uncached `zip-stream` package. Vercel deployment and browser visual tests were not completed.

## V58.24 — Codebase consolidation and build-graph guard

- Added `scripts/check-style-manifest.mjs` as a dependency-free, pre-bundle validation of the five authoritative stylesheet bundles. It detects missing source modules, duplicate shared/page layers, unexpected bundle names, and invalid source paths.
- Enforced the single final admin colour contract: the V55 structural skin and V58.5 semantic colour contract must not also appear in the shared manifest, because the bundler deliberately appends them once, in that order.
- Wired `npm run check:styles` into `npm run build` before CSS generation, so manifest regressions fail with actionable diagnostics instead of producing a visually inconsistent deployment.
- Preserved all existing features and retained legacy modules whose runtime references have not been conclusively ruled out. This is a safe consolidation pass, not an unverified mass deletion of historical code.
- Rebuilt CSS, versioned static assets, regenerated the Netlify mirror and verified 248 local CSS/JS references across nine HTML pages. The generated `site/` mirror is excluded from the lean ZIP.
- Validation: 11 targeted stylesheet tests passed. Full local test suite: 191 passed, 9 failed to load due to missing dependencies in Node.js 22.16.0; production Node.js 24 verification and browser checks remain outstanding.


## V58.25 — Production hardening (2026-11-18)

- Added `scripts/check-production-readiness.mjs` and `npm run check:production` to validate the declared Node.js 24 runtime, package-lock root dependencies, Vercel static output configuration, all five public pages, and their shared navigation before the test suite.
- Kept the full automated test suite in the build; no tests were disabled or assertions weakened.
- Confirmed stylesheet manifest, CSS bundling, asset versioning, generated-site synchronization and static asset reference validation in the available local environment.
- The current local Node runtime is 22.16.0 and dependency installation timed out; the full Node.js 24 Vercel build and browser-based visual checks remain outstanding. This release must not be described as production-certified until those checks pass.
- Continued lean source packaging without the generated `site/` mirror.

## V58.26 — Node 24 release verification workflow

- Added `.github/workflows/production-readiness.yml` to run `npm ci` and the existing full production build under Node.js 24 on pull requests and pushes to `main`.
- Added `npm run check:environment` to report missing test dependencies or incorrect Node runtime explicitly, rather than interpreting module-loading failures as application assertion failures.
- Added `npm run verify:release` for a local clean-environment gate. No tests were removed or bypassed.
- The provided execution environment uses Node 22.16.0 and cannot complete dependency installation, so a fully passing Node 24 build and Vercel preview remain unverified.

## V58.27 — Release verification coverage
- Strengthened GitHub Actions to run `npm run verify:release` under Node.js 24 after `npm ci`.
- Added a dependency-free final output check for five public pages, five generated CSS bundles and PDF vendor files.
- Kept the existing test suite intact. A local Node.js 22 environment cannot certify the Node.js 24 build; the GitHub Actions and Vercel build logs provide that verification.
- No changes to application visuals, Supabase or admin behavior.

## V58.28 — Premium admin colour quality
- Added a final, admin-only premium colour layer to the maintained CSS bundling pipeline, after the V58.5 semantic contract.
- Refined light workspace to pearl surfaces and deep ink; dark workspace to layered midnight/slate surfaces. Kept the navigation rail permanently midnight in both modes.
- Added royal-violet selected navigation, visible hover/focus states, subtle card elevation, accessible foreground tokens and reduced-motion support.
- Kept public Theme Studio palettes isolated from private admin colours. No changes to data, Supabase, authentication or page routes.
- Added three regression tests covering layer ordering, palette isolation, dark sidebar and focus behaviour.
- Validation: targeted admin colour tests 7/7; stylesheet manifest, asset references and release output checks passed locally. Full Node.js 24 build and visual browser review remain unverified.

## V58.31 — Admin dark-mode canvas continuity
- Fixed the private admin document root, body, owner shell and visible workspace to share the correct dark canvas colour. This prevents the light-coloured underlay from appearing beneath the workspace on short pages or during scrolling.
- Added matching light-mode canvas restoration on theme toggle.
- Preserved V58.30 header controls, V58.29 forms, public site themes and all existing data workflows.
- Added focused regression checks for full-canvas colour continuity.

## V58.32 — Sidebar Search and Expand/Collapse Refinement
- Retained the existing admin navigation, sidebar toggle, search field and section handlers.
- Added a compact search button in collapsed desktop navigation that expands the rail and focuses the original search field.
- Added Ctrl/Cmd+K alongside the existing `/` keyboard shortcut; shortcuts do not run while the admin is hidden.
- Added a visible no-results message and improved sidebar focus/hover contrast in both admin workspace themes.
- Preserved sidebar preference in local storage and the existing mobile drawer behaviour; added reduced-motion-safe transitions.
- Added focused regression tests for the integration; no Supabase or project editor logic changed.
- Node.js 24 end-to-end build and real browser visual verification remain outstanding.


## V58.33 — Cross-device responsive refinement
- Added admin-only viewport constraints, responsive header actions, mobile form and card layout safeguards, overflow containment for tables and dialogs, touch targets, compact 320–380px layout and short-screen drawer scrolling.
- Preserved original form markup, sidebar handlers, appearance controls and Supabase workflows.
- Added five targeted static regression tests. Real-device and full Node 24 verification are still required.


## V58.34 — Premium multi-accent admin visual refinement
- Added page-specific accent colours for dashboard, projects, skills, profile, homepage, settings and media while retaining midnight sidebar and violet primary actions.
- Restyled existing section headings into compact tinted headers; no editor markup or persistence handlers replaced.
- Reduced redundant card outlines/shadows, flattened extra tab-page background images and kept existing V58.31 canvas correction.
- Preserved responsive layout, keyboard search, mobile drawer, certifications and skills auto-clear behaviour.
- Verification covers static styles, CSS bundle, assets and package integrity; actual browser and live Supabase verification remain outstanding.

## V58.35 — Unified Portfolio / Admin Startup Loader
- Replaced the legacy text-only owner startup screen with the same branded 3D floating mark, halo and aura used on the public portfolio.
- Matched dark/light loader surfaces, reduced-motion behaviour, and responsive centring.
- Preserved the existing session/design readiness gate and failure/reload recovery.
- The admin loader retains its status text and supports the uploaded branding logo when available.

## V58.37 — Theme Studio preview and explicit publishing
- Added separate staged public palette and light/dark mode controls with preview, Reset preview and Apply Theme.
- No public appearance writes occur when choosing swatches or display mode; only Apply writes to the existing Supabase portfolio_profile record.
- Admin appearance remains separately controlled by the header toggle.
- Publishing confirms both mode and palette; errors retain the draft for retry.
- Improved mobile action controls and accessible status messaging.
