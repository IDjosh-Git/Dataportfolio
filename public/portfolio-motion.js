/* V58.13: lightweight, accessible progress with no artificial loading delay. */
(() => {
  'use strict';
  const indicator = document.querySelector('.site-load-indicator');
  if (!indicator) return; // Studio has its own authenticated startup gate.
  let done = false;
  const reveal = window.setTimeout(() => {
    if (!done && document.visibilityState !== 'hidden') indicator.classList.add('is-visible');
  }, 180);
  function finish() {
    if (done) return;
    done = true;
    window.clearTimeout(reveal);
    document.documentElement.classList.add('page-ready');
    indicator.classList.add('is-complete');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { indicator.remove(); return; }
    window.setTimeout(() => indicator.remove(), 220);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(finish), { once: true });
  else finish();
  window.addEventListener('pageshow', event => { if (event.persisted) finish(); });
})();
