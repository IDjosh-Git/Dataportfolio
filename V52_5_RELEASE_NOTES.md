# V52.5 — Public case-study preview (limited implementation)

Added an unpublished in-memory preview opened from the project editor. It renders the project with the same `case-study.js` code as the public detail page, using a same-origin `postMessage` channel. No draft data is persisted by this preview, and no public project is created. The preview excludes unsaved cover/report files and the public project listing card, so it is not pixel-perfect for media.

Existing local text recovery remains. No persistent server-side AI jobs, PDF-to-gallery media pipeline, or comprehensive management-page redesign were completed in this package.

Validation: JS syntax checks and CSS asset pipeline passed. Existing test suite: 165 passed, 2 failed because pdf-lib is not installed in the runtime. Node 24 production build and browser E2E tests not verified. No live deployment.
