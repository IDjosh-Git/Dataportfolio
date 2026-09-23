# Idowu Joshua portfolio — YouTube, themes and account recovery

## Existing database: no migration necessary
The uploaded website uses Supabase project `hotysnqorkqbiconjskl`, NOT Edmond Nathan's new project. Its `portfolio_profile` already has `youtube_channel_url` and its `portfolio_videos` table already has the column `youtube_id` (an 11-character YouTube video ID), `title`, `description`, `category`, `sort_order`, `is_published` and `created_at`. It also already has owner-only write and published-only read policies. **Do not run an older setup SQL, delete policies, or copy Edmond's database credentials.** You may run the read-only `youtube-database-check.sql` to confirm.

## Deploy to Vercel
Upload all files at the root of this package into the existing portfolio repository: `public/`, `api/`, `lib/` and `vercel.json` must remain at the repository root. Vercel's Output Directory is `public`. If using Netlify instead, deploy the `site/` mirror together with `netlify/functions/` and `netlify.toml`. Refresh the deployed page after the new deployment.

## YouTube: update via owner dashboard
Sign in at `/owner.html`, click **YouTube videos**, paste your own channel link in the channel field, and click **Save channel link**. It accepts `youtube.com/@handle`, `/channel/UC…`, `/c/name`, or `/user/name`. Click **Add video**, enter a genuine public YouTube watch, Shorts, live, or `youtu.be` URL plus title and optional description/category. Choose Publish and save. You can edit, unpublish, reorder, or delete videos later. The public gallery filters videos by category, supports search, and loads a YouTube player *only after a visitor clicks a thumbnail*. Individual videos do not sync automatically from YouTube; you publish them in the dashboard. No YouTube API key is required.

## Light/dark themes
The sun/moon button appears on the homepage and the owner dashboard. A visitor's preference is stored in that browser, and the system color preference is used until a choice is made. The theme is local to each visitor and does not need Supabase.

## Forgot password
The owner login includes a **Forgot password?** link and `public/reset-password.html` allows you to set a new password. Configure Authentication → URL Configuration in **this** Supabase project with Site URL set to your deployed domain. Add `https://YOUR-REAL-DOMAIN/reset-password.html` (and, if needed, the existing domain's `/**`) to Redirect URLs. Use the recovery email from the new Forgot password button. Never expose a Supabase service-role key in website files.

## Other improvements
Save profile now checks that a row was actually updated and shows a status near the button. Images are limited to JPG/PNG/WebP under 5MB. Owner project-list titles are escaped rather than rendered as raw HTML. The existing AI and contact backends are retained; the AI still requires a server-side `OPENAI_API_KEY` and appropriate API billing, and the contact backend requires its own configured provider. This update does **not** turn on or pay for those services.

## Testing
The local tests check HTML references, both mirrored sites, theme toggling, YouTube link validation and gallery filtering, owner video actions with mocked Supabase responses, and password-reset form behavior. A real browser sign-in and real Supabase write must be tested after deployment; these tests never write to your live database.

## Duplicate YouTube video links

If a link points to a saved YouTube video, the editor displays its video ID and offers **Edit existing video** instead of creating a duplicate. For a second entry, paste the link to a different YouTube upload. The unique database constraint is intentional; do not drop it. See `VIDEO_DUPLICATE_FIX.md` for instructions.
