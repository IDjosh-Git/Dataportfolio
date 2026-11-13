# Portfolio

## Current release

**Portfolio V33** — the Professional Profile uses a distinct editorial running-experience label from Home, both derived from the same verified start date. The direct-email section is followed by a borderless premium enquiry layout. See `PORTFOLIO_V33_PROFILE_CONTACT_RELEASE_NOTES.md` for changes and testing limits.

## Build and deploy

Run `npm run build`. Vercel serves `public/`; Netlify serves the generated `site/` mirror. The build bundles styles, fingerprints local assets, synchronizes the mirror and validates the site.

## Edit the design

The five primary page stylesheets are in `styles/pages/`, one per page type. The final scoped design refinements are in `styles/shared/` and listed in `styles/manifest.json`. Edit those sources and rebuild; do not edit generated CSS in `public/` or `site/`. Shared theme rules remain in each page stylesheet so existing palette and light/dark settings keep working.

## Features and setup

Browser code and pages live in `public/`; server handlers are in `api/`, `lib/` and `netlify/functions/`. Use `.env.example` for environment variable names. Existing database setup and permission SQL files remain at the root for provisioning and repair. No database changes are required for this cleanup.

## Cleanup

Historical CSS modules were consolidated from 101 files into five maintained page stylesheets. 646 repeated or superseded CSS assignments, 53 obsolete historical audit/test scripts and 8 root release notes were removed. Historical audit documents were removed. Unreferenced runtime assets removed: none; all are referenced.

The current selected-work and contact designs, theme choices, project interactions and admin features are retained.

The cleanup was compared against the prior release: effective selector/property values match for all five stylesheets. Current checks cover runtime script syntax, page assets, deployment mirrors, AI behavior, review restoration, admin publishing and experience editing.
