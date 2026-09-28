# Portfolio motion, theme, and showcase update

The portfolio includes a theme-aware moving background, glass surfaces, scroll reveals, and updated project and video showcases. The light/dark switch fades the background and glass colors over about 680 ms; reduced-motion preferences disable decorative transitions and scroll movement.

## Featured projects

The first project is a larger spotlight case study with its cover beside its summary on desktop. Other projects use a responsive grid and receive abstract dashboard artwork when no uploaded cover is available. Uploaded project screenshots, categories, summaries, tools, and report/live links remain intact.

## YouTube gallery

Each video card now gives **three quarters of its area to the playable thumbnail** and reserves the remaining quarter for compact title/link details. The layout preserves a near-widescreen video frame on mobile. Category badges, glass play controls, existing filters and search, swipe/drag navigation, and the click-to-play privacy-preserving embed remain in place.

## Files and deployment

`public/` is the Vercel output directory; mirrored files in `site/` are included for Netlify. The updated files are `index.html`, `motion-theme.css`, and `youtube-gallery.js`. No package installation, secret, API setting, Supabase migration, or database change is required.
