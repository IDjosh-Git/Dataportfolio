# Portfolio Studio redesign and three-theme guide

## Included

- **Admin dashboard:** new authenticated Overview with project totals (all/published/draft), recent project activity, and shortcuts to existing editors.
- **Editor navigation:** streamlined, grouped sidebar navigation with clear active state, keyboard operation, section search, and responsive mobile collapse.
- **Theme choices:** Wine, Blue and **Orange (editorial / Lorenzo-inspired)** in both dark and light modes. The selected palette is available in the public site header and owner console.
- **Consistent branding:** selected palette controls design tokens, theme-specific SVG mark, favicon, header, buttons, panels, forms and owner workspace.
- **Existing features retained:** Supabase authentication, existing project editing, asset uploads, skills, profile, About, content editor, YouTube manager, public gallery and weekly Spotlight rotation.
- **Clean links and styles:** navigation anchors, stylesheet paths, script paths, local assets, admin tabs and auth links were checked. Theme token bridges avoid breaking existing components.

## Theme behavior

Select the palette via the circular color button in the public navigation or the "Website color theme" control in the admin header. Switch light/dark independently with the sun/moon toggle.

The color preference is stored in each browser's local storage. It is **not a database-wide or organization-wide setting** and does not change the default experience for other visitors. New visitors still begin on the existing Wine default unless they pick another palette. No database migration was introduced.

To choose Orange on the public site, open the color-picker button and select Orange. The next visit in the same browser retains that choice. The logo and browser tab icon update together.

## Deployment

1. Unzip and use the **`myportflio/`** directory as the repository root.
2. Push changed source files to GitHub. Do not upload the ZIP as a website file.
3. Vercel uses `public/` and Netlify uses `site/`; both folder copies are synchronized.
4. Deploy, then verify the public homepage, owner sign-in, and authenticated Studio in all three themes and on mobile.
5. The Git commit message can be: `feat: redesign owner studio and add consistent orange theme`.

## Design implementation

- `public/site-palette.css` and `public/owner-palette.css`: six semantic token sets.
- `public/theme-three-palette.css`: public palette selector and orange-specific contrast rules.
- `public/admin-workspace-premium.css`: responsive admin studio layout and token-led surfaces.
- `public/admin-studio.js`: safe DOM-only overview, built on existing authenticated project data.
- `public/owner-palette.js` and `public/ui-enhancements.js`: selection and persistence, synchronized favicon and theme-color metadata.
- `public/assets/portfolio-mark-orange.svg`: new palette SVG mark.
- `public/owner.html`: Overview and grouped workspace navigation.
- `scripts/check-theme.mjs`: six-mode validation.

## Validation and limits

- `npm run check` passed (JS syntax, build configuration, six-theme integrity).
- Structural audit passed (internal anchors, local assets, unique IDs, tabs/panels, CSS parsing and inline JS syntax).
- This environment blocked automated Chromium navigation, including localhost and file URLs. Live desktop/mobile rendering and authenticated database writes **have not been visually or end-to-end tested**. Those should be checked after deployment.
- Existing third-party services and environment variables were left unchanged. Production deployments must supply the appropriate secrets for optional service integrations.

## Inspiration

Orange palette and clear project-led journey take inspiration from Lorenzo Miguel Bo's analyst portfolio as described in Colorlib's 2026 collection. The implementation is original and does not reuse his site's assets or source code.
