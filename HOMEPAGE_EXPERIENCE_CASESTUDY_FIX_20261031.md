# Homepage / experience / case-study data-flow fix

## Verified root causes

1. `portfolio_profile.experience_start_date` exists and contains `2025-01-01` (read-only check October 31, 2026). The original public experience projection only ran with the initial profile fetch and its fallback could remain visible when a browser tab returned after an admin save. A previously deployed version can also lack the newest experience code. The new fetch is uncached, timeout-bounded, and retried on return/focus. The existing `PortfolioExperience` calculation renders completed anniversaries from the exact saved field.
2. Homepage text was split between `site_copy`, hardcoded fallback markup, a giant collapsible Website Content form, and an overview-only homepage-stats form. There was no unified Homepage editor or selected-project control. A dedicated owner-only Homepage tab now edits hero copy, CTA labels, stats, and project selection using the existing `portfolio_profile` record; other content retains the Website Content editor. A draft preview does not publish. The new form checks the owner session and the latest database record before writing, merging keys rather than replacing unrelated content; row `updated_at` is used for optimistic concurrency.
3. The admin overview's “Unavailable” was not a missing case study: it was an unconfigured **case study views analytics** metric. The public Spotlight used deterministic weekly selection but the admin overview did not show it. Both now use `PortfolioFeatureSelection.resolve`. The overview shows a valid published project, the mode (`weekly` or `manual`), published status, and a working case-study link. Missing or unpublished pinned projects are flagged with instructions. View-count analytics remain explicitly unconfigured (no invented zero).

## Data model and privacy

No schema migration is required. Existing `portfolio_profile.site_copy` keys are used, including optional `homepage.featuredProjectId`. An empty ID preserves the weekly rotation. Existing `homepage_stats` continue to use their established editor and storage field. The owner profile's `experience_start_date` is not modified. Supabase authentication and RLS remain unchanged. No production write or simulated owner login on production was performed.

## Files changed / added

- `public/index.html`: explicit uncached public-profile reload, experience projection on refreshed profile, shared featured-project resolution and second CTA editable binding.
- `public/owner.html`: new Homepage tab and featured-case-study overview; moved the existing quick-stats form into the Homepage tab; read-only experience preview and confirmed saved date.
- `public/owner-homepage-editor.js` / `.css`: authenticated owner editing, save/read validation, optional pinned project selection, preview, conflicts, error/empty states.
- `public/portfolio-feature-selection.js`: shared deterministic weekly/manual selection, published-only filtering, missing/unpublished detection.
- `public/owner-experience-preview.js`: read-only completed-years preview matching public calculation.
- `public/site-headings.js`, `public/owner-headings.js`: editable contact CTA and merging latest site_copy so Website Content saves do not overwrite featured-project settings.
- `public/admin-experience.js`, `public/owner-homepage-stats.js`: admin search hint and preservation of stat inputs during connection failure.
- `scripts/check-theme.mjs`, `scripts/test-homepage-flow.mjs`, `package.json`: automatic regression and build checks.
- `site/` mirrors `public/` for the deployment process.

## Verification and limits

- `npm run build`: passed all existing checks, navigation tests, AI tests, review tests, 70 contrast checks, and six new homepage-flow tests.
- Browser (in-memory, using the site's HTML/CSS, with production network disabled): 60 of 60 viewport/layout combinations passed (home + owner; five themes; two modes; widths 320, 768, 1440px). No horizontal overflow.
- Browser UI flows with **synthetic** in-memory owner data: loaded homepage settings, previewed an unpublished draft, confirmed preview made no data mutation, saved an edited headline and pinned existing synthetic project, then verified overview status/title reflected the selection. Passed.
- Experience calculation browser simulation: `2025-01-01` projects to **1 completed year** on October 31, 2026. Existing automated boundary and leap-day tests also passed.
- Supabase production queried **read-only** to verify the already-saved date, existing homepage stats, and public schema; **no live content was edited during verification**.
- Live production authenticated saves, cross-device refresh, and published deployment were not tested. Deploy this source, then verify with the actual owner session. Existing Vercel deployment may run older source until deployed.

## Owner verification after deployment

1. Log into `owner.html` and open **Profile**. Confirm the start date remains `2025-01-01` if correct; edit only if that is not the true start date. The read-only calculation should show **1 year** as of October 31, 2026. Do not confuse the independent text quick stat **Experience since: 2025** with calculated completed years.
2. Save Profile and open the homepage in a separate browser tab; refresh. The professional profile Experience card must match the saved date.
3. Open **Homepage editor**, inspect the existing hero and CTA values, preview draft changes, and save only intentional changes. Verify the public page after reload.
4. Pick an existing published project in **Featured case study**, save, and verify the Admin Overview and homepage spotlight point to the same case study. Select weekly rotation to restore automatic behavior.
