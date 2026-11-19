# V58.40.0 — Unified Premium Release

Single consolidated source package based on V58.39.24. Earlier fixes remain in this codebase; do not overlay older ZIP files.

## Changes
- Shared frosted-glass loader stylesheet across public pages and owner Studio. No rotating halo or icon motion.
- Consistent fallback IJ mark and cross-tab cache of last published uploaded logo path.
- Logo only becomes visible after image load; SVG fallback remains until then.
- Retains certificate form draft, responsive checkbox layout, admin navigation, theme studio and deployment guard.

## Deployment
- Requires Node 24.x and `npm ci --include=dev`.
- Run `npm run build` in a clean Node 24 environment; validate preview deployment and Supabase write paths before production promotion.
- This source release does not imply production deployment or guarantee against external network failures.
