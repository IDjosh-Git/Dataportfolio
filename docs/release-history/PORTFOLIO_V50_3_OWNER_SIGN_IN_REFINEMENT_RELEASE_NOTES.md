# Portfolio V50.3 — Portfolio Studio Owner Sign-In Refinement

## What changed

- Refined the existing split-screen owner sign-in, using the V50.2 Space Grotesk + Inter typography system.
- Simplified the welcome copy and the Studio overview. Replaced decorative mock-dashboard artwork with a short, accurate overview of project, profile and publishing areas.
- Balanced desktop columns; provided a compact branded header and clean single-column form on narrow screens.
- Standardised sign-in input text to 16px, increased labels and password/help affordances, clarified tab focus and status feedback, and preserved the password-visibility toggle.
- The displayed owner email is read from `PORTFOLIO_CONFIG.ownerEmail` at runtime so it stays in sync with the authentication request. A static fallback is kept for browsers where the script cannot initialize.
- Added password invalid-state feedback and clearer invalid-credential messaging. Recovery link uses `aria-busy` during submission. Existing Supabase authentication, password-reset destination and same-tab return to the public portfolio remain unchanged.
- Fixed a theme-layer interaction where `#adminPanel.hidden` could be overridden by Studio display rules. The dashboard now stays visually hidden while awaiting owner session verification.

## Validation

- `npm run build`: 151/151 automated tests passed, including six new sign-in regression tests.
- Offline Chromium checked sign-in layout at 320, 390, 768, 1024 and 1440px across palette modes with no horizontal overflow; inputs remain 16px.
- Vercel-style build with `docs/` removed and `.sql` excluded: performed in the release preparation step.
- This is an offline source/UI validation. Real Supabase sign-in and password recovery must be verified on the deployed website with your actual authorized account.

## Deployment and compatibility

- Full project ZIP is based on V50.2 and retains V50.1 contact improvements, V50 Spotlight, Certifications Manager, tools and capabilities, Gemini-assisted draft creation and larger-file upload support.
- No schema migration or new environment variables are required for V50.3 itself.
- Upload source to the existing `IDjosh-Git/Dataportfolio` GitHub repository and push to the production branch. The connected Vercel project should rebuild with `npm run build`.
- Changes to the live website have not been applied in this release packaging step.
