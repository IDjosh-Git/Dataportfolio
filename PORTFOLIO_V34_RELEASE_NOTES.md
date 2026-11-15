# Portfolio V34 — Release notes (15 November 2026)

**Base:** V33 Premium Profile & Contact Experience. The V33 contact form layout, saved theme palette logic and authenticated admin capabilities were retained.

## Hero
- Removed fixed-character excerpt slicing (`bio.slice(0, 180)`) responsible for abrupt sentence endings such as “My work spans”.
- Added `public/hero-introduction.js` for complete, concise published-bio sentences. The Admin hero override still works.
- Removed fixed hero paragraph heights/clamping so text wraps at all screen sizes.
- The homepage experience metric now presents `Since YYYY` from the Admin-managed experience date. The Professional Profile retains its distinct running duration. No career totals or business outcomes were manufactured.
- Reduced portrait glow/shimmer, motion pill emphasis and floating AI control footprint. The main headline and View Projects link remain dominant.

## Gallery
- Six initial project cards with “Show all / Show fewer”. Every published project remains accessible through Search and Categories.
- A card has one prominent View case study action; working secondary report or live-project links are rendered quietly and remain accessible.
- Condensed the no-image placeholder to avoid duplicated long titles.
- Replaced conflicting gallery hover styles by retiring 48 legacy selector branches and keeping the existing V32 gallery module as sole hover owner. Pointer hover produces up to 3px card lift and optional 1.2% image zoom; keyboard focus is equally visible; text and actions stay steady.
- Fixed a preexisting CSS specificity defect that prevented filtering and the new curated view from hiding cards.

## Tests
- 52 automated tests passing with `npm run build`.
- Browser-rendered document harness with mocked profile and nine published projects: desktop 1440px, tablet 900px, phone 390px; hero clipping and horizontal overflow checked; search, filters, show-all, case-study hrefs, keyboard focus, touch, theme switches, mobile navigation and reduced motion checked. Palette style checks sampled 9 palettes × 2 modes.
- The browser sandbox blocks actual navigation to live/local host URLs. Live deployment, real Supabase responses and actual outbound case-study/email requests have **not** been verified.
