> **Latest visual release:** The site now uses the Atelier Wine design system and a searchable quick-navigation panel. See [MODERN_WINE_REDESIGN.md](MODERN_WINE_REDESIGN.md) for the features and deployment steps. No Supabase migration is required for this release.

# Idowu Joshua — responsive data portfolio

A modern, responsive burgundy/plum/champagne portfolio with a **light/dark switch**, a YouTube gallery and channel/video editor, Supabase-managed profile and projects, AI assistant, and contact functionality. This is an upgrade of the supplied Idowu Joshua project, not a copy of Edmond Nathan's details or database.

## Deployment

Deploy the contents of this ZIP to the **existing Idowu Joshua repository**. Preserve `public/`, `api/`, `lib/`, and `vercel.json` at the repository root. The Vercel output directory remains `public`; use Framework Preset `Other`. Commit your changes and verify Vercel's deployment succeeds. The `site/` folder mirrors `public/` for optional Netlify deployment, alongside `netlify/` and `netlify.toml`.

## Local verification

Before shipping a change, run the repo checks:

- `npm run sync-site` keeps `site/` aligned with `public/` so the duplicate deployment copies do not drift.
- `npm run check` validates the JS files and confirms the required deployment configuration is present when a feature is enabled.

The existing Supabase project URL and publishable key remain unchanged. The video channel field, video table, and owner policies were already in place; the new skills/About fields are handled separately below. Do not run a full setup SQL or replace the database with Edmond's. If you want to verify the schema, run only the READ-ONLY `youtube-database-check.sql`.

## Owner dashboard

Sign in at `/owner.html`. The **YouTube videos** tab lets you save your own channel URL and add, edit, reorder, publish/unpublish, or delete individual video cards. The public site's video gallery includes search, category filters, and privacy-aware click-to-play YouTube embeds. It does not automatically pull every channel upload; each video must be added through the owner dashboard.

The sun/moon buttons on the public page and owner dashboard remember a visitor's preference. Owner profile Save now checks for a row actually updated and shows a nearby confirmation or useful error. Profile/cover photos must be JPG, PNG or WebP and smaller than 5 MB. The owner sign-in also has a Forgot password option and `/reset-password.html` (requires your domain in Supabase Auth redirect allow-list).

The existing AI assistant and contact serverless functions are preserved, not automatically activated. For live free-tier AI, set server-side `GROQ_API_KEY` from a GroqCloud **Free** account. Never upgrade to a paid plan unless you separately intend to incur charges. For mail delivery, configure the relevant contact email provider settings. Never place a secret key in `public/` or in your repository.

Read `YOUTUBE_AND_THEME_GUIDE.md` for step-by-step instructions and troubleshooting.


## Latest visual update

See `COLOR_CONTRAST_UPDATE.md` for the full light/dark contrast fixes, verification details, and deployment notes. No database migration is required for this color-only update.

## New: Editable Skills, full About Me and long biography

The **About Me** tab in `owner.html` lets you edit the complete public About page, including a 500+ word full professional biography, services, experience, expertise, education, teaching and more. The **Skills & descriptions** tab saves detailed copy for individual skills and permits reordering. The Profile tab's bio also supports more than 500 words and has a live word count. See `SKILLS_AND_ABOUT_GUIDE.md` for details.

Two small additive database columns were already added to the connected Idowu Supabase project and verified. `portfolio-skills-about-upgrade.sql` is retained as a portable migration for other copies; do **not** rerun any original full setup SQL. Existing projects, skills, account and row-level security policies were preserved. Previously empty About fields were initialized with an editable starter draft based on Idowu's existing public profile.

## YouTube duplicate-link fix (latest)

The owner YouTube editor now checks each video ID before saving, identifies an existing entry, offers **Edit existing video**, and shows the detected ID under the URL field. It also handles database `23505` unique-constraint errors gracefully without removing the unique constraint. Read `VIDEO_DUPLICATE_FIX.md`. **No SQL change is required.** The editor retains its duplicate-link protection without database changes.

## Homepage cleanup and horizontal YouTube carousel

Removed the static Other Strengths homepage card so owner-managed Skills use the full available width. The video gallery is now a responsive scroll-snap carousel with swipe/trackpad scrolling, arrow navigation, progress, dark/light contrast and reduced-motion support. Video editing, category filters and click-to-play embedding remain intact. See `CAROUSEL_UPDATE.md`. No SQL changes are required.


## Website Content editor
Open the **Website Content** tab in `owner.html` to update headings, subheadings, all process steps, cards, YouTube wording, CTAs, footer and SEO (24 groups, 122 fields). See `WEBSITE_CONTENT_EDITOR.md`. The connected Supabase project already has the required `site_copy` field.

### Collapsible Website Content fields

The Website Content tab now has +/− expandable sections **and** independently expandable fields, plus Expand all / Collapse all and search that opens matches. Changes to collapsed fields remain in place until you save. This is a UI-only upgrade—no new SQL migration is required.

## Working portfolio AI assistant

See [`PORTFOLIO_AI_API_SETUP_20261031.md`](PORTFOLIO_AI_API_SETUP_20261031.md) for the existing serverless `/api/portfolio-chat` integration, `GROQ_API_KEY` configuration, public Supabase grounding, abuse controls, and deployment verification. Without a configured server-side key, the website continues to offer its knowledge-base answers; a live provider response cannot be assumed.
