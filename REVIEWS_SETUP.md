# Case-study ratings and testimonials

1. Run `portfolio-case-study-metadata.sql` in the SQL editor of your Supabase project (one time).
2. Deploy this build, open the Owner/Admin project editor, and edit a project.
3. Enter an evidence-backed rating and number of reviewers, or leave the rating empty and count 0. Enter client name and testimonial together, only with permission. Save.
4. Open the published project case-study page; it now shows an honest "Not rated yet" and a blank-review explanation until data is added. Populated sections update after saving/reloading the case study.

The database requires RLS policies permitting authenticated admin updates. If the migration is missing, the save operation returns a schema error. No fake testimonials are generated.
