# V50.8 — Cross-format evidence guards

Supported uploads: PDF, DOCX, XLSX, CSV, TXT, MD, PNG, JPEG and WebP (within existing size/count limits). Unsupported formats are rejected rather than silently interpreted.

## Changes
- Enforces source-quoted numerical claims for all major narrative fields, not just impact/role.
- Rejects unsupported numbers and adds an explicit review warning.
- Strengthens Gemini prompt to distinguish source identity from filename and generic dashboard templates, and to abstain on illegible screenshots.
- Preserves V50.7 section retry and per-file success retention.

## Verification
- 7 targeted regression tests passed.
- Overall test run: 156 passed, 2 test files could not load due to missing pdf-lib dependency in this environment; no live Gemini request was run.
- OCR for images remains Gemini visual interpretation; Office embedded charts/images are not extracted. No claim of universal accuracy is made.

## Production acceptance tests
For each format, upload a clear document, a low-quality/blank document, and a document with contradictory metrics. Confirm supported facts are retained, unsupported facts are blank, warnings are visible, and retries preserve successful sections. Check live Gemini configuration, deployment build, API quota and actual dashboard output before production release.
