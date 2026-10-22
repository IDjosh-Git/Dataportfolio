# Visible updates / deploy reliability fix

## Confirmed findings
- The new hero stylesheet was linked in both `public/index.html` and `site/index.html`, so it was not an orphan file.
- The hero styling itself explicitly hid `.profile-highlights` and `.profile-card-footer` using `display:none!important`; this is why those updates could not appear. Those elements are now visible.
- Assets used manually assigned query values such as `?v=1` that did not change when the file content changed. That could allow cached old CSS/JS after redeployment. Added a deterministic SHA-256-based versioning step to local CSS and JS references.
- Netlify deploys `site/` whereas Vercel deploys `public/`; use `npm run build` to fingerprint assets and mirror public to site before deploying.

## Release procedure
1. Run `npm run build` locally or in CI.
2. Publish `site/` for Netlify or `public/` for Vercel. Ensure the platform build command is `npm run build` (or run it before upload).
3. Verify the latest deployment and inspect stylesheet requests in developer tools Network tab.
4. Perform a one-time hard refresh if a cached HTML file persisted from a previous deploy.

## Limitations
- No connected production deployment URL was provided, so active CDN/browser cache and production console errors could not be inspected.
- Browser interaction / mobile screenshot tests and real Supabase/API calls were not run.
- Dynamic review modules remain intentionally hidden if project data is not populated.
- Token-based contrast tests are not proof of WCAG AAA compliance for all rendered states.
