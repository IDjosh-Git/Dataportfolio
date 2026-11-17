# V56 — Certification Gallery Consolidation

- Public homepage structure unchanged.
- Managed `portfolio_profile.site_copy['profile.certifications']` is the sole certificate-gallery data source.
- Removed the legacy single-text certification fallback from the admin editor and removed obsolete public summary toggling.
- Certificate manager retains add/edit/remove, order, featured, visibility, image upload, credential URL, and save verification.
- After save, editor is rebuilt from the verified stored records, avoiding stale image-path state on subsequent saves.
- Added a public gallery shortcut from the admin manager.
- Failed certificate image loading falls back to the existing emblem and disables the broken enlarge action.
- CSS bundle, asset versioning, mirror synchronization, runtime checks passed; 7 targeted tests passed.

## Verification still required in deployment
- Authenticate as owner, upload an image, save, reload admin, open public portfolio and confirm the card, badge and verification link.
- Confirm storage bucket public read policy, profile RLS update permissions and CDN propagation.
- Exercise hidden, featured, reordered and deleted credentials against live database.
