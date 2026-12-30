(() => {
  'use strict';
  // The selected palette belongs to the site, not to a visitor's browser.
  // Run in <head>, before the stylesheets can paint the wrong palette.
  const root = document.documentElement;
  const registry = Object.freeze([{"key":"orange","label":"Signature Orange","group":"Original","base":"orange"},{"key":"blue","label":"Executive Blue","group":"Original","base":"blue"},{"key":"mint","label":"Emerald Professional","group":"Original","base":"mint"},{"key":"galactic","label":"Royal Plum","group":"Original","base":"galactic"},{"key":"monochrome","label":"Classic Black","group":"Original","base":"monochrome"},{"key":"teal","label":"Petrol Teal","group":"Original","base":"teal"},{"key":"midnight-navy","label":"Midnight Navy","group":"Corporate & executive","base":"blue"},{"key":"slate-professional","label":"Slate Professional","group":"Corporate & executive","base":"monochrome"},{"key":"oxford-burgundy","label":"Oxford Burgundy","group":"Corporate & executive","base":"galactic"},{"key":"graphite-gold","label":"Graphite Gold","group":"Corporate & executive","base":"monochrome"},{"key":"steel-blue","label":"Steel Blue","group":"Corporate & executive","base":"blue"},{"key":"deep-forest","label":"Deep Forest","group":"Corporate & executive","base":"mint"},{"key":"electric-indigo","label":"Electric Indigo","group":"Data & technology","base":"blue"},{"key":"azure-intelligence","label":"Azure Intelligence","group":"Data & technology","base":"blue"},{"key":"digital-violet","label":"Digital Violet","group":"Data & technology","base":"galactic"},{"key":"arctic-cyan","label":"Arctic Cyan","group":"Data & technology","base":"teal"},{"key":"ocean-analytics","label":"Ocean Analytics","group":"Data & technology","base":"teal"},{"key":"carbon-lime","label":"Carbon Lime","group":"Data & technology","base":"mint"},{"key":"champagne-bronze","label":"Champagne Bronze","group":"Premium & editorial","base":"orange"},{"key":"copper-edition","label":"Copper Edition","group":"Premium & editorial","base":"orange"},{"key":"terracotta","label":"Terracotta","group":"Premium & editorial","base":"orange"},{"key":"sage-minimal","label":"Sage Minimal","group":"Premium & editorial","base":"mint"},{"key":"rosewood","label":"Rosewood","group":"Premium & editorial","base":"galactic"},{"key":"sandstone","label":"Sandstone","group":"Premium & editorial","base":"monochrome"},{"key":"ruby-ink","label":"Ruby Ink","group":"Modern accents","base":"galactic"},{"key":"saffron","label":"Saffron","group":"Modern accents","base":"orange"},{"key":"cobalt-ink","label":"Cobalt Ink","group":"Modern accents","base":"blue"},{"key":"olive-stone","label":"Olive Stone","group":"Modern accents","base":"mint"},{"key":"coral-reef","label":"Coral Reef","group":"Modern accents","base":"orange"},{"key":"lavender-haze","label":"Lavender Haze","group":"Modern accents","base":"galactic"}]);
  const valid = new Set(registry.map(item=>item.key));
  const baseFor = key => registry.find(item=>item.key===normalize(key))?.base || 'orange';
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
    teal: { brand:'#46B2B8', primary:'#126671', secondary:'#56AEB4', light:{background:'#EEF8F8',surface:'#FFFFFF',text:'#142E33'}, dark:{background:'#101C20',surface:'#1A2A30',text:'#E8F8FA'} },
    'midnight-navy': { brand:'#6B9BD2', primary:'#24456B', secondary:'#5B88BB', light:{background:'#F0F4FA',surface:'#FFFFFF',text:'#0E1726'}, dark:{background:'#0C131F',surface:'#101B2D',text:'#F5F7FA'} },
    'slate-professional': { brand:'#94A3B8', primary:'#475569', secondary:'#8392A7', light:{background:'#F8FAFC',surface:'#FFFFFF',text:'#1A2332'}, dark:{background:'#131B26',surface:'#1E293B',text:'#F5F7FA'} },
    'oxford-burgundy': { brand:'#C47A89', primary:'#782D46', secondary:'#B3697A', light:{background:'#FAF3F5',surface:'#FFFFFF',text:'#291820'}, dark:{background:'#1D141B',surface:'#301C26',text:'#F5F7FA'} },
    'graphite-gold': { brand:'#D4AF37', primary:'#8B6914', secondary:'#C4A02F', light:{background:'#FAF7EE',surface:'#FFFFFF',text:'#1B1C1F'}, dark:{background:'#14161A',surface:'#202124',text:'#F5F7FA'} },
    'steel-blue': { brand:'#7BA4BB', primary:'#356780', secondary:'#6C97AE', light:{background:'#F2F7FA',surface:'#FFFFFF',text:'#15252D'}, dark:{background:'#111C23',surface:'#192B35',text:'#F5F7FA'} },
    'deep-forest': { brand:'#77A98B', primary:'#345F46', secondary:'#68997C', light:{background:'#F2F7F1',surface:'#FFFFFF',text:'#142219'}, dark:{background:'#101A17',surface:'#17281D',text:'#F5F7FA'} },
    'electric-indigo': { brand:'#9295FA', primary:'#5145CD', secondary:'#8483F0', light:{background:'#F3F3FF',surface:'#FFFFFF',text:'#191B37'}, dark:{background:'#131629',surface:'#1D2041',text:'#F5F7FA'} },
    'azure-intelligence': { brand:'#38BDF8', primary:'#0369A1', secondary:'#2CABE5', light:{background:'#F0F9FF',surface:'#FFFFFF',text:'#0E2232'}, dark:{background:'#0C1A26',surface:'#10283B',text:'#F5F7FA'} },
    'digital-violet': { brand:'#A78BFA', primary:'#6D28D9', secondary:'#9A75F3', light:{background:'#F5F3FF',surface:'#FFFFFF',text:'#211736'}, dark:{background:'#181329',surface:'#271B40',text:'#F5F7FA'} },
    'arctic-cyan': { brand:'#67E8F9', primary:'#0E7490', secondary:'#53CEE2', light:{background:'#ECFEFF',surface:'#FFFFFF',text:'#11262D'}, dark:{background:'#0E1D23',surface:'#142D35',text:'#F5F7FA'} },
    'ocean-analytics': { brand:'#60A5FA', primary:'#155E75', secondary:'#5095DD', light:{background:'#EFF8FC',surface:'#FFFFFF',text:'#0F2532'}, dark:{background:'#0D1C26',surface:'#122B3B',text:'#F5F7FA'} },
    'carbon-lime': { brand:'#A3E635', primary:'#4D7C0F', secondary:'#90CF2D', light:{background:'#F7FBEF',surface:'#FFFFFF',text:'#1B2116'}, dark:{background:'#141A15',surface:'#20271A',text:'#F5F7FA'} },
    'champagne-bronze': { brand:'#C6A078', primary:'#926339', secondary:'#BB936A', light:{background:'#FBF6ED',surface:'#FFFFFF',text:'#291F1A'}, dark:{background:'#1D1917',surface:'#30251E',text:'#F5F7FA'} },
    'copper-edition': { brand:'#D79A75', primary:'#A14E2D', secondary:'#CB8965', light:{background:'#FCF4EF',surface:'#FFFFFF',text:'#291B17'}, dark:{background:'#1D1616',surface:'#30201B',text:'#F5F7FA'} },
    'terracotta': { brand:'#E19B87', primary:'#A34F3D', secondary:'#D38A77', light:{background:'#FFF5EF',surface:'#FFFFFF',text:'#2D1F1A'}, dark:{background:'#1F1818',surface:'#35241F',text:'#F5F7FA'} },
    'sage-minimal': { brand:'#A3B59A', primary:'#536D4C', secondary:'#91A589', light:{background:'#F5F7F1',surface:'#FFFFFF',text:'#1F251E'}, dark:{background:'#171C1A',surface:'#242C23',text:'#F5F7FA'} },
    'rosewood': { brand:'#C995A7', primary:'#874B66', secondary:'#BA8599', light:{background:'#FAF2F6',surface:'#FFFFFF',text:'#2D1E27'}, dark:{background:'#1F1720',surface:'#35232E',text:'#F5F7FA'} },
    'sandstone': { brand:'#C4B39A', primary:'#78654B', secondary:'#B3A289', light:{background:'#F9F6F0',surface:'#FFFFFF',text:'#29251F'}, dark:{background:'#1D1C1A',surface:'#302B24',text:'#F5F7FA'} },
    'ruby-ink': { brand:'#E9869C', primary:'#A62E52', secondary:'#D46A85', light:{background:'#FFF2F5',surface:'#FFFFFF',text:'#361524'}, dark:{background:'#221118',surface:'#3C1B29',text:'#FFE9F0'} },
    'saffron': { brand:'#F5BE58', primary:'#92570A', secondary:'#DCA03D', light:{background:'#FFF8E8',surface:'#FFFFFF',text:'#2F220F'}, dark:{background:'#1E170D',surface:'#342713',text:'#FFF0CC'} },
    'cobalt-ink': { brand:'#7799FF', primary:'#304FB4', secondary:'#6487F0', light:{background:'#F0F4FF',surface:'#FFFFFF',text:'#17244A'}, dark:{background:'#11182D',surface:'#1F2D50',text:'#E8EEFF'} },
    'olive-stone': { brand:'#A9B879', primary:'#546031', secondary:'#97A665', light:{background:'#F6F7EC',surface:'#FFFFFF',text:'#242A18'}, dark:{background:'#1A1F13',surface:'#2A3320',text:'#EDF3DC'} },
    'coral-reef': { brand:'#F38B77', primary:'#A94430', secondary:'#DE7866', light:{background:'#FFF2EC',surface:'#FFFFFF',text:'#382019'}, dark:{background:'#251612',surface:'#3A241C',text:'#FFECE3'} },
    'lavender-haze': { brand:'#C1A7F1', primary:'#71549F', secondary:'#AE91DD', light:{background:'#F8F3FF',surface:'#FFFFFF',text:'#2D2141'}, dark:{background:'#20192E',surface:'#332647',text:'#F5EDFF'} }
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
    const resolved=resolvePalette({...preset,primary:mode==='dark'?(paletteKey==='teal'?'#69D4D3':baseFor(paletteKey)!==paletteKey?preset.brand:preset.primary):preset.primary},preset.brand,mode);
    return {...resolved,requestedText:preset[mode].text};
  }

  function paintAuthRoles(){
    const mode=resolvedMode(root.dataset.siteMode || root.dataset.theme);
    const palette=resolveTheme(root.dataset.themePreset || root.dataset.palette,{},mode);
    root.dataset.authMode=mode;
    // Authentication field colours have a single source of truth. Inline important declarations
    // prevent historical owner-theme and responsive selectors from overriding these tokens.
    const panel=document.getElementById('authPanel');
    if(panel){
      const paint=(selector,values)=>panel.querySelectorAll(selector).forEach(node=>{node.style.setProperty('transition','none','important');node.style.setProperty('animation','none','important');Object.entries(values).forEach(([key,value])=>node.style.setProperty(key,value,'important'));});
      paint('.auth-content',{'background-color':palette.surface,'background-image':'none',color:palette.surfaceText});
      paint('#loginForm',{'background-color':'transparent','background-image':'none','box-shadow':'none','border':'0',color:palette.surfaceText});
      paint('#loginForm label,#loginForm label span,.auth-form-help',{color:palette.surfaceText,'-webkit-text-fill-color':palette.surfaceText,'background-color':'transparent','box-shadow':'none'});
      paint('.auth-field-wrap,.password-field',{'background-color':palette.surface,'background-image':'none',color:palette.surfaceText,'border-color':palette.surfaceLink});
      paint('#loginEmail,#loginPassword',{'background-color':'transparent','background-image':'none',color:palette.surfaceText,'-webkit-text-fill-color':palette.surfaceText,opacity:'1',filter:'none','color-scheme':mode});
      paint('#togglePassword,#requestPasswordReset,.owner-login-note a',{color:palette.surfaceLink,'-webkit-text-fill-color':palette.surfaceLink,opacity:'1'});
      paint('#ownerSignIn',{'background-color':palette.primary,'background-image':'none',color:palette.onPrimary,'-webkit-text-fill-color':palette.onPrimary});
      paint('#ownerSignIn span',{color:palette.onPrimary,'-webkit-text-fill-color':palette.onPrimary});
    }
    for(const [key,value] of Object.entries(palette))root.style.setProperty('--auth-'+key,value);
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta && (root.classList.contains('owner-admin-page') && !document.getElementById('authPanel')?.classList.contains('hidden') || /reset-password\.html$/.test(location.pathname)))meta.content=palette.bg;
  }
  function paintRoles(mode) {
    const key = normalize(root.dataset.themePreset || root.dataset.palette);
    const { requestedText, ...palette } = resolveTheme(key, {}, mode);
    for(const [key,value] of Object.entries(palette)) root.style.setProperty('--resolved-'+key,value);
    return palette;
  }

  function apply(palette) {
    palette = normalize(palette);
    root.dataset.themePreset = palette;
    root.dataset.palette = baseFor(palette);
    root.removeAttribute('data-custom-accent');
    root.setAttribute('data-public-colours','');
    const mode = root.dataset.theme === 'light' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    const resolved = paintRoles(mode);
    if (meta) meta.content = resolved.bg;
    paintAuthRoles();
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
      localStorage.setItem(appearanceKey, JSON.stringify({palette:root.dataset.themePreset || root.dataset.palette, mode}));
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
    apply(root.dataset.themePreset || root.dataset.palette);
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
        apply(valid.has(copy['appearance.preset']) ? copy['appearance.preset'] : saved.active_palette);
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
      root.dataset.themePreset = saved.palette;
      root.dataset.palette = baseFor(saved.palette);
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
        paintAuthRoles();
      }
    })
      .observe(root,{attributes:true,attributeFilter:['data-theme']});
  }
  const system = window.matchMedia?.('(prefers-color-scheme: light)');
  system?.addEventListener?.('change',()=>{if(root.dataset.siteMode==='system')setMode('system');});
  if(!root.dataset.themePreset)apply(root.dataset.palette || 'orange');
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paintAuthRoles,{once:true});
  const ready = refresh();
  window.PortfolioSitePalette = Object.freeze({ready, hasCachedAppearance, normalize, baseFor, registry, apply, applyMode, refresh, resolveTheme, resolveMode:resolvedMode});
})();
