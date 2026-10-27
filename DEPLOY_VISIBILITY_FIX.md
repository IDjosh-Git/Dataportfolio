# Animated background deployment visibility fix

Root cause: legacy homepage CSS sets `.top-bg` and `.bg-grid` to `display:none!important`. Editorial CSS also forces `.15` opacity and the Solara stylesheet forces both to zero opacity. The new stylesheet now restores both layers with higher-specificity rules and keeps content above the decorative background. Asset URL version incremented to invalidate stale caches.

Deployment: Set Vercel Root Directory to `Dataportfolio_fixed_20261027/Dataportfolio/myPortfolio` if uploading the top-level extracted folder to a repository; framework preset Other, output directory `public`. Re-deploy with Build Command `npm run build` (or no build command if serving the included static public assets directly). Confirm `/animated-backgrounds-2026.css?v=3-visibility-fix` returns 200.

Note: No live Vercel URL was provided, so deployment/runtime rendering is unverified.
