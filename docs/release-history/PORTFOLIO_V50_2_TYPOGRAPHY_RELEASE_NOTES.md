# Portfolio V50.2 — Typography & Readability Refinement

## What changed

- Standardised on Space Grotesk for headings and Inter for body/interface copy. Consolidated remote font requests to those two families on all five pages.
- Introduced the maintained `styles/shared/portfolio-v50-2-typography.css` as the final CSS layer in every page's stylesheet bundle. This safely takes precedence over older palette-specific typography overrides without altering colours, icon rendering or component surfaces.
- Standardised the responsive hero (36–72px), section headings (28–48px), contact heading (32–52px), paragraph copy (16–18px), card labels, navigation text, and line heights.
- Specifically fixed oversized Services/What I Do, About Me and YouTube headings and tiny 9.44px hero eyebrow; maintained V50.1 Contact overlay cleanup.
- Improved Studio input readability with 16px fields, more consistent section headings, helper text, buttons, and labels.
- Retained the owner-facing AI project draft editor, private large-file uploads, certificates manager, skills editor, theme controls and current publication workflow.

## Maintained source files

- `styles/shared/portfolio-v50-2-typography.css` (new final design layer)
- `styles/manifest.json` (all five bundle manifests)
- `public/index.html`, `public/owner.html`, `public/case-study.html`, `public/questions.html`, `public/reset-password.html` (font-loading links)
- `scripts/test-v50-2-typography.mjs` (new regression tests)
- `scripts/test-v39-studio-mobile.mjs`, `scripts/test-v45-calm-backgrounds.mjs` (historical layer-count assertions updated without removing underlying checks)
- `public/release.json`, `README.md` (version notes)

## Build and deployment

Run `npm run build` from the project root before deploying or allow Vercel to run it. Build output is `public/`, and `site/` is a Netlify mirror. The archive includes source and generated bundles. No new Supabase migration, new API key, or environment variable is needed.

V50.2 has **not** been pushed to GitHub or deployed to live Vercel by this release.
