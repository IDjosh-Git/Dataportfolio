# V15 public professional title integration — root-cause analysis

## Reproduced issue

V14 `public/index.html` read `portfolio_profile.professional_title`, then ran `.split("|").slice(0, 2)` before putting the value into the hero, About identity, profile summary, and footer. Any third, fourth, or fifth skill in a saved title was silently dropped. This explains why an admin save succeeded while the public page looked stale.

Another editor, `homepage.profileTitle` in `portfolio_profile.site_copy`, allowed a separate title only on the homepage profile card, creating a second source of truth. V15 retires that edit box and always uses the canonical `portfolio_profile.professional_title`. Existing old override keys in the JSON column are ignored, not deleted or migrated. Other homepage labels remain customizable.

## Corrected contract

1. Admin > Public Profile > Professional title saves `portfolio_profile.professional_title` via Supabase, and reads it back to verify the exact value.
2. Public homepage fetches the row from Supabase with `cache: 'no-store'` and uses the complete saved string **without splitting or shortening** for all title slots.
3. Admin > Homepage editor shows the canonical value in its draft preview and no longer offers a conflicting separate title.
4. A saved profile triggers a cross-tab notification; public tabs revalidate on return and on a recurring schedule.
5. Responsive titles wrap instead of clipping. Initial template title slots use a neutral loading label, not an old professional title.
6. Portfolio assistant reads the current title from the published profile and has no hardcoded role in its system prompt.

## Database validation

Production Supabase profile had a five-part `professional_title` separated by pipe characters while the older public renderer kept only two segments. After confirming the issue, the live profile field was updated to the exact requested title `Data Analyst · Power BI Developer · Excel · SQL · AI` (a delimiter compatible with V14), and public database permissions were verified. This data adjustment corrects the immediate live display; V15 still requires redeployment to stop future truncation. The connected Vercel project already had V14 deployed at diagnosis; this was a source-code defect rather than an outdated V14 deployment.

No destructive database migration is required for V15. Existing settings and content remain intact.

## Deployment

Deploy V15 to the **same production project** (not just uploading the ZIP to ChatGPT). Hard-refresh the public homepage and confirm the title matches Public Profile, including every part. On the Admin overview, use `Check public feeds` to confirm owner/public Supabase visibility. V14's database checks could not detect the presentation bug because they only compared database rows, so V15 includes explicit display-contract regression tests.

## Scope

This fixes the exact hardcoded/truncated professional-title path. Other admin-controlled content still follows the publishing pipeline audited in V14. Branding, fixed UI labels, and page layout are design text rather than database profile fields; if those are to become editable, add fields to the admin before claiming they are driven by Supabase.
