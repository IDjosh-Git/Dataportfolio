# Portfolio V17 — ExamHeist visual-reference theme

**Release date:** 9 November 2026

## Intent

Rework the previously added **Mint Circuit** palette to closely reproduce the visible visual vocabulary of the ExamHeist website (`https://www.examheist.com/`) while keeping this portfolio's identity, content, layout structure, public/admin functionality and visual assets original. The style is based on accessible visual references; external proprietary source CSS and assets were not copied, and exact pixel/color equivalence to a changing third-party site cannot be guaranteed.

## Revised color and elevation system

The matching light-mode palette now uses:

| Token | Value | Usage |
| --- | --- | --- |
| Canvas | `#fafbfc` | Pages, administrative workspace |
| Surface | `#ffffff` | Cards, panels, header, dropdowns |
| Raised surface | `#f7f9fa` | Secondary panels and form backplates |
| Card border | `#e7eced` | Fine separators and card outlines |
| Main text | `#1e2933` | Headings, primary content |
| Secondary text | `#536171` | Supporting information |
| Emerald accent | `#00a67a` | Primary buttons, active indicators |
| Hover green | `#008d68` | Primary action hover |

Applied consistently to public homepage, projects, biography, videos, case studies, questions, password recovery, site navigation, private Portfolio Studio, dashboard navigation and forms. Motion features are restrained, with small hover lifts, button transitions, entry reveals, and a reduced-motion override. The preexisting premium compact CSS 3D loader remains.

### Important behavior

- Selecting **Mint Circuit** in `Admin → Website theme` now also sets and publishes **Light mode** by default. The visitor's saved theme and V16 database palette value remain supported.
- The current live palette is **not changed** by applying these code files; selection occurs after deploying this release and choosing Mint Circuit in the admin.
- Dark mode is still available through the mode toggle after selecting Mint Circuit.
- The original five palettes remain available and are not restyled by this release.
- The admin remains the authoritative source of published content; this theme release does not alter data authorization or introduce new hardcoded portfolio content.

## What changed

- `styles/modules/mint-circuit-theme.css`: original V16 mint rules retained, new V17 high-specificity styling integrated for white/emerald palette, admin, homepage cinematic reset, card treatment, motion, mobile, dark mode and reduced-motion.
- `public/owner-palette.js`: default light mode upon publishing Mint Circuit and updated palette metadata.
- `public/site-palette-bootstrap.js`: Light/Dark tab chrome colors for the palette.
- `public/owner.html`: swatch description better describes the theme.
- `scripts/test-examheist-v17.mjs`: source regression checks.
- `scripts/browser-examheist-v17.py`: optional isolated browser inspection of computed backgrounds, navigation/card surfaces, button colors and overflow across five pages × two modes × two viewport widths.
- `scripts/test-mint-loader-v16.mjs`: updated color token expectation.

## Validation

1. Run `npm run build` from the repository root. This generates CSS bundles, stamps asset versions, synchronizes the `site/` mirror and runs all existing regression suites plus the V17 tests.
2. Optional: run `python scripts/browser-examheist-v17.py` with Chromium, Playwright and BeautifulSoup available. This renders stripped HTML with compiled CSS; it **does not** verify the authenticated live portfolio or query live Supabase.
3. Deploy the resulting `public/` site through existing Vercel/Git workflow.
4. Sign in to `/owner.html`, select **Mint Circuit** and verify the published page in a fresh tab, including project cards and video gallery.

**No Supabase migration is needed.** The V16 update already added `mint` to `portfolio_profile.active_palette`'s database CHECK constraint. This release does not modify the live database or production deployment.

## Known limits

The screenshot previews are simulated HTML/CSS renders: pending or `Loading…` dynamic content is expected and is not evidence of a backend failure. Live visual appearance can depend on fonts, browser, personalization and site state. A pixel-for-pixel copy of ExamHeist cannot be guaranteed without access to its original design assets and CSS, and is not the goal of this original portfolio theme.
