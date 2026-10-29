# Admin and portfolio theme harmonization

This revision is based on Dataportfolio_Static_Themes_Refactored_20261028(1).zip.

- Admin theme selection remains shared with the portfolio via the existing `idowu-portfolio-palette` preference and `data-palette`.
- `admin-theme-harmonized.css` is loaded last on both public and owner pages; it defines Solara dark/light admin design tokens and styles interactive controls, forms, cards, and focus rings.
- Wine, Blue (Hercules-inspired) and Orange retain existing distinct admin palette definitions in `owner-palette.css`.
- Solara uses obsidian `#0b0f19`, light `#f8fafc`, dark orange `#f97316` and readable light orange `#c2410c`.
- Solara admin headings use Space Grotesk; body uses Plus Jakarta Sans.
- No layout-transform/contain forcing was added, as it could harm sticky positioning and overflow.

Validate in a browser: all 4 palettes x 2 modes on both `/` and `/owner.html`, including form dialogs, active menu items, keyboard focus, localStorage syncing and reload flash.
