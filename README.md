# Portfolio V40 — Unified Premium Studio

A responsive public portfolio and authenticated Portfolio Studio editor. This release builds on V39 without changing published records, authentication, AI endpoints, database schemas, or the existing save/publish workflow.

## Run and deploy

```bash
npm run build
```

- **Vercel:** deploy `public/` using the existing `vercel.json` configuration.
- **Netlify:** deploy the generated `site/` mirror using `netlify.toml`.
- **Portfolio Studio:** `/owner.html`. Publishing still requires the authenticated owner and uses the existing Supabase handlers.
- Configure credentials from `.env.example`. Never commit secrets.

The two generated deployment directories remain in the package to preserve both deployment workflows. Do not edit `site/` or generated `portfolio-*.css` directly; run `npm run build` after source edits.

## Edit and maintain

- `public/*.html`, `public/*.js`: page structure, editors, and interactions.
- `styles/pages/*.css`: page-level maintained CSS.
- `styles/shared/portfolio-v40-studio-system.css`: unified V40 owner-only component styles.
- `styles/manifest.json`: page-to-layer mapping. Owner styles do not leak onto the public page.
- `scripts/bundle-styles.mjs`: stylesheet bundler and delivery compaction.
- `scripts/test-*.mjs`: automated regressions. Run `npm run check` after edits.

## V40 changes

- Premium responsive layouts across all twelve Studio sections, with consistent card, field, header, and form spacing.
- One compact Appearance selector with the nine retained palettes and published Light/Dark modes, including a phone-friendly bottom sheet.
- A shared mobile save dock that submits existing forms while keeping per-section save scope and unsaved-change warnings intact.
- Optional detailed story and client-testimonial fields can collapse to shorten editors without removing data.
- Removed duplicate public-site, theme, and workspace-refresh actions. The authenticated header now contains the single context-aware **View public site** link.
- Updated dashboard KPI labels to prevent overlaps at desktop and mobile sizes.

## Validation and limitations

**83 automated tests passed.** Browser checks covered 12 Studio sections at five viewport widths, all nine palettes in light/dark Appearance sheet states, and simulated save/error interactions. Production Supabase edits and physical device performance still require live verification after deployment.

See `PORTFOLIO_V40_PREMIUM_STUDIO_RELEASE_NOTES.md` for detailed coverage. Previous release history remains under `docs/history/`.
