# Portfolio profile card and admin website theme layout fix

**Date:** 3 November 2026  
**Baseline:** Portfolio_Fast_Toggle_Fixed.zip

## Fixes

1. **Homepage profile card:** Fixed the CSS selector that inadvertently applied the 7px decorative-dot dimensions to the editable "THE PERSON BEHIND THE WORK" text. The eyebrow now flows normally above the profile name instead of collapsing vertically across it. Long labels wrap as text instead of breaking character by character.
2. **Admin website theme:** Raised the admin header's stacking level so the palette menu appears above workspace panels. On small screens, the entire Website theme card spans the first row of the two-column admin action grid; View Website and Sign Out are placed beneath it instead of compressing or obscuring the theme controls.
3. **Consistency:** Rebuilt fingerprinted CSS and synchronized the `public/` and `site/` directories. No authentication, publishing, palette persistence, database schema, or profile data was changed.

## Verification

- `npm run build`: **PASS**, including the existing project test suite and new regression checks.
- Isolated Chromium layout audit: **12/12 viewport/mode combinations pass** (320, 360, 390, 650, 820, 1280px; both dark and light). Checked that the profile eyebrow does not overlap the name, the admin theme card does not intersect action buttons, and the palette menu is reachable and layered over the workspace.
- Production sign-in and live Supabase writes were not exercised, as these changes are isolated to CSS/layout.

**Deployment:** Publish the complete generated site's content, using the rebuilt `site/` directory (or the `public/` directory according to existing hosting configuration) so fingerprinted style links match the updated CSS.
