(() => {
  'use strict';
  // The selected palette belongs to the site, not to a visitor's browser.
  // Run in <head>, before the stylesheets can paint the wrong palette.
  const root = document.documentElement;
  const valid = new Set(['wine', 'blue', 'orange', 'solara', 'agency']);
  const fallback = valid.has(root.dataset.palette) ? root.dataset.palette : 'solara';
  const profileEndpoint = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_profile';
  const endpoint = `${profileEndpoint}?select=active_palette,active_theme_mode&id=eq.main`;
  const legacyEndpoint = `${profileEndpoint}?select=active_palette&id=eq.main`;
  const publishableKey = 'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
  const modes = new Set(['light', 'dark']);
  const tabColors = {
    wine: { dark: '#0b070a', light: '#fbf6f8' },
    blue: { dark: '#080b22', light: '#f7f8ff' },
    orange: { dark: '#15120f', light: '#fffaf3' },
    solara: { dark: '#0d1311', light: '#f7f8f2' },
    agency: { dark: '#090e1b', light: '#f6f8fc' }
  };

  function apply(palette) {
    if (!valid.has(palette)) return false;
    root.dataset.palette = palette;
    const mode = root.dataset.theme === 'light' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = tabColors[palette][mode];
    const icon = document.getElementById('themeFavicon');
    if (icon) icon.href = `assets/portfolio-mark-${palette}.svg`;
    window.dispatchEvent(new CustomEvent('portfolio-palette-change', { detail: { palette } }));
    return true;
  }

  // Shared profile is the source of truth for every new visitor's defaults.
  // Local light/dark overrides remain optional visitor preferences.
  function applyMode(mode, force = false) {
    if (!modes.has(mode)) return false;
    root.dataset.siteMode = mode;
    let personal = null;
    try { personal = localStorage.getItem('idowu-portfolio-theme'); } catch (_) {}
    if (force || !modes.has(personal)) {
      root.dataset.theme = mode;
      root.style.colorScheme = mode;
    }
    apply(root.dataset.palette);
    window.dispatchEvent(new CustomEvent('portfolio-site-mode-change', { detail: { mode, force } }));
    return true;
  }
  // Legacy DBs without active_theme_mode still return their saved palette.
  const controller = new AbortController();
  const deadline = setTimeout(() => controller.abort(), 2500);
  async function readProfile(endpoint) {
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Accept: 'application/json' },
      cache: 'no-store', signal: controller.signal
    });
    if (!response.ok) throw Error(`Theme settings returned ${response.status}`);
    return response.json();
  }
  const ready = (async () => {
    try {
      let rows;
      try { rows = await readProfile(endpoint); }
      catch (_) { rows = await readProfile(legacyEndpoint); }
      const saved = rows?.[0];
      if (!apply(saved?.active_palette)) apply(fallback);
      if (modes.has(saved?.active_theme_mode)) applyMode(saved.active_theme_mode);
    } catch (_) {
      apply(fallback);
    } finally {
      clearTimeout(deadline);
      root.classList.remove('site-palette-pending');
    }
    return root.dataset.palette;
  })();
  window.PortfolioSitePalette = Object.freeze({ ready, apply, applyMode });
})();
