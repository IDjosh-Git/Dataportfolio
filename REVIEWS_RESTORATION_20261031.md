# Project ratings and testimonial restoration — 31 October 2026

## Overview
The project case-study page again displays its visitor star-rating form, approved reviews, rating distribution and sort controls. The form was present in the source but hidden in the latest audit build, and the `visitor-reviews.js` controller was not included in `case-study.html`. Both are restored without altering the portfolio layout or theme architecture.

### Visitor submissions
- Use the `Rate this project` form on any published project case study.
- Provide a 1–5 star rating, name, private email and a review of 20–1,000 characters; title optional.
- Submissions are stored in Supabase `public.project_reviews` with a server-enforced `pending` status. They are *not* shown or counted until approved by the owner. A honeypot field, client validation and submission timeout are provided; database constraints and RLS are the security authority.
- The public `project_public_reviews` view contains only **approved** reviews on **published** projects and excludes reviewer emails. Ratings and averages are computed only from this public approved view. Legacy manually entered aggregate `review_rating` / `review_count` fields are retained for backward compatibility but do **not** produce public ratings.
- A viewer can sort approved reviews; only approved reviews are counted. Public ratings are visitor opinions, not independently audited client results.

### Owner moderation
Open **Owner dashboard → Visitor Reviews**. Use Pending / Approved / Hidden filters. The authenticated owner may Approve, Move to Pending, Hide/Reject or Delete reviews. Unauthorized visitors cannot change review status. Deletion is restricted by the new `project_reviews_owner_delete` RLS policy. Review old approvals for independence and accuracy before relying on them as testimonials.

### Client testimonials
The existing owner project editor retains client name, role/company and testimonial fields. To publish a client quotation, **explicitly check** the new authenticity/publication-permission confirmation and save. The case study renders it only when `client_review.verified === true` and both name and quote are populated. Older, unverified entries remain private. No testimonial content or rating was invented by this release.

### Database change
`portfolio-review-owner-delete.sql` documents the **already-applied** owner-only DELETE grant/policy in the existing Supabase project. Other review structures and policies already existed and were not recreated. No service-role key is needed in browser code.

### Validation
- Local build, JavaScript syntax, theme, contrast, navigation, AI and audit regression checks.
- Browser simulation at desktop and mobile: approved aggregate loads, unverified client testimonial stays hidden, review submission sends only visitor fields without `status`, form shows pending-moderation confirmation, and submitted reviews do not appear without subsequent approval.
- Browser simulation with an explicitly verified client review: testimonial displays.
- Live DB transaction (rolled back): anonymous role can insert a review with pending default; anonymous update to approved is denied. Admin-only DELETE RLS policy verified.

### Deployment
This ZIP is not deployed. Deploy the updated source to Vercel. The public case study is accessible via `/case-study.html?id=<project-uuid>`. No additional environment variable is required for reviews. Verify a genuine end-to-end submission with an actual visitor and owner session after deployment; browser and database tests in this release did not insert a real published review.
