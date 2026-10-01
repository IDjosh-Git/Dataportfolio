# Wine + Blue Theme Update

## What changed

- Reduced the website color-theme picker to **Wine** and **Blue** only.
- Replaced the former `midnight` palette with a stronger **Hercules-inspired royal blue** palette.
- Added backward compatibility: an old saved `midnight` preference is automatically treated as `blue`; removed palette values fall back to Wine.
- Rebuilt the public palette bridge so Blue now reaches the entire visible UI, including navigation, hero, profile, cards, sections, project gallery, featured project, YouTube carousel, AI area/chat, forms, social controls, footer, search/filter controls, badges, hover states, focus states, borders, shadows, and gradients.
- Rebuilt the owner-dashboard palette CSS so the admin area also follows Wine or Blue consistently in dark and light modes.
- Moved `site-palette.css` to the end of the public stylesheet stack so older wine-specific CSS cannot override the selected palette.
- Made browser `theme-color` palette-aware.
- Added same-tab/cross-tab palette synchronization support and cache-busting version updates.
- Added CSS polish for focus visibility, reduced-motion support, smoother theme transitions, responsive spacing, and consistent component shadows.

## Main files changed

- `public/index.html` / `site/index.html`
- `public/owner.html` / `site/owner.html`
- `public/site-palette.css` / `site/site-palette.css`
- `public/owner-palette.css` / `site/owner-palette.css`
- `public/owner-palette.js` / `site/owner-palette.js`
- `public/ui-enhancements.js` / `site/ui-enhancements.js`

## Theme values

The Blue palette uses a deep navy foundation with a royal-blue accent family centered around `#434AF4`, with lighter `#8B91FF` highlights. This is intentionally close to the vivid blue visual language of the supplied Hercules reference while remaining readable across the existing portfolio design.
