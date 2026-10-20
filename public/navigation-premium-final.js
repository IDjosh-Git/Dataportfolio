/* Enhancements to the existing menu and command navigation (no replacement of CMS or auth). */
(() => {
  'use strict';
  const menuBtn = document.getElementById('menuBtn');
  const panel = document.getElementById('mobilePanel');
  if (!menuBtn || !panel) return;
  const commandBtn = document.getElementById('wineQuickNav');
  const first = panel.querySelector('a[href="#home"]');
  const searchBtn = panel.querySelector('.mobile-nav-search');
  // Add focus behavior without replacing the existing open/close mechanism.
  menuBtn.addEventListener('click', () => {
    if (menuBtn.getAttribute('aria-expanded') === 'true') first?.focus({ preventScroll: true });
  });
  searchBtn?.addEventListener('click', () => {
    if (menuBtn.getAttribute('aria-expanded') === 'true') menuBtn.click();
    commandBtn?.click();
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || menuBtn.getAttribute('aria-expanded') !== 'true') return;
    const elements = [...panel.querySelectorAll('a[href],button:not([disabled])')];
    if (!elements.length) return;
    const firstFocusable = elements[0], lastFocusable = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === firstFocusable) {
      event.preventDefault(); lastFocusable.focus();
    } else if (!event.shiftKey && document.activeElement === lastFocusable) {
      event.preventDefault(); firstFocusable.focus();
    }
  });
  // Keep focus order logical after selecting a mobile route.
  panel.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    menuBtn.focus({ preventScroll: true });
  }));
})();
