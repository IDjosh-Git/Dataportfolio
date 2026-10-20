SOLARA LIGHT MODE — TYPOGRAPHY AND CONTRAST FIX
20 October 2026

What changed
- Light-only Solara typography override: public/solara-light-typography.css.
- Fixed pale text on light backgrounds in the hero, featured work headings,
  project catalogue, biography, services, cards, AI, contact and footer.
- Improved label, placeholder, caption, and supporting-copy contrast.
- Normalized headline/body/accent emphasis using accessible deep greens.
- Restored the intended dark portrait card and high-contrast text. The image
  element and dynamic CMS photo connection are unchanged.
- Retained white copy over intentionally dark project photography.
- Left the other palettes and Solara dark mode untouched.

Deployment
- Deploy the project folder as before. public/ and site/ mirror each other.
- The final CSS link in index.html is solara-light-typography.css; preserve
  the stylesheet order during deployment.
- Select Solara, then switch to Light to see these improvements.

Checks
- npm run check: passed (JS syntax, config, theme tests).
- Browser checks with inlined local assets: desktop (1440px) and mobile (390px).
- No horizontal overflow at 390px in the static preview.
- Theme switch and palette-isolation checks passed.
- Primary headings, body text, muted labels, CTA text, and profile typography
  achieved at least 4.5:1 color contrast in the tested light-mode combinations.

Note: The local static preview does not load CMS data or backend services.
The live About Me/profile photo requires a working image from the existing CMS.
