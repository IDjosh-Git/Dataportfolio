/* Homepage kinetic layer: decorative, low-cost motion with explicit pause control. */
(() => {
  'use strict';
  const hero = document.getElementById('home');
  const toggle = hero?.querySelector('[data-home-motion-toggle]');
  if (!hero || !toggle) return;
  const root = document.documentElement;
  const label = toggle.querySelector('[data-home-motion-label]');
  const scene = hero.querySelector('.home-kinetic-scene');
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)');
  let paused = false;
  try { paused = sessionStorage.getItem('portfolio-home-motion') === 'off'; } catch (_) {}
  const updateToggle = () => {
    root.classList.toggle('home-motion-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Resume homepage animations' : 'Pause homepage animations');
    toggle.title = paused ? 'Resume motion' : 'Pause motion';
    if (label) label.textContent = paused ? 'Motion paused' : 'Motion on';
    if (paused && scene) { scene.style.removeProperty('--home-pan-x'); scene.style.removeProperty('--home-pan-y'); }
    window.dispatchEvent(new Event('home-motion-statechange'));
  };
  toggle.addEventListener('click', () => {
    paused = !paused;
    try { sessionStorage.setItem('portfolio-home-motion', paused ? 'off' : 'on'); } catch (_) {}
    updateToggle();
  });
  updateToggle();

  // RAF throttles visual pointer tracking; this never drives layout or scroll.
  let frame = 0, point = null;
  const resetPan = () => {
    point = null;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    scene?.style.removeProperty('--home-pan-x');
    scene?.style.removeProperty('--home-pan-y');
  };
  const move = () => {
    frame = 0;
    if (!scene || !point || paused || reduced?.matches || !fine?.matches) return;
    const box = hero.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (point.x - box.left - box.width / 2) / (box.width / 2)));
    const y = Math.max(-1, Math.min(1, (point.y - box.top - box.height / 2) / (box.height / 2)));
    scene.style.setProperty('--home-pan-x', `${(x * 11).toFixed(1)}px`);
    scene.style.setProperty('--home-pan-y', `${(y * 8).toFixed(1)}px`);
  };
  hero.addEventListener('pointermove', event => {
    if (paused || reduced?.matches || !fine?.matches || event.pointerType !== 'mouse') return;
    point = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(move);
  }, { passive: true });
  hero.addEventListener('pointerleave', resetPan);
  window.addEventListener('home-motion-statechange', resetPan);
  reduced?.addEventListener?.('change', resetPan);
  fine?.addEventListener?.('change', resetPan);

  // Pause off-screen animation work rather than running it forever.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      root.classList.toggle('home-motion-offscreen', !entries[0]?.isIntersecting);
    }, { rootMargin: '100px 0px' });
    observer.observe(hero);
  }
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('home-motion-background', document.hidden);
    if (document.hidden) resetPan();
  });
})();
