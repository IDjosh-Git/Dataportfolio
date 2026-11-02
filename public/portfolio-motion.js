/* A tiny, non-blocking navigation polish. Never waits for APIs, images or timers. */
(() => {
  'use strict';
  const finish = () => {
    document.documentElement.classList.add('page-ready');
    const indicator = document.querySelector('.site-load-indicator');
    if (!indicator) return;
    indicator.classList.add('is-complete');
    const remove = () => indicator.remove();
    indicator.addEventListener('transitionend', remove, { once: true });
    // CSS transition disabled for reduced motion: remove synchronously.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) remove();
    else setTimeout(remove, 700);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', finish, { once: true });
  else finish();
})();
