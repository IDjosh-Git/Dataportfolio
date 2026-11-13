# Portfolio Premium V9 — Viewport-aware navigation & animated profile

Date: 3 November 2026

## Baseline

This release continues **Portfolio Premium V8**. It contains the V8 homepage portrait presentation, pointer-responsive ambient glow, dynamic profile photograph support, theme-aware footer, and the V7 admin/editor improvements; no live backend data or administrator permissions were intentionally changed.

## Navigation changes

- Updated primary and mobile labels to match their actual public destinations: Home, Projects, What I Do, About Me, Tools & Skills, YouTube, and Contact.
- Replaced the older sticky-header crossing heuristic in `wine-modern.js` with the **single** viewport-aware active-section controller `public/viewport-navigation-v9.js`.
- The active button follows the **largest visible content region** below the sticky header, rather than the most recently clicked link.
- Featured Work counts as Projects. Tools & Skills is tracked independently even though it is nested within About Me. The portfolio assistant / contact region selects Contact.
- Mobile and desktop indicators stay synchronized using `aria-current="location"`; the Contact CTA is highlighted when its page region is dominant.
- Added an elegant palette-sensitive capsule navigation, focus states, motion transitions, a subtle scroll-progress rule, and a redesigned mobile navigation sheet using `styles/modules/portfolio-navigation-viewport-v9.css`.
- Menu open now focuses the active section (instead of always Home); active-link scrolling is confined to the menu so it does not move the document.
- The command search remains operational. No duplicate mobile toggle or second scrollspy handler remains.
- Animation respects `prefers-reduced-motion`.

## Homepage profile card (continued from V8)

- Editorial portrait frame with layered theme-aware light and graphic rings; real profile photos are loaded by the existing profile API/storage logic and fit without cropping.
- Pointer-reactive illumination and small image parallax use `requestAnimationFrame`, and stop with reduced-motion settings or touch-only pointers.
- A graceful initials fallback remains visible when an image is not configured.
- The profile data and admin editing contract remain unchanged.

## Files changed

- `public/index.html` — synced labels and new scrollspy script.
- `public/wine-modern.js` — kept command menu, removed competing old active-section code.
- `public/navigation-premium-final.js` — focus active mobile link when opening.
- `public/viewport-navigation-v9.js` — new dominant-viewport tracker.
- `styles/modules/portfolio-navigation-viewport-v9.css` — new component style layer.
- `styles/manifest.json`, `package.json` — bundle and script/test registration.
- `scripts/test-viewport-navigation-v9.mjs` — new architectural guards; existing tests updated for the new final style layer.
- `public/` and `site/` synchronized by `npm run build`.

## QA results

- `npm run build`: **PASS**; includes 132 passing automated test cases, JavaScript, configuration, theme, contrast, content and admin regressions; no failed tests.
- Browser layout matrix: **72 states across eight widths** (320, 390, 430, 768, 1024, 1170, 1440 and 1920px); 56 targeted section scroll states, all resolved to the intended destination; no document horizontal overflow; no browser JavaScript errors.
- Mobile menu visually inspected at narrow phone and tablet widths; the highlighted section is visible and touch targets work.
- Six real anchor interactions checked at phone and desktop widths: active section and hash aligned, target titles remained below the sticky header.
- Pointer-driven profile-card motion checked in Chromium.
- Browser QA assembled the actual HTML, bundled CSS and navigation scripts, but did not authenticate with production APIs or load the private remote portrait in screenshots.

## Release safety

The packaged source has **not** been deployed. Before publishing, perform a Vercel preview build and live checks of profile-image loading, profile-edit saves and public navigation in an authenticated environment. No user data or database records have been modified.
