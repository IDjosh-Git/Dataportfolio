# V58.39.4 — Theme Studio and Admin Loader

- Enlarged desktop Theme Studio to a 900px maximum, with a three-column palette grid and no internal vertical scrollbar. On mobile, the existing viewport-constrained sheet retains scrolling only where required to access controls.
- Updated the admin startup markup to use the same brand loader component class names as the public site, including the themed animated progress track. Preserved startup readiness, timeout and reload recovery.
- Updated the loader regression test for the shared class names, and refreshed the CSS hash regression baseline for the intentional admin stylesheet change.
- The source has not been browser-verified or fully built with Node 24; jsdom-dependent tests are unavailable in this local environment.
