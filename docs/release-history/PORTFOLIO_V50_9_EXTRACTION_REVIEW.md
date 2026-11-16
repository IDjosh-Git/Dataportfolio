# V50.9 — Source extraction review

Adds a separate owner-reviewed transcription step before project suggestions. Image and scanned PDF first sections use Gemini OCR-style transcription; text-based first sections show extracted text. The owner can correct text and must confirm it before generation. Original source is still sent to Gemini during drafting.

Limitations: preview currently covers only the first section, one file at a time. It does not guarantee OCR correctness, and it does not parse embedded Word/Excel images. Validate on Vercel with real Gemini credentials before production deployment.
