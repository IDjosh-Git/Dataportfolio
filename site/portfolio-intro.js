/* Intentional portfolio entrance: graceful first visit, never dependent on remote assets. */
(() => {
  'use strict';
  const intro = document.getElementById('portfolio-intro');
  if (!intro) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const counter = intro.querySelector('.intro-counter');
  const start = performance.now();
  const duration = reduce ? 0 : 1450;
  let exited = false;
  let pageReady = document.readyState === 'complete';
  const output = n => { if (counter) counter.textContent = String(Math.round(n)).padStart(2, '0') + '%'; };
  const cleanup = () => { if (intro.isConnected) intro.remove(); };
  function finish() {
    if (exited) return;
    exited = true;
    output(100);
    intro.classList.add('intro-exiting');
    intro.setAttribute('aria-hidden', 'true');
    window.setTimeout(cleanup, reduce ? 0 : 800);
  }
  function update(now) {
    if (exited) return;
    const ratio = duration ? Math.min(1, (now - start) / duration) : 1;
    output(ratio * 100);
    if (ratio >= 1 && pageReady) finish();
    else window.requestAnimationFrame(update);
  }
  if (!pageReady) window.addEventListener('load', () => { pageReady = true; }, { once: true });
  if (reduce) finish(); else window.requestAnimationFrame(update);
  window.setTimeout(finish, 2350); // hard upper bound for slow assets or blocked scripts
  window.addEventListener('pageshow', event => { if (event.persisted) finish(); });
})();
