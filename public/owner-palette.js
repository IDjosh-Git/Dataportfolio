/* One owner-only website appearance controller. Uses existing portfolio_profile.site_copy: no migration. */
(() => {
  'use strict';
  const root = document.documentElement;
  const picker = document.querySelector('#adminAppearanceSlot [data-palette-picker]');
  const slot = document.getElementById('adminAppearanceSlot');
  const modeChoices = [...document.querySelectorAll('[data-site-mode-choice]')];
  const modeTrack = document.querySelector('#adminPanel .admin-default-modes');
  if (!picker || !slot) return;
  const allowed = ['orange', 'blue', 'mint', 'galactic', 'monochrome'];
  const labels = {orange:'Signature Orange',blue:'Executive Blue',mint:'Emerald Professional',galactic:'Royal Plum',monochrome:'Classic Black'};
  const darkMeta = Object.fromEntries(allowed.map(key => [key, '#0D0D0F']));
  const lightMeta = Object.fromEntries(allowed.map(key => [key, '#FFFFFF']));
  const toggle = picker.querySelector('[data-palette-toggle]');
  const menu = picker.querySelector('[data-palette-menu]');
  const backdrop = picker.querySelector('[data-palette-backdrop]');
  const choices = [...picker.querySelectorAll('[data-palette-choice]')];
  const closeButton = document.getElementById('studioAppearanceClose');
  if (!toggle || !menu) return;
  let busy = false;
  let publishedPalette = allowed.includes(root.dataset.palette) ? root.dataset.palette : 'orange';
  let draftPalette = publishedPalette;
  let draftMode = root.dataset.siteMode === 'light' ? 'light' : 'dark';
  const applyButton = document.getElementById('studioApplyTheme');
  const resetButton = document.getElementById('studioResetDraft');
  const draftStatus = document.getElementById('studioDraftStatus');
  const previewFrame = document.querySelector('.v55-theme-preview');
  const accents = {orange:'#FF6600',blue:'#173B70',mint:'#176B56',galactic:'#7545A0',monochrome:'#777777'};
  const color = document.getElementById('studioBrandColor');
  let publishedAccent = window.PortfolioSitePalette?.getAccent() || '';
  let draftAccent = publishedAccent;
  const roleInputs = [...menu.querySelectorAll('[data-studio-colour]')];
  const roleDefaults = {"primary":"#315CB4","secondary":"#7257A7","background":"#FFFFFF","surface":"#F6F7F9","text":"#172036"};
  let publishedColours = window.PortfolioSitePalette?.getColours() || {};
  let draftColours = {...publishedColours};
  const coloursChanged = () => roleInputs.some(input => {
    const key = input.dataset.studioColour;
    return draftColours[key] !== publishedColours[key];
  });
  for (const input of roleInputs) {
    input.addEventListener('input', () => {
      draftColours[input.dataset.studioColour] = input.value.toUpperCase();
      updateDraftUI();
    });
  }
  color?.addEventListener('input', () => {
    draftAccent = color.value.toUpperCase();
    updateDraftUI();
  });
  function updateDraftUI() {
    for (const input of roleInputs) {
      const key = input.dataset.studioColour;
      input.value = draftColours[key] || roleDefaults[key];
      input.disabled = busy;
      if (previewFrame) {
        if (draftColours[key]) previewFrame.style.setProperty('--palette-'+key,draftColours[key]);
        else previewFrame.style.removeProperty('--palette-'+key);
      }
    }
    if (color) {
      color.value = draftAccent || accents[draftPalette];
      color.disabled = busy;
    }
    const dirty = draftPalette !== publishedPalette || draftMode !== publishedMode || draftAccent !== publishedAccent || coloursChanged();
    if (applyButton) { applyButton.disabled = busy || !dirty; applyButton.textContent = busy ? 'Publishing…' : 'Publish palette'; }
    if (resetButton) resetButton.disabled = busy || !dirty;
    if (draftStatus) draftStatus.textContent = busy ? 'Publishing website palette…' : dirty ? 'Unsaved preview · not published' : 'Current published theme';
    const previewName = document.getElementById('v55PreviewPalette');
    if (previewName) previewName.textContent = draftAccent || accents[draftPalette];
    if (previewFrame) {
      previewFrame.style.setProperty('--v5837-preview-accent', draftAccent || accents[draftPalette]);
      previewFrame.dataset.previewMode = draftMode;
      previewFrame.dataset.previewPalette = draftPalette;
      const palette = window.PortfolioSitePalette?.resolvePalette(draftColours,draftAccent || accents[draftPalette],draftMode);
      if (palette) {
        const paint = (selector, properties) => {
          const node=previewFrame.querySelector(selector);
          if(node) for(const [key,value] of Object.entries(properties)) node.style.setProperty(key,value,'important');
        };
        paint('.v55-preview-frame',{background:palette.bg,color:palette.text});
        paint('.v55-preview-nav',{'border-color':palette.secondary,color:palette.link,'box-shadow':'inset 0 -2px '+palette.brand});
        paint('.v55-preview-content',{background:palette.surface,color:palette.surfaceText});
        paint('.v55-preview-cta',{background:palette.primary,color:palette.onPrimary,'border-color':palette.primary});
      }
    }
  }
  let publishedMode = root.dataset.siteMode === 'light' ? 'light' : 'dark';
  let requestedMode = publishedMode;
  let modeSaving = false;
  let modeTouched = false;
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
    choices.forEach(choice => {
      const active = choice.dataset.paletteChoice === palette;
      choice.dataset.active = String(active);
      choice.setAttribute('aria-checked', String(active));
    });
    const label = toggle.querySelector('[data-palette-current]');
    if (label) label.textContent = labels[palette];
    const previewName = document.getElementById("v55PreviewPalette");
    if (previewName) previewName.textContent = labels[palette];
    if (menu) menu.dataset.previewPalette = palette;
    const icon = toggle.querySelector('.palette-toggle-icon');
    if (icon) icon.dataset.palette = palette;

  }
  function paintMode(value) {
    const mode = value === 'light' || value === 'dark' ? value : (root.dataset.siteMode === 'light' ? 'light' : 'dark');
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
  let lockedScrollY = 0;
  let previousBodyStyle = null;
  function updateMobileViewport() {
    if (menu.hidden || menu.parentElement !== sheetHost) return;
    const viewport = window.visualViewport;
    const height = viewport?.height || window.innerHeight;
    const offset = viewport ? Math.max(0, window.innerHeight - viewport.offsetTop - height) : 0;
    sheetHost.style.setProperty('--studio-visible-height', `${height}px`);
    sheetHost.style.setProperty('--studio-sheet-bottom-offset', `${offset}px`);
  }
  function restoreDocumentScroll() {
    if (!previousBodyStyle) return;
    for (const [key,value] of Object.entries(previousBodyStyle)) document.body.style[key] = value;
    previousBodyStyle = null;
    window.scrollTo(0, lockedScrollY);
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
      restoreDocumentScroll();
    }
  }
  function open() {
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    if (mobile) {
      // Close the soft keyboard if section search was being edited.
      if (document.activeElement instanceof HTMLElement &&
          document.activeElement !== toggle) document.activeElement.blur();
      lockedScrollY = window.scrollY;
      previousBodyStyle = {
        position:document.body.style.position,top:document.body.style.top,
        left:document.body.style.left,right:document.body.style.right,
        width:document.body.style.width
      };
      document.body.append(sheetHost);
      sheetHost.append(backdrop, menu);
      Object.assign(document.body.style, {
        position:'fixed',top:`-${lockedScrollY}px`,left:'0',right:'0',width:'100%'
      });
    }
    menu.hidden = false;
    menu.scrollTop = 0;
    if (backdrop) backdrop.hidden = !mobile;
    document.body.classList.toggle('admin-palette-open', mobile);
    menu.setAttribute('aria-modal', String(mobile));
    toggle.setAttribute('aria-expanded', 'true');
    updateMobileViewport();
    (mobile ? closeButton : color)?.focus({preventScroll:true});
  }
  function disable(disabled) {
    busy = disabled;
    for (const btn of [toggle, ...choices]) btn.disabled = disabled;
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
    draftAccent = '';
    paintPalette(draftPalette);
    updateDraftUI();
  }
  function stageMode(mode) {
    if (busy || !['dark', 'light'].includes(mode)) return;
    draftMode = mode;
    paintMode(mode);
    updateDraftUI();
  }
  function resetDraft() {
    if (busy) return;
    draftPalette = publishedPalette;
    draftAccent = publishedAccent;
    draftColours = {...publishedColours};
    draftMode = publishedMode;
    paintPalette(draftPalette);
    paintMode(draftMode);
    updateDraftUI();
  }
  async function persistMode(mode, client, accent) {
    const {data: row, error: readError} = await client.from('portfolio_profile')
      .select('site_copy,updated_at').eq('id', 'main').single();
    if (readError || !row) throw readError || Error('Website profile not found.');
    const patch = {...currentCopy(row), 'appearance.mode': mode, 'appearance.accent': accent, 'appearance.colours': {...draftColours}};
    const now = new Date().toISOString();
    const {data: saved, error: saveError} = await client.from('portfolio_profile')
      .update({site_copy: patch, updated_at: now}).eq('id', 'main')
      .eq('updated_at', row.updated_at).select('site_copy,updated_at').single();
    if (saveError || currentCopy(saved)['appearance.mode'] !== mode || currentCopy(saved)['appearance.accent'] !== accent ||
        Object.entries(draftColours).some(([key,value])=>currentCopy(saved)['appearance.colours']?.[key] !== value))
      throw saveError || Error('Website settings changed in another tab. Reload, then try again.');
  }
  async function applyDraft() {
    if (busy || (draftPalette === publishedPalette && draftMode === publishedMode && draftAccent === publishedAccent && !coloursChanged())) return;
    disable(true);
    try {
      const client = await getOwner();
      const nextPalette = draftPalette, nextMode = draftMode;
      // Persist mode before palette. Keep the draft open on partial failure so
      // the owner can retry; never claim success until both writes confirm.
      if (nextMode !== publishedMode || draftAccent !== publishedAccent || coloursChanged()) {
        await persistMode(nextMode, client, draftAccent);
        publishedAccent = draftAccent;
        publishedColours = {...draftColours};
        publishedMode = nextMode;
      }
      if (nextPalette !== publishedPalette) {
        const {data, error} = await client.from('portfolio_profile')
          .update({active_palette: nextPalette}).eq('id', 'main').select('active_palette').single();
        if (error || data?.active_palette !== nextPalette)
          throw error || Error('Palette change was not confirmed by the server.');
        publishedPalette = nextPalette;
      }
      window.PortfolioSitePalette?.setAccent(publishedAccent);
      window.PortfolioSitePalette?.setColours(publishedColours);
      window.PortfolioSitePalette?.apply(publishedPalette);
      window.PortfolioSitePalette?.applyMode(publishedMode, true);
      root.dataset.siteMode = publishedMode;
      root.dataset.theme = publishedMode;
      root.style.colorScheme = publishedMode;
      try { localStorage.removeItem('idowu-portfolio-theme'); } catch (_) {}
      window.PortfolioPublishing?.notify('appearance');
      status(`${publishedAccent || accents[publishedPalette]} · ${publishedMode} published successfully.`);
      updateDraftUI();
    } catch (error) {
      status(`${error.message || 'Could not publish theme.'} Review the preview and retry.`, true);
      updateDraftUI();
    } finally { disable(false); }
  }

  toggle.addEventListener('click', () => menu.hidden ? open() : close());
  backdrop?.addEventListener('click', () => {close();toggle.focus();});
  closeButton?.addEventListener('click', () => {close();toggle.focus();});
  window.matchMedia('(max-width: 700px)').addEventListener('change', () => {if (!menu.hidden) close();});
  window.visualViewport?.addEventListener('resize', updateMobileViewport);
  window.visualViewport?.addEventListener('scroll', updateMobileViewport);
  window.addEventListener('orientationchange', updateMobileViewport);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || menu.hidden || !window.matchMedia('(max-width: 700px)').matches) return;
    const focusable=[...menu.querySelectorAll('button,input,summary')].filter(node=>!node.disabled && node.getClientRects().length);
    const first=focusable[0],last=focusable[focusable.length-1];
    if (e.shiftKey && document.activeElement === first) {e.preventDefault();last.focus();}
    else if (!e.shiftKey && document.activeElement === last) {e.preventDefault();first.focus();}
  });
  choices.forEach(choice => choice.addEventListener('click', () => {
    const palette = choice.dataset.paletteChoice;
    stagePalette(palette);
  }));
  modeChoices.forEach(button => button.addEventListener('click', () => stageMode(button.dataset.siteModeChoice)));
  applyButton?.addEventListener('click', () => void applyDraft());
  resetButton?.addEventListener('click', resetDraft);
  document.addEventListener('click', e => {
    if (!menu.hidden && !picker.contains(e.target) && !menu.contains(e.target) &&
        e.target !== backdrop && !e.target.closest?.('#studioSettingsTheme,#studioToggleTheme')) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { close(); toggle.focus(); }
    if (['ArrowDown', 'ArrowUp'].includes(e.key) && choices.includes(document.activeElement)) {
      e.preventDefault(); const i = choices.indexOf(document.activeElement);
      choices[(i + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length].focus();
    }
    if (e.key === 'ArrowDown' && document.activeElement === toggle) { e.preventDefault(); open(); }
  });
  window.addEventListener('portfolio-palette-change', e => { publishedPalette = normalize(e.detail?.palette); publishedAccent = window.PortfolioSitePalette?.getAccent() || ''; publishedColours = window.PortfolioSitePalette?.getColours() || {}; if (!busy) resetDraft(); });
  window.addEventListener('portfolio-site-mode-change', () => { if (!busy) { publishedMode = root.dataset.siteMode === 'light' ? 'light' : 'dark'; resetDraft(); } });
  window.addEventListener('owner-theme-updated', () => { publishedPalette = normalize(root.dataset.palette); resetDraft(); });
  paintPalette(draftPalette);
  paintMode(draftMode);
  updateDraftUI();
  window.PortfolioSitePalette?.ready.then(() => {
    publishedPalette = normalize(root.dataset.palette);
    publishedMode = root.dataset.siteMode === 'light' ? 'light' : 'dark';
    resetDraft();
  });
})();
