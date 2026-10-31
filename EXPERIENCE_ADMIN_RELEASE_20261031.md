# Experience and Admin Workspace — October 31, 2026

## Date and factual status
The existing public profile has `experience_text = "2025 till date"`, but **no verified month/day**. Do not set a default day such as January 1. The added nullable Supabase `portfolio_profile.experience_start_date` is intentionally NULL until the owner confirms the actual first relevant professional experience date.

In the owner workspace, use **Profile → Exact professional experience start date** and save Profile. Public `#profileExperience` displays completed anniversaries (UTC calendar) only when a real ISO date exists. Before a confirmed date, it says **Since 2025**; if no year exists it says **Start date not set**. Feb 29 anniversary is March 1 in non-leap years; on the start date before the first anniversary the display says **Less than 1 year**. Focus/visibility and hourly updates recalculate without yearly edits. This is one owner-managed setting, stored centrally, not a visitor preference.

## Deployment and data model
Apply the additive migration `portfolio-experience-date-20261031.sql` before deploying frontend assets. Existing row is not updated; `experience_start_date` remains NULL. RLS stays unchanged: read is public, owner writes require the existing JWT-verified owner policy.

`api/workspace-health.mjs` is a public, secret-free GET route returning only `{"status":"reachable"}`. It confirms a Vercel function route, NOT external deployment authorization or analytics setup. The settings panel explains that content changes do not trigger builds. Missing route/offline browser reports **unverified**, never a false connected status. Netlify equivalent is included.

## Audited changes
- The two profile cards get semantic surfaces and accessible typography with a responsive two-column pair.
- Owner profile edit has a verified-date field and failure feedback; no irreversible defaults or invented experience duration.
- Session, profile, project and pending-review metrics expose unavailable states after bounded waits rather than permanent em-dashes/loading.
- Source event for successful project load already drives accurate recent activity; failures now dispatch a separate event. Analytics are explicitly unavailable if unconfigured, not zero.
- Image and report upload type/size guards operate before upload; project and profile saves report errors.
- Critical forms keep unsaved-change warnings until a successful save; remaining owner forms keep their existing save flows.
- Existing auth, theme registry, reviews, skills, videos, Supabase RLS and public content are preserved.

## Verification limits
The automated test fixtures use synthetic records only. Never use production review/project rows to test updates. Local mock tests do not establish authenticated production upload, email delivery, Vercel deployment, or external links. Owner should test these on an authorized staging account/environment before rollout.
