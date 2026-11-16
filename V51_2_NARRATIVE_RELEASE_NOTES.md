# V51.2 — Evidence-aware narrative suggestions

- Separates owner-confirmed OCR transcription from optional owner notes, passing reviewed text to Gemini and evidence validation for image sources.
- Allows observable dashboard descriptions and summaries based on reviewed transcription while retaining restrictions on unverified authorship, methodology, business impact, client identity and testimonials.
- Normalizes numeric equivalents such as `$899.9m` and `$899.9 million` for evidence checks.
- Adds regression tests for visual narrative retention and unsupported numeric claims.

## Verification
- Syntax checks and targeted tests: passed (9/9).
- `npm run build`: not fully passing in this environment: 161/163 tests passed; two test modules failed to load due to missing installed dependencies (`pdf-lib` and related modules). The source package declares dependencies in `package.json`; run `npm ci` with Node 24 before `npm run build` in a network-enabled environment.
- Actual Gemini generation and Vercel deployment not tested.

The owner must still verify all OCR metrics and suggestions against the original screenshot.
