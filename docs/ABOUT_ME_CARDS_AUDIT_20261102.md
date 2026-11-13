# Idowu Joshua Portfolio — About Me 01–09 cards audit

**Date:** 2 November 2026  
**Base release:** `Idowu_Joshua_Portfolio_AI_Response_Formatting_Fixed_20261102.zip`  
**Scope:** Nine data-driven public About Me detail cards, not the owner's editing form or unrelated project cards.

## Root cause

The old About details used a two-column CSS Grid with default row stretching. When one native `<details>` panel was opened, its row became taller and its closed neighbor inherited the row height. Several older stylesheets also applied competing card backgrounds, number styling, border colors and typography.

## Changes

1. Replaced the row-stretching grid with **independent vertical column stacks** on desktop (3), tablet (2), and mobile (1). A card opening expands that card only; other columns remain fixed. On mobile, the original 01–09 document order is preserved.
2. Reduced closed-card height to approximately 80–110px depending on title wrapping, and limited desktop card width through the three-column layout.
3. Rebuilt each disclosure header with a consistently aligned number, title, short action hint and chevron. `Close details` is shown when opened.
4. Refined gradients, faint borders, text colors, spacing, corner radii, shadows, subtle open-state motion, visible keyboard focus and reduced-motion behavior using the existing five-palette tokens.
5. Preserved semantic native `<details>/<summary>` controls and CMS-backed `profile.about_sections` values. Details text is inserted using `textContent` and is not truncated.
6. Removed duplicate About-card layout rules from `styles/modules/about-editor.css` and older About-card overrides from `styles/modules/wine-modern.css`; added canonical `styles/modules/about-detail-cards-2026.css`.
7. Added `scripts/test-about-details-2026.mjs` and `npm run check:about` to the normal `npm run build` workflow.

## Verification

- **Full `npm run build`: PASS** (includes existing project tests and four new About-component assertions).
- **Headless Chromium isolated About section fixture: 40/40 PASS** (five palettes, two color modes, widths 280, 360, 768, 1280 px).
- Verified nine rendered cards, independently operating open state, other-column vertical positions unchanged when card 02 opens, no horizontal overflow in the fixture, text alignment and pointer action.
- Verified keyboard Enter closes and reopens the selected native disclosure in Solara dark on desktop.
- Captured public About detail previews at desktop, tablet and mobile sizes with representative synthetic About text.
- **Not live-tested:** Supabase-backed content loading, long production biographies, iOS Safari and deployment performance; these require staging.

## Build & deployment

Run `npm run build` from the project root. Publish using the existing Vercel or Netlify configuration; `public/` and `site/` remain synchronized. No database, authentication, AI, or admin edit field was changed. Keep the final responsive source module in the CSS manifest so this layout is retained on rebuild.
