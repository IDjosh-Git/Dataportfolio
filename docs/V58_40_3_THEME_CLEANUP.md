# V58.40.3 — Five-theme cleanup

Active public themes: Signature Orange (`orange`), Executive Blue (`blue`), Emerald Professional (`mint`), Royal Plum (`galactic`), Classic Black (`monochrome`). Admin retains its independent Signature Orange identity.

- Removed 412 obsolete palette-specific CSS rules from the maintained CSS source and regenerated all five public CSS bundles.
- Removed obsolete palette-specific inline loader accents and obsolete first-paint defaults.
- Site bootstrap now normalizes historical stored theme IDs at the boundary; legacy saved preferences cannot activate retired CSS palettes. The normalization aliases are intentionally retained for backward compatibility with existing database records, not as selectable themes.
- Retained feature names and DOM classes such as `solara-runway` and `wine-quick-action` where they describe existing components, not palettes. Renaming them would risk unrelated functionality.
- Existing generic component colours, status colours, chart colours, and non-theme assets were not indiscriminately deleted; those are not old selectable theme palettes.
- Added a regression test for the five-theme contract and regenerated the CSS hash baseline.

Verification: theme cleanup regression tests, CSS hash parity, stylesheet manifest, static assets, and production readiness checks pass. Full suite not passing in the provided Node 22 environment (project requires Node 24 and missing jsdom); browser regression and Vercel production build not completed. No live deployment performed.
