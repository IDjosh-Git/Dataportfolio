# Portfolio footer and project media spacing — 2 November 2026

## Baseline

Based on `Idowu_Joshua_Portfolio_SignIn_Global_Theme_Redesign_20261102.zip`. The public and `site` deployment copies are generated from the canonical `public` directory.

## Problems identified

1. The older `page-home-base.css` sets `padding: 24px` on `.project-cover`; the new project gallery layout did not reset it. Project thumbnails therefore retained an unwanted image inset.
2. The footer acquired its own `background: var(--site-bg) !important` on the inner `.footer` content grid from `site-palette.css`. This created a separate backdrop behind text over the footer's intended overall gradient.
3. The footer's legacy decorative `::before` glow was positioned over the content region rather than belonging to the section surface.

## Corrections

- `styles/modules/portfolio-modern-final-2026.css`: project cover `padding: 0 !important`, block images, and smaller `14–22px` fallback-title inset. Leaves card-body padding, action spacing, aspect ratio, and image loading untouched.
- `styles/modules/public-pages-refined-2026.css`: gradients live on the footer root; no overlay pseudo-element; inner brand, navigation, and footer-bottom surfaces have transparent backgrounds. Owner Portal retains its own gradient card. Works through the existing `--site-*` theme tokens.
- Added `scripts/test-footer-project-spacing.mjs` to detect regressions; it runs in the standard build test suite.

## Verification

- `npm run build`: **passed** (full existing suite plus the new regression tests).
- `python scripts/audit-assets.py`: **0 missing local assets**.
- Deployment sync: `public` and `site` have identical sets of **66 files** and byte-identical contents.
- Offline Chromium fixture: **30/30 layouts passed**, consisting of five palettes × two modes × three widths (360, 768, 1280). Computed footer inner backgrounds are transparent, old footer pseudo-overlay is absent, the footer root has a gradient, project covers have 0px padding, and the fixtures have no page-level horizontal overflow.
- See `docs/footer-card-previews/` in the working tree for representative captures. Chromium runs a local HTML/CSS fixture because direct localhost navigation is blocked in this environment. These tests **do not** prove production functionality or image fidelity with remote CMS assets.

## Unchanged

Projects, data bindings, admin editing, authentication, saved global palette, personal display preferences, case studies, links, and existing Supabase configuration.

## Remaining staging checks

Deploy to an authorized staging environment and inspect actual CMS-hosted project thumbnails in Chrome, Firefox, Safari and on mobile; verify the gradient under the site's global theme selection and performance under real network conditions.
