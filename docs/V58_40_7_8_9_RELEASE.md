# V58.40.7–9 — Admin experience improvements

- Mobile-first dashboard shortcut grid, accessible 44px actions, narrow-screen overflow controls and drawer close after section selection.
- Dashboard quick navigation to projects, library, skills and settings; existing KPI, featured-case-study, publishing audit and recent project data retained.
- Keyboard section search (/ and Ctrl/Cmd+K), Escape clear, notification region and form edit protection on page unload for ordinary editors.
- Project and certificate forms excluded from generic dirty tracking to avoid conflicting with existing draft/autosave systems.
- No analytics or backend data was fabricated. No new database migration.

Limitations: existing content library filtering, async save success notification wiring, and full browser/Node24 integration testing require further work.
