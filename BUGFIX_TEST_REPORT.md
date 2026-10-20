# Portfolio regression audit — 2026.10.20.6

## Corrections made
- Respect operating-system light/dark preference on first visit when the visitor has no saved setting (previously forced dark at startup).
- Synchronize public light/dark changes between open browser tabs using the storage event.
- Guard access to `matchMedia` where it is unsupported.
- Keep palette selection Admin-controlled and the public mode toggle visible.
- Retain existing Solara contrast fixes and all portfolio content.

## Checks performed
- HTML reference audit: no missing local CSS, JS, or image source assets in `public/`.
- Offline Chromium CSS layout: no horizontal document overflow at widths 390, 768, 1440, and 1920 pixels, in Solara light and dark modes.
- `npm run check`: JS syntax, deployment mirror, configuration and eight palette/mode checks passed.

## Tests still needed on the deployed website
- CMS-provided portrait and project images, API-driven content, contact form/email delivery and Admin authentication need production credentials and live integration tests.
- Full functional end-to-end and pixel-level visual testing was not possible in this environment; a local HTTP navigation attempt was blocked by the execution environment.
- No code package can guarantee an unspecified zero-defect state. Run full visual regression and interaction tests before production sign-off.

## Deploy
Commit extracted project contents to `main` of `IDjosh-Git/Dataportfolio`. Vercel serves the `public` output directory. Verify `/release.json` equals `2026.10.20.6` after new deployment.
