# V51.8 Visual-first dashboard analysis

- PDF files were already submitted to Gemini as visual inline data; the previous evidence gate discarded most image-only suggestions.
- The prompt now explicitly requests interpretation of charts, KPIs, labels, and layout.
- Observational and clearly inferred suggestions for safe narrative fields are retained for human review.
- Client testimonials, attribution, business impact, dates and URLs still require independently documented evidence.
- Unverified numerical claims are withheld while retaining other narrative.
- Existing review/use/reject functionality is retained from V51.7.1.
- Two targeted visual-first tests passed. Full production build and live Gemini integration were not verified; deploy using Node 24.
