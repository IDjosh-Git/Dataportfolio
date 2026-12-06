/* Progressive enhancement only; counts and moderation still work without this file. */
(() => {
  'use strict';
  const root = document.getElementById('adminPanel');
  if (!root) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const initialized = new WeakSet();
  const valueObservers = new WeakMap();
  const visible = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (!reduce.matches) entry.target.classList.add('card-enter');
          visible.unobserve(entry.target);
        }
      }, { threshold: .1 }) : null;
  function enhance(card, index) {
    if (initialized.has(card)) return;
    initialized.add(card);
    card.style.setProperty('--card-stagger', `${Math.min(index, 5) * 50}ms`);
    if (visible) visible.observe(card);
    else if (!reduce.matches) card.classList.add('card-enter');
    const value = card.querySelector('.metric-value');
    if (!value) return;
    let previous = value.textContent;
    const observer = new MutationObserver(() => {
      if (value.textContent === previous) return;
      previous = value.textContent;
      if (reduce.matches) return;
      value.getAnimations().forEach(animation => animation.cancel());
      value.animate([
        { opacity: .7, transform: 'scale(.965)' },
        { opacity: 1, transform: 'scale(1)' }
      ], { duration: 280, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
    observer.observe(value, { childList: true, characterData: true, subtree: true });
    valueObservers.set(value, observer);
  }
  function scan() {
    root.querySelectorAll('.compact-metric-card').forEach((card, index) => enhance(card, index));
  }
  scan();
  const reviewStats = root.querySelector('#reviewAdminStats');
  if (reviewStats) new MutationObserver(scan).observe(reviewStats, { childList: true });
  reduce.addEventListener?.('change', () => {
    if (reduce.matches) root.querySelectorAll('.compact-metric-card').forEach(card => card.classList.remove('card-enter'));
  });
})();
