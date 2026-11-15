# Portfolio V35 — Public homepage and Portfolio Studio clarity

**Baseline:** Portfolio V34 source release, 15 November 2026.

## Public website
- Kept the authored hero heading and the existing button labels/palette system. Added an incomplete-override guard so an inherited hero introduction such as “My work spans.” falls back to complete, published-biography-derived text without editing database records.
- The hero paragraph can grow naturally at all tested widths; restrained the profile-card ambient treatments, motion affordance and AI launcher's shadow without creating new animations.
- Preserved the portrait and dynamic name/title/location. Added a secondary profile-card fact only when a published bio actually supports it (Zen Analytics Hub teaching role, otherwise documented semantic-model/DAX focus); made image alt text use the published name and preserved cover cropping.
- Kept all project records and the six-project preview with Show all, category filters and search. Preserved the V34 consolidated interaction and primary View case study action.
- Standardized link labels to “View case study”, “View report” and “Open live project”; normalized basic tool-name spelling only in display. Removed the previous silent wording rewrites of published summaries.
- Kept the existing contact form, direct email/contact links, and accurate collaboration description.

## Portfolio Studio
- Sidebar now has a visible, stationary search and independently scrollable destination list on desktop; its mobile navigation is compact and scrollable. Active section retains a visible left-edge indicator and focus outlines.
- Homepage editor now clearly labels the optional override, previews the **effective currently published introduction**, identifies whether it is an override or derived from Public Profile, and offers an explicit “Use this wording” draft action. Empty stays empty and preserves the existing fallback behavior.
- Split save scopes are explained next to each button. Homepage and quick-stat forms show unsaved/saving/up-to-date text. Success messages say changes are written to the public database; all backend update queries and publishing semantics remain unchanged.
- Fixed premature clearing of unsaved state when the homepage Save button is submitted but fails. Added verified-success cleanup for other Studio forms so they do not remain incorrectly marked dirty after successful saves.
- Warns before changing dashboard sections with unsaved edits, before closing/reloading, and before signing out; no warning when no unsaved edits exist.
- Public-feed audit now distinguishes session problems from visitor data visibility, reports the likely public impact, provides a related-editor action and recheck, and retains technical details in a collapsible disclosure. Audit remains read-only.
- Mobile save areas wrap more naturally and inputs maintain visible keyboard-focus indicators.

## Validation performed
- `npm run build` — passed.
- `npm run check` — **60/60 automated tests passed**.
- Public browser simulation with published-record mocks at 1440, 900, and 390px — hero fits, project preview, links, filters/search, normal/hover/focus/touch behavior, mobile menu, theme toggle and reduced motion verified; 18 palette-mode combinations sampled.
- Owner browser simulation at 1440, 900, and 390px — editor blank-state explanation, effective intro, copy-to-draft, prevent/cancel unsaved tab navigation, failed save retaining dirty state, successful homepage and stats saves clearing the correct dirty state, distinct authentication/audit permission errors, and responsive nav scroller verified. No JavaScript page errors in these runs.

## Limits and things left unchanged
- **Not deployed.** Neither live Vercel site nor production database was modified by these changes.
- The real Portfolio Studio requires the owner's credentials, which were not available here. Browser checks use mocked profile/project records and simulated success/failure replies, not real authentication or live writes.
- The public site returned a different hero headline at inspection than the V34 source. V35 deliberately preserves the source's published-data pathways rather than overwriting that live content.
- Education, certifications, years of experience, clients, metrics, projects, project descriptions and unverified outcomes have not been expanded, invented or removed.
- Actual outbound contact email delivery, external URLs' destinations and the production database's RLS configuration require production access to validate; code contracts and link generation were checked.

## Publishing
- Deploy the **whole `site/` build output** to the same Vercel project, or deploy the repository root so Vercel runs the build step. Keep the existing deployment environment variables. Do not run schema migration scripts unless the live database is missing a feature that requires them. Refresh the public site after deployment and use Studio's **Check public feeds** to compare saved records with anonymous visibility.
