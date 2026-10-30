# Site-wide palette persistence (Idowu Joshua portfolio)

## Root cause

Previously, `owner-palette.js` wrote `idowu-portfolio-palette` to browser `localStorage` and each HTML entry page read its own copy. Browser storage is isolated by origin and device, so changing the owner dashboard in one browser could not update the site-wide design on another device. The `storage` event only reaches tabs of the same origin on the same browser profile.

## Existing architecture used

The existing Supabase project (`hotysnqorkqbiconjskl`) already has a singleton `portfolio_profile` row (`id = 'main'`) and RLS policies permitting public SELECT and owner-only UPDATE. Its new `active_palette` column is a constrained text value (`wine`, `blue`, `orange`, `solara`, `agency`), defaulting to `solara`. No extra service, secret key, or table was introduced.

- `public/site-palette-bootstrap.js`: requests `active_palette` from Supabase REST with the existing public *publishable* API key and `cache: 'no-store'` on each route load. It never uses visitor `localStorage` to set the palette. A short timeout and fallback preserve access during outages.
- `public/{index,owner,case-study,reset-password}.html`: start with the pre-existing page default but keep the page hidden until the shared setting is resolved. The blocking bootstrap runs in the `<head>` before CSS; a script load error removes the pending visibility state. The site's existing light/dark preference remains intact.
- `public/owner-palette.js`: retains the existing five-option menu and keyboard interactions. The selected palette is written to Supabase only after `auth.getUser()` confirms the configured owner and Supabase RLS authorizes the update. The menu only applies a new palette after a successful confirmed write; on failure it shows an error and keeps the last visible theme.
- `public/ui-enhancements.js`: continues to manage *light/dark mode* per browser, but does not accept browser-local palette events that could override the shared choice.
- `portfolio-global-theme-upgrade.sql`: the idempotent schema upgrade; already applied to the connected Supabase project on 30 October 2026. Run it only when installing a copy against a different Supabase database.
- `scripts/check-theme.mjs`: updated assertions so browser-local palette persistence cannot accidentally return.

The source `public/` directory and deployable `site/` directory remain synchronized by `npm run build`.

## Behavior and caveats

- A saved admin change is immediately visible in the current admin page and on **subsequent page loads** of any public or admin route, across browsers and devices. This is not a realtime push to pages that are already open; reloading them reads the current shared value.
- Visitors can still toggle light/dark display mode. The administrator controls **which of the five color palettes** the entire site uses. Existing mode persistence is unchanged.
- If Supabase fails or takes longer than the 2.5-second deadline, the original per-page fallback applies (`solara` on homepage; `wine` on the other entry pages). The fallback does not persist and does not overwrite the shared setting.
- Public SELECT and owner-only UPDATE RLS policies existed already and were retained unchanged. The API key in frontend code is publishable, **never** a service-role/secret key.

## Verification

- `npm run build` (includes `check:js`, `check:config`, `check:theme`, `check:contrast`): passed.
- Chromium simulated independent browser contexts with shared mocked REST data: all five palettes × both modes loaded correctly despite deliberately conflicting old localStorage values; all four entry pages read shared settings; a simulated owner save was reflected in a new independent context.
- Chromium unavailable-store fallback and signed-out admin-save rejection: passed.
- Chromium first-paint protection: initial state remained invisible until the shared response arrived.
- Connected Supabase database: verified the new column and allowed-values check constraint; `anon` SELECT returned the palette; an `anon` UPDATE returned zero rows.

The new code and DB migration are prepared, but the updated source still must be **deployed to Vercel** before the production website uses this behavior. Production cross-device HTTP journeys and an actual authenticated admin save have not been exercised against the live deployment.
