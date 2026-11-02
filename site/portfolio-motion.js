/* A short visual introduction, not a page-blocking network gate. */
(() => {
 'use strict';
 const start = performance.now();
 let completed = false;
 const finish = (immediate = false) => {
  if (completed) return;
  completed = true;
  document.documentElement.classList.add('page-ready');
  const indicator = document.querySelector('.site-load-indicator');
  if (!indicator) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const hidden = document.visibilityState === 'hidden';
  // First paint includes the branded animation, even on very fast connections.
  // It never delays rendering, blocks pointer input, or waits for API responses.
  const delay = immediate || reduced || hidden ? 0 : Math.max(0, 550 - (performance.now() - start));
  window.setTimeout(() => {
   indicator.classList.add('is-complete');
   if (reduced || hidden) { indicator.remove(); return; }
   indicator.addEventListener('transitionend', () => indicator.remove(), { once: true });
   window.setTimeout(() => indicator.remove(), 430);
  }, delay);
 };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => finish(), { once: true });
 else finish();
 window.addEventListener('pageshow', event => { if (event.persisted) finish(true); });
})();
