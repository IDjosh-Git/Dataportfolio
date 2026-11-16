# V51.3 — Formatted project narratives

Adds safe, dependency-free rendering of AI-generated narrative Markdown (`##` / `###` headings, `**bold**`, paragraphs and bullet lists) in AI suggestion review, the owner preview and the published case-study narrative. Formatting is applied using DOM text nodes, not unsafe HTML injection. Existing descriptions remain compatible. Gemini is prompted to produce structured formatting without fabricating evidence. Styles are consolidated into the existing owner and case CSS build sources; no new stylesheet is required.

Validation: JavaScript syntax and runtime/config checks pass. Full npm run build was attempted: 161/163 tests passed; two test suites could not load because local dependencies are not installed. Vercel deployment not verified.
