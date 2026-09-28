# Portfolio design and showcase update

The portfolio includes a theme-aware moving background, glass surfaces, scroll reveals, and updated project and video showcases. The light/dark switch fades the background and glass colors over about 680 ms; reduced-motion preferences disable decorative transitions and scroll movement.

## Homepage statistics

The project, experience, and industry stats use matching responsive cards with clear number/label hierarchy, subtle per-card accents, and light/dark surfaces. They animate upward once as they enter view, using the live project/industry totals and the year-based experience value—no extra or fabricated metrics. Reduced-motion preferences show the final values immediately. From a 2025 start year, experience reads **1+ year in 2026** and **2+ years in 2027**, with singular/plural wording handled automatically. The saved profile date is not modified.

## Featured projects

The first project is a larger spotlight case study with its cover beside its summary on desktop. Other projects use a responsive grid and receive abstract dashboard artwork when no uploaded cover is available. Uploaded project screenshots, categories, summaries, tools, and report/live links remain intact.

## YouTube gallery

Each video card gives approximately three quarters of its area to the playable thumbnail and reserves the remaining quarter for compact title/link details. The layout preserves a near-widescreen video frame on mobile. Category badges, glass play controls, existing filters and search, swipe/drag navigation, and the click-to-play privacy-preserving embed remain in place.

## Files and deployment

`public/` is the Vercel output directory; mirrored files in `site/` are included for Netlify. The updated files are `index.html`, `motion-theme.css`, `youtube-gallery.js`, and `site-headings.js`. No package installation, secret, API setting, Supabase migration, or database change is required.

## Exact public project total

The hero project figure is now an exact integer rather than an estimate. It starts at the six project cards present in the static page, then recalculates from the actual project cards after published records load and are reconciled by project ID. A new published upload receives its own card and increases the total; the public page refreshes the data on load and when the tab returns to the foreground. Unpublished drafts are not included in the public total.

## Admin dashboard refresh

The owner sign-in and management screens now use a clearer responsive layout, stronger field hierarchy, theme-aware surfaces, visible focus states, and larger touch targets. The admin section switcher follows keyboard tab behavior (Left/Right arrows, Home, and End), labels each tab panel, and announces status messages. The existing authentication, project upload, storage, and Supabase save/delete flows are unchanged. New asset: `public/owner-redesign.css` (mirrored into `site/`).
