# V58.39.22 — Certificate editor stability and premium loading

- Preserve in-progress certificate form on profile refresh, tab backgrounding, and same-tab reload via sessionStorage. Badge file selection must be reselected after an actual reload due to browser security.
- Place Save certification immediately after the entry form, with saved certifications below it.
- Make read-only authentication and profile fetch resilient to a single transient network failure; never blindly retry database writes or uploads.
- Provide operation-specific connection error messages while retaining entered values.
- Polish the admin page loader for narrow screens and reduced-motion preferences.
- Tests: focused editor and CSS parity; stylesheet, asset and production readiness checks. Full Vercel deployment not verified.
