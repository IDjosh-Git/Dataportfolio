# Portfolio V42 — Navigation Surfaces & Editable Website Logo

**Baseline:** Portfolio V41 Mobile Theme Positioning Fix.

## Changes

- Removed the redundant, full-width header backing behind the public navigation. The compact navigation surface remains readable and respects all existing palettes and light/dark modes.
- Removed the painted outer background/border from the Studio workspace behind the top navigation, without changing its controls, content cards or mobile navigation drawer.
- Added **Identity & Contact → Website logo** to the existing Studio profile form. Choose PNG/JPG/WebP (2 MB maximum) and use **Save Profile** to publish. The selected image is previewed locally before uploading.
- Added **Use initials instead** as a reversible option, also published through the existing Save Profile action.
- The saved logo appears on the public homepage navigation, case-study and questions-page branding, Studio login mark, and browser favicon. If no custom logo is saved or the image fails to load, existing initials and theme favicon remain.
- Logo storage uses the existing `portfolio-media` bucket (`branding/` prefix) and `portfolio_profile.site_copy['branding.logoPath']` JSON value. No new database table or column required.
- Ordinary profile saves do **not** modify `site_copy`. When the logo changes, Studio merges the latest settings before saving, preserving all homepage content and theme keys.
- Updated shared stylesheet manifest and asset fingerprints; preserved all existing publishing, admin sign-in, project, and AI code.

## Owner instructions

1. Deploy the V42 package.
2. Open `/owner.html`, sign in, choose **Identity & Contact**.
3. Select **Website logo** image (best results: square transparent PNG, up to 2 MB).
4. Press **Save Profile**. Confirm the saved logo on the public homepage or case-study page.
5. To remove an uploaded logo, tick **Use initials instead** and save again.

Only the authenticated owner can upload and save via the existing Supabase policy. Logo visibility requires the existing media bucket to remain publicly readable, just like the published profile image.

## Verification

- `npm run build` / `npm run check`: **92 of 92 automated tests passed**.
- Standalone browser-rendered layout review at 320, 390, 900, and 1440px for public header and Studio form (simulated profile, synthetic test logo): no horizontal overflow; navigation backing transparent; custom logo displayed.
- Unit checks cover custom-logo fallback on image error, correct favicon reset, allowed storage path validation, markup on all public pages, and existing save handler linkage.

**Not verified:** live authenticated upload to production Supabase, storage RLS, real-world image file performance, or production deployment. No published records were changed during development.
