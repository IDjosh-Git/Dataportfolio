# Spotlight Showcase — redesign notes

## Reference design
Editorial full-visual case-study feature drawing on the legible overlay/card approach used by Large Visual Focus Case Study (shadcn-ui-blocks.com) and the project-first structure of Solara (solara-f5o.pages.dev). Original CSS, not a copy of either.

## Implementation
- Full-width image stage; `object-fit: cover` means edge cropping is possible at some screen proportions, in exchange for no whitespace.
- The text remains directly over the image with a left-and-bottom gradient; images do not move or zoom on hover.
- Spotlight this week badge and unobtrusive rotation countdown sit inside the visual.
- Lead project action goes to an uploaded report or external live project, when present; otherwise opens the chosen project's details in the Project Library.
- Remains compatible with wine, blue and orange palettes in both light/dark modes.
- Weekly deterministic rotation, CMS loading, owner/admin editing and other site sections are preserved.
- CSS is consolidated in `spotlight-creative.css`, loaded late.
- `public/` (Vercel) and `site/` (Netlify) copies match.

## Verification
Run `npm run check` in `myportflio/`. Test desktop/mobile and live CMS image, since live content varies.
