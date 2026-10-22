# Portfolio feature upgrade — 22 October 2026

## Skills editor: schema mismatch resolved
The original owner skills form stores `skills` as a string array and `skill_descriptions` as a dictionary. It had **no category/proficiency/icon metadata fields** and the public portfolio guessed skill categories from names. This mismatch is corrected by adding `skill_metadata` JSONB to `portfolio_profile` in `portfolio-skills-about-upgrade.sql` and mapping the owner form directly to it.

1. Apply `portfolio-skills-about-upgrade.sql` to the correct Supabase project *before deploying the new editor*; otherwise saving skills will fail with a missing column error.
2. Skill name and description remain backward compatible. Metadata dictionary is keyed by skill name and includes category, numeric proficiency (0–100 or null), and icon_key (safe string). Renaming a skill preserves fields during form submission.
3. Saving includes validation and an accessible inline status message; already-open portfolio tabs receive a BroadcastChannel/storage notification and reload automatically.
4. The public portfolio honors the saved category over heuristic classification and optionally displays proficiency. Icon key is saved but not rendered as arbitrary HTML or fetched remotely, to avoid unsafe/unverified icon references.
5. `admin/index.html` is not the skill form; the actual form is in `owner.html` with behavior in `owner-skills.js`.

## Case study modules
New rating component (vector stars), testimonial, and prompt drawer are **conditional**, not fictitious placeholders. To support optional fields in Supabase, run:

```sql
ALTER TABLE public.portfolio_projects
 ADD COLUMN IF NOT EXISTS review_rating numeric(3,2),
 ADD COLUMN IF NOT EXISTS review_count integer NOT NULL DEFAULT 0,
 ADD COLUMN IF NOT EXISTS client_review jsonb,
 ADD COLUMN IF NOT EXISTS project_prompt text;
```

- `review_rating` must be 0–5; `review_count` > 0 to display rating. Only publish genuine, substantiated review data.
- `client_review` shape: `{ "quote": "...", "name": "...", "role": "...", "company": "..." }`; only shown when quote and name exist.
- `project_prompt` is an optional string. Prompt drawer allows copying it; do not publish confidential prompts or credentials.
- These fields are ready for rendering but are not yet exposed in the owner project editor. They can be filled through a controlled Supabase workflow.

## Visual polish
`portfolio-feature-polish.css` adds consistent radii, editorial spacing, nuanced card lift, image zoom, prompt drawer and testimonial framing, mobile/reduced-motion accommodations. The weekly spotlight stays tied to the existing weekly selection algorithm; custom carousel paging was not implemented in this release.

## Validation
- `npm run check`: PASS (JS syntax, config, 8 palette/mode theme checks, 56 static token contrast assertions).
- `npm run sync-site`: PASS (mirrored `public/` and `site/`).
- Live Supabase save/read, cross-tab refresh, browser responsive snapshots, and actual AA/AAA visual component checks still require a staging environment and owner credentials.
