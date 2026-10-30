(() => {
  'use strict';
  const root = document.documentElement;
  const metaByPalette = {
    wine: { dark: '#0b070a', light: '#fbf6f8' },
    blue: { dark: '#080b22', light: '#f7f8ff' },
    orange: { dark: '#15120f', light: '#fffaf3' },
    solara: { dark: '#0d1311', light: '#f7f8f2' },
    agency: { dark: '#090e1b', light: '#f6f8fc' }
  };

  function normalizedPalette(value) {
    if (value === 'midnight') return 'blue';
    return ['wine','blue','orange','solara','agency'].includes(value) ? value : 'wine';
  }

  function preferred() {
    try {
      const saved = localStorage.getItem('idowu-portfolio-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) { /* storage disabled */ }
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }

  function updateMetaColor() {
    const palette = normalizedPalette(root.dataset.palette);
    const theme = root.dataset.theme === 'light' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = metaByPalette[palette][theme];

    // Keep the browser-tab mark in the same palette as the visible website logo.
    const favicon = document.getElementById('themeFavicon');
    if (favicon) favicon.href = `assets/portfolio-mark-${palette}.svg`;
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

  // Keep old “midnight” preferences compatible while enforcing the five-theme system.
  const normalized = normalizedPalette(root.dataset.palette);
  if (root.dataset.palette !== normalized) root.dataset.palette = normalized;

  setTheme(root.dataset.theme || preferred());

  document.querySelectorAll('[data-theme-switch]').forEach((button) => button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('idowu-portfolio-theme', next); } catch (_) { /* storage disabled */ }
  }));

  // Light/dark mode is still per-device. The palette comes only from Supabase.
  window.addEventListener('storage', (event) => {
    if (event.key === 'idowu-portfolio-theme') {
      setTheme(event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : preferred());
    }
  });

  window.addEventListener('portfolio-palette-change', (event) => {
    root.dataset.palette = normalizedPalette(event.detail?.palette);
    updateMetaColor();
  });

  const system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  if (system && system.addEventListener) system.addEventListener('change', () => {
    try { if (localStorage.getItem('idowu-portfolio-theme')) return; } catch (_) { /* use system */ }
    setTheme(system.matches ? 'light' : 'dark');
  });
})();
