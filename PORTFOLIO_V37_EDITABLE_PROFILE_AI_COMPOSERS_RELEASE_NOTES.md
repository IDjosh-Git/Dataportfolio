# Portfolio V37 — Profile-card controls and AI composer refinements

Based on Portfolio V36. No database schema migration, published data overwrite, or live deployment.

## Professional profile card

Portfolio Studio → Homepage → Home profile card now has a **Supporting line beneath the profile** selector:

- **Automatic:** uses previously verified facts from saved Public Profile biography, as in V36.
- **Custom:** enter and publish up to 120 characters of your own supporting line.
- **Hidden:** remove the supporting line from the public card.

The setting is stored in existing `portfolio_profile.site_copy` JSON through the existing **Save homepage** action and follows the current unsaved-change/success/error handling. Existing sites with no saved setting continue using Automatic. Public text renders with `textContent` rather than HTML. The editor's live note and draft preview show the chosen line. The professional title and portrait remain edited in Public Profile.

## Portfolio Studio language

Simplified sidebar section help and selected admin page descriptions into short, direct sentences. Removed duplicate native browser hover tooltips from navigation tabs while keeping descriptions for assistive technologies. Form save scopes and diagnostics remain explicit.

## Floating and in-page AI inputs

Both text boxes now use a **single-column layout**, with their send action below a full-width textarea. Inputs start compact and automatically grow as users type, stopping at a safe height to avoid covering chat or other controls. Textarea height resets after messages are sent or selected from suggestions. Mobile panel retains keyboard-safe viewport resizing from V36; available chat area remains scrollable. The existing AI endpoint, green/grey status indicator, and published content are unchanged.

## Verification

- `npm run build`: **69/69 automated tests passed**.
- Browser-rendered public checks at 1440, 900, 390, and 320 pixels: both AI composers grew as input expanded, the floating send control remained below the textarea, and the mobile composer stayed within the simulated visible viewport.
- Browser-rendered Portfolio Studio checks at 1440, 900, and 390 pixels: custom supporting line saved, hidden setting saved, and native duplicate navigation tooltips absent.
- Browser tests use mocked owner records and public data. Actual authenticated production saves, real phone keyboards, outbound AI network delivery and Vercel deployment were **not** tested.

To publish: deploy the entire V37 `public/` build, including its updated scripts and CSS, using the existing Vercel configuration.
