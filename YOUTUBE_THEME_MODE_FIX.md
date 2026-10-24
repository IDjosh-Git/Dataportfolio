# YouTube showcase — Light/Dark & Palette Fix

**Release:** 2026.10.24.2

## Root cause
The cinema gallery was intentionally locked to an OLED-dark styling layer. Its section background, many card colors, glass navigation controls, white headings, and dialog panel did not follow the portfolio mode and palette controls.

## Resolution
The YouTube gallery and modal now use the existing `html[data-theme]` and `html[data-palette]` theme contract and the `--site-*` CSS tokens from `site-palette.css`. Palette/mode changes do not require JavaScript rerendering or refetching videos. The existing CSS file is kept as the final stylesheet in `public/index.html` and `site/index.html`, with a new cache-busting query string.

Theme coverage:

| Palette | Dark | Light |
|---|---|---|
| Wine | Rich burgundy / amber | Ivory / burgundy |
| Blue | Deep midnight / lilac | White / royal blue |
| Orange | Charcoal / amber | Soft gray / rust |
| Solara | Forest / lime | Warm stone / forest |

The header, section background, text and archive headings, queue cards, Bento gallery, floating filters, search input, filmstrip navigation, featured glow, focus outlines and screening-room modal all respond. Thumbnail/image scrims remain dark for media legibility.

## Files to replace
- `public/youtube-cinema.css` + `site/youtube-cinema.css`
- `public/index.html` + `site/index.html` (stylesheet cache-buster only)
- `public/release.json` + `site/release.json`
- `scripts/check-theme.mjs` (automated regression checks)
- `YOUTUBE_CINEMA_SHOWCASE_GUIDE.md` and this guide

No Supabase configuration, published-video records, HTML layout, player JavaScript, owner dashboard or other website features were changed.

## Verification
`npm run check`: JavaScript, config, theme, and contrast checks passed. Chromium theme tests passed for 4 palettes × 2 modes, including the portfolio's full stylesheet chain, and confirmed no horizontal overflow at 1536, 1280, 768, 390 and 320px. Sample videos were used only in temporary local browser tests and are not shipped. Live deployment and YouTube embed permissions were not tested.

## Deploy
Use the complete ZIP to deploy the full portfolio, or overlay the patch on the prior `2026.10.24.1` release. Existing `public/` and `site/` files are synchronized. Hard-refresh the page after deployment if your browser still shows cached CSS.
