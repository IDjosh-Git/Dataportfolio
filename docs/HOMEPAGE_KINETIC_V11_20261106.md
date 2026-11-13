# Portfolio homepage — Kinetic Motion V11

**Release:** 6 November 2026  
**Scope:** Uploaded `Portfolio_Contrast_Admin_Header_V10_20261104(1).zip` source; public homepage only.

## Visual and interaction improvements

- Palette-aware, multi-layered animated hero gradient with softly floating accent orbs, fine grid, stars, and a restrained ambient light sweep. The animation is contained behind existing hero content and doesn't block clicks.
- Floating profile card with mouse-responsive 3D tilt, subtle portrait energy accents, a moving highlight, and pulsing portrait halo. Original editable Supabase portrait, fallback image, captions, and owner content are retained.
- Gentle interactive feedback on key metric cards and a dynamic headline highlight. No third-party animation framework or remote assets were added.
- Accessible **Motion on / Motion paused** control with an actual pause state, stored per browser tab. Automatically suspends offscreen/background animation work.
- Respects `prefers-reduced-motion`; the control is hidden and motion is disabled when the OS requests reduced motion.
- Theme-aware secondary button and motion control contrast, including the light theme.

## Source of truth

- `styles/modules/homepage-kinetic-v11.css` (last source module in `portfolio-home.css`)
- `public/home-kinetic.js` (scene motion control, viewport visibility and pointer follow)
- `public/profile-card-motion.js` (small addition to existing portrait pointer behavior)
- `public/index.html` (decorative markup and motion button)
- `styles/manifest.json`, `package.json`, and updated architecture regression assertions
- `scripts/test-homepage-kinetic-v11.mjs` (three new assertions)
- `public/` remains the Vercel output; `site/` is generated for Netlify.

## Checks completed

- `npm run build` passed (CSS bundle, asset versioning, public/site synchronization, entire existing test suite plus new kinetic checks).
- Chromium isolated homepage rendering at 320px, 390px, 768px and 1440px passed with **no horizontal overflow**.
- Browser interaction checks verified toggle pause/resume, `prefers-reduced-motion`, card tilt and pointer-driven ambient pan.
- Both dark and light Solara themes were inspected at mobile and desktop widths.
- The browser environment blocks direct local-file navigation; testing used the project's actual compiled CSS, current HTML, and source motion scripts loaded into an isolated browser document. Live Vercel deployment remains unmodified.

## Deploy

Replace or commit the modified repository source files, then run `npm run build`. Deploy to Vercel as usual, with project output directory `public` and existing environment variables unchanged. No Supabase migration or API key change is needed.
