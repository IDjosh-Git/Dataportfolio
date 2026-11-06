/* Progressive, non-essential ambient parallax for precision-pointer devices only. */
(() => {
  'use strict';
  const hero = document.getElementById('home');
  if (!hero || !window.matchMedia || !window.requestAnimationFrame) return;
  const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, targetX = 0, targetY = 0;
  const reset = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; hero.style.removeProperty('--hero-shift-x'); hero.style.removeProperty('--hero-shift-y');
  };
  const paint = () => {
    frame = 0;
    if (!pointer.matches || reduce.matches) { reset(); return; }
    hero.style.setProperty('--hero-shift-x', `${targetX.toFixed(1)}px`);
    hero.style.setProperty('--hero-shift-y', `${targetY.toFixed(1)}px`);
  };
  hero.addEventListener('pointermove', (event) => {
    if (!pointer.matches || reduce.matches || event.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    targetX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - .5) * 15;
    targetY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - .5) * 12;
    if (!frame) frame = requestAnimationFrame(paint);
  }, {passive: true});
  hero.addEventListener('pointerleave', reset);
  pointer.addEventListener?.('change', reset);
  reduce.addEventListener?.('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
})();
