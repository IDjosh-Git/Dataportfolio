# Solara-inspired Featured Work, Dedicated Case Studies, and Fourth Theme

## Design approach

This implementation is inspired by the layout principles of the Solara portfolio, without copying its imagery, brand identity or source code. It retains the existing analytics portfolio content and owner editor.

### Featured projects

- Home / Projects now includes a **Featured Work** runway ahead of the filterable gallery.
- The first four published CMS projects (sorted by the existing `sort_order` then `created_at`) are featured. If CMS is unreachable, four existing static project records remain visible.
- Each featured project is a full-card link to its dedicated detail page.
- A sticky progress marker and scroll-based active project tracking reference the visible case study.
- Large images use `object-fit: cover`, supported by dark gradients to keep text legible.
- Hover imagery has restrained visual movement only on the Featured Work runway. The weekly Spotlight image itself does **not** zoom or move on hover.
- Reduced-motion preferences are respected.

### Dedicated case-study pages

`case-study.html?id=<project-uuid>` is a standalone, reloadable URL for each project. Every public card's image, title and main case-study button navigate there, as does the weekly Spotlight primary button and image.

Each case-study page reads the current *published* project record from the existing Supabase `portfolio_projects` table using its existing publishable key. It displays the cover, overview, full `description`, date, tools, report, and live-project URL when provided. The full description is managed in the **Projects** editor (`projectDescription` field). Data from optional `challenge`, `approach`, and `outcome` fields is displayed when present, but it is never invented.

A `projects-fallback.json` file contains the nine pre-existing static project overviews from the uploaded site so links remain useful if the project API is unreachable. If a project has no description, the page explicitly says a detailed narrative has not been published. **Complete the project description in the owner editor** to publish a fuller case study. Avoid publishing sensitive client data without authorization.

External report and live-demo links open in separate tabs and are kept distinct from internal case-study navigation.

### Themes

The fourth palette is **Solara**: charcoal + lime in dark mode, stone + evergreen in light mode. The older Wine, Blue and Orange palettes remain available. The owner dashboard, public homepage, reset-password page, and case-study pages use the same storage key (`idowu-portfolio-palette`) and theme mode (`idowu-portfolio-theme`). The site's logo/favicon has a coordinated fourth color variant.

Changing a theme saves it for that browser, not all users globally. Every page uses shared CSS tokens and its own palette-independent layout.

### Files added

- `public/solara-featured.css` and `.js`
- `public/case-study.html`, `case-study.css`, `case-study.js`
- `public/solara-theme.css`
- `public/assets/portfolio-mark-solara.svg`
- `public/projects-fallback.json`

The `site/` directory contains matching copies for Netlify. Vercel serves `public/`.

### Deployment

1. Extract the ZIP.
2. Put the updated contents of `myportflio` into the Git repository (not the ZIP itself).
3. Run `npm run check` if Node.js is available.
4. Commit and push. Vercel (`public`) and Netlify (`site`) both have the new assets.
5. Open `/case-study.html?id=<real-published-project-id>` and check at least one project across desktop and mobile devices.
6. Open the owner editor, confirm the four palette choices, and populate full descriptions for projects that currently only have summaries.

## QA performed

- JavaScript syntax checks on new external files and home inline scripts.
- Theme/configuration validation for eight combinations (four palettes x two modes).
- Public/Netlify directory parity check.
- HTML asset-link and duplicate-ID checks across main, owner, reset and case-study pages.
- CSS parse checks for the new styles.
- ZIP integrity validation.

**Limitations**: This runtime blocked browser navigation, so actual browser click-through and authenticated CMS operation still require a deployed/live acceptance check. This implementation faithfully adapts Solara-like *patterns* but does not claim to reproduce every proprietary effect from the reference site.
