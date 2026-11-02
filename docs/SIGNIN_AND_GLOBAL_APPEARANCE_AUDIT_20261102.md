# Idowu Joshua — Sign-in & Published Appearance Audit

**Date:** 2 November 2026  
**Baseline:** Idowu Joshua Portfolio — About Me Cards Refined  
**Status:** Updated source packaged; **not deployed** and **no production Supabase schema/data changed**.

## Owner sign-in redesign

- Replaced the aging login composition with a responsive split-screen studio interface, styled using the currently published palette and light/dark tokens.
- Added branded gradients, restrained layered surfaces, clear visual hierarchy, Space Grotesk display typography, accessible input labels, more visible sign-in actions, refined password visibility and recovery links, and a reduced-motion-safe decorative element.
- Reused the original security controls (`loginForm`, `loginEmail`, `loginPassword`, `togglePassword`, `ownerSignIn`, `requestPasswordReset`). Supabase authentication and recovery logic are unchanged.
- Corrected the login submit button's contents so its visual design survives failed sign-in attempts.
- Fixed inherited CSS issues affecting utility toolbar placement, keyboard skip-link visibility, light-theme headline text-fill, and hiding the sign-in panel after authentication.

## Published website appearance

- Moved the **one existing palette selector** into the authenticated admin header. The five choices remain Wine, Blue, Orange, Solara and Agency Prism. A signed-out viewer cannot publish a palette.
- Palette changes continue to update `public.portfolio_profile.active_palette` only through verified owner Supabase credentials and a confirmed database response. The public site fetches the published value independently of device/browser storage.
- Added adjacent **Dark** and **Light** buttons to publish a default `active_theme_mode` for new devices. These controls require the idempotent `portfolio-global-appearance-upgrade.sql` migration on the existing Supabase instance. This migration **does not alter RLS**.
- Added compatibility fallback: an older database without `active_theme_mode` still returns the current published palette and leaves the old light/dark behavior in place.
- A visitor who has manually selected local light/dark retains their individual preference; the admin-selected mode is the **default**, not a forced lock. The shared palette always follows the admin selection.

## Verification

- `npm run build` — complete source, JavaScript, style, theme, admin, public, Skills, About, AI and nav suites passed.
- New `scripts/test-global-appearance.mjs` — 4 tests passed, including shared defaults, local override, old-schema fallback and owner-verified save controls.
- Mocked Chromium layout and interaction audit — 40 sign-in layouts (five palettes × light/dark × widths 320, 390, 768, 1280), 20 authenticated admin appearance layouts, picker/mode save requests, independent visible sign-in/hide states, gradient headline contrast and page overflow checks passed.
- `public/` and `site/` are synchronized. No missing local assets reported.

## Deployment requirements / boundaries

1. Deploy the updated ZIP to staging. Confirm login and password recovery with the actual owner account.
2. To enable shared **light/dark** defaults, run `portfolio-global-appearance-upgrade.sql` once through the Supabase SQL editor. This is not required to keep the five shared palettes working.
3. Sign in, select a palette and a Dark/Light default, and verify the chosen defaults on another browser/device without an existing local light/dark override.
4. Verify real Supabase owner write permissions and published read permissions, plus Safari and physical devices in staging.

**Not verified:** live owner authentication, actual Supabase RLS/schema update, production synchronization or live performance measurements. Offline browser tests use synthetic clients and never access the live database.
