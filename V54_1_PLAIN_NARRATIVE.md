# V54.1 — plain-text detailed narratives

Detailed narratives now use plain headings and paragraphs throughout AI generation, the Studio editor, cloud recovery, saved project descriptions and public rendering. Markdown heading prefixes, emphasis markers, bullet/list prefixes, code fences, decorative separators and common HTML formatting tags are removed. Currency, percentages, ordinary punctuation, negative values, mathematical expressions and technical names such as C#, C++ and snake_case are preserved.

The same normaliser runs on the server and in the browser. It also cleans descriptions merged from older background checkpoints. Pasted narrative text is cleaned immediately, and manually typed formatting is cleaned when the editor loses focus. Existing saved narratives render as clean text without requiring a database migration. Opening an old narrative in Studio shows its plain-text form; the database record is updated only when the owner explicitly saves the project.

The public renderer creates text paragraphs, with no generated bullet symbols and no HTML execution. All existing owner review and publication safeguards remain in place. This update does not bulk-edit published project records or promote production.

Validation: Node 24 complete build and all 226 tests, including seven focused narrative tests for legacy formatting, fenced AI responses, meaningful symbols and figures, safe rendering, editor pasting/blur, server normalisation and resumed-section merging.
