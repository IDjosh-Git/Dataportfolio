# Portfolio V50.6 — Gemini File Reliability

Released 16 November 2026. Baseline: `Portfolio_V50_5_Consolidated_Edition_20261116.zip`, found in the user's Downloads folder. The referenced chat confirmed that the reliability upgrade had not yet been implemented. This release retains the completed V50.5 consolidation.

## Changes

- Added real document extraction: DOCX paragraphs and tables; XLSX sheet names, rows and cell values; UTF-8 CSV, TXT and Markdown. Legacy DOC/XLS require conversion. Office macros, formulas and external links are not executed; formulas use saved cached results. Export Office documents to PDF when embedded images, charts or layout matter.
- PDF text is extracted with original page provenance. Every PDF batch also includes its visual layer, so scans, charts and mixed text/image pages remain available to Gemini. PDFs are split into batches of eight pages. Text is split into sections of at most 18,000 characters, preferring line boundaries.
- Browser orchestration requests one section at a time. Each request has a shared 45-second analysis budget, including authentication and file download, and provider calls have a 20-second timeout. The Vercel route is configured for 60 seconds. Completed sections appear progressively and stay in memory during failures.
- Each selected file has isolated preparation, upload, extraction and analysis. A failed file does not discard other files. Re-running analysis reuses successful files/sections and retries incomplete sections. Changing the files or clearing the editor clears this cache. Refreshing or closing the page clears it too; there is no new persistent document or draft store.
- Gemini requests retry transient network/timeouts, eligible 429 responses and selected 5xx responses at most twice after the first attempt. Backoff respects Retry-After/RetryInfo within the remaining request budget. Long retry delays and permanent key, permission, model, billing and daily-quota errors are surfaced without repeated calls. Malformed, blocked and truncated output is rejected.
- Replaced the generic failure message with named-file and section errors covering unsupported/corrupt/protected documents, encoding, size, storage, API key, permission, model, quota, rate limit and provider failures. Private-upload cleanup failures are visible in the review warnings.
- The server downloads owner-scoped private bytes with the existing authenticated storage route. Supabase URLs are never passed to Gemini as document URIs. Downloads are bounded and checked against metadata and file signatures. Temporary files remain private; cleanup is requested after processing. Interrupted sessions can leave private files that need manual removal.
- Required source references for suggested fields. Text quotations are checked against extracted source text. Unmatched visual citations are labelled inferred; high-risk role, outcome, date, URL and client fields need matching text evidence. Outcome numbers absent from their cited quotation are removed. Client quotations must also occur verbatim. These checks reduce unsupported suggestions; they do not prove every model-written claim. Human review remains required.
- Conflicting title/category/date/URL/client values are left blank with a warning. Narrative suggestions are combined within existing field limits; any truncation is disclosed. A failed regeneration retains the previous suggestion. Accepted cards, replacement confirmation, empty-field-only application, publication reset and impact verification remain in place.
- Added pinned extraction dependencies and a lockfile; patched the transitive UUID dependency. Updated deployment packaging for the PDF worker and preserved the generated Netlify mirror and static asset fingerprints.

## Setup

1. Use Node 24. Run `npm ci --include=dev` followed by `npm run build`. Dependencies are intentionally excluded from the release ZIP.
2. Keep the existing server-side Gemini, owner and Supabase environment settings. `GEMINI_MODEL` optionally overrides the existing `gemini-3.5-flash-lite` default; choose a model available to the project's key that supports images/PDFs, generateContent and structured JSON. This release does not change providers or configure billing.
3. For private uploads of large DOCX/XLSX/text files, rerun the updated `docs/migrations/portfolio-v49-private-ai-inputs.sql` in the same Supabase project, or use the existing Studio storage migration tool. Its embedded migration contract is updated too. The bucket remains private with the same owner-folder policies. Existing PDF/image uploads continue to use the same bucket. No project-table migration is added.
4. Deploy the complete source using the existing Vercel or Netlify workflow. A production deployment was not performed as part of this ZIP delivery.

## Bounds and limitations

- Four selected files, 15 MB per file and 40 MB combined. Small files use the existing inline request path; large originals bypass server request-body limits through private storage.
- PDFs: at most 400 pages; any eight-page batch must fit within 15 MB and 200,000 extracted characters. Oversized batches receive a split/compress instruction.
- Text: at most two million extracted characters. Office archives: at most 40 MB expanded and 5,000 entries. Larger documents must be split; they are never silently treated as fully processed.
- Visual/OCR interpretations require manual verification. Scanned-only high-risk claims are intentionally not filled automatically without matching extracted text. Empty or unsupported material produces warnings rather than invented content.
- The existing per-instance owner limiter now allows 240 section requests per hour. Provider quotas remain separate. Browser retries preserve completed sections only while the page remains open.
- Office headers, embedded images and charts may not be represented by text/cell extraction. CSV/TXT should be saved as UTF-8. DOC, XLS, encrypted Office documents and nonlisted formats must be converted first.

## Verification

- Full build under Node 24.22.3: CSS generation, asset fingerprinting, deployment mirror synchronization, runtime/config checks and 168 automated tests passed. An additional approval-flow interaction test passed separately after being added (169 checks in total).
- Extraction fixtures: real generated PDF, DOCX and XLSX files; multi-batch PDF page provenance and visual fallback; CSV/text chunk reassembly; malformed/empty/binary/oversized inputs.
- Mocked provider and authenticated endpoint tests: retry bounds, backoff, Retry-After, permanent key/quota/model errors, blocked/truncated/malformed output, file isolation, source indices, Office MIME validation, private-byte download and cleanup, section cursors and evidence filtering.
- Browser DOM interaction tests: mixed success/failure, retry only failed files or missing sections, retained manual form values, source mapping and rejection of late results after reset. Existing V50.5 tests retain the editor/review structure and approval safeguards.
- Reliability and private-upload tests also pass under Node 24.22.3. The system's default Node 26.13.0 was used during initial development.
- Dependency audit after the UUID override: zero known vulnerabilities reported by npm.

No live Gemini key, authenticated production session or storage credentials were supplied. Provider, auth and storage requests were simulated in tests; live OCR quality, production quota/model access, storage policy execution and hosted deployment behavior still require a deployment smoke test. Automated DOM checks are not a new visual review of every theme/device combination.

## Reference documentation consulted

- [Gemini document processing](https://ai.google.dev/gemini-api/docs/document-processing)
- [Gemini API errors](https://ai.google.dev/gemini-api/docs/api-errors)
- [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)
- [Supabase private file downloads](https://supabase.com/docs/reference/javascript/storage-from-download)
- [Vercel function duration](https://vercel.com/docs/functions/configuring-functions/duration)
- [Netlify function configuration](https://docs.netlify.com/build/functions/configuration/)
