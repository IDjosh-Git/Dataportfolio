# Portfolio V50.4 — AI Project Suggestions Improvements

- Expanded detailed-description generation instructions to produce substantial, source-grounded case studies, including context, objectives, methodology, tools, deliverables, findings, outcomes, limitations and next steps. Missing facts must not be invented.
- Applying an individual suggestion now removes only that suggestion from the pending review panel, while preserving all other suggestions. Bulk fill-empty also clears each successfully applied suggestion.
- Added AI suggestions for project URL and client review metadata (name, role, company, exact approved testimonial), alongside all previously supported text fields. AI must not invent URLs, identities or endorsements.
- Owner-only publication and impact verification controls remain manual, as do file attachments.
- Increased model output token budget to accommodate a substantive description.

Testing: JavaScript syntax and existing AI drafting tests passed. Actual Gemini output requires configured credentials and an authenticated owner session.
