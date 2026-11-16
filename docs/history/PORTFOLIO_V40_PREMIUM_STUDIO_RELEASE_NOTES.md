# Portfolio V40 — Unified Premium Studio

**Base:** Portfolio V39 mobile Studio cleanup (15 November 2026).

## Design changes across all admin pages

- A consistent compact page-header, card, form, field, spacing, and focus treatment across **Dashboard, Homepage, What I Do, About Me, Tools & Skills, Identity & Contact, Page Headings, Add & Edit Projects, Published Projects, Visitor Reviews, YouTube Gallery, and Site Settings**.
- Compact KPI cards with stable, separate icon/label/value rows; consistent service, review, project, and settings card density.
- Reorganised optional long-form fields: About Me detailed story and optional project testimonials can collapse. Existing fields and saved data remain accessible, and testimonial fields open automatically when an existing review is edited or a validation error needs attention.
- On phones and small tablets, a mobile save dock appears **only when the current form has unsaved changes**. It uses `form.requestSubmit(existingSubmitButton)` to invoke the existing form validation and authenticated save handler. The original form submit control is hidden only while its dock equivalent is shown, preventing duplicate visible Save actions. Homepage and Quick Stats remain **separate publishing operations** and show separate save actions if both have changes.
- Preserved V39 mobile navigation drawer, section search, active state, lightweight scrolling, and screen-safe overlays.

## One Appearance selector

- Replaced the bulky header arrangement with one Appearance button. Opens a 3-column palette preview and the existing Dark/Light published display-mode controls in a shared panel.
- Desktop: compact anchored popover. Tablet: positioned popover that stays inside the screen. Mobile: full-width bottom sheet with close button, backdrop, Escape handling, keyboard focus management, and safe-area spacing.
- All **nine existing palettes** and their existing save/publish code are retained. There is no additional setting, table, or data migration.

## Removed duplicate navigation and actions

- Removed the redundant **Back to portfolio** link above the admin page. There is now one context-aware **View public site** action in the authenticated Studio header, and one login-only public-site link when signed out.
- Removed repeated general public-homepage links inside the editors; a distinct case-study preview remains available when useful.
- Removed the duplicate Dashboard reload action; **Refresh workspace** remains in Site Settings.
- Removed the duplicate Settings theme action; the header Appearance button is the single selector.

## What did not change

No portfolio content, projects, client claims, biography, database schemas, authentication rules, theme palette values, API routes, or live Supabase records were changed. All existing source-side CRUD handlers, published data mapping, and save/publish operations remain in place. This package does **not** deploy itself to Vercel or log into production.

## Validation

- `npm run build`: successful.
- `npm run check`: **83/83 automated tests passed**, including five new V40-specific tests.
- Browser-rendered Studio tests: **12 admin sections × 5 viewport widths (1440, 900, 600, 390, and 320 px)**, with no horizontal overflow in simulated sessions.
- Mobile navigation, section search, popover placement, full-width mobile theme sheet, theme modal dismissal and both display-mode controls verified.
- **18 combinations (9 palettes × 2 modes)** verified for mobile Appearance sheet placement and overlay layering. This is not a complete WCAG colour audit.
- Mobile save dock: dirty state appears, original save button is not duplicated visually, submission is routed to the existing form, and the dock dismisses after a simulated confirmed save. Distinct Homepage/Quick Stats saves were checked.
- Existing V39 save-flow browser tests passed with mocked owner data: failed saves preserve unsaved state, successful saves clear it, public feed vs sign-in warnings remain distinct.
- Browser tests use mocked owner data. Production Supabase writes, live authentication, deployed Vercel routing, real phone keyboard behavior, and physical device scrolling were **not** verified.

## Maintenance

Editable source: `public/owner.html`, `public/studio-v40.js`, `public/owner-palette.js`, `public/admin-experience.js`, `styles/shared/portfolio-v40-studio-system.css` and the existing editors. The V40 stylesheet is loaded **only by the owner bundle** through `styles/manifest.json`; other pages do not download it. The `site/` directory is a generated Netlify mirror of `public/`, while Vercel deploys `public/`. Keep both for compatibility.
