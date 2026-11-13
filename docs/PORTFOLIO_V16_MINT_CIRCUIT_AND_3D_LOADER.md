# Portfolio V16 — Mint Circuit + Motion 3D Loader

**Date:** 9 November 2026  
**Baseline:** Complete Portfolio V15 (canonical profile title repair)

## Design reference and original interpretation

Reference provided: [ExamHeist](https://www.examheist.com/). This release creates a distinct palette **Mint Circuit**, drawing from high-contrast information design, clean metrics-led presentation and mint/teal accent treatments. ExamHeist names, logos, page compositions, editorial copy, images and proprietary assets are **not** reproduced.

- A sixth editable color theme (`active_palette = 'mint'`) complements the existing Wine, Blue, Orange, Solara and Agency Prism themes.
- Public pages and private Owner Studio both have dark and light variants and shared semantic accents.
- Soft borders, high-contrast calls to action, a focused card rhythm and subtle hover elevation are scoped only to the new theme.
- The new theme is *not* automatically enabled. The existing active selection stays unchanged until the owner explicitly publishes Mint Circuit.

## Admin → Supabase → public workflow

The admin **Website theme** dropdown contains **Mint Circuit**. Publishing it uses the existing `portfolio_profile.active_palette` write and owner authorization flow. `site-palette-bootstrap.js` retrieves the saved palette from the public profile on every public page. The UI mode toggle remains optional for visitors and uses the existing published default.

The live database had a CHECK constraint permitting only the five old palette slugs; a safe, additive-value modification expanded the list to include `mint` without changing the current `active_palette` or permissions. The matching migration script is `portfolio-mint-circuit-theme-v16.sql` and has already been applied to the connected Supabase project; **do not run it again unnecessarily**.

## Loader replacement

The previous large, blurred glass loading card and embedded branding have been removed from the five page entry routes: `index.html`, `owner.html`, `case-study.html`, `questions.html`, and `reset-password.html`.

The replacement is an original compact 3D loader using only CSS `perspective`, `transform-style: preserve-3d`, six cube faces, an orbit/satellite, and a restrained moving progress line. It requires no extra libraries, no images, no canvas, no third-party requests and no fake 0–100% progression. It is non-interactive (`pointer-events:none`), fades as soon as DOM readiness permits with a short capped presentation (~420 ms on instant pages), and hides itself after ~1.8 seconds even if the motion script fails. Reduced-motion visitors see no loader.

**Important detail:** An old premium-foundation stylesheet overrode the loader with a heavy card on mobile; its obsolete loader-specific rules were removed. Do not reintroduce them.

## Files and checks

- `styles/modules/mint-circuit-theme.css` — full theme including public/admin, light/dark, swatch.
- `styles/manifest.json` — Mint Circuit layer included in all five maintained CSS bundles.
- `public/owner.html`, `public/owner-palette.js`, `public/site-palette-bootstrap.js`, `public/ui-enhancements.js`, `public/theme-personalities.js`, `public/reset-password.html`, `public/assets/portfolio-mark-mint.svg` — picker, saving, cross-page reading, tab color and favicon.
- `styles/modules/experience-finish-2026.css`, `styles/modules/portfolio-premium-foundation-2026.css`, `public/portfolio-motion.js`, five public HTML pages — loader replacement and legacy override removal.
- `scripts/test-mint-loader-v16.mjs` and `scripts/browser-mint-loader-v16.py` — regression and actual headless Chromium render checks.

**Verified:** full `npm run build` and original regressions; additional four V16 tests; local Chromium at 390×844 and 1440×900, plus a 20-combination five-page, two-mode, two-width CSS/render matrix; includes 3D transforms, non-blocking pointer events, mobile bounds, reduced motion, and post-DOM-ready dismissal. Also verified the live Supabase constraint allows `mint`, existing active palette remained `solara`, and anonymous profile read access remains available.

**Not verified:** Production hosting build, authenticated live admin clicks, and cross-device behavior after selecting the new palette. The V16 site files require deployment to Vercel/Netlify before visitors can use the new theme or see the new loader.

## Deploy and use

1. Run `npm run build` from the extracted project root.
2. Deploy from the existing repository workflow (Vercel output is `public/`; Netlify uses the generated `site/`).
3. Sign into Owner Studio, open **Website theme**, choose **Mint Circuit**, and wait for the confirmed published status.
4. Visit the public homepage, a project detail, Questions & Answers, and other pages; verify the mint theme appears consistently. Switch Dark/Light if desired and check mobile.
