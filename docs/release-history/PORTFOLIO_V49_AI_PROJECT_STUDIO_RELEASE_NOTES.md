# Portfolio V49 — AI Project Studio

Based on V48; no changes to existing project content, public Groq AI, passwords, Supabase schema or palette definitions.

## What changed

1. **Optional Create with AI** at the start of the existing Project form. The owner can select 1–4 PDF/JPEG/PNG/WebP files, review consent, and request Gemini analysis. Source files are sent through a same-origin owner-authenticated serverless function; they are **not written to public Supabase storage** and are **not included as project attachments**.
2. **Review before use**: suggestions appear per field with AI-reported source file, page/position (when available), brief excerpt and supported/inferred/not-found status. These *are leads to check, not independent verification*. Use an individual suggestion, regenerate only one suggestion, or fill only blank form fields. Manual content is not overwritten without confirmation.
3. **Save Draft by default** for new projects. Applying any AI suggestion to an already published project switches the publication control off until the owner explicitly re-enables it. AI-proposed impact is always **unverified** until the existing owner verification checkbox is checked.
4. **Groq stays the public AI**. This version adds Gemini 3.5 Flash-Lite only to the private Studio document-analysis endpoint.
5. **Mobile-ready** form, touch controls, accessible feedback. No new Supabase schema migration for AI drafting. V48's existing `case_study` migration is still required when saving structured case-study fields.

## Vercel setup (required for AI analysis)

In the existing `dataportfolio` project → Settings → Environment Variables, set these variables for the environment(s) you will use:

| Variable | Required? | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server-side Gemini key created at https://aistudio.google.com/ — never put it in public JS or commit it. |
| `STUDIO_OWNER_EMAIL` | Yes unless owner user ID configured | Exact verified owner email in **Supabase Auth** (not user_metadata). |
| `STUDIO_OWNER_USER_ID` | Recommended | Supabase Auth user UUID; if set, both the email and UUID must match (when both provided). |
| `SUPABASE_URL` | Yes | Existing Supabase project URL. |
| `SUPABASE_ANON_KEY` | Yes | Existing public/publishable project key, used to verify the owner JWT against Supabase Auth. **Do not put a service-role key here.** |
| `SITE_ORIGIN` | Optional | Existing public site origin (if used); ensure request origin matches. |

Redeploy after changing environment variables. The public Groq AI still uses `GROQ_API_KEY` independently.

**To find the owner UUID:** Supabase Dashboard → Authentication → Users → select the owner → copy User UID. Do not send the UID or any key to chat. You may configure only the owner email if you prefer; the server still validates a signed-in, confirmed Supabase Auth user.

## Files and Gemini limits

This safe first release works with **a maximum of four files and 2.65 MB total after optional browser image compression**. PDFs are not recompressed, so large PDFs should be reduced or summarised into a smaller report first. This avoids Vercel's serverless request payload limit and keeps documents in memory without creating a persistent private upload bucket. Larger PDFs would require a different secure multipart/file-processing architecture.

Gemini may have a free-tier quota subject to your own Google AI Studio account and model availability. Gemini free-tier submitted content **may be used by Google to improve products**. This workflow requires explicit owner consent; do **not** submit confidential client data, credentials, proprietary records, or sensitive personal data. Use a suitable protected/paid provider arrangement for confidential work.

The analysis service validates the user JWT via Supabase Auth; requires verified owner identity; checks same-origin requests; validates file types and signatures, payload size, output field lengths and provenance IDs; applies a best-effort instance-local request quota; and never logs file bodies or returns the Gemini key. For stronger production abuse protection, configure Vercel Firewall rate limiting.

## Workflow

1. Sign in to `/owner.html` → **Projects**.
2. Select up to four small documents/screenshots, optionally describe the work, confirm privacy/permission, and click **Analyse & prepare draft**.
3. Review generated suggestions and compare references with the actual files. Apply selected fields or fill only empty fields. Use **Regenerate** to rerun extraction for one field using the files still selected.
4. Supply missing personal contributions, precise dates and actual outcome measurements. Confirm documented impact if applicable.
5. Save as Draft. When you are satisfied, explicitly select **Publish this project publicly** and save. The optional V48 case-study migration must already be installed for structured case-study fields.

## Validation and limits

`npm run build` runs static checks and the full automated test suite. Browser simulation verifies the upload, suggestion rendering and draft safeguards. No production Gemini key or Supabase user credentials were available for an end-to-end live provider test, and no Vercel production deployment is claimed in this package.
