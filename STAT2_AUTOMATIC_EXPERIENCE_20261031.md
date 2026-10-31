# Homepage Statistic 02 — Automatic Experience (31 October 2026)

## Root cause
`homepage-stats.js` previously fetched only `portfolio_profile.homepage_stats`, then displayed `homepage_stats[1].value` (a manual value such as `2025`). The correct and already owner-managed date, `portfolio_profile.experience_start_date`, was not requested. Saving the date in Public Profile therefore updated the large Experience card but not homepage Stat 02.

## Fix
- Public quick stats now fetch `homepage_stats`, `experience_start_date`, and `experience_text` in the same read-only, uncached Supabase request.
- Stat 02 is **always calculated** from the exact saved date with the shared date parser in `experience-years.js`. The stale `homepage_stats[1].value` cannot override it.
- The progression is `Less than 1 year`, `1 year` on the anniversary, `1 year+` afterward, `2 years` on the second anniversary, `2 years+` afterward, etc. The existing rule for 29 February is that anniversaries fall on 1 March in non-leap years. The calculation uses UTC calendar dates.
- Invalid/missing dates show the documented year-only fallback, with no fabricated years. A future date is flagged.
- Stat 02 in **Admin → Homepage editor → Quick stats** is now read-only and shows the computed value. To change it, edit **Admin → Public Profile → Exact professional experience start date**; save the profile. Its label remains editable.
- Other statistics remain owner-editable. The legacy database `homepage_stats[1].value` is left intact for compatibility, but is no longer the source for the public display or admin preview.
- The stat recalculates while a tab is open and refreshes saved profile data when the page regains focus.

## Verified date
The database previously reported the saved `experience_start_date` as `2025-01-01`. This release did **not** write to Supabase or change this value. On 31 October 2026 the output is `1 year+`.

## Files
- `public/experience-years.js` — shared `runningDisplay` formatter.
- `public/homepage-stats.js` — fetch the exact date and calculate Stat 02.
- `public/index.html` — safe year-only fallback and semantic label.
- `public/owner-homepage-stats.js` and `public/owner.html` — read-only computed Stat 02, preserving owner-managed label and stats 01/03.
- `public/owner-homepage-stats.css` — consistent read-only styling.
- `scripts/test-stat2-experience.mjs` and `package.json` — regression tests.
- `site/*` matching files — deployment mirror.

## Checks performed
- `npm run build` passed: existing checks and six new Stat 02 tests.
- The new tests cover date boundaries, exact anniversaries, leap days, invalid and future dates, an uncached synthetic Supabase read with a stale stored stat, offline fallback, and read-only admin wiring.
- Headless Chromium rendered the Stat 02 panel in 40 combinations (five palettes × light/dark × 320, 390, 768, 1440 px), showing the expected result with no horizontal overflow. The browser used synthetic API data, not a live owner session.
- The live Vercel site was **not** redeployed; this is a source update. Publish the updated code, then reload the public homepage to see the fix. No database migration or new API key is required.
