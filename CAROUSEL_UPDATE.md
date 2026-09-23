# Homepage cleanup + horizontal YouTube carousel

## Changes

- Removed the static **Other Strengths** card from the homepage. The data-backed Skills grid now fills the full section (3 columns desktop, 2 tablet, 1 mobile); all owner-managed skills and descriptions are preserved.
- Replaced the old 3-column YouTube video grid with a horizontally scrolling, responsive carousel. Desktop displays one large card and a preview of the next card; mobile displays a swipeable card with the next card peeking into view.
- Added previous/next arrow buttons, a visible scroll-progress bar, a current-card indicator, soft edge fades, card hover lift, and subtle thumbnail/play hover effects. The carousel supports mouse drag from text/card whitespace, native touch swiping/trackpad scrolling, and keyboard left/right navigation when its scroll region has focus.
- Added reduced-motion support, visible focus indicators, labels for screen readers, responsive light/dark styling, and controls that disappear when there is no horizontal overflow.
- Existing owner YouTube editor, search, category filters, privacy-conscious click-to-play embeds, and publish/unpublish status are preserved. Filtering or searching resets the carousel to the beginning.

## Install (existing Idowu site)

1. Replace the old site files in the **existing Idowu Joshua repository** using this ZIP. Keep `public/`, `api/`, `lib/`, and `vercel.json` at the repository root.
2. Ensure **`public/youtube-carousel.css`** and the updated **`public/youtube-gallery.js`** and **`public/index.html`** are present. The `site/` folder contains the equivalent files for optional Netlify deployment.
3. Commit and deploy through Vercel. If old styling persists, do a hard refresh or clear your browser cache; asset URLs are versioned.
4. Add/publish videos from `owner.html` → YouTube videos. Carousel controls become useful once there is more content than fits in the row; with only one published video, navigation controls are automatically hidden.

No database migration or API secret changes are needed for this update. The existing published videos are still fetched from `portfolio_videos` in the existing Supabase project.

## Verification

Run `python tests/test_public_carousel.py` for the desktop, light/dark, keyboard, search/filter and mobile regression checks with mocked video data. `python tests/test_youtube_editor.py` checks the unchanged owner video editor with mock Supabase responses. These tests are offline: they do not write to your production database. Live Vercel and YouTube playback still require verification after deployment.
