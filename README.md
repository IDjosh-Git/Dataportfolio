## V24 — Premium theme consistency, project cards and project inquiry (13 November 2026)

- One authoritative presentation module is compiled at the end of the existing five page-specific bundles: `styles/modules/portfolio-v24-premium-system.css`.
- All nine selectable palettes are supported in both light and dark modes, including readable sign-in fields, button contrast, links and focus states.
- Every project card, featured project and supported showcase runway now places its media **above** its description and actions; dashboard images remain fully visible.
- The **Tell me about your project** contact area has a guided brief and responsive premium form layout.
- `npm run build` and `npm run check:v24` verify the source; see `docs/PORTFOLIO_V24_PREMIUM_THEME_CARD_INQUIRY_20261113.md` for scope, compatibility notes and browser checks still required.

## V22 — Homepage portrait fills its frame (9 November 2026)

- The published homepage profile photo now uses `object-fit: cover` and occupies 100% of the portrait frame; V21 top/bottom insets and letterboxing were removed.
- The crop is horizontally centered with a slightly elevated (`center 30%`) focal point to favor faces while the photo covers the frame.
- The V20 compact card dimensions, profile metadata, all nine palette themes, and light/dark modes are retained.
- No profile database fields or admin publishing paths were changed; the same uploaded picture remains the source of truth.
- `npm run check:v22` validates the source module and deployment bundles. Additional Chromium computed-layout checks confirm no image/frame gaps at desktop, tablet, and mobile sizes in both modes for all nine themes.

## V18 · Galactic Pulse + Alpine Dusk (9 November 2026)

Two screenshot-reference palettes have been added to **Admin → Website theme**.
Galactic Pulse uses Deep Space / Teal / Plasma Pink / Moon Dust; Alpine Dusk uses
white / lavender / indigo / peach and Raleway. Both have Light and Dark variants
and publish Dark by default when chosen. No existing theme has been changed.

See [V18 implementation & deployment notes](docs/PORTFOLIO_V18_TWO_REFERENCE_THEMES.md).
The `portfolio-reference-palettes-v18.sql` migration has been applied to the
connected Supabase project; theme selection remains unchanged until you choose
one in the Studio. Run `npm run build` to regenerate `site/` before deployment.

---

> **V17 — ExamHeist reference theme refinement (9 November 2026):** The existing Mint Circuit theme is substantially restyled to match ExamHeist’s crisp white/emerald interface: quiet near-white canvas, white cards, hairline gray borders, charcoal typography, solid emerald CTAs, restrained hover and entry motion, coordinated admin/public pages, and light-first selection. The compact 3D loader remains. This is an original visual adaptation, not a reproduction of ExamHeist assets or source code. See `docs/PORTFOLIO_V17_EXAMHEIST_VISUAL_REFERENCE.md`. No production deployment or live theme selection has been performed.

> **V16 — Mint Circuit theme and simple 3D motion loader (9 November 2026):** Adds a sixth original, ExamHeist-inspired color theme to the admin's published Website theme controls, with coordinated light/dark styling for both public and private pages. Replaces the old large glass-card loader on five entry pages with a compact CSS 3D cube, orbit and progress sweep, with reduced-motion and failure-safe behavior. The connected Supabase CHECK constraint has been safely extended to permit `mint` without changing the active theme. No live hosting deployment was performed. See `docs/PORTFOLIO_V16_MINT_CIRCUIT_AND_3D_LOADER.md`.

> **V15 canonical publishing title repair (9 November 2026):** Eliminates the public homepage's `professional_title.split("|").slice(0, 2)` truncation. Profile > Professional title is the single authoritative source across homepage, About, footer, Q&A and case study identity. Removes conflicting homepage title editing, dynamically reads the public owner's identity, and verifies exact read-back after saving. The active production V14 deployment still requires a new Git/Vercel deployment for the permanent code fix. See `docs/PORTFOLIO_V15_CANONICAL_TITLE_AUDIT.md`.

> **V14 publishing & AI formatting release (9 November 2026):** Fixed owner edits that were not reliably reflected in public hero, skills, services, projects, case studies, media and videos; added fresh revalidation and an owner publishing integrity panel that compares complete public API payloads against owner records; corrected floating AI response formatting. Deploy the entire V14 package for these fixes. Database permissions were verified, with no new V14 schema changes. See `docs/PORTFOLIO_V14_PUBLICATION_AI_AUDIT_20261109.md` for the complete test matrix, deployment verification steps and limitations.

> **Reviews database repair (9 November 2026):** In the connected Supabase project, the `project_reviews` table had owner-only RLS policies but was missing authenticated SELECT and moderation grants. The permissions were repaired directly without changing stored reviews. An idempotent, RLS-guarded SQL repair is included as `portfolio-review-permissions-fix-20261109.sql`. The owner Reviews tab now reports permission, session and connectivity issues more clearly. No redeployment is necessary for the live database permission repair; a redeployment is needed only to get the improved admin diagnostics.

> **Latest visual release (9 November 2026):** Unified Premium V12 for public and owner pages, soft project-card borders, local vector iconography and click-to-play YouTube dialogs. See `docs/PREMIUM_PORTFOLIO_V12_20261109.md`.

# Idowu Joshua — Portfolio & Owner Studio

**Release:** 13 November 2026 — V24 unified premium project layout, contact experience and contrast across all themes.

This is the updated source for the existing portfolio. It preserves the current Supabase project, existing published content and authentication rules. It does **not** contain administrator credentials, test passwords or production database records.

## Run and deploy

- Install Node.js 20+ (22 recommended). No third-party npm dependencies are required to build the CSS bundles or run the source checks.
- Run `npm run build` to compile CSS, version assets, mirror `public/` to `site/`, and run regression checks.
- **Vercel:** use the repository root with Framework Preset **Other** and output directory `public/`.
- **Netlify:** use `netlify.toml`, which publishes the generated `site/` mirror and `netlify/functions/`.
- Open the owner dashboard at `/owner.html` (or the `/admin/` redirect). Only the configured owner account should have update permissions in Supabase RLS.
- Set private API keys only in hosting environment variables. `.env.example` documents optional settings.

## Editing ownership (no competing controls)

| Admin area | Updates |
| --- | --- |
| Profile | Name, title, portrait, profile bio, contact details and experience start date |
| About Me | About title, intro, extended biography, services and detail cards |
| Homepage editor | Hero headline, intro override, main action labels and featured project |
| Homepage quick stats | Three displayed homepage metrics; experience value is derived from Profile |
| Section text | Other public section headings, navigation labels and microcopy only |
| Skills | Ordered skills, descriptions and categories |
| Project editor | New projects and edits to existing project IDs; uploads, visibility, case-study copy and optional verified testimonial |
| Manage projects | Select existing projects for editing or delete confirmed records |
| Visitor Reviews | Moderate real visitor feedback; no manual rating override in Project editor |
| YouTube videos | Channel URL and individually managed videos; duplicate video URLs are checked |
| Settings | Connection status, theme controls and manual workspace refresh |

**Project management safety:** Create, update and delete check returned database rows; failed uploads attempt to clean up newly uploaded files. Storage cleanup failures are warnings, not proof of a database rollback.

## Structure

| Directory | Purpose |
| --- | --- |
| `public/` | Canonical deployable frontend; Vercel output |
| `site/` | Generated mirror for Netlify (do not edit manually) |
| `styles/modules/` | Maintained CSS source, in ordered bundles declared in `styles/manifest.json` |
| `scripts/` | Build, audits and regression checks |
| `api/`, `lib/` | Vercel API routes and shared logic |
| `netlify/` | Netlify functions |
| `docs/` | Current release documentation and editing audit |
| `portfolio-*.sql` | Existing **additive** database migrations, retained for deployments missing those columns |

Three superseded admin-only CSS modules and four unreferenced image assets have been removed. Historic release notes, browser previews and generated audit logs are intentionally not included in this distribution.

## Verify

- `npm run build` — all static and regression checks.
- `python scripts/audit-assets.py` — local asset reference check (requires BeautifulSoup).
- `python scripts/browser-admin-audit.py` — optional Chromium/Playwright test with synthetic records; **never contacts your actual Supabase records**. It tests 11 tab views across five palettes, light/dark and 360/768/1280px widths, plus synthetic profile/project edit flows.

See `docs/ADMIN_EDITOR_AND_PACKAGING_AUDIT_20261102.md` for details and remaining production verification requirements. Live sign-in, storage permissions, review moderation and actual deployment must be verified in an authorized staging environment.

## 2 November 2026 — YouTube gallery refinement

The YouTube gallery uses one maintained `styles/modules/youtube-gallery-refined-2026.css` style layer, with accessible 16:9 video cards, CSS-based grid/filmstrip, theme-aware colors, and click-to-load privacy-aware playback. Previous duplicate gallery CSS layers and runtime masonry/tilt code are retired.

Run `npm run build` for all project checks and `python scripts/browser-device-gallery-audit.py` for an offline synthetic Chromium responsive audit (requires Playwright and Chromium). See `docs/YOUTUBE_GALLERY_AND_RESPONSIVENESS_AUDIT_20261102.md`.

## Skills Studio refresh — 2 November 2026

The public Tools & Capabilities section and the owner **Skills & descriptions** editor now use the shared `public/skills-taxonomy.js` vocabulary and a single final visual module (`styles/modules/skills-studio-2026.css`). Skills retain their stored name, description, category, optional proficiency/icon key and display order. Preset categories receive distinct gradients that blend with the five active palettes and light/dark modes. Unknown saved categories remain editable and receive a deterministic gradient. New skills appear publicly after an authorized, confirmed Supabase write.

Run `npm run build` to rebuild, version, synchronize and test both deployment folders. Run `npm run check:skills` for the new regression tests. See `docs/SKILLS_STUDIO_AUDIT_20261102.md` for verification and live-service limitations.

### AI answer formatting maintenance (2 November 2026)

The public chatbot and the Q&A page share `public/portfolio-ai-format.js`, a safe DOM-based Markdown-subset formatter. Adjust this shared renderer rather than introducing separate chat/Q&A string replacements; typography lives in `styles/modules/ai-response-readability-2026.css`. The offline browser regression is `python scripts/browser-ai-answer-audit.py` (requires Playwright and Chromium). See `docs/AI_RESPONSE_FORMATTING_AUDIT_20261102.md` for the verified scope and staging limitations.


## About Me detail-card polish — 2 November 2026

The nine editable, public About Me detail cards now render as compact, independently expandable columns with aligned headings, accessible chevrons, theme-aware styling and mobile stacking. Their content is still sourced from `profile.about_sections`; no database changes are required. Run `npm run check:about` or `npm run build` for regression coverage. Details: `docs/ABOUT_ME_CARDS_AUDIT_20261102.md`.


## Owner sign-in and published website appearance (2 November 2026)

- The secure `owner.html` sign-in is redesigned with a responsive split layout, clear password recovery, keyboard focus and a palette-driven gradient. Existing Supabase credentials and owner authorization are unchanged.
- Once signed in, **Website theme** is clearly visible in the admin header. The five palette choices update the existing `public.portfolio_profile.active_palette` setting and become the default on other devices after a confirmed, owner-authorized Supabase update.
- The admin header **Dark / Light** default saves in the existing `portfolio_profile.site_copy` settings, under `appearance.mode`. **No new SQL migration is required**. The website bootstrap reads the saved JSON setting on every public page.
- A visitor who has explicitly toggled light/dark on their device retains that personal override. New devices use the owner's published default. This is the distinction between a **site default** and a forced lock; visitors retain their accessibility choice. An owner selecting the shared default also clears the owner browser's local mode override to preview what visitors will see.
- The changes do not become active in production until the ZIP is deployed. No production database was modified during this offline release.
- Test with `npm run build`, `npm run check:appearance` and `python scripts/browser-auth-theme-audit.py` (the latter uses synthetic/mock data only).


## Footer and project-image spacing refinement — 2 November 2026

The public footer now uses a single palette-responsive gradient behind transparent text columns (without the previous content-area overlay). The Owner Portal remains a distinct gradient action card. Project-gallery cover images now fill their media area with zero inherited padding; fallback title insets are smaller. `npm run build` includes a regression test, and the offline fixture audit covers five palettes, both modes, and 360/768/1280px widths. See `docs/FOOTER_PROJECT_CARD_SPACING_AUDIT_20261102.md`.


## Site loading experience (2 November 2026)
The five main pages now share a lightweight IJ-branded, theme-responsive entrance.
Its display is non-interactive (`pointer-events: none`) and it fades at DOM readiness,
without waiting for Supabase, external images, fonts, or other network services.
The new code is in `public/portfolio-motion.js` and
`styles/modules/experience-finish-2026.css`. See
`docs/SITE_LOADING_EXPERIENCE_AUDIT_20261102.md` for tests and limitations.


### Website appearance (no additional SQL required)
The admin header is the single place to publish a palette and a Light/Dark default.
Palettes are saved in `portfolio_profile.active_palette`; display mode is saved in the
existing `portfolio_profile.site_copy['appearance.mode']` JSON object. Do not run
`portfolio-global-appearance-upgrade.sql` for this release. This retains the existing
Supabase owner-update RLS policy. New visitors and visitors without an explicit device
preference see the published default; a visitor's intentional local mode override stays
local. You must deploy the updated `public/site-palette-bootstrap.js` to all pages.

## 2 November 2026: Website mode toggle fix

The Website Dark/Light switch in Admin now responds immediately: the highlight, sun/moon state, and local preview update on click; publishing to Supabase happens asynchronously. Repeated rapid changes are serialized, and failed publishing restores the last confirmed mode. See `docs/WEBSITE_MODE_TOGGLE_RESPONSE_FIX_20261102.md`. No SQL migration required.

## 6 November 2026 — Kinetic homepage motion (V11)

The homepage now includes subtle animated palette gradients, a floating portrait card with mouse tilt, interactive metric highlights, and a **Motion on / Motion paused** control. Animations are paused when the page is offscreen or in a background tab, and disabled under reduced-motion preferences. All existing owner editing controls, profile image behavior, palettes, and responsive layouts are retained. See `docs/HOMEPAGE_KINETIC_V11_20261106.md`.


## V19 — Monochrome (neutral grayscale, 9th theme)

The V19 release preserves all eight prior palettes and adds **Monochrome** as a true dual-mode option.
Its Light scale is `#FFFFFF, #FAFAFA, #F5F5F5, #E5E5E5, #D4D4D4, #A3A3A3, #737373, #525252, #404040, #262626, #171717, #0A0A0A`;
its Dark scale reverses from `#000000` through `#0A0A0A, #171717, #262626, #373737, #525252, #8A8A8A, #A3A3A3, #D4D4D4, #E5E5E5, #F5F5F5, #FAFAFA`.
High-contrast reading text, neutral panels, icon, AI launcher, card shadows, fields, tabs, and 3D loader are coordinated. Selecting Monochrome does not force an owner Light or Dark setting.

**Publishing:** After deploying the source, choose **Website theme → Monochrome** in Portfolio Studio. The database constraint must allow the new value; `portfolio-monochrome-theme-v19.sql` contains the safe check-constraint addition. The existing selection is preserved until the owner changes it. Use `npm run build` to check all routes and `npm run check:v19` for the dedicated regression suite.


## V20 — A more compact homepage profile card

The public homepage profile card is slightly shorter without removing content or changing the theme selection. The portrait display height was reduced from a maximum of **305px to 270px** on desktop, **260px to 235px** on tablet, and **214px to 195px** on mobile. The avatar and internal card spacing were adjusted proportionally to keep the design balanced.

CSS source: `styles/modules/responsive-layout-final.css`. Bundled CSS is already updated in both `public/` and `site/`. No Supabase migration or data edit is necessary.

Verification: `npm run check:v20`; the existing full `npm run check` suite is retained. Production deployment is not part of this package.


## V21 — A contained, centered homepage profile photo

The published portrait on the homepage now fits **entirely inside** the actual `.profile-portrait-media` frame, with deliberate top and bottom space. It no longer grows taller than the portrait panel or clips the top/bottom of an uploaded image. The change works on desktop, tablet, and mobile, preserves the compact card from V20, and uses the existing nine theme palettes (both Light and Dark).

- Source: `styles/modules/homepage-photo-contain-v21.css`, included as the final home CSS module.
- Fixed the **actual V4 portrait container**, rather than the retired `.photo` element targeted by older CSS.
- The image uses an absolutely bounded inset, `object-fit: contain`, centered alignment, and mobile-specific margins; no image data or Supabase profile field changes.
- The portrait fallback respects `[hidden]`; all text, hover effects, and publishing controls remain unchanged.
- Verification: `npm run check:v21` plus the full `npm run build`; local Chromium smoke checks can be performed with a mocked portrait, without requiring live user data.

**Deployment:** Upload/push V21 to the current Vercel project to make this CSS change live. This package is source-only; production has not been redeployed.
