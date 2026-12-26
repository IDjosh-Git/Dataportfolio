(() => {
  'use strict';
  // The selected palette belongs to the site, not to a visitor's browser.
  // Run in <head>, before the stylesheets can paint the wrong palette.
  const root = document.documentElement;
  const valid = new Set(['orange','blue','mint','galactic','monochrome','teal']);
  const aliases = Object.freeze({wine:'galactic',solara:'mint',agency:'blue',alpine:'blue',midnight:'blue'});
  const normalize = value => valid.has(value) ? value : (aliases[value] || 'orange');
  const appearanceKey = 'idowu-portfolio-published-appearance-v1';
  const profileEndpoint = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_profile';
  const endpoint = `${profileEndpoint}?select=active_palette,site_copy&id=eq.main`;
  const publishableKey = 'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
  const modes = new Set(['light', 'dark', 'system']);
  const resolvedMode = mode => mode === 'system' ? (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : mode === 'light' ? 'light' : 'dark';
  const presets = Object.freeze({
    orange: { brand:'#EA713E', primary:'#AE401E', secondary:'#D88256', light:{background:'#FBF7F3',surface:'#FFFFFF',text:'#2A1B17'}, dark:{background:'#171110',surface:'#251B18',text:'#FFF1EA'} },
    blue: { brand:'#6596EC', primary:'#2957AE', secondary:'#739CE3', light:{background:'#F3F7FD',surface:'#FFFFFF',text:'#142745'}, dark:{background:'#101827',surface:'#1A273C',text:'#EDF4FF'} },
    mint: { brand:'#52AF89', primary:'#176849', secondary:'#56A989', light:{background:'#F1F8F3',surface:'#FFFFFF',text:'#152F25'}, dark:{background:'#101B17',surface:'#1A2A23',text:'#EAF9F0'} },
    galactic: { brand:'#AC81DF', primary:'#6941A3', secondary:'#A987D4', light:{background:'#F8F4FB',surface:'#FFFFFF',text:'#2B1C3B'}, dark:{background:'#1A1424',surface:'#2A2036',text:'#F7EFFF'} },
    monochrome: { brand:'#858A94', primary:'#424854', secondary:'#838A96', light:{background:'#F4F5F7',surface:'#FFFFFF',text:'#1C2028'}, dark:{background:'#141619',surface:'#21252A',text:'#F4F5F7'} },
    teal: { brand:'#46B2B8', primary:'#126671', secondary:'#56AEB4', light:{background:'#EEF8F8',surface:'#FFFFFF',text:'#142E33'}, dark:{background:'#101C20',surface:'#1A2A30',text:'#E8F8FA'} }
  });

  function resolvePalette(values, brand, mode) {
    const light = mode === 'light';
    const lum = hex => hex.slice(1).match(/../g).reduce((sum,part,i)=>{
      const v=parseInt(part,16)/255;
      return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    },0);
    const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
    const ink = colour => contrast(colour,'#000000')>=contrast(colour,'#FFFFFF')?'#000000':'#FFFFFF';
    const overrides=values[light?'light':'dark'] || {};
    function modeSurface(value, fallback) {
      if (!value) return fallback;
      if ((lum(value) >= .179) === light) return value;
      const base=fallback.slice(1).match(/../g);
      return '#'+value.slice(1).match(/../g).map((part,index) =>
        Math.round(parseInt(part,16)*.14+parseInt(base[index],16)*.86)
          .toString(16).padStart(2,'0')).join('');
    }
    const bg=overrides.background || modeSurface(values.background,light?'#FFFFFF':'#0D0D0F');
    const surface=overrides.surface || modeSurface(values.surface,light?'#F6F7F9':'#1C1C20');
    const primary=values.primary || brand || (light?'#315CB4':'#94ADFA');
    const secondary=values.secondary || primary;
    const text=overrides.text || values.text;
    return {
      bg,surface,primary,secondary,brand:brand||primary,onPrimary:ink(primary),
      text:text&&contrast(text,bg)>=4.5?text:ink(bg),
      surfaceText:text&&contrast(text,surface)>=4.5?text:ink(surface),
      link:contrast(primary,bg)>=4.5?primary:ink(bg),
      surfaceLink:contrast(primary,surface)>=4.5?primary:ink(surface)
    };
  }
  function resolveTheme(key, _ignored = {}, mode = 'dark') {
    mode=resolvedMode(mode);
    const paletteKey=normalize(key);
    const preset=presets[paletteKey];
    const resolved=resolvePalette({...preset,primary:paletteKey==='teal'&&mode==='dark'?'#69D4D3':preset.primary},preset.brand,mode);
    return {...resolved,requestedText:preset[mode].text};
  }

  function paintRoles(mode) {
    const key = normalize(root.dataset.palette);
    const { requestedText, ...palette } = resolveTheme(key, {}, mode);
    for(const [key,value] of Object.entries(palette)) root.style.setProperty('--resolved-'+key,value);
    return palette;
  }

  function apply(palette) {
    palette = normalize(palette);
    root.dataset.palette = palette;
    root.removeAttribute('data-custom-accent');
    root.setAttribute('data-public-colours','');
    const mode = root.dataset.theme === 'light' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    const resolved = paintRoles(mode);
    if (meta) meta.content = resolved.bg;
    const icon = document.getElementById('themeFavicon');
    if (icon && icon.dataset.customLogo !== "true") icon.href = `assets/portfolio-mark-${palette}.svg`;
    window.dispatchEvent(new CustomEvent('portfolio-palette-change', { detail: { palette } }));
    return true;
  }

  // Shared profile is the source of truth for every new visitor's defaults.
  // Local light/dark overrides remain optional visitor preferences.
  function applyMode(mode, force = false) {
    if (!setMode(mode, force)) return false;
    try {
      localStorage.setItem(appearanceKey, JSON.stringify({palette:root.dataset.palette, mode}));
    } catch (_) {}
    return true;
  }

  function setMode(mode, force = false) {
    if (!modes.has(mode)) return false;
    root.dataset.siteMode = mode;
    let personal = null;
    try { personal = localStorage.getItem('idowu-portfolio-theme'); } catch (_) {}
    if (force || !['light','dark'].includes(personal)) {
      root.dataset.theme = resolvedMode(mode);
      root.style.colorScheme = resolvedMode(mode);
    }
    apply(root.dataset.palette);
    window.dispatchEvent(new CustomEvent('portfolio-site-mode-change', { detail: { mode, force } }));
    return true;
  }
  // Display mode lives inside existing site_copy JSON, so no extra DB column is needed.
  let refreshInFlight;
  async function refreshAppearance() {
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
        const copy = saved.site_copy && typeof saved.site_copy==='object' && !Array.isArray(saved.site_copy) ? saved.site_copy : {};
        apply(saved.active_palette);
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
  function refresh() {
    if (!refreshInFlight) refreshInFlight = refreshAppearance().finally(() => { refreshInFlight = undefined; });
    return refreshInFlight;
  }
  let hasCachedAppearance = false;
  // Restore the last confirmed appearance synchronously, before CSS paints.
  // Revalidate it on every visit so published changes still take effect.
  try {
    const saved = JSON.parse(localStorage.getItem(appearanceKey));
    if (valid.has(saved?.palette) && modes.has(saved?.mode)) {
      root.dataset.palette = saved.palette;
      setMode(saved.mode);
      hasCachedAppearance = true;
      // The verified appearance is sufficient for first paint; refresh in the background.
      if (!root.classList.contains('owner-admin-page')) root.classList.remove('site-palette-pending');
    }
  } catch (_) {}

  // Visitor mode changes can occur without a profile refresh.
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => {
      const mode=root.dataset.theme==='light'?'light':'dark';
      const resolved=paintRoles(mode);
      const meta=document.querySelector('meta[name="theme-color"]');
      if (meta && valid.has(root.dataset.palette)) {
        meta.content=resolved.bg;
      }
    })
      .observe(root,{attributes:true,attributeFilter:['data-theme']});
  }
  const system = window.matchMedia?.('(prefers-color-scheme: light)');
  system?.addEventListener?.('change',()=>{if(root.dataset.siteMode==='system')setMode('system');});
  const ready = refresh();
  window.PortfolioSitePalette = Object.freeze({ready, hasCachedAppearance, normalize, apply, applyMode, refresh, resolveTheme});
})();
