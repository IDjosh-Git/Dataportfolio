# V51.0 Free AI reliability foundation

Based on V50.9.4. This is a focused, low-risk reliability update, not a complete redesign of the Admin user interface.

- Default Gemini model changed to `gemini-2.5-flash-lite` (subject to availability and eligibility on the user's API key). `GEMINI_MODEL` environment override is retained.
- Free-tier daily quota failures now show actionable, non-billing recovery guidance.
- Fatal provider failures preserve machine-readable `providerCode`, `retryable: false`, and `recovery` metadata in failed analysis responses.
- Existing extraction, evidence checking, owner authentication, and review/apply flow are preserved.
- Added `scripts/test-v51-free-tier.mjs` for daily quota, temporary throttling, and invalid-key behavior.

## Validation
- JavaScript syntax checks passed for both modified modules.
- All three new free-tier unit tests passed using local Node v22.16.0.
- Full `npm ci` / `npm run build` was NOT completed in this environment (dependency installation timed out; project specifies Node 24). Vercel deployment is unverified.

## Deployment
- Deploy using Node 24 as specified by `package.json`.
- Set `GEMINI_API_KEY` to an eligible Google AI Studio key. Do not enable paid billing solely for this feature.
- If `GEMINI_MODEL` is set, confirm that model supports the requested API and is eligible for free usage; otherwise remove the override to use the new default.
- Run `npm ci && npm run build` in the deployment environment and review the complete build log before marking the release production-ready.
