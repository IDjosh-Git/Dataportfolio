
# Analytics portfolio design refresh (October 2026)

Reference: Lorenzo Miguel Bo's data analyst portfolio at https://lorenzomiguelbo.github.io/, featured in Colorlib's 2026 roundup: https://colorlib.com/wp/data-science-portfolio-examples/.
Supporting inspiration: Kerry Kolosko's Power BI visualisation library at https://kerrykolosko.com/.
This is an original design implementation, not a copy of either site.

## What changed
- Simplified navigation with an explicit Services anchor; retained search, theme toggle, mobile menu and portfolio links.
- Created compact What I Do band focusing on dashboard development, semantic modelling/DAX and decision support.
- Rebalanced the hero typography, profile card and main content gutters.
- Refined the existing rotating full-bleed Spotlight (badge + title over image); preserved the weekly selection script and countdown.
- Restyled category filters and modern 3/2/1-column project gallery, with numbered case studies and consistent density.
- Tightened About, Skills, Process, YouTube, assistant and Contact spacing, leaving CMS-managed data attributes and links intact.
- Accessible focus outlines and responsive/reduced-motion handling.
- Synced public/ (Vercel) and site/ (Netlify), so either deployment gets the changes.

All edits to public home screen are in `editorial-restructure.css` and added markup in `index.html`. The owner/admin editor and API files have not been touched.

Some project covers, details and the profile are loaded from the existing Supabase backend when available. Existing live data, links and CMS preferences are preserved; no metrics or client outcomes were fabricated.
