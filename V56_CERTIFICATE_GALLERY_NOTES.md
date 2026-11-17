# V56 Certificate Gallery — scoped update

- Homepage sections and navigation are unchanged.
- Public certifications retain the existing Supabase `portfolio_profile.site_copy['profile.certifications']` source, owner-controlled visibility, featured-first ordering and initial three-card display.
- Certificate images use a large, contained (uncropped) media region and can be enlarged in an accessible, Escape-dismissible dialog.
- Added responsive one/two/three-column card presentation, refined typography, verification actions, image fallback and optional 90-day issue-date "New" indicator.
- Existing admin upload, save, reorder, visibility and featured controls remain intact.
- The public page refreshes saved data through its existing profile-loading mechanism; a full live Supabase write/read and browser visual test is still required before claiming production verification.

## Single certificate presentation cleanup
- Removed the old standalone Certification profile tile from the public homepage.
- Removed the legacy Certification headline field from Profile Details and legacy Credentials narrative editor from About.
- The gallery is now the only public certificate presentation; existing saved legacy fields are not deleted from the database.
- The Certifications Manager can still import an older single certificate on initial load, allowing the owner to migrate it by adding an issuer and saving.
- Existing homepage sections, apart from the duplicate certificate tile, remain unchanged.
