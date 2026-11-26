/* V58.41.0: once-only public loader lifecycle; no artificial blocking delay. */
(() => {
  'use strict';
  // Studio has an authenticated startup gate; never dismiss it on DOMContentLoaded.
  const root = document.documentElement;
  if (root.classList.contains('owner-admin-page')) return;
  const indicator = document.querySelector('.site-load-indicator');
  let finished = false;
  let removalTimer;
  const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function finish() {
    if (finished) return;
    finished = true;
    root.classList.add('public-nav-ready', 'page-ready');
    observeFeaturedWork();
    if (!indicator) return;
    indicator.classList.add('is-complete');
    if (reduced()) { indicator.remove(); return; }
    removalTimer = window.setTimeout(() => indicator.remove(), 260);
  }
  function observeFeaturedWork() {
    const section = document.getElementById('featured-work');
    if (!section || reduced() || typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= .15)) return;
      observer.disconnect();
      if (!reduced() && !root.classList.contains('home-motion-paused')) {
        section.classList.add('featured-work-entered');
      }
    }, {threshold:.15});
    observer.observe(section);
  }
  function ready() {
    const reveal = () => window.requestAnimationFrame(finish);
    const appearance = window.PortfolioSitePalette?.ready;
    if (appearance) appearance.then(reveal, reveal);
    else reveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
  window.addEventListener('pageshow', event => { if (event.persisted && !finished) ready(); });
  window.addEventListener('pagehide', () => {
    if (!finished) return;
    window.clearTimeout(removalTimer);
    indicator?.remove();
  });
})();
