# Portfolio V45 — Calm backgrounds and unified soft borders

Based on **V44**. This is a design-system refinement, not a content or application rebuild. No existing published content, owner permissions, database schema, AI API, form submissions or project data was changed.

## Site background

- Removed the old **fixed blurred ambient background and repeating grid animation at source**, rather than leaving the expensive effect running underneath the new design.
- Suppressed the legacy hero grid, decorative background dots and footer's vertical grid overlay. The hero keeps a static, low-contrast, palette-aware accent wash (no new animation).
- Rebalanced sections so Projects, YouTube and the AI section have very subtle surface distinction; the remaining content rests on the calmer base canvas.
- Retained the footer's contact callout as a gentle accent moment, softened its outline and removed the decorative orbit/rings behind it.
- Set Studio's base canvas to its own theme-specific `--admin-bg` and removed the extra background gradient; this applies to its public sign-in and logged-in pages alike.

## Borders and surfaces

- Added theme-derived **hairline** and **soft shadow** tokens, shared across public pages, secondary routes and Studio. No hardcoded wine/pink/background colour replaces the nine existing palettes.
- Softened decorative outlines on the public navigation, project gallery, featured project, service and skill cards, contact panel, and footer callout.
- Softened Studio cards, KPIs, section headings and editor sections without removing functional states and warnings.
- Kept stronger field borders, selected states, keyboard focus rings, link affordances and the existing V34 project hover lift. Did not change interactions or introduce new motion.
- Did not change internal profile-image design, published images, project descriptions or data-driven values.

## Source and deployment

- New maintained shared layer: `styles/shared/portfolio-v45-calm-surfaces.css`, listed last in `styles/manifest.json` for all five page bundles.
- Removed the obsolete fixed ambient CSS block from `styles/pages/home.css`, while keeping markup hooks for the existing motion controls.
- Rebuilt page styles and hashed HTML asset references in `public/`; synced the `site/` deployment mirror.
- No JavaScript application modules or database schema were modified for this release.

## Validation

- `npm run build`: **102/102 automated tests passed**.
- Browser-rendered layout and horizontal-overflow checks at **320, 390, 900, 1440px** on the public homepage, Studio, Questions and Case Study routes.
- Public appearance checked for **all nine palettes × light/dark (18 combinations)**; Studio canvas checked for the same 18 combinations.
- Mobile footer: single subtle separator, banner with reduced border weight, no legacy vertical grid layer.
- Gallery: existing hover lift and stronger hover shadow verified independently; focus and functional input borders preserved in CSS.
- Checks use offline page rendering with placeholder records; no production database, authenticated publication, live contact delivery or physical-mobile performance was tested.

## Post-deployment

Inspect light and dark modes on a physical phone; confirm the Studio theme sheet, form field focus, and AI/footer docking after deployment. The live Vercel website is **not** updated by this package.
