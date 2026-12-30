/* One owner-only website appearance controller. Uses existing portfolio_profile.site_copy: no migration. */
(() => {
  'use strict';
  const root = document.documentElement;
  const picker = document.querySelector('#adminAppearanceSlot [data-palette-picker]');
  const slot = document.getElementById('adminAppearanceSlot');
  const modeChoices = [...document.querySelectorAll('[data-site-mode-choice]')];
  const modeTrack = document.querySelector('#adminPanel .admin-default-modes');
  if (!picker || !slot) return;
  const registry = window.PortfolioSitePalette?.registry || [];
  const allowed = registry.map(item=>item.key);
  const labels = Object.fromEntries(registry.map(item=>[item.key,item.label]));
  const toggle = picker.querySelector('[data-palette-toggle]');
  const menu = picker.querySelector('[data-palette-menu]');
  const backdrop = picker.querySelector('[data-palette-backdrop]');
  const themeSelect = document.getElementById('studioThemeSelect');
  const previewModes = [...menu.querySelectorAll('[data-preview-mode-choice]')];
  const previewDevices = [...menu.querySelectorAll('[data-preview-device-choice]')];
  const closeButton = document.getElementById('studioAppearanceClose');
  if (!toggle || !menu || !themeSelect) return;
  let busy = false;
  let publishedPalette = allowed.includes(root.dataset.themePreset || root.dataset.palette) ? (root.dataset.themePreset || root.dataset.palette) : 'orange';
  let draftPalette = publishedPalette;
  const modeValue = value => ['light','dark','system'].includes(value) ? value : 'dark';
  const systemMode = () => window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  let publishedMode = modeValue(root.dataset.siteMode);
  let draftMode = publishedMode;
  let previewMode = draftMode === 'system' ? systemMode() : draftMode;
  let previewDevice = 'desktop';
  const applyButton = document.getElementById('studioApplyTheme');
  const resetButton = document.getElementById('studioResetDraft');
  const draftStatus = document.getElementById('studioDraftStatus');
  const previewFrame = document.querySelector('.v55-theme-preview');
  const dirty = () => draftPalette !== publishedPalette || draftMode !== publishedMode;
  function updateDraftUI() {
    const palette = window.PortfolioSitePalette?.resolveTheme(draftPalette, {}, previewMode);
    if (palette) {
      const paint = (selector,properties) => {
        const node=previewFrame?.querySelector(selector);
        if(node) for(const [key,value] of Object.entries(properties)) node.style.setProperty(key,value,'important');
      };
      paint('.v55-preview-frame',{background:palette.bg,color:palette.text});
      paint('.v55-preview-nav',{'border-color':palette.secondary,color:palette.link,'box-shadow':'inset 0 -2px '+palette.brand});
      paint('.v55-preview-content',{background:palette.surface,color:palette.surfaceText});
      paint('.v55-preview-cta',{background:palette.primary,color:palette.onPrimary,'border-color':palette.primary});
      for(const [key,value] of Object.entries({surface:palette.surface,text:palette.surfaceText,link:palette.surfaceLink,border:palette.secondary}))previewFrame.style.setProperty('--studio-preview-'+key,value);
      const swatches=document.getElementById('studioPresetSwatches');
      const roles={brand:'Brand',primary:'Action',secondary:'Accent',bg:'Canvas',surface:'Surface',text:'Text'};
      swatches.replaceChildren(...Object.entries(roles).map(([role,label])=>{
        const tile=document.createElement('span');
        tile.className='studio-preset-swatch';
        tile.setAttribute('role','listitem');
        const colour=document.createElement('span');
        colour.className='studio-preset-swatch-colour';
        colour.style.backgroundColor=palette[role];
        colour.setAttribute('aria-hidden','true');
        const name=document.createElement('small');
        name.textContent=label;
        const hex=document.createElement('code');
        hex.textContent=palette[role].toUpperCase();
        tile.append(colour,name,hex);
        return tile;
      }));
    }
    for(const button of previewModes)button.setAttribute('aria-pressed',String(button.dataset.previewModeChoice===previewMode));
    for(const button of previewDevices)button.setAttribute('aria-pressed',String(button.dataset.previewDeviceChoice===previewDevice));
    if (applyButton) { applyButton.disabled = busy || !dirty(); applyButton.textContent = busy ? 'Publishing…' : 'Publish Theme'; }
    if (resetButton) resetButton.disabled = busy || !dirty();
    if (draftStatus) { draftStatus.textContent = busy ? 'Publishing website theme…' : dirty() ? 'Unsaved preview · not published' : 'Current published theme'; draftStatus.dataset.error='false'; }
    if (previewFrame) {previewFrame.dataset.previewMode=previewMode;previewFrame.dataset.previewPalette=draftPalette;previewFrame.dataset.previewDevice=previewDevice;}
  }
  const normalize = value => ({wine:'galactic',solara:'mint',agency:'blue',alpine:'blue',midnight:'blue'}[value] || (allowed.includes(value) ? value : 'orange'));
  const currentCopy = row => row?.site_copy && typeof row.site_copy === 'object' && !Array.isArray(row.site_copy) ? row.site_copy : {};

  function status(message, error = false) {
    // Theme publication feedback stays inside Theme Studio; do not trigger
    // the global admin notification or shift the surrounding page layout.
    const el = document.getElementById('studioDraftStatus');
    if (el) { el.textContent = message; el.dataset.error = String(error); }
  }
  function paintPalette(value) {
    const palette = normalize(value);
    themeSelect.value = palette;
    const label = toggle.querySelector('[data-palette-current]');
    if (label) label.textContent = labels[palette];
    const previewName = document.getElementById("v55PreviewPalette");
    if (previewName) previewName.textContent = labels[palette];
    if (menu) menu.dataset.previewPalette = palette;
    const icon = toggle.querySelector('.palette-toggle-icon');
    if (icon) icon.dataset.palette = palette;

  }
  function paintMode(value) {
    const mode = modeValue(value);
    if (modeTrack) modeTrack.dataset.mode = mode;
    modeChoices.forEach(button => {
      const selected = button.dataset.siteModeChoice === mode;
      button.dataset.active = String(selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }
  // The mobile sheet is mounted at the document root while open. This prevents
  // ancestor backdrop filters, scrolling containers and transforms from changing
  // the containing block of position:fixed on mobile browsers.
  const sheetHost = document.createElement('div');
  sheetHost.id = 'studioAppearancePortal';
  function updateMobileViewport() {
    if (menu.hidden || menu.parentElement !== sheetHost) return;
    const viewport = window.visualViewport;
    const height = viewport?.height || window.innerHeight;
    const offset = viewport ? Math.max(0, window.innerHeight - viewport.offsetTop - height) : 0;
    sheetHost.style.setProperty('--studio-visible-height', `${height}px`);
    sheetHost.style.setProperty('--studio-sheet-bottom-offset', `${offset}px`);
  }
  function close() {
    menu.hidden = true;
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove('admin-palette-open');
    toggle.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-modal', 'false');
    if (menu.parentElement === sheetHost) {
      picker.append(backdrop, menu);
      sheetHost.remove();
    }
  }
  function open() {
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    if (mobile) {
      // Close the soft keyboard if section search was being edited.
      if (document.activeElement instanceof HTMLElement &&
          document.activeElement !== toggle) document.activeElement.blur();
      document.body.append(sheetHost);
      sheetHost.append(backdrop, menu);
    }
    menu.hidden = false;
    menu.querySelector('.studio-appearance-scroll').scrollTop = 0;
    if (backdrop) backdrop.hidden = !mobile;
    document.body.classList.toggle('admin-palette-open', mobile);
    menu.setAttribute('aria-modal', String(mobile));
    toggle.setAttribute('aria-expanded', 'true');
    updateMobileViewport();
    (mobile ? closeButton : themeSelect)?.focus({preventScroll:true});
  }
  function disable(disabled) {
    busy = disabled;
    for (const btn of [toggle, themeSelect, ...modeChoices, ...previewModes, ...previewDevices]) btn.disabled = disabled;
    toggle.setAttribute('aria-busy', String(disabled));
    if (modeTrack) modeTrack.setAttribute('aria-busy', String(disabled));
    updateDraftUI();
  }
  async function getOwner() {
    await window.PortfolioSitePalette?.ready;
    const client = window.supabaseClient, config = window.PORTFOLIO_CONFIG;
    if (!client || !config?.ownerEmail) throw Error('Website settings are not connected. Try reloading.');
    const {data, error} = await client.auth.getUser();
    if (error || !data?.user || data.user.email?.toLowerCase() !== config.ownerEmail.toLowerCase()) {
      throw Error('Only the signed-in portfolio owner can publish website appearance.');
    }
    return client;
  }
  function stagePalette(palette) {
    if (busy || !allowed.includes(palette)) return;
    draftPalette = palette;
    paintPalette(draftPalette);
    updateDraftUI();
  }
  function stageMode(mode) {
    if (busy || !['dark', 'light', 'system'].includes(mode)) return;
    draftMode = mode;
    previewMode = mode === 'system' ? systemMode() : mode;
    paintMode(mode);
    updateDraftUI();
  }
  function resetDraft() {
    if (busy) return;
    draftPalette = publishedPalette;
    draftMode = publishedMode;
    previewMode = draftMode === 'system' ? systemMode() : draftMode;
    paintPalette(draftPalette);
    paintMode(draftMode);
    updateDraftUI();
  }
  async function persistAppearance(palette, mode, client) {
    const {data: row, error: readError} = await client.from('portfolio_profile')
      .select('site_copy,updated_at').eq('id', 'main').single();
    if (readError || !row) throw readError || Error('Website profile not found.');
    const patch = {...currentCopy(row), 'appearance.mode': mode, 'appearance.preset': palette};
    const storagePalette = window.PortfolioSitePalette.baseFor(palette);
    // Retire legacy overrides on the next explicit theme publication; preserve unrelated settings.
    delete patch['appearance.themes'];
    const now = new Date().toISOString();
    const {data: saved, error: saveError} = await client.from('portfolio_profile')
      .update({active_palette: storagePalette, site_copy: patch, updated_at: now}).eq('id', 'main')
      .eq('updated_at', row.updated_at).select('active_palette,site_copy,updated_at').single();
    if (saveError || saved?.active_palette !== storagePalette || currentCopy(saved)['appearance.preset'] !== palette || currentCopy(saved)['appearance.mode'] !== mode ||
        Object.hasOwn(currentCopy(saved), 'appearance.themes'))
      throw saveError || Error('Website settings changed in another tab. Reload, then try again.');
  }
  async function applyDraft() {
    if (busy || !dirty()) return;
    disable(true);
    let feedback;
    let failed = false;
    try {
      const client = await getOwner();
      const nextPalette = draftPalette, nextMode = draftMode;
      await persistAppearance(nextPalette, nextMode, client);
      publishedPalette = nextPalette;
      publishedMode = nextMode;
      paintPalette(draftPalette);
      window.PortfolioSitePalette?.apply(publishedPalette);
      window.PortfolioSitePalette?.applyMode(publishedMode);
      root.dataset.siteMode = publishedMode;
      window.PortfolioPublishing?.notify('appearance');
      feedback = `${labels[publishedPalette]} · ${publishedMode} published successfully.`;
    } catch (error) {
      failed = true;
      feedback = `${error.message || 'Could not publish theme.'} Review the preview and retry.`;
    } finally {
      disable(false);
      status(feedback, failed);
    }
  }

  toggle.addEventListener('click', () => menu.hidden ? open() : close());
  backdrop?.addEventListener('click', () => {close();toggle.focus({preventScroll:true});});
  closeButton?.addEventListener('click', () => {close();toggle.focus({preventScroll:true});});
  window.matchMedia('(max-width: 700px)').addEventListener('change', () => {if (!menu.hidden) close();});
  window.visualViewport?.addEventListener('resize', updateMobileViewport);
  window.visualViewport?.addEventListener('scroll', updateMobileViewport);
  window.addEventListener('orientationchange', updateMobileViewport);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || menu.hidden || !window.matchMedia('(max-width: 700px)').matches) return;
    const focusable=[...menu.querySelectorAll('button,input,select,summary')].filter(node=>!node.disabled && node.getClientRects().length);
    const first=focusable[0],last=focusable[focusable.length-1];
    if (e.shiftKey && document.activeElement === first) {e.preventDefault();last.focus();}
    else if (!e.shiftKey && document.activeElement === last) {e.preventDefault();first.focus();}
  });
  themeSelect.addEventListener('change', () => { const palette=themeSelect.value; stagePalette(palette); });
  previewModes.forEach(button=>button.addEventListener('click',()=>{previewMode=button.dataset.previewModeChoice;updateDraftUI();}));
  previewDevices.forEach(button=>button.addEventListener('click',()=>{previewDevice=button.dataset.previewDeviceChoice;updateDraftUI();}));
  modeChoices.forEach(button => button.addEventListener('click', () => stageMode(button.dataset.siteModeChoice)));
  applyButton?.addEventListener('click', () => void applyDraft());
  resetButton?.addEventListener('click', resetDraft);
  document.addEventListener('click', e => {
    if (!menu.hidden && !picker.contains(e.target) && !menu.contains(e.target) &&
        e.target !== backdrop && !e.target.closest?.('#studioSettingsTheme,#studioToggleTheme')) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { close(); toggle.focus({preventScroll:true}); }
    if (e.key === 'ArrowDown' && document.activeElement === toggle) { e.preventDefault(); open(); }
  });
  // Ignore unrelated theme events while a draft is being edited.
  function syncPublished(){
    if (busy) return;
    const hadDraft=dirty();
    publishedPalette=normalize(root.dataset.themePreset || root.dataset.palette);
    publishedMode=modeValue(root.dataset.siteMode);
    if(!hadDraft)resetDraft();else updateDraftUI();
  }
  window.addEventListener('portfolio-palette-change', syncPublished);
  window.addEventListener('portfolio-site-mode-change', syncPublished);
  paintPalette(draftPalette);
  paintMode(draftMode);
  updateDraftUI();
  window.PortfolioSitePalette?.ready.then(() => {
    publishedPalette = normalize(root.dataset.themePreset || root.dataset.palette);
    publishedMode = modeValue(root.dataset.siteMode);
    resetDraft();
  });
})();
