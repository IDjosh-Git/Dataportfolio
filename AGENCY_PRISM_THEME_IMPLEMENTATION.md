# Agency Prism — Fifth Portfolio Theme

Implemented 30 October 2026.

## Architecture discovered

- This is an existing static HTML/CSS/JS portfolio with mirroring between `public/` (Vercel output) and `site/` (Netlify copy).
- The established palettes remain `wine`, `blue`, `orange`, `solara`; the fifth palette is `agency` (label **Agency Prism**).
- `data-palette` and `data-theme` are independent HTML root attributes.
- Existing keys are retained: `idowu-portfolio-palette` and `idowu-portfolio-theme` in `localStorage`.
- On first visit, without an explicit mode preference, the public pages use `prefers-color-scheme`; the existing controls persist explicit choices.
- The existing palette selector is in the owner dashboard at `/owner.html`, and its selection is carried into public pages. The public light/dark switch is unchanged.

## Theme additions

- `public/site-palette.css`: dark/light semantic site tokens for Agency Prism. Existing four palette declarations were not changed.
- `public/owner-palette.css`: dark/light semantic owner dashboard tokens and fifth selector swatch.
- `public/agency-theme.css` **(new)**: styles scoped exclusively to the fifth palette, including navigation, hero, homepage profile card, work/project surfaces, filters, forms, portfolio assistant, YouTube, contact/footer, case studies, and owner dashboard. No change to the existing profile markup, dimensions, photo, identity, skills, or content.
- `public/assets/portfolio-mark-agency.svg` **(new)**: IJ-branded fifth palette mark, without borrowing the reference site's brand.
- `public/owner-palette.js`: fifth palette in registry, label, and browser theme-colour tables.
- `public/ui-enhancements.js`: fifth palette in the mode synchronizer and theme-colour metadata, preserving storage behavior.
- `public/theme-personalities.js`: mapped new option to existing restrained `unified` motion behavior, retaining reduced-motion support.
- `public/index.html`, `owner.html`, `case-study.html`, `reset-password.html`: recognize the fifth persisted palette on first paint and load the scoped theme; the existing owner selector now has five options (Agency Prism last).
- `scripts/check-theme.mjs`, `scripts/check-contrast.mjs`: extended regression checks to five palettes × two color modes.
- All `public/` changes are mirrored to `site/` through the existing build script.

## Verification

- `npm run build`: passed (JS syntax, deployment sync/config, theme assertions, contrast assertions).
- AAA text-token contrast: 70 foreground/background comparisons passed for all five palettes × two modes. Separate controls have mode-appropriate contrast.
- Browser rendering (Chromium, sandboxed in-memory HTML/CSS): verified all ten combinations, verified the Agency Prism selector, theme persistence keys, mode selection without changing palette, keyboard ArrowDown/Escape behavior, and 390px/768px/1440px viewport overflow. Profile heading and role remained legible in both modes.
- The screenshot environment blocks browser navigation to local/network URLs, so full HTTP-integrated user journeys, live backend responses, and third-party video playback could not be validated here. No source code for those features was removed.
- Deployment environment variables are not provided in this archive; live Supabase, OpenAI, contact email and video connections were not end-to-end tested.

## Deployment

The project is deployment-ready, **not yet deployed to the live URL** from this archive. Keep the project root (`myPortfolio`) including `vercel.json`, `public/`, `site/`, `scripts/`, `api/`, and `lib/`. For a Vercel deployment, use the existing Vercel project/build configuration (`outputDirectory: public`). Run `npm run build` before deployment. Clear Vercel/browser caches if an old asset is retained; CSS/JS asset hashes are updated by the existing build.
