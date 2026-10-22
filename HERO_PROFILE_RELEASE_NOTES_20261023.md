# Hero / Profile Visual Direction — 23 October 2026

## Delivered
- A scoped, theme-aware hero and profile design layer: `public/hero-profile-director-2026.css` (and synchronized `site/` copy).
- Responsive hero type, balanced editorial two-column grid, improved mobile single-column stacking from <=1024px and tighter layout down to 320px.
- Subtle token-derived ambient radial lighting and dot texture; reduced visual noise on mobile.
- Stronger CTA affordances, visible keyboard focus, hover transitions and reduced-motion bypass.
- Profile card follows theme surface, text, and border tokens instead of the fixed dark-green legacy appearance; glass effect is progressive enhancement.
- Profile card portrait frame, location/status pill, and expertise pill receive consistent visual hierarchy.
- Existing CMS bindings, navigation, preloader and Admin Studio are preserved.
- `scripts/check-theme.mjs` is extended to permit the explicitly audited new final layer.

## Validation
- `npm run sync-site` completed; `public` and `site` are synchronized.
- `npm run check`: JS syntax, configuration, theme integrity and 56 static colour-token contrast comparisons all passed.

## Constraints / next verification
- This pass does not rewrite all legacy styles or certify that every page/component meets WCAG AAA. The static token checks do not simulate rendered or gradient-background contrast.
- Live browser screenshots and interactive testing of 320, 375, 768, 1024, 1440, and 1920px widths and all palette/mode combinations are still required, as are mobile drawer and real API smoke tests.
- Existing legacy CSS still contains fixed colours and important overrides in sections beyond this hero/profile scope. This file uses narrowly scoped selectors to avoid regressions elsewhere.
- The status pill repeats the site's existing configured text, not a verified live availability feed.
