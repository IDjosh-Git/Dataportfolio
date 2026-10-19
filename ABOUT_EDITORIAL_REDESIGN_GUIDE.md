# About section — editorial redesign (October 2026)

## Design reference and direction

A human-first editorial About page, informed by data-portfolio practices: a concise point of view, clear professional story, visible expertise, verifiable credentials, easy contact actions, and selected work. It uses existing content rather than fabricating experience or outcomes. The new layout is original, not a clone of any reference site.

## What changed

- Large editorial heading and concise introduction; both remain editable in the Admin Studio.
- Story panel with the live professional biography. Long text can expand/collapse accessibly; shorter text stays fully visible.
- Profile media panel inherits the existing uploaded hero profile portrait; when no image exists it shows an original abstract analytics graphic rather than a stock portrait.
- Compact services list and working-principles card, maintaining live CMS fields and the Services anchor.
- Optional detailed background entries become native expandable disclosures, populated dynamically from the same CMS content.
- Current tools, professional profile, networks and industry experience retain their original data sources while receiving spacing and theme cohesion.
- All four palettes (Wine, Blue, Orange, Solara) and their light/dark modes rely on shared CSS theme tokens; responsive rules cover desktop, tablet and phone.

## Files updated

- `public/index.html`, `site/index.html` — About markup and detailed-CMS rendering; stylesheet/script includes
- `public/about-editorial-showcase.css`, `site/about-editorial-showcase.css` — fully themed responsive About styling
- `public/about-showcase.js`, `site/about-showcase.js` — biography reveal and uploaded portrait mirroring
- `scripts/check-theme.mjs` — recognizes the additional final theme-aware CSS layer

## Editing

Use the existing Admin Studio's About section to update the headline, introduction, full bio, services, differentiation, and optional background details. Profile fields (name, title, photo, credentials, industry list) remain in the existing profile editor. No new database columns are required.

## Deploy & verify

Deploy the entire project folder to preserve Vercel `public/` and Netlify `site/`. Ensure existing environment variables are configured in the host. Then inspect the About section in each selected palette, on desktop and phone. Verify the portrait appears if a profile image is uploaded, and that longer biographies and additional background entries expand correctly.
