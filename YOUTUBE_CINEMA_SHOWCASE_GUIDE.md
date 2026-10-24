# CINEMA — Premium YouTube Showcase

**Release:** 2026.10.24.2  
**Scope:** Existing public portfolio homepage at `/#youtube`.  
**Stack:** Semantic HTML, isolated CSS, dependency-free Vanilla JavaScript, existing Supabase public database.

## What changed

Replaced the original YouTube-only carousel with a cinematic editorial experience:

- **Featured stage:** One prominently featured published video, image-first loading, editorial metadata and a prominent play action. A blur of its thumbnail provides ambient backlighting. Up to two following videos appear as an adjacent curated queue.
- **Bento / masonry archive:** Adaptive four-, three-, two-, or one-column layout with asymmetric wide cards. Grid rows are calculated from real card heights using `ResizeObserver`, preventing card overlap when headings wrap or fonts/images change.
- **Filmstrip view:** Alternative horizontal, touch-friendly carousel with scroll snapping, keyboard arrow scrolling, next/previous controls and a progress indicator.
- **Filtering:** Category pills are generated from actual published video categories, with counts. Search combines with the selected category. The featured selection, queue and archive recompute in one render.
- **Motion:** Viewport-triggered entrances, pointer-only 3D tilt, thumbnail zoom, layered lighting and a card-to-dialog Web Animations transition. `prefers-reduced-motion` disables nonessential motion.
- **Playback:** Accessible native `<dialog>` modal with focus handling, keyboard Escape dismissal, outside-click close, next/previous video controls and a link to YouTube. The iframe is created **only after pressing Play** and removed on close.
- **Robust thumbnails:** `maxresdefault` (featured only) → `sddefault` → `hqdefault` → `mqdefault` → locally styled gradient fallback. Also handles YouTube's sometimes-successful 120px placeholder response.
- **Palette integrity (updated):** The theater now inherits the portfolio's Wine, Blue, Orange and Solara palettes in both light and dark modes. Gallery backgrounds, text, headings, filters, glass surfaces, accents, cards and video-dialog chrome change automatically with the existing palette and mode controls. Thumbnail scrims remain dark intentionally for legibility, not because the page is locked in dark mode.

## How published videos appear

The existing **owner dashboard** is still the source of truth. Continue to add your YouTube URL/ID, title, description and category, and publish the video in the owner interface. The public page reads only `portfolio_videos` rows where `is_published = true` and uses their existing `sort_order`. The first match becomes the feature; the other videos appear in the archive. The channel link comes from `portfolio_profile.youtube_channel_url`.

No artificial published video records, made-up view counts, made-up durations or hardcoded channel videos have been added. A graceful empty state appears when the public feed has no published videos or is unavailable.

The existing `window.PORTFOLIO_YOUTUBE` connection and public key in `index.html` remain unchanged. Never put Supabase service-role credentials in the browser.

## Relevant files

| File | Purpose |
| --- | --- |
| `public/index.html` and `site/index.html` | New semantic gallery markup, accessible player dialog, and late-loaded cinema stylesheet |
| `public/youtube-cinema.css` and `site/youtube-cinema.css` | Complete isolated cinematic style and responsive breakpoints |
| `public/youtube-gallery.js` and `site/youtube-gallery.js` | Published data fetching, filtering, layout, image fallback, motion and modal player |
| `scripts/check-theme.mjs` | Registers the new, intentional last-in-cascade CSS layer for deployment checks |
| `public/release.json` and `site/release.json` | Release metadata |

> **Edit `public/` first.** `npm run sync-site` mirrors `public/` to `site/` and overwrites the latter. This package includes both folders synchronized.

## Layout / breakpoints

| Viewport | Archive columns |
| --- | --- |
| `> 1450px` | 4 |
| `1101–1450px` | 3 |
| `601–1100px` | 2 |
| `≤ 600px` | 1 |

The featured hero and the filmstrip have their own mobile/tablet layouts. Cards use `ResizeObserver` for stable layout without relying on experimental native CSS masonry support.

## Accessibility and performance

- Accessible labels, semantic `<article>`, real `<button>`, status announcements and `aria-pressed` selection states.
- Visible cyan keyboard focus, native dialog focus containment, reduced-motion mode, no autoplay in the page background.
- Thumbnail lazy loading and responsive image decode priorities; iframe creation is deferred until playback is requested.
- Animations prioritize opacity/transform and requestAnimationFrame-based updates. Actual frames per second depend on device/browser and were **not** benchmarked as an absolute 60 FPS guarantee.
- Supports `youtube.com/watch`, `youtube.com/shorts`, `youtube.com/live`, `youtube.com/embed`, `youtu.be` and 11-character video IDs.

## Validation

- `npm run check` passed (JavaScript syntax, configuration, mirrored folders, palette checks and static contrast checks).
- A headless Chromium interaction test using **temporary, non-shipped mock videos** checked viewport layouts at 1536, 1280, 768, 390 and 320px, filter/search, grid/filmstrip toggle, modal open, Escape close, and iframe teardown.
- The design was additionally exercised against the portfolio's full external stylesheet cascade at desktop and mobile widths.
- **Not verified:** actual live Supabase row permissions/data, real YouTube embedding restrictions for each video, on-device performance, and deployed HTTPS environment. Verify these after publishing.

## Deploy

From the `myportflio` folder:

```bash
npm run check
npm run build
```

Deploy using the project's existing Netlify/Vercel workflow; the included `site/` and `public/` copies are synchronized. Verify `/#youtube` with published videos on desktop/mobile and check one video end-to-end.

**Note:** The standalone screenshot used for visual QA included temporary sample titles and simulated thumbnails for layout testing only; the shipped site continues to use published videos from your own dashboard.
