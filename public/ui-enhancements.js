(() => {
  'use strict';
  const root = document.documentElement;
  const metaByPalette = {
    wine: { dark: '#0b070a', light: '#fbf6f8' },
    blue: { dark: '#080b22', light: '#f7f8ff' },
    orange: { dark: '#15120f', light: '#fffaf3' },
    solara: { dark: '#0d1311', light: '#f7f8f2' },
    agency: { dark: '#090e1b', light: '#f6f8fc' },
    mint: { dark: '#071715', light: '#f6fbf9' },
    galactic: { dark: '#0f1a2f', light: '#e9e9f0' },
    alpine: { dark: '#1a2032', light: '#f5f5fa' },
    monochrome: { dark: '#000000', light: '#ffffff' },
    teal: { dark: '#101C20', light: '#EEF8F8' }
  };

  function normalizedPalette(value) {
    if (window.PortfolioSitePalette?.normalize) return window.PortfolioSitePalette.normalize(value);
    if (value === 'midnight') return 'blue';
    return ['wine','blue','orange','solara','agency','mint','galactic','alpine','monochrome','teal'].includes(value) ? value : 'wine';
  }

  function preferred() {
    try {
      const saved = localStorage.getItem('idowu-portfolio-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) { /* storage disabled */ }
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }

  function updateMetaColor() {
    const palette = normalizedPalette(root.dataset.themePreset || root.dataset.palette);
    const theme = root.dataset.theme === 'light' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const source = window.PortfolioSitePalette;
      meta.content = source?.resolveTheme(palette, {}, theme).bg || (metaByPalette[palette]||metaByPalette.orange)[theme];
    }

    // Keep the browser-tab mark in the same palette as the visible website logo.
    const favicon = document.getElementById('themeFavicon');
    if (favicon && favicon.dataset.customLogo !== 'true') favicon.href = `assets/portfolio-mark-${palette}.svg`;
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    updateMetaColor();

    document.querySelectorAll('[data-theme-switch]').forEach((button) => {
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', String(theme === 'light'));
      const icon = button.querySelector('[data-theme-icon]');
      if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
      const text = button.querySelector('[data-theme-label]');
      if (text) text.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    });

    window.dispatchEvent(new CustomEvent('owner-theme-updated'));
  }

  // Keep old “midnight” preferences compatible with the palette registry.
  const normalized = normalizedPalette(root.dataset.palette);
  if (root.dataset.palette !== normalized) root.dataset.palette = normalized;

  setTheme(root.dataset.theme || preferred());

  document.querySelectorAll('[data-theme-switch]').forEach((button) => button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('idowu-portfolio-theme', next); } catch (_) { /* storage disabled */ }
  }));

  // Visitors can override the shared default display mode on their own device.
  window.addEventListener('storage', (event) => {
    if (event.key === 'idowu-portfolio-theme') {
      setTheme(event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : (root.dataset.siteMode === 'light' || root.dataset.siteMode === 'dark' ? root.dataset.siteMode : preferred()));
    }
  });

  window.addEventListener('portfolio-site-mode-change', (event) => {
    let personal = null;
    try { personal = localStorage.getItem('idowu-portfolio-theme'); } catch (_) {}
    if (event.detail?.force || (personal !== 'light' && personal !== 'dark')) {
      setTheme(event.detail?.mode === 'system' ? preferred() : event.detail?.mode === 'light' ? 'light' : 'dark');
    }
  });

  window.addEventListener('portfolio-palette-change', (event) => {
    root.dataset.palette = window.PortfolioSitePalette?.baseFor(event.detail?.palette) || normalizedPalette(event.detail?.palette);
    updateMetaColor();
  });

  const system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  if (system && system.addEventListener) system.addEventListener('change', () => {
    try { if (localStorage.getItem('idowu-portfolio-theme')) return; } catch (_) { /* use system */ }
    setTheme(root.dataset.siteMode === 'light' || root.dataset.siteMode === 'dark' ? root.dataset.siteMode : system.matches ? 'light' : 'dark');
  });
})();
