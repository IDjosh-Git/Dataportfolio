# V51.7 — Full-form AI suggestions and owner review

- AI prompt requests suggestions for every evidence-supported field, not just metadata or the three main narratives.
- Suggestions appear in editable text areas; edit before clicking Use suggestion.
- Each suggestion has Use, Reject and Regenerate controls. Rejected suggestions do not overwrite the form.
- Empty unsupported fields are listed under Needs your input, with individual regeneration controls.
- Generate suggestions from reviewed evidence is a clickable button with a loading state. It no longer automatically makes serial narrative retry requests after the initial generation, avoiding the V51.6 request-sequence regression.
- Publishing is blocked while AI suggestions remain pending; publishing requires explicit owner confirmation. Existing edits are preserved unless a replacement is confirmed.
- Unverified metrics and unsupported client claims remain subject to the existing evidence-grounding rules.

Validation: JavaScript syntax checks passed. Full `npm run build` and browser integration tests could not be completed in this environment: npm dependency installation timed out and the available Node runtime is v22.16.0, whereas this project requires Node 24.x. Deploy only after successful build verification.
