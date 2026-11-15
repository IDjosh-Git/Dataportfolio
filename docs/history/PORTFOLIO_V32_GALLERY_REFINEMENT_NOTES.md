# Portfolio V32 — Compact Project Discovery

Based on the user-provided **Portfolio V31 — Theme-Aware Explore Button** source archive. The previous Portfolio V24 presentation and contrast corrections were carried forward as a compatible shared design layer; later V32-specific declarations take precedence in the project library. No app data, database schema, API endpoints, publishing logic, or authentication flow was changed.

## Improvements

- Project cards: compact imagery above details, reduced body padding, summaries clamped to three lines, smaller metadata chips, condensed tech tags, accessible case-study actions; first item no longer spans two columns.
- Three-column desktop arrangement; two columns below 1,120px; one column below 680px.
- Improved card states: subtle gradient border reveal, elevated shadow, image zoom, focus-within treatment, reduced-motion support.
- Premium project filter/search toolbar: clear hierarchy, four segmented category filters, search icon, visible search-clearing control, theme-aware focus ring, filter status/inline reset preserved.
- Removed the exact requested figures-and-dates disclaimer from the public page, including deployment mirror.
- Palette-aware ink/surface pairings keep category selection and primary project actions readable in nine palettes and light/dark modes.
- V24 public pages, contact form and sign-in contrast refinements carried forward without replacing newer V31 JavaScript behaviour.

## QA

- `npm run build` (regenerated CSS, versioned assets, synchronized public/site and ran all automated checks).
- Chromium fixture checks at widths 1440 / 960 / 390px verified 3 / 2 / 1 columns, respectively, and that the details appear below project media.
- Browser-based computed-color checks across 9 palettes × 2 modes: no sub-4.5:1 target-contrast failures for sampled card title, body copy, tools, search, selected filters, and primary action at settled visual states. Rendered project cover uses a gradient over a palette-specific solid backdrop.
- Full end-to-end site navigation and live Supabase data could not be tested via localhost because browser navigation is blocked by this runtime. Test dynamic publishing and project links with a staging deploy before production promotion.

## Source architecture

- Original V31 style sources remain under `styles/pages/` for compatibility.
- `styles/shared/portfolio-v24-premium-system.css` retains prior design work.
- `styles/shared/portfolio-v32-gallery-refinement.css` owns the new project browsing layout and visual states.
- `scripts/bundle-styles.mjs` adds both in declaration order via `shared_final_layers`.

## Deployment

Install as a replacement application release using your usual workflow. Configure the same environment variables as V31. Running `npm run build` produces the synchronized `public/` and `site/` directories.
