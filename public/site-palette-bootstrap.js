(() => {
  'use strict';
  // The selected palette belongs to the site, not to a visitor's browser.
  // Run in <head>, before the stylesheets can paint the wrong palette.
  const root = document.documentElement;
  const valid = new Set(['orange','blue','mint','galactic','monochrome']);
  const aliases = Object.freeze({wine:'galactic',solara:'mint',agency:'blue',alpine:'blue',midnight:'blue'});
  const normalize = value => valid.has(value) ? value : (aliases[value] || 'orange');
  const appearanceKey = 'idowu-portfolio-published-appearance-v1';
  const profileEndpoint = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_profile';
  const endpoint = `${profileEndpoint}?select=active_palette,site_copy&id=eq.main`;
  const publishableKey = 'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
  const modes = new Set(['light', 'dark']);
  const tabColors = Object.freeze({
    orange:{dark:'#0D0D0F',light:'#FFFFFF'},
    blue:{dark:'#0D0D0F',light:'#FFFFFF'},
    mint:{dark:'#0D0D0F',light:'#FFFFFF'},
    galactic:{dark:'#0D0D0F',light:'#FFFFFF'},
    monochrome:{dark:'#0D0D0F',light:'#FFFFFF'}
  });

  let accent = '';
  let colours = {};
  let themeColours = {};
  const hex = value => typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value);
  function setThemeColours(input) {
    themeColours = Object.fromEntries([...valid].flatMap(key => {
      const values = Object.fromEntries(['brand','primary','secondary','background','surface','text']
        .filter(role=>hex(input?.[key]?.[role])).map(role=>[role,input[key][role].toUpperCase()]));
      for (const mode of modes) {
        const overrides = Object.fromEntries(['background','surface','text']
          .filter(role => hex(input?.[key]?.[mode]?.[role]))
          .map(role => [role,input[key][mode][role].toUpperCase()]));
        if (Object.keys(overrides).length) values[mode] = overrides;
      }
      return Object.keys(values).length ? [[key,values]] : [];
    }));
  }
  function setAccent(value) {
    accent = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toUpperCase() : '';
    root.toggleAttribute('data-custom-accent', Boolean(accent));
    if (!accent) return;
    const rgb = accent.slice(1).match(/../g).map(channel => parseInt(channel,16));
    const luminance = channels => channels.reduce((sum,channel,i) => {
      const v = channel / 255;
      return sum + [.2126,.7152,.0722][i] * (v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    },0);
    function readable(surface, end) {
      for(let step=0;step<=100;step++){
        const color=rgb.map(channel=>Math.round(channel+(end-channel)*step/100));
        const light=luminance(color);
        if ((Math.max(light,surface)+.05)/(Math.min(light,surface)+.05)>=4.5) {
          return '#'+color.map(channel=>channel.toString(16).padStart(2,'0')).join('');
        }
      }
      return end===0?'#000000':'#ffffff';
    }
    root.style.setProperty('--custom-brand',accent);
    root.style.setProperty('--custom-light',readable(.84,0));
    root.style.setProperty('--custom-dark',readable(.045,255));
    root.style.setProperty('--custom-on-brand',luminance(rgb)>.179?'#000000':'#ffffff');
  }

  function setColours(value) {
    const keys = ['primary','secondary','background','surface','text'];
    colours = {};
    for (const key of keys) {
      const valid = typeof value?.[key] === 'string' && /^#[0-9a-f]{6}$/i.test(value[key]);
      if (valid) colours[key] = value[key].toUpperCase();
      const property = '--palette-' + key;
      if (valid) root.style.setProperty(property, colours[key]);
      else root.style.removeProperty(property);
    }
    root.toggleAttribute('data-public-colours', Boolean(accent || Object.keys(colours).length));
  }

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
  function paintRoles(mode) {
    const preset = {orange:'#FF6600',blue:'#173B70',mint:'#176B56',galactic:'#7545A0',monochrome:'#777777'};
    const palette=resolvePalette({...colours,...themeColours[root.dataset.palette]},accent || preset[root.dataset.palette],mode);
    for(const [key,value] of Object.entries(palette)) root.style.setProperty('--resolved-'+key,value);
    return palette;
  }

  function apply(palette) {
    palette = normalize(palette);
    root.dataset.palette = palette;
    setAccent(themeColours[palette]?.brand);
    setColours(themeColours[palette]);
    if (themeColours[palette]?.light || themeColours[palette]?.dark) root.setAttribute('data-public-colours','');
    const mode = root.dataset.theme === 'light' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    const resolved = paintRoles(mode);
    if (meta) meta.content = root.hasAttribute('data-public-colours') ? resolved.bg : tabColors[palette][mode];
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
      localStorage.setItem(appearanceKey, JSON.stringify({palette:root.dataset.palette, mode, ...(Object.keys(themeColours).length ? {themeColours} : {})}));
    } catch (_) {}
    return true;
  }

  function setMode(mode, force = false) {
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
        const copy = saved.site_copy && typeof saved.site_copy==='object' && !Array.isArray(saved.site_copy) ? saved.site_copy : {};
        setThemeColours(copy['appearance.themes']);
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
  // Restore the last confirmed appearance synchronously, before CSS paints.
  // Revalidate it on every visit so published changes still take effect.
  try {
    const saved = JSON.parse(localStorage.getItem(appearanceKey));
    if (valid.has(saved?.palette) && modes.has(saved?.mode)) {
      root.dataset.palette = saved.palette;
      setThemeColours(saved.themeColours);
      setMode(saved.mode);
    }
  } catch (_) {}

  // Visitor mode changes can occur without a profile refresh.
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => {
      const mode=root.dataset.theme==='light'?'light':'dark';
      const resolved=paintRoles(mode);
      const meta=document.querySelector('meta[name="theme-color"]');
      if (meta && valid.has(root.dataset.palette)) {
        meta.content=root.hasAttribute('data-public-colours')?resolved.bg:tabColors[root.dataset.palette][mode];
      }
    })
      .observe(root,{attributes:true,attributeFilter:['data-theme']});
  }
  const ready = refresh();
  window.PortfolioSitePalette = Object.freeze({ready, apply, applyMode, refresh, setAccent, getAccent:()=>accent, setColours, getColours:()=>({...colours}), resolvePalette, setThemeColours, getThemeColours:()=>JSON.parse(JSON.stringify(themeColours))});
})();
