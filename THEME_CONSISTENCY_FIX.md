# Wine / Blue Theme Consistency Fix

This revision removes the remaining cross-palette colour leakage.

## What changed
- Theme selector remains limited to **Wine** and **Blue** only.
- Converted legacy hard-coded chromatic CSS values into semantic theme tokens.
- Normalized subtle pink/off-white surfaces that still looked wine-tinted in Blue mode.
- Extended the legacy variable bridge so older component files inherit the active palette instead of their original wine values.
- Covered runtime-generated project-image overlays with theme variables.
- Made normal/success status colours inherit the active palette; error states remain red for usability.
- Added a final `theme-integrity.css` layer for native controls, carets, scrollbars, markers, and remaining browser UI accents.
- Added Wine/Blue palette support to the password reset page.
- Ensured the public palette stylesheet and owner palette stylesheet load after all legacy CSS.
- Kept the Wine and Blue swatches visibly distinct inside the two-option theme picker.

## Deployment copies
Both deployment folders are kept in sync:
- `public/` for Vercel
- `site/` for Netlify
