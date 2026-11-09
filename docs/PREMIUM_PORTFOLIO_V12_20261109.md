# Portfolio V12 — Unified premium design and pop-up video previews

**Build date:** 9 November 2026  |  **Source:** V10 complete source + V11 homepage kinetic overlay.

## Updates
- A palette-aware, softer visual treatment across the public homepage, case study, Q&A, reset and private Portfolio Studio, preserving five palettes and light/dark modes.
- Project library cards use subtle translucent hairlines and layered depth rather than harsh outlines. Hover treatment adds gentle elevation and a restrained accent.
- New locally bundled inline SVG icon system: public navigation/CTAs and private dashboard navigation, metrics, inputs and actions. No added CDN/font dependency.
- Public YouTube gallery retains its secure, click-to-load privacy-enhanced YouTube embed in a native dialog; titles and Play video buttons now open the modal directly, in addition to thumbnails. A small loading indicator is provided.
- Authenticated video manager gains poster thumbnails and a pop-up YouTube preview, plus a preview button inside the add/edit form. Playback stops when closing, and no stored video record is changed by previews.
- Responsive guardrails for video cards, mobile dialogs, project cards and editor layout, plus keyboard focus/reduced-motion preferences.

## Safety and deployment
Supabase project configuration, RLS, owner authentication, project publishing, saved user content and backend functions are unchanged. YouTube uses `www.youtube-nocookie.com` embeds after click and validates IDs. Run `npm run build` and deploy the **public** directory to Vercel (or **site** to Netlify); retain your existing environment settings.

The V11 source patch was applied to all four affected homepage assets before creating V12.
