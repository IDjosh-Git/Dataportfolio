# V50.9.1 — Vercel build regression test compatibility

## Root cause
The V50.9 extraction review introduced a two-step process. The V50.6 browser test continued to click Analyse and immediately expect generated suggestion cards, so `querySelector('#aiDraftSuggestions .ai-draft-field-actions button')` returned null.

## Change
Updated `scripts/test-v50-6-file-reliability.mjs` to mock the preview endpoint, wait for the extraction review panel, confirm the transcription, and click Generate before asserting on suggestion cards. This preserves the real user flow and retains the original regression assertions.

## Validation
`node --check` passed for the updated test, browser client, and API handler. Full `npm run build` and Node test suite could not be executed here: required npm dependencies are unavailable and installation failed. Run `npm ci && npm run build` in the Vercel/Node 24 environment before release.
