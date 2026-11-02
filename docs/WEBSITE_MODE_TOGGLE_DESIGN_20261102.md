# Admin Website Theme — Animated Display Mode Selector

2 November 2026 · Idowu Joshua Portfolio

## Request and implementation

The admin's Website theme display-mode controls have been redesigned as a compact animated segmented toggle. The two visible options remain Dark and Light; the selected option now sits above a sliding, color-coded capsule. Each option has a line-drawn moon or sun icon. The surrounding track uses the selected portfolio palette's surface and accent variables, rather than hard-coded page colors.

- Smooth ~320 ms slider transition with a soft shadow and restrained hover elevation.
- Accessible keyboard focus, `aria-pressed` states, clear button names, and high-contrast text over the selected slider.
- Small-screen layout tested down to 320 px; respects `prefers-reduced-motion`.
- Disabled/working state during publishing to avoid duplicate requests.
- The owner-only Supabase `site_copy['appearance.mode']` save path is retained; no schema migration, authentication, or RLS changes.
- Existing palette picker, public-site default mode, and visitor personal preferences remain unchanged.

## Files changed

- `public/owner.html` — modern markup and sun/moon icons.
- `public/owner-palette.js` — position/state synchronization and busy-state feedback; existing persistence retained.
- `styles/modules/auth-appearance-studio-2026.css` — replaces old separate Dark/Light button styling in the canonical CSS source.
- `scripts/test-mode-toggle.mjs` — regression coverage for semantics, positioning, and reduced motion.
- `scripts/browser-mode-toggle-visual.py` — offline visual/layout fixture.
- `package.json` — includes the new automated check.
- Generated `public/portfolio-owner.css`, `site/*` synced by `npm run build`.

## Verification

- Full `npm run build` including regressions: PASS.
- Browser check for appearance save, rejected write, and preserving unrelated `site_copy` content: 8 layouts, 3 interaction scenarios, PASS.
- Focused Chromium visual/geometry checks: 5 palettes × 2 modes × 3 widths (320, 390, 1280 px), 30/30 PASS.
- Local ZIP integrity: verified before release.

## Deployment note

This is a source-code release, not an edit to the production website. The site-wide mode can be published through the existing authenticated owner workflow after deploying the package. Live Supabase permissions and actual cross-device synchronization should be verified in staging. Browser checks use mocked services, not production records.
