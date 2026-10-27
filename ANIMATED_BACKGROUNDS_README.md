# Animated backgrounds — 2026 update

The `animated-backgrounds-2026.css` stylesheet is loaded last in the public homepage and owner dashboard. The existing application selects a palette using `html[data-palette]`: `blue` for Analytics, `solara`, `wine`, and `orange` (existing Hercules alias). Explicit `hercules`, `admin`, `default` and `analytics` values are also supported. Mode detection supports existing `html[data-theme]` plus `.dark`, `.light`, and `[data-theme-mode]`.

Background motion is CSS-only (GPU-friendly transforms for ambient layers), has no JavaScript dependencies, and stops for reduced-motion. Content surfaces remain mostly opaque for readability. The stylesheet is mirrored into `site/` for Netlify.
