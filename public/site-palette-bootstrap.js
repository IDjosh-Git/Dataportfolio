(() => {
  'use strict';
  // The selected palette belongs to the site, not to a visitor's browser.
  // Run in <head>, before the stylesheets can paint the wrong palette.
  const root = document.documentElement;
  const valid = new Set(['wine', 'blue', 'orange', 'solara', 'agency', 'mint', 'galactic', 'alpine', 'monochrome']);
  const fallback = valid.has(root.dataset.palette) ? root.dataset.palette : 'solara';
  const profileEndpoint = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_profile';
  const endpoint = `${profileEndpoint}?select=active_palette,site_copy&id=eq.main`;
  const publishableKey = 'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
  const modes = new Set(['light', 'dark']);
  const tabColors = {
    wine: { dark: '#0b070a', light: '#fbf6f8' },
    blue: { dark: '#080b22', light: '#f7f8ff' },
    orange: { dark: '#15120f', light: '#fffaf3' },
    solara: { dark: '#0d1311', light: '#f7f8f2' },
    agency: { dark: '#090e1b', light: '#f6f8fc' },
    mint: { dark: '#101b20', light: '#fafbfc' },
    galactic: { dark: '#0f1a2f', light: '#e9e9f0' },
    alpine: { dark: '#1a2032', light: '#f5f5fa' },
    monochrome: { dark: '#000000', light: '#ffffff' }
  };

  function apply(palette) {
    if (!valid.has(palette)) return false;
    root.dataset.palette = palette;
    const mode = root.dataset.theme === 'light' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = tabColors[palette][mode];
    const icon = document.getElementById('themeFavicon');
    if (icon && icon.dataset.customLogo !== "true") icon.href = `assets/portfolio-mark-${palette}.svg`;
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
  // Display mode lives inside existing site_copy JSON, so no extra DB column is needed.
  async function refresh() {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 4500);
    try {
      const response = await fetch(endpoint, {
        headers: {apikey:publishableKey, Accept:'application/json'},
        cache: 'no-store', signal:controller.signal
      });
      if (!response.ok) throw Error(`Theme settings returned ${response.status}`);
      const rows = await response.json();
      const saved = rows?.[0];
      if (saved) {
        if (!apply(saved.active_palette)) apply(fallback);
        const copy = saved.site_copy && typeof saved.site_copy==='object' && !Array.isArray(saved.site_copy) ? saved.site_copy : {};
        window.PortfolioBranding?.apply(saved);
        applyMode(modes.has(copy['appearance.mode']) ? copy['appearance.mode'] : 'dark');
      }
      return Boolean(saved);
    } catch (error) {
      console.warn('Published appearance could not be refreshed:', error);
      return false;
    } finally {
      clearTimeout(deadline);
      root.classList.remove('site-palette-pending');
    }
  }
  const ready = refresh();
  window.PortfolioSitePalette = Object.freeze({ready, apply, applyMode, refresh});
})();
