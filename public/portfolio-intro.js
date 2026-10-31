/* Intentional portfolio entrance: graceful first visit, never dependent on remote assets. */
(() => {
  'use strict';
  const intro = document.getElementById('portfolio-intro');
  if (!intro) return;
  // The page now opens directly: no blocking decorative entrance.
  intro.remove();
})();
