/* Single controller for the existing responsive navigation. No duplicate toggle handlers. */
(() => {
  'use strict';
  const menuBtn = document.getElementById('menuBtn');
  const panel = document.getElementById('mobilePanel');
  const glyph = menuBtn?.querySelector('[data-menu-glyph] path');
  const menuPath = 'M4 6h16 M4 12h16 M4 18h16';
  const closePath = 'M6 6l12 12 M18 6L6 18';
  if (!menuBtn || !panel || menuBtn.dataset.navigationReady === 'true') return;
  menuBtn.dataset.navigationReady = 'true';

  const searchBtn = panel.querySelector('.mobile-nav-search');
  const commandBtn = document.getElementById('wineQuickNav');
  const firstLink = panel.querySelector('a[href]');
  const header = menuBtn.closest('#siteHeader');
  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-navigation-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.hidden = true;
  document.body.append(backdrop);

  const mobileNavigation = window.matchMedia('(max-width: 1160px)');
  const themeButton = menuBtn.closest('.nav-actions')?.querySelector('[data-theme-switch]');
  const desktopThemeSlot = themeButton && document.createComment('Desktop appearance control');
  if (desktopThemeSlot) themeButton.before(desktopThemeSlot);

  function placeThemeButton() {
    if (!themeButton || !searchBtn) return;
    if (mobileNavigation.matches) searchBtn.after(themeButton);
    else desktopThemeSlot.after(themeButton);
  }
  placeThemeButton();

  const isOpen = () => menuBtn.getAttribute('aria-expanded') === 'true';

  function setOpen(open, { focus = false } = {}) {
    const next = Boolean(open) && mobileNavigation.matches;
    panel.classList.toggle('is-open', next);
    panel.inert = !next;
    backdrop.hidden = !next;
    menuBtn.setAttribute('aria-expanded', String(next));
    glyph?.setAttribute('d', next ? closePath : menuPath);
    menuBtn.setAttribute('aria-label', next ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('navigation-menu-open', next);
    if (focus) (next ? (panel.querySelector('a:is([aria-current="page"],[aria-current="location"])') || firstLink) : menuBtn)?.focus({ preventScroll: true });
  }

  if (header) {
    const updateHeaderSurface = () => header.toggleAttribute('data-past-top', window.scrollY > 16);
    updateHeaderSurface();
    window.addEventListener('scroll', updateHeaderSurface, { passive: true });
    window.addEventListener('pageshow', updateHeaderSurface);
  }

  setOpen(false);
  menuBtn.addEventListener('click', () => setOpen(!isOpen(), { focus: true }));

  // Let the browser perform its native anchor navigation after closing the menu.
  // In particular, do not focus the sticky menu toggle when following a link:
  // that used to compete with fragment scrolling on some mobile browsers.
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a[href]')) setOpen(false);
  });

  searchBtn?.addEventListener('click', () => {
    setOpen(false, { focus: true });
    commandBtn?.click();
  });

  backdrop.addEventListener('click', () => setOpen(false, { focus: true }));
  document.addEventListener('pointerdown', (event) => {
    if (isOpen() && event.target !== backdrop && !event.target.closest('#siteHeader')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false, { focus: true });
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...panel.querySelectorAll('a[href],button:not([disabled])')]
      .filter((element) => element.getClientRects().length);
    if (!focusable.length) return;
    if (event.shiftKey && document.activeElement === focusable[0]) {
      event.preventDefault();
      focusable[focusable.length - 1].focus();
    } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
      event.preventDefault();
      focusable[0].focus();
    }
  });

  // A menu opened on a tablet cannot remain as an invisible page-blocking
  // layer after the viewport switches back to desktop navigation.
  mobileNavigation.addEventListener('change', () => {
    if (!mobileNavigation.matches && isOpen()) setOpen(false);
    placeThemeButton();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) setOpen(false);
  });
})();
