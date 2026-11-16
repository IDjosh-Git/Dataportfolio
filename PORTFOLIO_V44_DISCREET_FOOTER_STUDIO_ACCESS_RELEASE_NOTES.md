# Portfolio V44 — Discreet Studio access and collision-free AI launcher

This release refines the public footer only, using V43 as the source baseline. Published content, Studio, AI endpoints, authentication, themes, and save/publish behavior are unchanged.

## Changes

- Replaced the large **Admin dashboard** footer card with one muted, 44 × 44px settings icon at the far right of the footer's bottom row.
- The icon links to `owner.html` in the **same tab**, uses the accessible name **Portfolio Studio — administrator sign-in**, and includes a desktop hover tooltip **Portfolio Studio**.
- Added a visible keyboard focus ring and restrained hover treatment that follows the active colour theme.
- Prevented overlap with the floating AI launcher: when the footer's bottom controls become visible, the **existing** launcher is moved into the adjacent 44px footer dock. When scrolling away, the same launcher returns to its fixed position. This is a single button, not a second AI entry point.
- Kept the existing AI chat panel, mobile keyboard handling, open/close behavior, and reduced-motion preferences. No new animations were added.

## Testing

- `npm run build`: **98/98 automated checks passed**, including two new V44 footer checks.
- Chromium-rendered footer layout checks passed at **320px, 390px, 900px, and 1440px**: no icon overlap, no horizontal overflow, one Studio link, and one AI launcher.
- Docking and undocking were verified via IntersectionObserver, including opening and closing the AI dialog from its footer-docked position on mobile and desktop.
- The screenshots use local fallback placeholder content rather than actual published Supabase records; only layout/interaction, not production content, was reviewed.

## Post-deployment checks

Verify same-tab Studio access and the AI footer handoff in a physical mobile browser, especially with browser accessibility settings. Authentication/security remains enforced by the existing Studio login; the icon is discreet, not private.

No live deployment or published-data changes were performed.
