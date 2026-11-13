# Portfolio V18 · Two new selectable reference themes

## Overview

The portfolio's six original themes remain intact. Two new choices based on the
supplied user moodboard images have been added to **Admin → Website theme**:

- **Galactic Pulse** (`active_palette = 'galactic'`). Original four-swatch reference:
  Deep Space `#0F1A2F`, Galactic Teal `#2CE6D6`, Plasma Pink `#FF4D8A`, Moon Dust `#E9E9F0`.
  Dark mode uses the reference navy canvas, teal primary accents and pink details.
  Light mode keeps Moon Dust and dark ink, with deeper accessible accents.
- **Alpine Dusk** (`active_palette = 'alpine'`). Original five-swatch reference:
  White `#FFFFFF`, Lavender `#676F9D`, Slate `#424769`, Deep Indigo `#2D3250`,
  Peach `#F9B17A`. Dark mode uses indigo panels, layered lavender surfaces,
  peach actions and Raleway typography. Light mode uses soft off-white surfaces,
  indigo text and contrast-adjusted peach accents.

The themes use the site's existing markup, photo content, assets, AI responses,
review permissions and publishing path. Each is styled across the homepage, Q&A,
case studies, password reset and private Studio, including cards, controls,
navigation, dialogs, loader, links and focus states.

## Publishing and security

The owner theme picker writes `portfolio_profile.active_palette` and verifies
that Supabase returned the selected value. The public site's palette bootstrap
fetches this value with `cache: 'no-store'`. Selecting either new palette also
publishes **Dark** as the initial site mode to match the source image. Light mode
remains a separate manual choice for any theme.

The V18 migration `portfolio-reference-palettes-v18.sql` only extends the
existing check constraint to allow `galactic` and `alpine`. It does **not**
change the current selected palette, row-level security, or user content.
The migration was applied to the connected Supabase project on 2026-11-09;
its verification confirmed all eight options and preserved the current Agency
Prism selection. The SQL file is included for other environments.

## Verification

`npm run build` compiles five maintained CSS bundles, fingerprinted scripts,
static deployment copies, and runs the established regression suite.
`python scripts/browser-reference-palettes-v18.py` checks computed semantic
colors for four palette/mode combinations on both public and private layouts.

Static stylesheet rendering was tested using local HTML injection because
browser navigation to `file://` is restricted in this environment. A full
post-deploy browser review, including authentic owner account actions, remains
a separate production acceptance check.

## Deployment

1. Commit or deploy the entire V18 project with its updated `public`, `site`,
   `styles`, `scripts`, and assets. Deploying CSS alone is insufficient.
2. Open the private Studio → Website theme → Galactic Pulse / Alpine Dusk.
3. Check the public home, case-study and Q&A pages, plus the owner dashboard;
   confirm the selected dark/light mode and that theme choice survives reload.
4. Other existing themes remain available and unaffected.
