# Idowu Joshua Portfolio — Atelier Wine Redesign

This build updates the existing portfolio, not its database or content. It is based on the horizontal-YouTube release and retains the detailed About Me editor, editable skills and descriptions, longer biography, YouTube owner tools and duplicate prevention, password recovery, AI integration, contact form, and theme preference.

## Visual system

The former green / mint / lime palette has been replaced across the public site, owner dashboard, and password recovery screen with a restrained wine / burgundy / mauve / champagne design.

| Role | Dark mode | Light mode |
|---|---|---|
| Page background | `#160f16` | `#fbf7f7` |
| Surface | `#241922` | `#fffdfd` |
| Primary action | `#82334f` | `#82334f` |
| Body text | `#f9f0f3` | `#2c1b25` |
| Text highlight | `#edb4c8` | `#78314b` |
| Outline | `#58404e` | `#dec9d2` |

The new `wine-modern.css` is deliberately loaded **after** the preexisting stylesheets. Older CSS colors have also been retinted, including the separate reset page, to reduce flashes of the former palette while styles load.

## Added practical interface features

- **Quick navigation:** the Search button in the public header, or `Ctrl+K` / `Cmd+K`, opens a searchable panel listing site sections. Supports up/down arrows, Enter, Escape, accessible focus management, and outside click to dismiss.
- **Active navigation:** desktop navigation indicates which section is in view.
- **Copy email:** the Contact section provides a one-click Copy email button and an accessible, short-lived toast. It derives the current address from the rendered portfolio's email link, so owner edits are reflected.
- **Visual refinements:** frosted navigation, precise spacing, warmer glass surfaces, editorial highlight gradients, coherent inputs, balanced CTA cards, wine-tinted project and YouTube cards, carousel navigation, and subtler shadows/hover movement.
- **Accessibility:** contrast-focused light and dark colors, keyboard interaction, visible focus rings, mobile buttons, reduced-motion support, and no horizontal overflow at narrow mobile widths.

## Deployment

1. Extract this ZIP and replace the old project files in the existing GitHub repository. Keep the `api/`, `lib/`, `public/`, `site/`, `netlify/`, and root deployment files together.
2. Commit and push your changes so Vercel redeploys the project. In Vercel, retain the same project settings, build/output directory and existing environment variables used by your prior working release.
3. Refresh the website, toggle both themes, and verify a real video and owner-dashboard save.

**No new SQL is required for this visual update.** Do not rerun the old Supabase setup scripts or recreate existing tables. No database records or secrets are included in the change.

## Important operational notes

The YouTube section remains driven by the existing `portfolio_videos` and profile channel link records. The UI does not create demonstration videos; the screenshots created during local checks are non-production and were not added to the website. The AI and contact form still require their existing server-side Vercel environment variables and remain subject to their original provider setup. This release does not claim the production database or server keys have been retested.

## Files specific to this update

- `public/wine-modern.css`, `site/wine-modern.css`
- `public/wine-modern.js`, `site/wine-modern.js`
- Updated `public/` and `site/` styles, markup, favicon and shared theme switch
- `MODERN_WINE_REDESIGN.md` (this guide)
