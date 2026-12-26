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
    if (root.dataset.publicPage === 'home') root.classList.remove('site-palette-pending');
    root.classList.add('public-nav-ready', 'page-ready');
    observeFeaturedWork();
    startHeroMotion();
    startHomepageEntrances();
    if (!indicator) return;
    indicator.classList.add('is-complete');
    if (reduced()) { indicator.remove(); return; }
    removalTimer = window.setTimeout(() => indicator.remove(), 260);
  }
  function startHeroMotion() {
    const hero = document.getElementById('home');
    const button = hero?.querySelector('[data-home-motion-toggle]');
    const scene = hero?.querySelector('.home-kinetic-scene');
    if (!button || !scene) return;

    root.classList.add('home-hero-motion-ready');
    button.hidden = false;
    button.addEventListener('click', () => {
      const paused = root.classList.toggle('home-motion-paused');
      button.setAttribute('aria-pressed', String(paused));
      resetPan();
    });
    if (typeof IntersectionObserver === 'function') {
      const observer = new IntersectionObserver(([entry]) => {
        root.classList.toggle('home-motion-offscreen', !entry.isIntersecting);
        if (!entry.isIntersecting) resetPan();
      });
      observer.observe(hero);
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    function resetPan() {
      scene.style.removeProperty('--home-pan-x');
      scene.style.removeProperty('--home-pan-y');
    }
    hero.addEventListener('pointerleave', resetPan);
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || reduced() || root.classList.contains('home-motion-paused')) return;
      const bounds = hero.getBoundingClientRect();
      scene.style.setProperty('--home-pan-x', ((event.clientX - bounds.left) / bounds.width - .5) * 24 + 'px');
      scene.style.setProperty('--home-pan-y', ((event.clientY - bounds.top) / bounds.height - .5) * 20 + 'px');
    }, {passive:true});
  }
  function startHomepageEntrances() {
    if (root.dataset.publicPage !== 'home' || reduced()) return;
    root.classList.add('home-entrances-ready');
    if (typeof IntersectionObserver !== 'function') return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduced()) entry.target.classList.add('home-section-entrance');
      }
    }, { rootMargin: '0px 0px -8% 0px' });

    for (const section of document.querySelectorAll('main > section:not(#home)')) {
      const heading = section.querySelector('h2');
      if (heading) observer.observe(heading);
    }
    document.querySelectorAll('#report-process .report-process-card').forEach(card => observer.observe(card));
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
    if (appearance && root.dataset.publicPage !== 'home' && !window.PortfolioSitePalette?.hasCachedAppearance) appearance.then(reveal, reveal);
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
