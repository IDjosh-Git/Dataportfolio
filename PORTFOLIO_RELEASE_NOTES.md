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
