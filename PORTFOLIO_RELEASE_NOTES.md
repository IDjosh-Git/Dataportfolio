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
