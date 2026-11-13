# Portfolio Admin: Website Mode Toggle Responsiveness Fix

Release: 2 November 2026

## Root cause

The mode controller searched for `.admin-default-modes` inside `#adminAppearanceSlot`, but the mode switch is a sibling of that slot under `#adminPanel`. The selector returned `null`, preventing the sliding highlight from updating its `data-mode` attribute. Separately, selection highlighting and changing the local theme waited for the Supabase save request to complete, so network latency made the control appear unresponsive.

## Changes

- Corrected the controller selector to `#adminPanel .admin-default-modes`.
- Update `data-mode`, selected button `data-active`, `aria-pressed`, and the local preview immediately on click, without waiting for a network call.
- Shortened the slider's CSS transition to 170ms, strengthened the selected label/icon contrast, and kept the highlight fully visible while saving.
- Preserve an accessible status during publishing. Do not disable the mode controls while a write is in flight.
- Serialize remote writes, ensuring that quick repeated clicks publish the last chosen mode instead of allowing an older server response to overwrite it.
- Restore the previous published selection if the latest save is rejected, and show the failure reason.
- Continue using `portfolio_profile.site_copy['appearance.mode']`; no additional SQL migration required.
- Preserve the owner check and the profile update timestamp concurrency guard.

## Verification

- `npm run build` — passed (all existing project tests).
- `node --test scripts/test-mode-toggle.mjs scripts/test-global-appearance.mjs` — 7/7 passed.
- `python scripts/browser-mode-toggle-async.py` — passed: immediate selection while a 650ms fake server write is pending, multiple rapid toggles, last-choice persistence, preserving unrelated `site_copy`, failed-save rollback.
- `python scripts/browser-admin-appearance-json.py` — passed previously against the revised styles/structure (8 layouts, 3 mocked interactions).
- `python scripts/browser-mode-toggle-visual.py` — passed previously against the revised styles (30 combinations, 5 palettes × 2 modes × 3 widths).
- Confirmed compiled `public/` and `site/` deployment trees are synchronized by the build.

## Deployment

Deploy the updated build. Then test one Light-to-Dark and one Dark-to-Light publish using a signed-in owner and verify a new visitor/device loads the saved default. No live production Supabase update was performed in this audit.
