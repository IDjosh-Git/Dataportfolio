> **Current consolidated release notes:** [PORTFOLIO_RELEASE_NOTES.md](PORTFOLIO_RELEASE_NOTES.md). Previous release files are archival.

# Portfolio — consolidated project guide

This is the single current guide for setup, operation, release history and deployment troubleshooting. It consolidates 57 former note and log files, removes duplicate and superseded instructions, and retains the executable SQL files separately under `docs/`. The maintained application is the V54.1 plain-narrative edition with the Vercel PDF-gallery build fix.

The source is a tested release candidate. Production promotion and final production end-to-end checks require approval of the exact target. Passing automated tests alone is not a production-readiness certification.

## 1. Install and build

Use **Node 24** and run these commands from the folder containing `package.json`:

```sh
npm ci --include=dev
npm run build
```

On Windows, use `npm.cmd` if PowerShell prevents running the npm script. Keep the lockfile. Development dependencies are needed during the build because they include the test environment. Dependencies are not included in the source ZIP.

The build prepares PDF.js browser files, generates five page CSS bundles, fingerprints assets, generates the Netlify `site/` mirror, and runs runtime/configuration validation plus the complete regression suite. Vercel serves `public/`; the `site/` folder is generated for Netlify compatibility.

The most recent functional source and deployment-shaped Vercel builds passed **229 tests**, with zero failures or skipped tests. See section 8 for what was checked live and what still requires production verification.

## 2. Project structure

| Path | Purpose |
| --- | --- |
| `README.md` | This consolidated guide; the only project note document |
| `public/` | Maintained website, Studio, browser controllers and generated public assets |
| `styles/pages/` | Five maintained page stylesheets |
| `styles/shared/`, `styles/manifest.json` | Active shared styles and bundle composition |
| `api/`, `lib/` | Server endpoints, document extraction, AI processing and build-safe schema contracts |
| `scripts/` | Build, synchronisation, validation and regression tests |
| `supabase/functions/portfolio-ai-runner/index.ts` | Durable background AI runner |
| `docs/*.sql`, `docs/migrations/*.sql` | Executable database setup and historical migrations |
| `.env.example` | Configuration names and placeholders, without credentials |
| `site/` | Generated Netlify mirror; excluded from the compact source ZIP and Vercel upload |

Keep `public/robots.txt`: it is a website asset, not a project note. Do not edit generated CSS or `site/` as the maintained source. Edit `styles/` or `public/`, then rebuild. Historical-looking stylesheet filenames are retained where the active manifest still uses them.

## 3. Studio and public website

The header theme panel now offers colour palettes only; the redundant published dark/light display-mode controls were removed.

Studio startup now waits for the redesigned workspace and the session decision before displaying controls, with a recoverable loading error instead of revealing the legacy layout. Studio labels, hints, field borders and status colours use independent light/dark workspace tokens rather than the public palette. Three startup regression tests cover the reveal order and recovery.

Public layout refinement: on desktop the Professional Bio card follows the full portrait card height. The biography remains keyboard-scrollable when expanded. On narrow screens both cards stack naturally. Footer Explore links run horizontally and wrap as needed.

Open `/owner.html` and sign in with the existing confirmed portfolio owner account. Password recovery uses the existing Supabase account; keep credentials in the browser and hosting settings.

Studio has 12 management sections: Dashboard, Homepage, What I Do, About Me, Tools & Skills, Identity & Contact, Page Headings, Add & Edit Projects, Published Projects, Visitor Reviews, YouTube Gallery and Site Settings. Dashboard shortcuts, section search and the Project Library's text/visibility filters use the existing controls and project identities.

The project editor has six steps: Overview, Project story, Results, Media, Client feedback, and Preview & publish. Navigation keeps entered content mounted. Save a draft explicitly before leaving when files or project-record changes must be retained.

### Writing and publishing

- Detailed narratives use plain headings and paragraphs. Markdown markers, list prefixes, code fences and decorative separators are cleaned. Currency, percentages, negative values, ordinary punctuation, arithmetic and names such as C#, C++ and snake_case are preserved.
- Pasted narrative formatting is cleaned immediately. Manually typed formatting is cleaned on blur. AI output, server merges, recovered drafts, explicit project saves and public rendering use the same plain-text normaliser.
- Existing narratives render cleanly without a bulk database rewrite. Opening an old project shows its plain-text narrative; the stored project record changes only after an explicit save.
- Structured case-study fields provide separate problem, objectives, contribution, data, approach, solution, impact, evidence, limitations and learning sections. Empty sections are hidden publicly. Avoid repeating the full narrative in every field.
- Outcome claims require owner confirmation of supporting evidence and publication permission. Verified client testimonials require genuine, approved quotations. Visitor ratings remain separate, moderated submissions.
- The exact public preview uses the public case-study renderer inside an unpublished in-page dialog. It includes stored media and supported unsaved previews, does not publish the project, and hides visitor review submission.

### Appearance, identity and media

Studio's light/dark workspace preference is independent of the public website's appearance. Use the website appearance controls to publish the public palette and mode.

Homepage controls include its introduction, featured project/weekly rotation, featured visibility, quick statistics and professional profile card. The card's supporting line can be Automatic, Custom or Hidden. Edit the professional portrait and title in the profile controls. Existing skill metadata, certifications and experience-start-date features remain available.

Website branding uses the existing public media bucket and profile settings. The logo control accepts supported PNG/JPEG/WebP images up to 2 MB; save the profile to publish it. The initials fallback remains available. Logo/profile changes preserve unrelated homepage settings.

YouTube channel settings and individual published videos remain separate workflows. The public video gallery retains search, filters and playback. Public project discovery, the curated FAQ and the floating portfolio assistant remain available.

### Autosave and attachment visibility

Project text recovery saves privately to cloud and this device. Revision checks prevent an older tab from silently replacing a newer cloud draft. Restore or resolve an available newer recovery copy before syncing further changes. Recovery does not automatically restore publication, verification, destructive file flags or file selections.

**Draft project records and AI processing sources are private. Manually saved cover, report and gallery files have public file URLs, even for a draft project.** Attach only material cleared for public sharing. Confidential processing documents belong in the separate private AI upload. An autosaved text draft is not a saved media upload.

For a PDF gallery, select a PDF report and explicitly enable gallery generation. Up to 12 pages of a PDF of at most 15 MB render locally. Review them, wait for rendering to finish, and explicitly save to upload. Reopening a saved project preserves its existing gallery unless a replacement gallery is saved. File cleanup follows confirmed project changes; failed saves attempt to remove newly uploaded files.

## 4. AI drafting and recovery

The public portfolio assistant and the owner's project-drafting assistant are separate services. Public chat uses the existing Groq-backed endpoint; private project drafting uses server-side Gemini credentials.

For project drafting:

1. Select 1–4 supported source files and provide optional context.
2. Confirm that the sources may be sent to Gemini and that sensitive material has been removed.
3. Review and correct the extracted source text, then confirm it.
4. Generate suggestions, or enable private source retention and choose **Process in background**.
5. Review suggested text and citations. Apply supported empty fields or individual suggestions, then save the project explicitly. Nothing is published by AI processing.

Manual content is preserved when applying results to empty fields. Conflicting title, category, date, URL or client values are withheld for manual resolution. Unsupported numerical claims and unsupported high-risk assertions are withheld or flagged. Visual observations may be labelled inferred; evidence checks do not independently verify every AI-written statement.

Supported formats are PDF, DOCX, XLSX, CSV, TXT, Markdown, JPEG, PNG and WebP. Convert legacy DOC/XLS files first. Use UTF-8 for text/CSV. Office extraction covers text and saved cell values; it does not execute macros or recalculate formulas. Export to PDF when charts, embedded images or layout matter.

| Limit | Behaviour |
| --- | --- |
| Selected files | 1–4; up to 15 MB each and 40 MB combined after supported image optimisation |
| Small inline requests | About 2.65 MB combined; larger files use private Storage to avoid request-body limits |
| PDF analysis | Up to 400 pages, processed in batches of up to eight pages; oversized batches must be split/compressed |
| Text extraction | Up to two million extracted characters; sections of at most 18,000 characters |
| Office archives | Up to 40 MB expanded and 5,000 entries |
| Request processing | Shared analysis deadline; completed sections are retained when later sections fail |
| Background jobs | Up to two active jobs and 10 jobs per day; up to 128 completed section steps |
| Background attempts | Up to five attempts for a failing section; successful sections reset the attempt count |
| Lease | 180 seconds; stale lease tokens cannot overwrite a newer attempt |
| Background retention | Private sources and results expire after 24 hours |

Transient provider failures use bounded retries/backoff. Invalid credentials, unavailable models, permissions and daily quota failures require the indicated owner action rather than repeated calls. Provider availability and free-tier eligibility depend on the configured account; this project does not enable billing automatically.

### Returning to work

Browser-based **Resume saved AI analysis** restores owner-retained browser workflow progress. Durable server jobs are a separate workflow: reopen the same project's editor and select **Load saved background job**. Completed results can be added to editable fields without publishing.

Background processing continues after the editor closes. Cancellation prevents future section claims and queues actual Storage-object cleanup before deleting the job. A provider request already running may finish, but cancelled or stale results cannot be committed. Background uploads are separate from browser-resume uploads so clearing one workflow does not delete the other's sources.

## 5. Hosting and configuration

The confirmed project is Vercel `dataportfolio`, using the existing DataLearning Supabase project (`hotysnqorkqbiconjskl`). The known public address is [idjoshportfolio.vercel.app](https://idjoshportfolio.vercel.app/); the review address is [staging Studio](https://dataportfolio-staging-esoterikjoshua.vercel.app/owner.html). Confirm the exact production destination before promotion.

Use Node 24, build command `npm run build`, and output directory `public`. Preserve existing environment settings. An explicit install command, when needed, is `npm ci --include=dev`. Do not deploy the generated `site/` mirror to Vercel or create a replacement project as a workaround.

| Server setting | Purpose |
| --- | --- |
| `SITE_ORIGIN` | Confirmed canonical production origin without a trailing slash |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Existing Supabase project and public/publishable API access |
| `STUDIO_OWNER_EMAIL`, `STUDIO_OWNER_USER_ID` | Confirmed owner authorisation; both are used by the configured deployment |
| `GEMINI_API_KEY` | Private project drafting provider credential |
| `GEMINI_MODEL` | Optional model override; verify support and access for the configured account |
| `PORTFOLIO_WORKER_SECRET` | Server-only worker credential, at least 40 characters |
| `GROQ_API_KEY` | Existing public portfolio chat provider credential |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Direct contact-email delivery |
| `TURNSTILE_SECRET_KEY`, `TURNSTILE_SITE_KEY` | Optional paired contact-form challenge configuration |

Keep private credentials in hosting settings or local untracked environment files. Do not put Gemini, Groq, Resend, worker or Supabase service-role credentials into browser code, Git or a source ZIP. Public Supabase keys are not a substitute for RLS and owner checks. Preserve the configured owner IDs and email when using this project's SQL and client setup.

The contact form reports whether direct delivery is configured. When it is unavailable, the existing email-app fallback remains available. Actual contact delivery and challenge behaviour need checking on the final production target.

### Deploying a reviewed change

For the existing Git integration, commit the required source files to the connected repository. Pushing to its production branch can trigger a production deployment, so verify the target and release approval first. A preview can be created with the authenticated Vercel CLI using `vercel deploy` from the linked project; inspect its complete build log before promotion.

Keep the previous compatible source/deployment as a rollback option. Do not treat a successful preview, a cached build or an old release note as proof of complete production operation.

## 6. Database and background-worker setup

SQL files are executable setup assets, not additional note documents. They are retained in `docs/` and `docs/migrations/`. Inspect existing schema and migration history before applying them; do not rerun every historical migration indiscriminately. The current background schema includes project-specific owner and callback values that must match the confirmed project.

| SQL asset | Purpose |
| --- | --- |
| [Structured case-study migration](docs/migrations/portfolio-v48-structured-case-study.sql) | Optional `case_study` fields |
| [Private AI source migration](docs/migrations/portfolio-v49-private-ai-inputs.sql) | Private owner-scoped Storage and supported source MIME types |
| [PDF gallery migration](docs/migrations/portfolio-v52-7-pdf-gallery.sql) | `media_gallery` column for public report images |
| [Workspace schema](docs/workspace-schema.sql) | Owner-only cloud recovery with revision handling |
| [Public review view grants](docs/public-review-view-grants.sql) | Safe public review columns without exposing moderation email data |
| [Background AI schema](docs/background-ai-schema.sql) | Durable jobs, quotas, RLS, leased claims, private configuration and scheduled invocation |
| `docs/migrations/` | Existing reviews, moderation, profile/skills, experience, headings, appearance and quick-stat upgrades |

Several historical migrations are additive/idempotent; the background setup is an installation migration and should not be reapplied over an already-created schema. These SQL files are not automatically executed by a Vercel build. A source packaging fix does not require rerunning database migrations.

For durable background processing:

1. Install the matching background schema in the confirmed Supabase project through its migration workflow.
2. Deploy `supabase/functions/portfolio-ai-runner/index.ts` as `portfolio-ai-runner`. It authenticates with its own secret; gateway JWT verification is disabled only for this custom-authenticated function.
3. Generate a worker credential with at least 40 characters. Store the same value in Vercel's sensitive `PORTFOLIO_WORKER_SECRET` setting and in Supabase Vault as `portfolio_worker_key`.
4. Configure `portfolio_private.worker_settings` with the confirmed deployment's HTTPS `/api/project-worker` callback. Enable it only after that compatible deployment is built and tested.
5. Schedule `select portfolio_private.invoke_ai_worker()` with the existing `pg_cron` extension once per minute. It avoids outgoing calls when there is no pending work or cleanup.

Example callback configuration, after substituting the approved destination:

```sql
insert into portfolio_private.worker_settings(singleton,callback_url,enabled)
values(true,'https://CONFIRMED-PROJECT.vercel.app/api/project-worker',true)
on conflict(singleton) do update
set callback_url=excluded.callback_url,enabled=excluded.enabled;
select cron.schedule('portfolio-ai-worker','* * * * *',
  'select portfolio_private.invoke_ai_worker()');
```

The runner uses Supabase's built-in service role internally to claim jobs and sign a short-lived private-source download. User access tokens are not persisted for background work. The Node worker validates the owner, source location/type/size, bounded download and cursor before processing a section. Only the server can update job progress or retrieve configuration credentials.

Protected staging uses project-scoped Vercel automation access stored in Supabase Vault as `portfolio_worker_preview_access`. The runner attaches it as `x-vercel-protection-bypass`; Deployment Protection remains enabled. It is separate from the worker authentication secret and never included in browser configuration or source packages. Revoke/rotate it in Vercel and Vault when access must change.

Temporary preview share links are supported through a cookie exchange before POST, without following POST redirects. They expire and are unsuitable for permanent processing. The configured stable staging worker does not depend on such a link. At rollout, change the callback to the approved production endpoint and verify a real job there.

## 7. Troubleshooting and maintenance

### Vercel ENOENT for the PDF-gallery SQL file

`.vercelignore` deliberately excludes `docs/` and `*.sql`. The corrected gallery test imports its always-available schema contract from `lib/v52-7-migration.mjs`; when the SQL archive exists locally, it also checks that its content agrees after normalising line endings. V48/V49 use the same contract pattern.

If updating an older checkout, commit both `lib/v52-7-migration.mjs` and `scripts/test-v52-7-pdf-gallery.mjs`, then build the new commit. Redeploying the original failing commit will reproduce its error. Do not remove tests, change the build command or rerun a Supabase migration to fix this packaging error.

The corrected complete source and a clean deployment-shaped tree with no docs directory or SQL files both passed all 226 tests. A Vercel preview using those same exclusions also completed successfully.

### Other recovery paths

| Symptom | Check or recovery |
| --- | --- |
| Signed-out Studio | Enter the owner password and select Sign in to Studio; use the existing password-recovery flow when necessary |
| Newer cloud draft/conflict | Restore or resolve it; do not repeatedly overwrite it from an older tab |
| Unsupported/empty/oversized file | Check format, encoding, protection and extraction limits; convert or split the source |
| Missing Gemini key, model or quota | Correct the indicated server/provider setting; retain the original source and retry only when eligible |
| Failed background job | Read its owner-visible error, correct the cause, then retry the saved job |
| PDF still rendering | Wait for completion, or disable gallery generation before saving the report |
| Save not confirmed | Retain the editor/source files and inspect the owner permissions or connection; do not assume a failed response saved the record |
| Contact form unavailable | Verify the contact settings and use the provided email-app fallback |

Monitor Vercel runtime logs, Edge Function logs, `cron.job_run_details` and job status/steps/errors. Do not log source documents, signed download URLs, user tokens or credentials. Leaked-password protection and shared-project function access notices must be reviewed separately; unrelated applications were not changed as part of this portfolio work.

Before an incompatible rollback, set `portfolio_private.worker_settings.enabled=false`. Preserve the jobs and private source bucket, restore a compatible worker/callback, and then re-enable processing. Deleting owner data is not a rollback mechanism.

## 8. Verification and remaining release gates

| Evidence | Recorded result |
| --- | --- |
| V54.1 source and clean source-ZIP builds | Node 24; 226 tests passed, no failures or skipped tests |
| Vercel packaging repair | Clean dependency install and complete build without docs/SQL passed; matching Vercel preview READY with 226 passing tests |
| Studio | All 12 workspaces and six editor steps exercised; project filtering and dashboard shortcuts checked |
| Responsive interface | Desktop and 390-pixel mobile checks; no horizontal overflow in the final reviewed layouts; navigation opens/closes |
| Cloud recovery | Live owner recovery/persistence and revision-conflict protection checked |
| PDF media | Synthetic two-page report and two gallery images saved, reopened and loaded in the real unpublished public renderer |
| Durable AI | Real two-section Gemini job completed with the editor closed; results recovered on reopening, filling eight empty fields while preserving manual title/summary |
| Plain narrative | Seven focused tests; live preview showed six plain paragraphs, no raw Markdown or generated list elements, and preserved financial figures |
| Security/recovery | Owner isolation, protected state/configuration, lease recovery, stale-write rejection, retry ceiling and cancellation checks passed |
| Test cleanup | Synthetic project, uploaded media, private AI source/job and cloud recovery copy removed; 12 published projects remained |
| Returning sessions | Dashboard featured-project status and homepage editor load successfully after authentication has already completed |

These results describe the recorded checks, not a perpetual service guarantee. Earlier V53 screenshots used a sample page with saves disabled; later V54 checks exercised the real authenticated workflows above. Historical simulated tests and dependency-cache audit output should not be presented as new production, physical-device, provider or security-audit evidence.

Before production readiness is declared, approve the final target/promotion, configure and test its worker callback, complete a public publish/unpublish cycle through the real owner and anonymous interfaces, and verify owner login, media, selected theme, reviews, contact/AI delivery, monitoring and compatible rollback on that address. A sustained load test, backup/restore drill and production alerting exercise were not completed by the documented work.

## 9. Compact release history

This history records the purpose of the former notes; the current instructions and validation scope above supersede their older setup commands, test counts and unfinished-feature statements.

| Releases | Consolidated changes |
| --- | --- |
| V32 | Compact project discovery, curated/show-all views, search/category filtering and accessible responsive cards |
| V33–V35 | Profile experience and contact refinements; hero/gallery improvements; clearer separation of the public site and Studio; navigation and unsaved-change handling |
| V36–V38 | Mobile/keyboard-safe AI panel, growing composers and welcome area; profile supporting-line controls with Automatic/Custom/Hidden modes |
| V39–V45 | Mobile Studio cleanup, unified workspace and appearance controls, theme-selector placement, editable logo/initials, same-tab navigation, discreet Studio entry and calmer surfaces |
| V46 | Source/layout maintenance, CSS delivery, reduced-motion/touch behaviour, generated-mirror exclusions and archived migration contracts |
| V47 | Unified public assistant, curated FAQ, video search/gallery, contact integration/fallback and touch-friendly layouts |
| V48 | Structured case-study fields, owner-confirmed impact, approved client quotations and separation from moderated visitor ratings |
| V49–V49.2 | Owner-only Gemini drafting, private large-source uploads, MIME/size/authentication guards and build-safe migration contracts |
| V50–V50.5 | Professional identity, certifications and toolkit metadata; typography/contact/sign-in refinements; grouped project/AI review and per-field approvals |
| V50.6–V50.9.1 | Real cross-format extraction, section-level retries, mixed-file reliability, source provenance, evidence guards and extraction review; deployment compatibility fixes |
| V51.0–V51.8 | Provider/quota diagnostics, narrative completeness, About layout, full-form review, visual-first dashboard analysis and conservative claim handling |
| V52.0–V52.7 | Admin alignment and guided steps; local recovery, unpublished preview and initial PDF gallery support; earlier notes identified incomplete cloud/server features |
| V52.8–V52.9 continuation | Reliability regressions corrected; cloud draft revision handling, private recovery, preview/media lifecycle and required storage/review grants |
| V53 | Complete 12-section Studio redesign, organised writing/profile forms, real project search/filtering, independent workspace appearance and responsive navigation |
| V54 | Durable server jobs and source retention, real browser/storage/Gemini checks, PDF.js cleanup, in-page preview/confirmation, guided-step preservation, refreshed shortcut handling and returning-session initialisation |
| V54.1 | Plain-text narratives across generation, editing, recovery, saves and public rendering; PDF gallery schema contract fixes excluded-SQL Vercel builds |
| Documentation consolidation | One current README replaces 57 former note/log files; executable SQL, application source and existing test coverage are retained |

When updating an existing checkout, use a clean source folder or remove superseded release-note documents so copying files over an old folder does not leave duplicate notes behind. Preserve the repository's Git history, untracked local secrets and any unrelated work when transferring the clean package.


## V55 current implementation notes
See [V55_RELEASE_AND_AUDIT.md](V55_RELEASE_AND_AUDIT.md) for the single consolidated release, CSS ownership, route audit and verification notes.
