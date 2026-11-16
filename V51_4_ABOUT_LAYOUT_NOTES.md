# V51.4 — About portrait and biography layout

- The portrait card now sizes to its uploaded image's natural aspect ratio. The entire photo is visible at full card width, without horizontal cropping or distortion.
- The two columns align at the top instead of stretching to equal heights. Expanding the existing Read full biography control changes only the story card height.
- The portrait fallback still has a minimum height if no photo is available.
- Overrides include the Solara palette, which previously forced stretched cards and cover cropping.
- `styles/pages/home.css` is the maintained source; `public/portfolio-home.css` is rebuilt by `npm run bundle:css`.

Checks performed: CSS bundle, asset versioning, site synchronization, runtime and config checks. Full dependency-backed `npm run build` not verified.
