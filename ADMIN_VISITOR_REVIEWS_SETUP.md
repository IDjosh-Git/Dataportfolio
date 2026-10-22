# Visitor Review Moderation — Admin Studio

1. First apply `portfolio-visitor-reviews.sql` if it is not installed.
2. Apply `portfolio-admin-review-moderation.sql` in the Supabase SQL Editor. It grants only the configured owner account permission to read or change a review status. It does **not** expose visitor emails to public case studies.
3. Deploy the built `site/` (Netlify) or `public/` (Vercel) project output. Run `npm run build` before deployment.
4. Sign in at `/admin/` or `/owner.html`, select **Visitor Reviews**, and choose Pending / Approved / Rejected. Use the project filter and Refresh as needed. Approve, reject, or move a review back to pending.
5. Public case studies use the approved-only database view. Reload the case-study page to see a newly approved review. Public reviews are not live-pushed to already open browser tabs.

## Security and limitations
- Admin authentication and permissions depend on the owner email in both `owner.html` and the SQL policy. Ensure they match the registered account.
- The review form currently posts directly to Supabase; to withstand malicious traffic, add server-side anti-spam checks, CAPTCHA, and distributed rate limiting before a public launch.
- Counts in the admin overview represent loaded reviews (20 at a time), not full database totals.
- This update includes no production Supabase credentials or real review records; test on staging using a real authenticated owner account.
