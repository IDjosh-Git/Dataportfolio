(() => {
  'use strict';

  const root = document.documentElement;
  const picker = document.querySelector('[data-palette-picker]');
  const originalPickerParent = picker?.parentElement;
  const adminAppearanceSlot = document.getElementById('adminAppearanceSlot');
  const adminPanel = document.getElementById('adminPanel');
  const modeChoices = [...document.querySelectorAll('[data-site-mode-choice]')];
  if (!picker) return;

  const allowed = ['wine', 'blue', 'orange', 'solara', 'agency'];
  const labels = { wine: 'Wine', blue: 'Blue', orange: 'Orange', solara: 'Solara', agency: 'Agency Prism' };
  const darkMeta = { wine: '#0b070a', blue: '#080b22', orange: '#15120f', solara: '#0b0f19', agency: '#090e1b' };
  const lightMeta = { wine: '#fbf6f8', blue: '#f7f8ff', orange: '#fffaf3', solara: '#f8fafc', agency: '#f6f8fc' };
  const toggle = picker.querySelector('[data-palette-toggle]');
  const menu = picker.querySelector('[data-palette-menu]');
  const choices = [...picker.querySelectorAll('[data-palette-choice]')];
  if (!toggle || !menu || !choices.length) return;

  function normalize(value) {
    // Keep existing users who previously selected “Midnight blue” on the blue family.
    if (value === 'midnight') return 'blue';
    return allowed.includes(value) ? value : 'wine';
  }

  function updateMetaColor(palette) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const table = root.dataset.theme === 'light' ? lightMeta : darkMeta;
    meta.content = table[palette] || table.wine;
  }

  function syncPlacement() {
    if (!picker || !originalPickerParent || !adminAppearanceSlot || !adminPanel) return;
    const inAdmin = !adminPanel.classList.contains('hidden');
    const target = inAdmin ? adminAppearanceSlot : originalPickerParent;
    if (picker.parentElement !== target) { close(); target.appendChild(picker); }
    document.body.classList.toggle('admin-authenticated', inAdmin);
  }

  function setPalette(palette) {
    const value = normalize(palette);
    root.dataset.palette = value;

    choices.forEach((choice) => {
      const active = choice.dataset.paletteChoice === value;
      choice.dataset.active = String(active);
      choice.setAttribute('aria-checked', String(active));
    });

    const current = toggle.querySelector('[data-palette-current]');
    if (current) current.textContent = labels[value];
    const icon = toggle.querySelector('.palette-toggle-icon');
    if (icon) icon.dataset.palette = value;
    updateMetaColor(value);
    const favicon = document.getElementById('themeFavicon');
    if (favicon) favicon.href = `assets/portfolio-mark-${value}.svg`;

  }

  function close() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }

  function open() {
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    choices.find((choice) => choice.dataset.active === 'true')?.focus();
  }

  function announce(message, error = false) {
    const status = document.getElementById('adminMessage');
    if (status) {
      status.textContent = message;
      status.dataset.error = String(error);
    }
  }

  // A visitor (or a signed-out admin) never controls the site-wide palette.
  // Authorization is checked here for feedback AND enforced by Supabase RLS.
  let saving = false;
  async function savePalette(palette) {
    if (saving) return;
    saving = true;
    choices.forEach(choice => { choice.disabled = true; });
    toggle.setAttribute('aria-busy', 'true');
    try {
      await window.PortfolioSitePalette.ready;
      const client = window.supabaseClient;
      if (!client || !window.PORTFOLIO_CONFIG) throw new Error('Theme settings are unavailable. Please try again.');
      const { data: { user } = {}, error: authError } = await client.auth.getUser();
      if (authError || !user || user.email?.toLowerCase() !== window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase()) {
        throw new Error('Sign in as the portfolio owner to change the website theme.');
      }
      announce('Saving website theme…');
      const { data, error } = await client.from('portfolio_profile')
        .update({ active_palette: palette }).eq('id', 'main')
        .select('active_palette').single();
      if (error) throw error;
      if (data?.active_palette !== palette) throw new Error('Theme save could not be confirmed.');
      window.PortfolioSitePalette.apply(palette);
      setPalette(palette);
      setAppearanceStatus(`${labels[palette]} is now the website theme for all visitors.`);
    } catch (error) {
      // Do not claim success or change the palette when saving failed.
      function setAppearanceStatus(message, error = false) {
    const target = document.getElementById('adminAppearanceStatus');
    if (target) { target.textContent = message; target.dataset.error = String(error); }
    announce(message, error);
  }
  function syncSiteMode() {
    const mode = root.dataset.siteMode || '';
    modeChoices.forEach(button => {
      const active = button.dataset.siteModeChoice === mode;
      button.dataset.active = String(active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  let savingMode = false;
  async function saveMode(mode) {
    if (savingMode || !['light','dark'].includes(mode)) return;
    savingMode = true;
    modeChoices.forEach(button => button.disabled = true);
    const previous = root.dataset.siteMode;
    setAppearanceStatus('Publishing default display mode…');
    try {
      await window.PortfolioSitePalette.ready;
      const client = window.supabaseClient;
      if (!client || !window.PORTFOLIO_CONFIG) throw Error('Appearance settings are unavailable.');
      const {data:{user}={},error:authError} = await client.auth.getUser();
      if (authError || !user || user.email?.toLowerCase() !== window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase()) {
        throw Error('Only the signed-in portfolio owner can publish the default mode.');
      }
      const {data,error} = await client.from('portfolio_profile')
        .update({active_theme_mode:mode}).eq('id','main').select('active_theme_mode').single();
      if (error) {
        if (/active_theme_mode|column|schema cache/i.test(error.message||'')) {
          throw Error('Run portfolio-global-appearance-upgrade.sql in Supabase to enable site-wide light/dark defaults.');
        }
        throw error;
      }
      if (data?.active_theme_mode !== mode) throw Error('Default mode update could not be confirmed.');
      try { localStorage.removeItem('idowu-portfolio-theme'); } catch (_) {}
      window.PortfolioSitePalette.applyMode(mode, true);
      syncSiteMode();
      setAppearanceStatus(`${mode === 'light' ? 'Light' : 'Dark'} mode is the new default for all devices.`);
    } catch (error) {
      root.dataset.siteMode = previous || '';
      syncSiteMode();
      setAppearanceStatus(error.message || 'Could not save the default mode.',true);
    } finally {
      savingMode = false;
      modeChoices.forEach(button => button.disabled = false);
    }
  }
  modeChoices.forEach(button => button.addEventListener('click', () => void saveMode(button.dataset.siteModeChoice)));
  if (adminPanel) new MutationObserver(syncPlacement).observe(adminPanel,{attributes:true,attributeFilter:['class']});
  window.addEventListener('portfolio-admin-session-ready',syncPlacement);
  window.addEventListener('portfolio-site-mode-change',syncSiteMode);
  syncPlacement();syncSiteMode();

  setPalette(root.dataset.palette || 'wine');
      announce(error.message || 'Could not save the website theme. Please retry.', true);
    } finally {
      saving = false;
      choices.forEach(choice => { choice.disabled = false; });
      toggle.removeAttribute('aria-busy');
    }
  }

  function setAppearanceStatus(message, error = false) {
    const target = document.getElementById('adminAppearanceStatus');
    if (target) { target.textContent = message; target.dataset.error = String(error); }
    announce(message, error);
  }
  function syncSiteMode() {
    const mode = root.dataset.siteMode || '';
    modeChoices.forEach(button => {
      const active = button.dataset.siteModeChoice === mode;
      button.dataset.active = String(active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  let savingMode = false;
  async function saveMode(mode) {
    if (savingMode || !['light','dark'].includes(mode)) return;
    savingMode = true;
    modeChoices.forEach(button => button.disabled = true);
    const previous = root.dataset.siteMode;
    setAppearanceStatus('Publishing default display mode…');
    try {
      await window.PortfolioSitePalette.ready;
      const client = window.supabaseClient;
      if (!client || !window.PORTFOLIO_CONFIG) throw Error('Appearance settings are unavailable.');
      const {data:{user}={},error:authError} = await client.auth.getUser();
      if (authError || !user || user.email?.toLowerCase() !== window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase()) {
        throw Error('Only the signed-in portfolio owner can publish the default mode.');
      }
      const {data,error} = await client.from('portfolio_profile')
        .update({active_theme_mode:mode}).eq('id','main').select('active_theme_mode').single();
      if (error) {
        if (/active_theme_mode|column|schema cache/i.test(error.message||'')) {
          throw Error('Run portfolio-global-appearance-upgrade.sql in Supabase to enable site-wide light/dark defaults.');
        }
        throw error;
      }
      if (data?.active_theme_mode !== mode) throw Error('Default mode update could not be confirmed.');
      try { localStorage.removeItem('idowu-portfolio-theme'); } catch (_) {}
      window.PortfolioSitePalette.applyMode(mode, true);
      syncSiteMode();
      setAppearanceStatus(`${mode === 'light' ? 'Light' : 'Dark'} mode is the new default for all devices.`);
    } catch (error) {
      root.dataset.siteMode = previous || '';
      syncSiteMode();
      setAppearanceStatus(error.message || 'Could not save the default mode.',true);
    } finally {
      savingMode = false;
      modeChoices.forEach(button => button.disabled = false);
    }
  }
  modeChoices.forEach(button => button.addEventListener('click', () => void saveMode(button.dataset.siteModeChoice)));
  if (adminPanel) new MutationObserver(syncPlacement).observe(adminPanel,{attributes:true,attributeFilter:['class']});
  window.addEventListener('portfolio-admin-session-ready',syncPlacement);
  window.addEventListener('portfolio-site-mode-change',syncSiteMode);
  syncPlacement();syncSiteMode();

  setPalette(root.dataset.palette || 'wine');
  window.PortfolioSitePalette?.ready.then(() => { setPalette(root.dataset.palette); syncSiteMode(); });
  window.addEventListener('portfolio-palette-change', (event) => setPalette(event.detail?.palette));

  toggle.addEventListener('click', () => (menu.hidden ? open() : close()));
  choices.forEach((choice) => choice.addEventListener('click', () => {
    if (!saving) void savePalette(choice.dataset.paletteChoice);
    close();
    toggle.focus();
  }));

  document.addEventListener('click', (event) => {
    if (!picker.contains(event.target)) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { if (!menu.hidden) { close(); toggle.focus(); } }
    if (['ArrowDown','ArrowUp'].includes(event.key) && choices.includes(document.activeElement)) {
      event.preventDefault();
      const pos = choices.indexOf(document.activeElement);
      choices[(pos + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length].focus();
    }
    if (event.key === 'ArrowDown' && document.activeElement === toggle) {
      event.preventDefault();
      open();
    }
  });

  window.addEventListener('owner-theme-updated', () => updateMetaColor(root.dataset.palette || 'wine'));
})();
