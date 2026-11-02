# Idowu Joshua Portfolio — Admin Publishing & Website Theme Audit

**Release:** 2 November 2026  
**Baseline:** Idowu Joshua Portfolio — Home Profile Editor & About Image  
**Status:** Source changes completed, tested offline, not deployed. No production database, settings, or credentials were changed.

## Reported issue and root cause

The authenticated admin header's Dark and Light buttons attempted to write `portfolio_profile.active_theme_mode`. The live database was missing that optional column, so every click produced a message demanding `portfolio-global-appearance-upgrade.sql`. The existing `public/owner-palette.js` also contained two copies of the entire light/dark saving logic, one embedded in a palette error handler. A separate floating color-mode switch further conflicted with the administrator's single published-theme workflow.

## Fix

1. Consolidated the website appearance controller to exactly one palette writer and one light/dark writer.
2. Removed the floating Dark/Light button from the admin HTML and the now-unused floating placement CSS, retaining the five-color palette dropdown and Dark/Light buttons beside **Website theme**.
3. The palette continues to write `portfolio_profile.active_palette`, protected by the existing Supabase owner-update RLS policy.
4. Published display mode now writes the existing JSON object `portfolio_profile.site_copy['appearance.mode']`. The owner control reads fresh `site_copy`, merges the key, uses `updated_at` concurrency protection, verifies the returned value, and reports errors without false success messages. The change **does not require any new SQL migration or RLS alteration**.
5. The public `site-palette-bootstrap.js` now reads `active_palette` and `site_copy` in a single request on each page load, applying the published palette and mode. A deliberate visitor-specific light/dark preference still overrides only the default display mode on that visitor's device. Palettes are always site-wide.
6. The Admin Settings appearance shortcut now scrolls to and focuses the actual Website theme control instead of clicking a removed switch. The historical migration file remains only as optional legacy documentation and is explicitly marked not required.

## Editor-to-public audit

| Admin location | Stored data | Public effect | Offline audit |
|---|---|---|---|
| Profile | `portfolio_profile` identity, links, photo | Header, profile, contacts | Controller/binding verified |
| About Me | `portfolio_profile` story and sections | About Me content | Controller/binding verified |
| Homepage | `site_copy` hero, profile-card overrides, spotlight ID | Homepage text, portrait-card labels, selected spotlight | Controller/binding verified |
| Homepage statistics | `homepage_stats` | Displayed quick statistics | Controller/binding verified |
| Section text | `site_copy` content fields | Public headings and microcopy | Controller/binding verified |
| Skills | `skills`, descriptions and metadata | Skills/category cards | Controller/binding verified |
| Add/Edit Project | `portfolio_projects`, media storage | Project cards and case studies | Controller/binding verified |
| Manage Projects | `portfolio_projects` status/edit/delete | Published project gallery | Existing regression suite passed |
| Visitor Reviews | `project_reviews` | Case-study moderation and ratings | Controller/binding verified |
| YouTube | Channel setting and `portfolio_videos` | Public gallery | Controller/binding verified |
| Website theme | `active_palette` and `site_copy['appearance.mode']` | Public colors and Light/Dark default | Mocked save/rejection and cross-device bootstrap checks |
| Overview / System settings | Status, shortcuts and diagnostics | Management/navigation, not public content fields | Navigation/shortcut verified |

## Tests and limits

- `npm run build` runs the existing project build plus JS, navigation, config, theme, contrast, AI, admin, public, skills, About, YouTube, appearance, and loading tests: **passed**.
- New publishing-path suite: **11/11 assertions passed**, connecting nine editor forms, review moderation, and shared appearance to their public readers.
- Global appearance VM suite: **4/4 passed**, including no-migration fallback and individual display preferences.
- Mocked Chromium click/save checks: rendered Website controls on a 1280px desktop, tested palette save, Light-mode save that preserves unrelated Homepage and About keys, and rejected Dark-mode save leaving the prior value intact. **1 layout + 3 interactions passed** in the final browser run. An earlier 8-layout sweep passed before the final removal of stale CSS.
- The archived sources retain `public/` and the synchronized `site/` deployment copy; the ZIP was integrity-tested.

**Not verified:** actual production Supabase RLS permissions, live sign-in, live writes for every editor, dynamic public content refresh in the deployed site, or Safari/physical-device behavior. These require staging after deployment. A source audit alone cannot guarantee that a live database has all optional columns used by the About/Skills/Reviews editors. This release specifically removes the `active_theme_mode` column requirement for publishing light/dark defaults.

## After deployment

1. Deploy the complete ZIP, not a partial stylesheet, so the public bootstrap and admin controller remain in sync.
2. Sign in as the owner and choose a Website palette and Dark/Light default. Confirm the success message.
3. Open the public website on a new private browser/device to verify the published defaults.
4. Edit a harmless Homepage label and one other content field, then open the public site in a separate tab to confirm the real database writes and public reads.
5. If a real Supabase permission or schema error occurs, use its precise text to determine which existing policy/column needs attention; do not silently report a successful save.
