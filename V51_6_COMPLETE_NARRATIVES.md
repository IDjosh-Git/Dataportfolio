# V51.6 — Narrative suggestions and active generation button

- The reviewed-evidence button is an explicit clickable button and now visibly shows “Generating suggestions…” while processing; it is disabled during a request to prevent duplicate submissions, then restored.
- The prompt prioritizes evidence-backed short summary, detailed description, and solution, including per-field citations and avoiding unverified numerical assertions.
- If these narrative fields are absent after initial generation, the interface automatically retries each missing field individually. A “Regenerate missing narrative” button remains available for manual retry.
- Numerical validation now removes unsupported numerical sentences rather than discarding an entire otherwise-supported narrative. Unsupported ownership, impact, methods and testimonials remain subject to existing safeguards.
- No suggestion is automatically applied or published; review and click Use suggestion for each field.
- Tests cover qualitative preservation and numeric removal. Full production build not validated in this environment.
