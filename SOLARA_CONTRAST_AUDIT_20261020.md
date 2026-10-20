# Solara contrast correction — release 2026.10.20.5

This patch resolves confirmed foreground/background mismatches in Solara without modifying portfolio copy, CMS settings, or other palettes.

## Corrected
- Solara dark-mode About and Toolbox section no longer has a pale surface behind nearly-white titles, descriptions and skill labels.
- Dark-mode active project filter now has a lime background with dark text.
- Dark-mode featured-project primary case-study button uses dark text on lime.
- Light-mode fallback project cards without an image now have a reliably dark cover behind white title text.
- Intentional lime ribbon/end CTA and pale editorial interlude use dark text in both modes, and media covers keep white overlay text.
- The site remains on the admin-selected palette; the public light/dark toggle is unchanged.

## Testing and caveats
- Audited the compiled homepage CSS in a headless Chromium DOM with both `data-theme=light` and `data-theme=dark` and `data-palette=solara`.
- Confirmed the formerly unreadable dark About/Toolbox panel is now legible in a rendered screenshot; verified a missing-image light project cover.
- Automated ratio scan found no dark-mode errors under its model after correction; the light scanner flags nine image/gradient-backed covers as false positives because it cannot sample gradients; the first cover was visually checked in Chromium.
- This static CSS test does not exercise live CMS loading or production animations; verify these after deployment.

## Deployment
Vercel uses `public` as the outputDirectory. Upload the changed project files to the `main` branch of GitHub IDjosh-Git/Dataportfolio and wait for a new SHA deployment. Verify `https://idjoshportfolio.vercel.app/release.json` says `2026.10.20.5`. The file ZIP itself is not automatically deployed by downloading it.
