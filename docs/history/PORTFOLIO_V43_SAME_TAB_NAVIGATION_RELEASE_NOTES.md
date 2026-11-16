# Portfolio V43 — Same-tab navigation between Public Website and Studio

Built from V42. This release changes the navigation target, not authentication, content, themes, forms, API routes, or publishing.

## Changes

- Public website's **Admin dashboard** footer link explicitly uses `target="_self"` to open `/owner.html` in the current tab.
- Portfolio Studio's authenticated **View public site** link now uses `target="_self"` rather than `target="_blank"`.
- Portfolio Studio's sign-in screen **View public portfolio** link also explicitly stays in the current tab.
- The **View public spotlight** link and the internal **View public** case-study links in Manage Projects now use same-tab navigation.
- Context-sensitive Studio public previews still point to the corresponding public section, but their accessible label now describes same-tab navigation.
- Internal navigation arrows use a right arrow rather than the diagonal external-link arrow.
- External links (YouTube, social media, uploaded project reports and external live projects) retain their existing new-tab behavior.

## Save behavior and authentication

- Navigation from Studio is a normal same-tab page transition: the existing unsaved-change `beforeunload` warning remains in control when edits have not been saved.
- The existing login/session workflow is untouched. Switching back from the public site to `/owner.html` uses the same sign-in/session handling.

## Validation

- `npm run build` and `npm run check` pass, including four new regression tests: **96/96 tests passed**.
- Both `public/` (Vercel) and `site/` (Netlify) mirrors include the change.
- Automated browser click-through could not be completed because the sandbox blocks navigation to its local HTTP server (`ERR_BLOCKED_BY_ADMINISTRATOR`). Verify same-tab navigation on actual mobile Chrome/Safari after deployment.
- No production deployment or data changes were performed.
