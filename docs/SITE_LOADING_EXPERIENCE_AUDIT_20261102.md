# Idowu Joshua — Site Loading Experience Audit

**Release:** 2 November 2026  
**Baseline:** `Idowu_Joshua_Portfolio_Footer_Project_Card_Refined_20261102.zip`

## Problem and root cause

The previous loading treatment was a 3-pixel animated top line. It was removed on `DOMContentLoaded`, so on typical fast connections it was nearly impossible to see. The design did not communicate branding or page-entry progress, and the loader had minimal motion and visual treatment.

## Changes

- Replaced the thin line with a compact, cinematic **IJ-branded page-entry experience**: a glass-surface loading card, animated orbital rings, softly moving background lights, gradient monogram, animated progress sweep, and subtle status motion.
- Provided context-appropriate loading text on five HTML entry pages: homepage, case study, Questions & Answers, owner sign-in/studio, and password reset.
- Kept all five palettes (Wine, Blue, Orange, Solara, Agency Prism) and light/dark display modes. The same `--mark-*` palette tokens power the loader and the portfolio branding.
- Rendered the loader immediately on entry. The exit is managed at DOM readiness with a brief, capped visual presentation (approximately 550 ms on a fast page), **not** by awaiting API, fonts, video, image, or network requests.
- Made the overlay `pointer-events:none`, allowing interaction with underlying page content at all times.
- Added a CSS auto-dismiss fallback at approximately two seconds if the JavaScript fails or is delayed.
- Restored a static, unobstructed view for people using `prefers-reduced-motion: reduce`.
- Fixed a mobile sizing issue discovered during visual review by explicitly using `box-sizing:border-box` on the loader component.
- Retained existing content reveals and `page-ready` behavior; no authentication, Supabase, admin-save, or website content logic was altered.

## Verification

| Check | Result |
|---|---|
| Full `npm run build` and inherited regression suite | Passed |
| New loader source tests | 3/3 passed |
| Isolated Chromium page entry + auto-dismiss | 15/15 passed (five pages × three viewport/theme samples) |
| Palette / light-dark / width matrix | 40/40 passed (five palettes × two modes × four widths, 280–1440px) |
| Reduced-motion test | Passed — no loader shown |
| Non-blocking pointer events | Passed |
| Card entirely within viewport; no horizontal overflow | Passed |
| `public/` and `site/` deployment synchronization | Passed as part of build |

### Important scope

Chromium's file navigation is restricted in this execution environment, so the browser tests rendered the **actual loader markup, CSS, and JavaScript** in an isolated test page. The full application build and source-level regression suite did pass. Production loading under real hosting/CDN, live Supabase latency, and device browsers still need staging verification.

## Deployment

Deploy the complete ZIP using the existing Vercel or Netlify workflow. No database migration is required for this loading redesign. If deploying after the Global Theme release, the earlier global appearance SQL migration is still required for cross-device dark/light defaults.
