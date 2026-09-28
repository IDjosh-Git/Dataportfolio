# Portfolio motion, glass, and theme transitions

The portfolio includes a theme-aware ambient gradient, translucent glass surfaces across its main cards and panels, and staggered scroll-triggered reveals. The light/dark switch now fades the background and glass fills, sheen, and borders over about 680 ms rather than snapping. The color tokens are registered for interpolation so the blurred ambient gradients can crossfade smoothly as well.

Scroll reveals use the existing IntersectionObserver and also cover dynamically injected portfolio cards. JavaScript-disabled and older-browser cases fail open so content stays visible. Visitors who request reduced motion receive static reveals and immediate theme changes.

## Files changed

- `public/index.html` and `site/index.html` load the current visual stylesheet and enhance the reveal observer.
- `public/motion-theme.css` and `site/motion-theme.css` provide the moving background, glass styling, scroll-reveal styling, and theme transitions.

## Deploy

For the existing Vercel deployment, keep `public/` as the output directory. The mirrored `site/` files are included for Netlify. No package installation, secret, API setting, Supabase migration, or database change is required.
