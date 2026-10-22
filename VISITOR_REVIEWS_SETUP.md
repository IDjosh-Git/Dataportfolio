# Visitor review setup

1. Run `portfolio-visitor-reviews.sql` in your Supabase SQL Editor (first confirm `portfolio_projects.id` uses UUID).
2. Run `npm run build` and deploy its configured output (`site` on Netlify, `public` on Vercel).
3. Open a published case study and submit a test review. New reviews have status `pending` and will not appear publicly until approved.
4. In Supabase Table Editor, open `project_reviews`, review content, and change `status` to `approved`. Or use the example SQL in the migration with the real review UUID.
5. Refresh the case study to see the approved review and recalculated average. The case study keeps its separate owner-written client testimonial.

## Security and operations
- Visitor emails are stored privately and excluded from the public view. Visitors never receive permission to read raw reviews.
- Static anonymous forms cannot reliably enforce per-IP rate limits, prove reviewer identity, or prevent sophisticated spam. Before a public launch, add an Edge Function with CAPTCHA verification, per-IP/identity rate limits, and abuse monitoring. Configure email verification if “verified reviewer” badges are desired.
- Counts currently read up to 1,000 approved reviews per project. For high-volume sites, use a server-side aggregate RPC and paginated view.
- Never fabricate customer reviews or merge visitor ratings into manually entered owner ratings.
- Supabase API permissions and RLS should be verified on a staging project before production rollout.
