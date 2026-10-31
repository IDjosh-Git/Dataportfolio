# Homepage profile image sizing update — 31 October 2026

## Scope
Only the homepage hero/profile card's image dimensions, column proportions, and photo focal position were adjusted. No copy, links, assets, routes, themes, behavior, or other page sections were changed.

## Root cause
The Wine, Orange, and Agency Prism theme layouts allocated about 40–45% of the profile feature grid to the image, making the picture look narrow. Blue and Solara used shallow panoramic photo frames that could crop a portrait too tightly. On mobile, the shared image frame was too wide and shallow.

## Change
- Expanded the image grid share in Wine, Orange, and Agency Prism to approximately 55–59% of the available split-panel space.
- Let the right-hand hero/profile card use up to 540px where the hero grid has room, without forcing it wider than its column.
- Rebalanced the photo aspect ratio in Blue and Solara to 1.45:1 for greater portrait height.
- Changed the mobile photo frame to 5:4, nearly full card width, with the name and title below it.
- Kept `object-fit: cover` and tuned `object-position` toward the upper portion of the image, protecting faces in portrait-format assets.
- All changes are scoped to the existing homepage profile card in `public/homepage-editorial-2026.css` (mirrored in `site/`).

## Verification
- Local browser DOM/CSS measurements: 320, 390, 768, 1024, and 1440px; all five palettes; both color modes (50 combinations).
- Checked no horizontal overflow, image fills its photo container, and expected aspect ratio/object-fit and text-column sizes.
- Synthetic test portrait used solely for framing validation; **the real Supabase-hosted portrait could not be fetched for visual inspection** in this environment, so its exact crop must be checked on the deployed site.
- `npm run build` passed, including navigation, theme, contrast, AI, audit, and review restoration checks.

No database changes or additional environment variables are needed. Deploy the updated source to Vercel for the change to appear on the live website.
