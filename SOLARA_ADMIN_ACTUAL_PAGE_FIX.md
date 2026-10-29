# Solara dashboard styling correction

**Root cause:** The preceding package added `admin-theme-harmonized.css` to public `index.html`, but the admin dashboard is `owner.html` (with `/admin/` redirecting to `/owner.html`). Therefore its final palette variables were never loaded on the admin page.

**Fix:** Insert the stylesheet last in `public/owner.html` (and synced `site/owner.html`), after all legacy admin CSS; make Solara's surfaces, controls, buttons, borders, text and accent inherit shared admin tokens. Added a check for the stylesheet link. Existing non-Solara palettes remain unaffected.

**To verify:** Deploy updated `site/` or rebuild via `npm run build`, hard-refresh `/owner.html`, select Solara and switch light/dark. Both public and dashboard share the palette selection stored in localStorage.
