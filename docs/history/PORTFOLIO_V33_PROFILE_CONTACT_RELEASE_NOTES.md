# Portfolio V33 — Profile Experience & Contact Form Refinement

Built on **Portfolio V32**; retains the V31 application's publishing, API, authentication, project gallery and all nine theme palettes.

## Experience display

- Home quick stat continues to use `runningDisplay()` (e.g., **1 year+**).
- Professional Profile now uses `professionalDisplay()` for a deliberately different, editorial description of the same verified period (e.g., **Over 1 year**), with a concise **Since September 2025 · ongoing** caption.
- Both are calculated from the **same `experience_start_date`**, not manually entered/estimated values. Exact anniversary dates use **1 year** on Home and **1 full year** on Professional Profile; missing or invalid dates retain safe historical fallbacks.
- No database change required. To correct an inaccurate *start date*, use the existing owner/admin profile editor.

## Contact section

- Removed the enclosing dark/black panel **background and border** below the direct-email contact card, plus its old shadow, pseudo-overlays and visual frame.
- Upgraded the contact experience to an open editorial two-column section with a three-step project brief guide and refined typography.
- Added a styled heading inside the form, elevated palette-aware fields, hover/focus treatments and a premium send button.
- The form does **not** use a solid black boxed background or an outer border; the fields use existing theme tokens in both light and dark modes.
- Mobile: single-column layout; three guidance steps stack vertically; button becomes full width.
- All original contact form element IDs, field names, validation, API submission, CAPTCHA and email-app fallback remain intact.

## Build and validation

- `npm run build` passed (including CSS bundling, versioned local assets, runtime syntax/config checks, public/site sync).
- **46 tests passed**, including 4 new regression tests for date consistency, anniversary boundary conditions, contact contract and theme-aware CSS.
- Local Chromium navigation/screenshot did not complete in this environment; **live browser visual validation and live email delivery remain unverified**. Perform a staging preview before publishing.

## Editable source

- `public/experience-years.js` — profile display label logic.
- `public/index.html` — enquiry copy and form header/brief.
- `styles/shared/portfolio-v33-profile-contact.css` — final, theme-neutral visual rules. Listed last in `styles/manifest.json` so the redesign supersedes older presentation declarations.
- `scripts/test-v33-profile-contact.mjs` — regression tests.

To deploy, run `npm run build` and follow the project's existing Vercel/Netlify setup. Serverless functions and environment variables are unchanged.
