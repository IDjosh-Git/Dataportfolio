# V51.5 — PDF dependency and Gemini diagnostics

- Based on V51.4.
- Promotes `@napi-rs/canvas` 1.1.1 from a transitive optional dependency to an explicit production dependency in `package.json` and `package-lock.json` so Vercel can package PDF.js canvas support.
- Logs Gemini HTTP status, model name, error classification, and the provider's brief reason (with standard Gemini API-key patterns redacted). No full request body or document is logged.
- The browser still receives the existing safe, generic error messages. Inspect Vercel runtime logs for `[portfolio-ai] Gemini request failed`.
- This release does not claim to solve model access or quotas; those require the actual Google API response and credentials available only in deployment.
- Redeploy with Node 24.x and confirm the PDF.js warnings are gone and the Gemini request result is visible.
