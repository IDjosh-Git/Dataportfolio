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
    orange: { brand:'#FF8758', primary:'#B94218', secondary:'#F9AE78', light:{background:'#FFF7F1',surface:'#FFFFFF',text:'#2A1B17'}, dark:{background:'#18100E',surface:'#2A1A15',text:'#FFF1EA'} },
    blue: { brand:'#79ADFF', primary:'#2957AE', secondary:'#4CD7F1', light:{background:'#F3F7FF',surface:'#FFFFFF',text:'#142745'}, dark:{background:'#0C1424',surface:'#162640',text:'#EDF4FF'} },
    mint: { brand:'#4EE1A3', primary:'#087151', secondary:'#83D9B4', light:{background:'#F1FBF6',surface:'#FFFFFF',text:'#152F25'}, dark:{background:'#091A15',surface:'#122C23',text:'#EAF9F0'} },
    galactic: { brand:'#CFA1FF', primary:'#7940B0', secondary:'#E4ABF7', light:{background:'#FAF5FF',surface:'#FFFFFF',text:'#2B1C3B'}, dark:{background:'#1B112B',surface:'#2B1D3E',text:'#F7EFFF'} },
    monochrome: { brand:'#E0E4EC', primary:'#343A46', secondary:'#9AA4B3', light:{background:'#F6F7FA',surface:'#FFFFFF',text:'#1C2028'}, dark:{background:'#101215',surface:'#20242B',text:'#F4F5F7'} },
    teal: { brand:'#59E5E1', primary:'#086C73', secondary:'#87C6F0', light:{background:'#EEFBFA',surface:'#FFFFFF',text:'#142E33'}, dark:{background:'#0B181C',surface:'#122C31',text:'#E8F8FA'} },
    'midnight-navy': { brand:'#87B5FF', primary:'#234A83', secondary:'#5FE0F8', light:{background:'#F2F6FF',surface:'#FFFFFF',text:'#0E1726'}, dark:{background:'#080F21',surface:'#12203B',text:'#F5F7FA'} },
    'slate-professional': { brand:'#B3C5DC', primary:'#465770', secondary:'#84AACF', light:{background:'#F5F8FC',surface:'#FFFFFF',text:'#1A2332'}, dark:{background:'#101722',surface:'#1F2B3B',text:'#F5F7FA'} },
    'oxford-burgundy': { brand:'#F397AE', primary:'#852846', secondary:'#D26B87', light:{background:'#FFF4F7',surface:'#FFFFFF',text:'#291820'}, dark:{background:'#230F19',surface:'#381C29',text:'#F5F7FA'} },
    'graphite-gold': { brand:'#FFD467', primary:'#785505', secondary:'#DAA63A', light:{background:'#FFF9EB',surface:'#FFFFFF',text:'#1B1C1F'}, dark:{background:'#151517',surface:'#262527',text:'#F5F7FA'} },
    'steel-blue': { brand:'#9ECDE5', primary:'#2C617E', secondary:'#6DA5C9', light:{background:'#F1F8FC',surface:'#FFFFFF',text:'#15252D'}, dark:{background:'#0B1A25',surface:'#192B39',text:'#F5F7FA'} },
    'deep-forest': { brand:'#82D9A2', primary:'#236043', secondary:'#64AA82', light:{background:'#F0FAF2',surface:'#FFFFFF',text:'#142219'}, dark:{background:'#0C1B13',surface:'#183024',text:'#F5F7FA'} },
    'electric-indigo': { brand:'#A1A9FF', primary:'#5042CC', secondary:'#7A79FF', light:{background:'#F5F3FF',surface:'#FFFFFF',text:'#191B37'}, dark:{background:'#121330',surface:'#22234A',text:'#F5F7FA'} },
    'azure-intelligence': { brand:'#4FD0FF', primary:'#006AAB', secondary:'#64A5FF', light:{background:'#EFFAFF',surface:'#FFFFFF',text:'#0E2232'}, dark:{background:'#071A28',surface:'#102A40',text:'#F5F7FA'} },
    'digital-violet': { brand:'#BC9BFF', primary:'#7327CF', secondary:'#E38CF7', light:{background:'#F9F4FF',surface:'#FFFFFF',text:'#211736'}, dark:{background:'#1C102E',surface:'#2E1B49',text:'#F5F7FA'} },
    'arctic-cyan': { brand:'#8FF7FA', primary:'#087287', secondary:'#6CBBF1', light:{background:'#EFFEFE',surface:'#FFFFFF',text:'#11262D'}, dark:{background:'#0A1E25',surface:'#12323D',text:'#F5F7FA'} },
    'ocean-analytics': { brand:'#56D8EF', primary:'#056484', secondary:'#528DFF', light:{background:'#EFF9FF',surface:'#FFFFFF',text:'#0F2532'}, dark:{background:'#081A2B',surface:'#132E46',text:'#F5F7FA'} },
    'carbon-lime': { brand:'#C4FA52', primary:'#476D06', secondary:'#9FD83D', light:{background:'#F8FCEB',surface:'#FFFFFF',text:'#1B2116'}, dark:{background:'#151C0D',surface:'#242D16',text:'#F5F7FA'} },
    'champagne-bronze': { brand:'#EBC298', primary:'#86572B', secondary:'#E4A977', light:{background:'#FFF8F0',surface:'#FFFFFF',text:'#291F1A'}, dark:{background:'#21150E',surface:'#33251C',text:'#F5F7FA'} },
    'copper-edition': { brand:'#FFA779', primary:'#A44523', secondary:'#DC794F', light:{background:'#FFF3EB',surface:'#FFFFFF',text:'#291B17'}, dark:{background:'#22130E',surface:'#382116',text:'#F5F7FA'} },
    'terracotta': { brand:'#FFA490', primary:'#A24237', secondary:'#CF705D', light:{background:'#FFF3EE',surface:'#FFFFFF',text:'#2D1F1A'}, dark:{background:'#271411',surface:'#3A251E',text:'#F5F7FA'} },
    'sage-minimal': { brand:'#BDD7AE', primary:'#4D6943', secondary:'#84AB8B', light:{background:'#F5FAF1',surface:'#FFFFFF',text:'#1F251E'}, dark:{background:'#152117',surface:'#233429',text:'#F5F7FA'} },
    'rosewood': { brand:'#EAA7C5', primary:'#8A3D68', secondary:'#C67DA9', light:{background:'#FFF4F9',surface:'#FFFFFF',text:'#2D1E27'}, dark:{background:'#231322',surface:'#38243A',text:'#F5F7FA'} },
    'sandstone': { brand:'#EBD2AD', primary:'#755B3B', secondary:'#C5A57D', light:{background:'#FBF7F0',surface:'#FFFFFF',text:'#29251F'}, dark:{background:'#1D1813',surface:'#2F271E',text:'#F5F7FA'} },
    'ruby-ink': { brand:'#FF82A5', primary:'#A52753', secondary:'#E76895', light:{background:'#FFF1F6',surface:'#FFFFFF',text:'#361524'}, dark:{background:'#230E1A',surface:'#3C1729',text:'#FFE9F0'} },
    'saffron': { brand:'#FFD05A', primary:'#8C5204', secondary:'#FBB03B', light:{background:'#FFF9E9',surface:'#FFFFFF',text:'#2F220F'}, dark:{background:'#21170B',surface:'#352613',text:'#FFF0CC'} },
    'cobalt-ink': { brand:'#8BA8FF', primary:'#304CC2', secondary:'#6286FF', light:{background:'#F1F4FF',surface:'#FFFFFF',text:'#17244A'}, dark:{background:'#101632',surface:'#202E57',text:'#E8EEFF'} },
    'olive-stone': { brand:'#C1D38C', primary:'#51622B', secondary:'#8EA858', light:{background:'#F7FAEC',surface:'#FFFFFF',text:'#242A18'}, dark:{background:'#1B2110',surface:'#2B3520',text:'#EDF3DC'} },
    'coral-reef': { brand:'#FF9A86', primary:'#A1382A', secondary:'#F17661', light:{background:'#FFF3F0',surface:'#FFFFFF',text:'#382019'}, dark:{background:'#271410',surface:'#3D231D',text:'#FFECE3'} },
    'lavender-haze': { brand:'#D4B6FF', primary:'#744BAC', secondary:'#B497E8', light:{background:'#FAF4FF',surface:'#FFFFFF',text:'#2D2141'}, dark:{background:'#201631',surface:'#36264B',text:'#F5EDFF'} }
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
    // Obsidian dark canvases retain each preset's hue without tinting light mode.
    // Calculate foreground contrast against the actual displayed surfaces.
    const deepen = (colour, base, weight) => '#'+colour.slice(1).match(/../g).map((part,i)=>
      Math.round(parseInt(part,16)*weight+parseInt(base.slice(1+i*2,3+i*2),16)*(1-weight))
        .toString(16).padStart(2,'0')).join('').toUpperCase();
    const rawBg=overrides.background || modeSurface(values.background,light?'#FFFFFF':'#0D0D0F');
    const rawSurface=overrides.surface || modeSurface(values.surface,light?'#F6F7F9':'#1C1C20');
    const bg=light?rawBg:deepen(rawBg,'#030407',.27);
    const surface=light?rawSurface:deepen(rawSurface,'#090B10',.50);
    const primary=values.primary || brand || (light?'#315CB4':'#94ADFA');
    const secondary=values.secondary || primary;
    const text=overrides.text || values.text;
    const linkOn=background=>[primary,brand,secondary].find(colour=>colour&&contrast(colour,background)>=4.5)||ink(background);
    return {
      bg,surface,primary,secondary,brand:brand||primary,onPrimary:ink(primary),
      text:text&&contrast(text,bg)>=4.5?text:ink(bg),
      surfaceText:text&&contrast(text,surface)>=4.5?text:ink(surface),
      link:linkOn(bg),
      surfaceLink:linkOn(surface)
    };
  }
  function resolveTheme(key, _ignored = {}, mode = 'dark') {
    mode=resolvedMode(mode);
    const paletteKey=normalize(key);
    const preset=presets[paletteKey];
    const resolved=resolvePalette({...preset,primary:mode==='dark'?preset.brand:preset.primary},preset.brand,mode);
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
