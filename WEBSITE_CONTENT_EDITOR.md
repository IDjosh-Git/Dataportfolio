# Website Content editor (Idowu Joshua portfolio)

## Owner dashboard

1. Open `owner.html`, sign in with the existing portfolio owner account, and choose **Website Content**.
2. Select **+** on a section, then **+** on an individual field to edit it. Use **−** to collapse either one. Search opens matching sections and fields automatically. **Expand all / Collapse all** controls are available above the sections. Edit the text you want. Each card has a **Restore this section’s original wording** control.
3. Click **Save all website content**. The owner dashboard confirms only after Supabase returns exactly one updated profile. Open the public site in a new tab to view the update.

There are 24 grouped sections and 122 editable public text fields. They include hero headlines, buttons and metrics labels; AI assistant prompts; About Me card titles; Skills, Projects and Process headings; all 4 process steps, 4 specialist quick cards and 3 value cards; YouTube section; Professional Profile; Contact; desktop/mobile/footer navigation, project filters, branding/footer; and optional browser title / meta description. The editing controls do not modify destinations or change the functionality of links/buttons.

**For actual records**, other dashboard tabs remain: **Profile** (name, photo, contact links and full professional bio with unlimited word count), **About Me** (full biography plus detailed journey/expertise/teaching sections), **Skills & descriptions** (skills and descriptions), **Add/Edit/Manage Projects**, and **YouTube videos** (channel URL and individual videos). The About Me headline and intro in Website Content and About Me are synchronized after successful saves.

## Database

The only new field for Website Content is `public.portfolio_profile.site_copy` (`jsonb NOT NULL DEFAULT '{}'::jsonb`). This column was already added to the Supabase project used by the supplied site. The installer `portfolio-headings-upgrade.sql` is an idempotent fallback for another deployment of this package. **Do not run** the original setup SQL again. Existing owner-only update and public read policies apply to the new field. Never put API secrets in Website Content.

## Deploy

For a Vercel project with root set to the repository root, deploy `public/`, `api/`, `lib/`, `vercel.json` and the supporting files. If the project uses `site/` as its root (as some prior distributions did), the matching HTML, JavaScript and CSS changes are mirrored there. See `VERCEL_DEPLOY.md` if available. Do not upload test code as part of the public site.

No SQL is needed for the already-connected project. This package does not itself push changes to GitHub/Vercel.

## What you can edit

- **Website Content (24 groups, 122 text fields):** Homepage headlines and highlighted line, section headings and introductions, call-to-action labels, AI question suggestions and prompts, feature cards, process steps, YouTube introduction, project filters, repeated navigation labels across desktop/mobile/footer, contact section wording, and optional SEO title/description. Search by section or field. Restore one section's original wording without affecting other sections.
- **Profile:** Name, photo, professional title, email, phone, location, LinkedIn/GitHub/résumé URLs, education, experience, certifications, industries and a long professional biography.
- **About Me:** Headline and introduction shared with Website Content, full 500+ word biography, service list, distinctive value, professional journey, expertise, industry experience, approach, outcomes, credentials, learning, teaching, collaboration.
- **Skills & descriptions:** Edit every skill name and description, reorder, add or remove.
- **Projects:** Add, edit, publish and unpublish projects, images and available links.
- **YouTube videos:** Channel link, individual video metadata, ordering, publication and deletion.

The owner-only Website Content fields are saved as plain text, with HTML interpreted as text rather than executable markup. The editor does not grant arbitrary HTML/CSS editing; color themes and component behavior are controlled by the website code. Linking destinations continue to be managed through the existing relevant tabs or unchanged section anchors.

## Verification

The bundled JavaScript test and static HTML/schema test check public-text rendering, owner save confirmation, permission checks in the client, preservation of unrelated settings, and synchronized navigation labels. A real browser navigation smoke test could not run in the supplied sandbox due to local navigation being blocked by the browser policy. After deployment, open the public site and test a heading change before editing many fields.

## Accordion navigation (September 2026)

Every Website Content section and every individual field can expand and collapse. Native keyboard-friendly `<details>` / `<summary>` elements power both levels. Both light and dark mode show the +/− indicators. Searching reveals matching fields without deleting any hidden values. Collapsing a field does not discard your edits; use **Save all website content** to publish. No new SQL changes are needed for this visual update.
