/* One owner-only website appearance controller. Uses existing portfolio_profile.site_copy: no migration. */
(() => {
  'use strict';
  const root = document.documentElement;
  const picker = document.querySelector('#adminAppearanceSlot [data-palette-picker]');
  const slot = document.getElementById('adminAppearanceSlot');
  const modeChoices = [...document.querySelectorAll('[data-site-mode-choice]')];
  const modeTrack = document.querySelector('#adminAppearanceSlot .admin-default-modes');
  if (!picker || !slot) return;
  const allowed = ['wine', 'blue', 'orange', 'solara', 'agency'];
  const labels = { wine: 'Wine', blue: 'Blue', orange: 'Orange', solara: 'Solara', agency: 'Agency Prism' };
  const darkMeta = { wine: '#0b070a', blue: '#080b22', orange: '#15120f', solara: '#0b0f19', agency: '#090e1b' };
  const lightMeta = { wine: '#fbf6f8', blue: '#f7f8ff', orange: '#fffaf3', solara: '#f8fafc', agency: '#f6f8fc' };
  const toggle = picker.querySelector('[data-palette-toggle]');
  const menu = picker.querySelector('[data-palette-menu]');
  const choices = [...picker.querySelectorAll('[data-palette-choice]')];
  if (!toggle || !menu || !choices.length) return;
  let busy = false;
  const normalize = value => value === 'midnight' ? 'blue' : allowed.includes(value) ? value : 'wine';
  const currentCopy = row => row?.site_copy && typeof row.site_copy === 'object' && !Array.isArray(row.site_copy) ? row.site_copy : {};

  function status(message, error = false) {
    for (const id of ['adminAppearanceStatus', 'adminMessage']) {
      const el = document.getElementById(id);
      if (el) { el.textContent = message; el.dataset.error = String(error); }
    }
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
    const icon = toggle.querySelector('.palette-toggle-icon');
    if (icon) icon.dataset.palette = palette;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = (root.dataset.theme === 'light' ? lightMeta : darkMeta)[palette];
    const favicon = document.getElementById('themeFavicon');
    if (favicon) favicon.href = `assets/portfolio-mark-${palette}.svg`;
  }
  function paintMode() {
    const mode = root.dataset.siteMode === 'light' ? 'light' : 'dark';
    if (modeTrack) modeTrack.dataset.mode = mode;
    modeChoices.forEach(button => {
      const selected = button.dataset.siteModeChoice === mode;
      button.dataset.active = String(selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }
  function close() { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); }
  function open() {
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    choices.find(choice => choice.dataset.active === 'true')?.focus();
  }
  function disable(disabled) {
    busy = disabled;
    for (const btn of [toggle, ...choices, ...modeChoices]) btn.disabled = disabled;
    toggle.setAttribute('aria-busy', String(disabled));
    if (modeTrack) modeTrack.setAttribute('aria-busy', String(disabled));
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
  async function savePalette(palette) {
    if (busy || !allowed.includes(palette)) return;
    disable(true);
    status('Publishing website palette…');
    try {
      const client = await getOwner();
      const {data, error} = await client.from('portfolio_profile')
        .update({active_palette: palette}).eq('id', 'main').select('active_palette').single();
      if (error || data?.active_palette !== palette) throw error || Error('Palette change was not confirmed by the server.');
      window.PortfolioSitePalette?.apply(palette);
      paintPalette(palette);
      status(`${labels[palette]} is now the default color palette across devices.`);
    } catch (error) { status(error.message || 'Could not publish palette.', true); }
    finally { disable(false); }
  }
  async function saveMode(mode) {
    if (busy || !['dark', 'light'].includes(mode)) return;
    disable(true);
    status('Publishing website display mode…');
    try {
      const client = await getOwner();
      // Merge the freshest shared site_copy instead of replacing other editors' keys.
      const {data:row, error:readError} = await client.from('portfolio_profile')
        .select('site_copy,updated_at').eq('id', 'main').single();
      if (readError || !row) throw readError || Error('Website profile not found.');
      const patch = {...currentCopy(row), 'appearance.mode': mode};
      const now = new Date().toISOString();
      const {data:saved, error:saveError} = await client.from('portfolio_profile')
        .update({site_copy: patch, updated_at: now}).eq('id', 'main')
        .eq('updated_at', row.updated_at).select('site_copy,updated_at').single();
      if (saveError || currentCopy(saved)['appearance.mode'] !== mode) {
        throw saveError || Error('Website settings changed in another tab. Reload, then try again.');
      }
      // This device is also the publisher: clear only its previous personal override.
      try { localStorage.removeItem('idowu-portfolio-theme'); } catch (_) { /* storage unavailable */ }
      window.PortfolioSitePalette?.applyMode(mode, true);
      paintMode();
      status(`${mode === 'light' ? 'Light' : 'Dark'} is now the published default for new visitors on all devices.`);
    } catch (error) { status(error.message || 'Could not publish the website display mode.', true); }
    finally { disable(false); }
  }

  toggle.addEventListener('click', () => menu.hidden ? open() : close());
  choices.forEach(choice => choice.addEventListener('click', () => {
    const palette = choice.dataset.paletteChoice;
    close(); toggle.focus();
    void savePalette(palette);
  }));
  modeChoices.forEach(button => button.addEventListener('click', () => void saveMode(button.dataset.siteModeChoice)));
  document.addEventListener('click', e => { if (!picker.contains(e.target)) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { close(); toggle.focus(); }
    if (['ArrowDown', 'ArrowUp'].includes(e.key) && choices.includes(document.activeElement)) {
      e.preventDefault(); const i = choices.indexOf(document.activeElement);
      choices[(i + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length].focus();
    }
    if (e.key === 'ArrowDown' && document.activeElement === toggle) { e.preventDefault(); open(); }
  });
  window.addEventListener('portfolio-palette-change', e => paintPalette(e.detail?.palette));
  window.addEventListener('portfolio-site-mode-change', paintMode);
  window.addEventListener('owner-theme-updated', () => paintPalette(root.dataset.palette));
  paintPalette(root.dataset.palette);
  paintMode();
  window.PortfolioSitePalette?.ready.then(() => { paintPalette(root.dataset.palette); paintMode(); });
})();
