# Static background refactor

Removed the previous animated atmosphere stylesheet and portfolio decorative background DOM layers. `public/static-theme-backgrounds.css` now defines solid canvas/surface tokens for Default, Solara, Modern Wine, and Owner Console palette aliases, with light and dark overrides. The sheet is linked after legacy theme styles in both public entry pages, and the deployment build copies `public/` into `site/`. No video/canvas backdrop is added.

Verification: run `npm run build` from this directory. Check theme and mode switching, page scrolling, click and selection behavior, and mobile/tablet/desktop layouts in a browser before release.
