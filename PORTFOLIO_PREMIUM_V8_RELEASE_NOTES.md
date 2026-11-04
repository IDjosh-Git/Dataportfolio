# Portfolio Premium V8 — Profile and Footer Refinement

Date: 3 November 2026

## Delivered

- **Homepage portrait:** a restrained editorial frame with a palette-driven halo, layered atmospheric lighting, grid detail, readable image labels, refined metadata and a clear About Me action.
- **Real profile photos remain dynamic:** the existing `publicProfileImage` loading logic and Supabase storage path were not changed. Images use `object-fit: contain` so they are not cropped; the initials fallback remains in place when a photo is not available.
- **Interaction and animation:** slow ambient halo, small status pulse, subtle card hover elevation, lightweight pointer-responsive glow and portrait translation. Pointer updates are batched with `requestAnimationFrame`; non-hover/touch and reduced-motion preferences opt out of the pointer animation.
- **Footer:** a new theme-aware project collaboration CTA, balanced sitemap and brand hierarchy, simplified owner access, refined bottom links and hover effects.
- **Owner portal link:** reduced from an earlier hard-coded 170px minimum to a tested rendered height of 64–68px across the device matrix, with all essential link semantics preserved.
- **Mobile:** fixed the footer bottom-link layout so the persistent AI assistant no longer covers the Back to top control at narrow widths.
- **Theme fidelity:** components derive their background, borders, ink and accent colours from existing `--site-*` palette and light/dark tokens. No palette or profile data is hard-coded.

## Implementation

- `public/index.html`: portrait decorative markup, footer CTA and shorter owner-link wording; one deferred motion script.
- `public/profile-card-motion.js`: pointer effect with reduced-motion and pointer capability guards.
- `styles/modules/portfolio-profile-footer-v8.css`: final component style layer, responsive rules and motion safeguards.
- `styles/manifest.json`: declares V8 layer at end of home bundle.
- `scripts/test-profile-footer-v8.mjs`: new component/architecture guards.
- Existing style-order tests updated to assert the new final module, rather than silently skipping style ordering.
- `public/` and `site/` synchronized through the existing `npm run build` pipeline; references fingerprinted for cache busting.

## Verification

- `npm run build`: PASS (includes the complete existing JavaScript, config, theme, contrast, public site, admin profile, skills, loading and portfolio tests).
- Browser rendering: 42 combinations = 7 viewport widths (320, 390, 430, 768, 1024, 1440, 1920px) × 6 theme/mode combinations.
- Document-level horizontal overflow: 0 detections.
- Footer admin card: all rendered heights under 115px (measured range 64.4–68.4px).
- Hover interactivity: browser verified the portrait motion variable updates as the mouse moves, and resets after pointer leave.
- Reduced-motion: tested browser emulation of `prefers-reduced-motion: reduce`.
- Screenshots: representative desktop and mobile portrait/footer captures included separately.

## Scope and limitations

- No production deployment or database write was performed.
- Browser snapshots use the original source HTML and compiled CSS without live external scripts. The published profile image is fetched by the existing Supabase profile code at runtime; because that live image is not included in the source ZIP, local QA screenshots show the initials fallback, not a fabricated personal photograph.
- Live, authenticated admin saves and actual network-loaded portrait should still be checked on a staging/Vercel preview deployment.
- Historical styles remain for other site functions; this release is a targeted portrait/footer design refinement with a final dedicated style module, not a source-wide CSS deletion.
