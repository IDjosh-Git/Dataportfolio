# Portfolio V41 — Mobile Theme Selector Positioning

Built directly on V40. This is a focused admin UI fix; it does not alter live portfolio records, palettes, or the database write/publish handlers.

## Issue found

The Appearance sheet was nested inside the Studio header, while the Studio content had a higher stacking context (`z-index: 2000`) than the sheet (`z-index: 1510`). Mobile rendering could therefore place the sheet behind other admin content or position it incorrectly. Existing mode-button styling also assumed the sheet remained inside `#adminPanel`.

## Fix

- On mobile, move the same Appearance sheet and backdrop into a temporary viewport-level portal when opened; restore them to the existing header picker when closed. No duplicate modal is created.
- Raise the overlay above the Studio content; keep its bottom edge aligned with the visual viewport.
- Constrain height on short screens and allow the sheet contents to scroll, keeping the close control visible.
- Restore the original page scroll position, keyboard focus behavior, outside-click/backdrop dismissal and Escape to close.
- Reuse the original palette and two-mode styles in their new container instead of duplicating them.
- Tighten the tablet popover max-height so short landscape viewports do not clip its bottom.

## Validation

- `npm run build`: passed, including 87 automated checks (83 existing plus four V41-specific).
- Browser-rendered geometry checks using the actual markup, bundled CSS and Appearance controller: 320 × 568, 360 × 640, 390 × 720, 390 × 844, 430 × 932, 600 × 800 and 700 × 650 all remain within the mobile viewport. 900 × 700 tablet popover also stays within screen bounds.
- Scrollable content tested on a 320 × 568 viewport; close button and Light/Dark section remain reachable. Background scroll is restored on close.
- Physical-device testing and live authenticated appearance publishing were not performed; check on Android/iOS after deploying.

## Files changed

`public/owner-palette.js`, `styles/pages/owner.css`, `styles/shared/portfolio-v40-studio-system.css`, `public/release.json`, `scripts/test-v41-theme-sheet.mjs`, this file and generated deployment mirrors.
