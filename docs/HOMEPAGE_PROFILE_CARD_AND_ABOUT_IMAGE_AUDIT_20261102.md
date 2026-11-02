# Homepage Profile Card & About Me Image — Update Audit

Date: 2 November 2026
Baseline: Idowu_Joshua_Portfolio_Live_Loading_Experience_20261102.zip

## Requested changes

### 1. Homepage card editing in owner admin

Added an optional **Homepage profile card** editor under **Admin → Homepage editor**:

- Homepage card name (defaults to Public Profile name)
- Homepage professional title (defaults to Public Profile title)
- Location badge (defaults to `Based in [saved location]`)
- Upper eyebrow label
- About Me link label
- Portrait fallback caption
- Small photo watermark

All fields save to `portfolio_profile.site_copy` using the existing authenticated owner-only save flow, with optimistic-concurrency checking and confirmation of the returned values. No database migration is needed because `site_copy` already exists.

Empty optional overrides are deleted from the JSON object so the canonical profile fields / original labels remain the fallback. The header, About identity and metadata are not changed by homepage-only overrides. The **Change profile photo** shortcut opens the existing **Public Profile** picture uploader, preventing a duplicate upload path.

The Homepage draft preview displays name, professional title, location and CTA label before publishing.

### 2. About Me image

Removed the old 15px top-and-side padding within `#about .about-portrait-image`. The image now uses an edge-to-edge `object-fit: cover`, positioned at `center 22%`, with the containing card continuing to clip overflow. `cover` may crop part of an image if its aspect ratio differs from the media card; it avoids unwanted blank strips and padding.

### 3. Styling and source organization

- Updated the maintained source modules (`styles/modules/public-pages-refined-2026.css`, `styles/modules/owner-homepage-editor.css`) rather than stacking new override files.
- Regenerated deployed CSS bundles and synchronized `public/` and `site/` during `npm run build`.
- Added `scripts/test-home-profile-card-editor.mjs` to the homepage regression suite.
- Preserved the existing authentication, public UI, themes, profile photo storage, project editor, AI, YouTube and other pages.

## Checks completed

- Full `npm run build` and the project's existing automated tests: PASS.
- Four new regression tests (schema, public fallback rendering, save merge and About image CSS): PASS.
- Isolated Chromium layout checks for About portrait and admin editor: PASS (390px and 1280px, light and dark fixtures, 8 checks).
- Chromium owner editing flow with mocked Supabase `getUser`, read and update operations: PASS; preview, update and preservation of the canonical name verified.
- ZIP integrity and synchronized public/site files: PASS.

## Remaining production verification

Production Supabase authentication, live writes, profile-image cropping using the actual uploaded portrait, and physical-device results still need verification in staging. No actual database content was changed during the audit.
