# V52.0 — Admin-wide UI foundation (first implementation pass)

Based on V51.8 source. Changes apply to the existing Admin as a whole, not only Add Project:

- Added a collapsible desktop sidebar that retains the existing navigation, active tabs, keyboard tab semantics, and mobile drawer. Preference is remembered locally.
- Improved global form focus visibility, overflow resilience, heading rhythm, and selected navigation emphasis across all Admin management panels.
- Preserved existing palette/theme tokens, public-site data bindings, auth, and publishing logic. No database migration or fabricated Admin pages.
- Existing public-target navigation and public feed audit remain available; no public layout or data schema changed.

## Verification

- CSS bundling, asset fingerprinting, and site sync: passed.
- 167 Node tests executed; 162 passed, 5 failed. Failures are legacy test expectations or dependency/environment issues inherited from V51.8, notably tests for visual-first evidence interpretation and optional deployment-upload dependency. Full production build not certified in this environment (Node 22; package specifies Node 24).
- This release is a safe first UI pass, **not** the full requested redesign or the proposed AI auto-fill/editor workflow. It has not been deployed.

## Next implementation scope

Audit and redesign every individual Admin tab's layout and controls; align public preview rendering; integrate automatic AI draft population and explicit approval; validate against Node 24 in preview before production release.
