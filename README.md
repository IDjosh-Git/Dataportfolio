# Idowu Joshua — Portfolio & Owner Studio

**Release:** 2 November 2026 — admin audit and interface consolidation.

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
