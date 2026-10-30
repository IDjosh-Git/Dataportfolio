# Site-wide cards & Q&A upgrade — 31 October 2026

## Source of truth

This release builds on the existing five-palette and independent light/dark system and the previous shared Supabase site-wide active palette. No backend/schema changes have been made.

## Changes

- Added `cards-system-2026.css` (semantic surface, border, hover/focus, radius, shadow tokens; applied to current project, service `.offer-item`, skill `.skill-industry-item`, YouTube `.cinema-tile__inside`, contact `.professional-contact-link`, case study, form, navigation and assistant components). No image filters or changes to chart previews.
- Retained the original five distinct homepage profile-card geometries and aligned their internal border token.
- Added a standalone public `/questions.html` route with accessible category filters, full-text search, 60 expandable questions and answers, state and empty-result feedback, and light/dark switching.
- Added `portfolio-qa.js` using the original 60 question prompts and a direct-answer library. User-specific statements use public profile and published-project data; when unavailable, they are qualified rather than invented. No credential claims were added.
- Connected the curated Q&A answers to the existing portfolio assistant fallback in `portfolio-chat.js` while retaining live AI behaviour and non-curated question handling.
- Added Q&A navigation from the homepage assistant section, footer, and mobile menu.
- Extended automated build assertions and JavaScript syntax checks. Public and site deployment directories are mirrored.

## Testing

- `npm run build` (JavaScript, config, palettes, 70 contrast-token checks, asset fingerprinting and mirror sync).
- Chromium, in-memory, 30 Q&A route screenshots/checks: five palettes × both modes × 390/768/1440px; category filters, search, accordion, clear and expand-all interactions.
- Chromium, in-memory, 30 homepage views: five palettes × both modes × 390/768/1440px; card-system tokens, visible profile/sections, horizontal overflow and existing stats.
- Read-only confirmation of the Supabase portfolio profile/projects fields used by Q&A. No database mutations.

## Deployment

Deploy this source as the existing Vercel project. The new route is `/questions.html` and requires no migration. Public Q&A answers use existing Supabase publishable-key public-read API access; if unavailable, visitor-facing answers remain conservative and the page stays functional. Live AI and contact email require their existing environment configuration; these were not changed.

Browser tests simulated backend responses and local HTML/CSS. They do not substitute for post-deployment production authentication and external API checks.
