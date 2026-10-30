(() => {
  'use strict';
  // The selected palette belongs to the site, not to a visitor's browser.
  // Run in <head>, before the stylesheets can paint the wrong palette.
  const root = document.documentElement;
  const valid = new Set(['wine', 'blue', 'orange', 'solara', 'agency']);
  const fallback = valid.has(root.dataset.palette) ? root.dataset.palette : 'solara';
  const endpoint = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_profile?select=active_palette&id=eq.main';
  const publishableKey = 'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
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

  // A short deadline ensures an offline or unavailable database never blanks the site.
  // Do not fall back to localStorage, which could override the administrator's choice.
  const controller = new AbortController();
  const deadline = setTimeout(() => controller.abort(), 2500);
  const ready = (async () => {
    try {
      const response = await fetch(endpoint, {
        headers: { apikey: publishableKey, Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Theme settings returned ${response.status}`);
      const rows = await response.json();
      const saved = rows?.[0]?.active_palette;
      if (!apply(saved)) apply(fallback);
    } catch (_) {
      apply(fallback);
    } finally {
      clearTimeout(deadline);
      root.classList.remove('site-palette-pending');
    }
    return root.dataset.palette;
  })();
  window.PortfolioSitePalette = Object.freeze({ ready, apply });
})();
