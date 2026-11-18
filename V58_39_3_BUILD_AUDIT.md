# V58.39.3 — Build regression audit

Source: V58.39.2. This patch updates stale tests to reflect already-implemented UI changes; it does not alter runtime HTML, JavaScript, or CSS.

Updated tests:
- `test-admin-publishing-paths.mjs`: match current skills metadata update expression.
- `test-v39-studio-mobile.mjs`: recognize the consolidated Theme Studio layer in the owner stylesheet manifest.
- `test-v40-premium-studio.mjs`: assert the current View Site label and staged Apply Theme workflow instead of the superseded immediate-publish message.
- `test-v50-professional-identity.mjs`: recognize the current single-certification form without the old Add button; retain existing credential editing checks.
- `test-v55-mobile-header.mjs`: recognize the current `admin-toolbar-v5830` header class.

Verification in this environment (Node 22.16, without installed dependencies):
- Focused updated tests: 33 passed, 0 failed.
- `npm run build`: 227 tests passed, 9 failed solely because the `jsdom` dependency is not installed locally.
- `npm ci --offline` could not install dependencies because packages are not cached. This is not evidence of a Vercel dependency failure.
- Full Node 24 build remains unverified. Run `npm ci && npm run build` in Vercel or a Node 24 environment before production release.
