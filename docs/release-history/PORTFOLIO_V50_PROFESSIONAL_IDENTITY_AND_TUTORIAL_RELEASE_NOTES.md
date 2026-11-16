# Portfolio V50 — Professional Identity, Certifications & Featured Tutorial

## Changes delivered

- **Spotlight:** Stable first-published fallback; optional pinned featured project or explicit weekly rotation in Portfolio Studio; show/hide switch; no distracting countdown. A project outcome appears only when the structured case-study `impact_verified` flag has been confirmed by the owner. Existing cover and project links remain.
- **About Me:** Preserves full editable biography, expand/collapse and portrait while introducing a short approach/value highlight from existing published profile content. Skills and Services continue to have their own sections.
- **Professional Profile:** New expandable credentials display (three featured items initially, with remaining visible behind View all). Certifications show title, issuer, optional issue/expiry dates, optional official verification URL, and optional badge. Old single-certification field remains a compatibility fallback for existing profiles.
- **Portfolio Studio:** Independent Certifications Manager in the Public Profile section. Add, edit, reorder, remove, hide, feature and optionally upload a credential badge. Owner access and optimistic `updated_at` checks protect saves; existing `site_copy` settings are merged, not replaced. No independent credential table or new Supabase migration is needed. Current editor permits up to 100 saved entries and badge images up to 2 MB per entry.
- **Tools & Capabilities:** Split technical tools from professional capabilities, with Studio fields for classification, description, visibility and an optional related-project search term. Clicking an entry uses the existing project search, not a duplicate gallery.
- **Featured Tutorial:** Corrected the restrictive 1120px maximum width in the V47 shared stylesheet. The cinematic featured video now fills the content stage, with the existing responsive tutorial gallery underneath and no dead right-hand column.
- **Design:** Mobile Studio and public layouts verified at 320, 390, 768, 900 and 1440px (context-specific). Uses existing theme tokens, preserving all nine palettes, light/dark choices and accessibility controls.

## Compatibility and validation

- All **137** automated Node tests passed, including seven new V50 regressions.
- Browser tests verified owner credential addition, editing, ordering, mock Supabase save and preservation of unrelated site settings; public tools/capabilities, clickable project filtering, certification expansion, owner-confirmed impact and video width; no horizontal overflow was observed.
- V49.2 Gemini draft creation and its private Supabase upload path are preserved; V48 case-study migration and V49.1 private-input bucket migration remain prerequisites for those respective features.
- V50 itself introduces no schema migration and does not change published projects or invent profile credentials.
- The contents are a **source release**; they have not been deployed to Vercel nor tested against live production authentication/database credentials.

## Deploy

Push the contents of this package to the **existing** `IDjosh-Git/Dataportfolio` repository's deployment branch and let the existing `dataportfolio` Vercel project build it using `npm run build`. Do not create a second Vercel project. Existing `GEMINI_API_KEY`, `STUDIO_OWNER_EMAIL`, `STUDIO_OWNER_USER_ID`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY` settings should be preserved; no new key is required for V50.

After deployment, verify Spotlight visibility/selection, About Me edits, Studio certifications saving and badge upload, tool/capability links, and the featured YouTube tutorial with actual published content.
