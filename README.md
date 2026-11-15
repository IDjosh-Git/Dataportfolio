> **Latest release: Portfolio V38.** See [`PORTFOLIO_V38_AI_WELCOME_AND_COMPOSER_RELEASE_NOTES.md`](PORTFOLIO_V38_AI_WELCOME_AND_COMPOSER_RELEASE_NOTES.md) for the shorter floating welcome, removed floating suggestions, and 90/10 horizontal AI composers.

> **Latest release: Portfolio V37.** See [`PORTFOLIO_V37_EDITABLE_PROFILE_AI_COMPOSERS_RELEASE_NOTES.md`](PORTFOLIO_V37_EDITABLE_PROFILE_AI_COMPOSERS_RELEASE_NOTES.md) for the profile-card editor, shorter Studio guidance, and responsive one-column AI text entry.

> Latest refinement: **Portfolio V36**. See [`PORTFOLIO_V36_AI_PANEL_RELEASE_NOTES.md`](PORTFOLIO_V36_AI_PANEL_RELEASE_NOTES.md) for full-screen mobile AI chat, keyboard-safe composer and status indicators.

> Latest refinement: **Portfolio V35**. See [`PORTFOLIO_V35_PUBLIC_STUDIO_CLARITY_RELEASE_NOTES.md`](PORTFOLIO_V35_PUBLIC_STUDIO_CLARITY_RELEASE_NOTES.md) for changes, validation, and limits.

# Portfolio V34 — clarity, scannability and interaction refinement

This package is based on **Portfolio V33**, preserving its design system, nine palettes, light/dark modes, professional profile and borderless contact form. It has not been deployed to the live website.

## Build and deploy

Run `npm run build` from the root. Vercel serves `public/`; Netlify serves the generated `site/` mirror. Static assets are versioned by hash. Use the existing environment variables and deployment settings from `.env.example`; this release does not change any database tables.

## What changed

- The hero now uses a full, concise sentence from the published Professional Bio. The Admin site's explicit hero subtitle remains the highest-priority override. A plain-language analytics fallback is used when no safe, complete excerpt is available; it does not invent credentials or accomplishments.
- The hero experience stat says **Since YYYY**, computed from the same Admin-managed `experience_start_date` used in Professional Profile. If the precise date is missing, an explicitly published year can be displayed without inventing a number of completed years.
- The project gallery opens with six projects. **Show all projects** expands the collection. Category filters and keyword search operate over **all** published projects, not only the initial six.
- Each project card has **View case study** as its one full-width primary action; available report and external links are quieter secondary links. When no image is available, the artwork slot uses a minimal `Project overview` label rather than repeating the title.
- 48 older competing project hover-selector branches were retired from source CSS. The active gallery sheet owns one subtle 3px lift and 1.012 image zoom for hover-capable pointers, plus a matching keyboard-focus treatment. Action text/buttons do not shift. Hidden cards are now truly hidden despite historical `!important` grid rules.
- Hero decoration is quieter, with no portrait shimmer/float; the motion toggle is retained. The fixed AI launcher becomes a compact accessible icon on mobile and the footer reserves room for it. Reduced-motion preferences are respected.

## Change only source files

Page styles live in `styles/pages/`; maintained shared layers in `styles/shared/` are listed in `styles/manifest.json`. Run the build rather than editing the generated CSS in `public/` or `site/`.

## Verification

`npm run build` passes, including **52 automated tests**. Browser document-rendering and interaction checks were exercised at 1440px, 900px and 390px, in reduced-motion mode and across all 18 light/dark palette combinations. Those checks use mocked published profile/projects to avoid reliance on live database access. Direct browser navigation to the local deployment URL is blocked in the testing environment, so live hosting/API delivery remains unverified. Run `python scripts/visual_v34.py` in an environment with Playwright and Chromium to repeat the browser-rendering checks; it uses an in-memory document harness, not production credentials.
