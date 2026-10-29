# Solara orange update — static refactored build

Source: Dataportfolio_Static_Themes_Refactored_20261028(1).zip.

- Adds `public/solara-orange-final.css` after all existing public stylesheets, scoped to `[data-palette=solara]`.
- Dark: #0b0f19, #f8fafc, #94a3b8, subtle white borders; CTA #f97316, amber text #fb923c.
- Light: #f8fafc, #0f172a, #475569, subtle black borders; CTA #c2410c with white text for contrast.
- Loads Plus Jakarta Sans and Space Grotesk with Google Fonts preconnect and font-display swap.
- Keeps static section canvas while adding subtle non-layout hero gradients.
- Solara defaults only where visitor has no persisted palette choice. Existing saved selections remain intact.
- Avoids blanket `contain:content` and `translateZ(0)`, which can cause clipping or extra GPU layers.
- JavaScript and theme audits included in `npm run check`. Check browser visually (especially cached pages) and measure CLS with Lighthouse before making production performance guarantees.
