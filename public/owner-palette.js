(() => {
  'use strict';

  const root = document.documentElement;
  const picker = document.querySelector('[data-palette-picker]');
  if (!picker) return;

  const allowed = ['wine', 'blue', 'orange', 'solara'];
  const labels = { wine: 'Wine', blue: 'Blue', orange: 'Orange', solara: 'Solara' };
  const darkMeta = { wine: '#0b070a', blue: '#080b22', orange: '#15120f', solara: '#0b0f19' };
  const lightMeta = { wine: '#fbf6f8', blue: '#f7f8ff', orange: '#fffaf3', solara: '#f8fafc' };
  const toggle = picker.querySelector('[data-palette-toggle]');
  const menu = picker.querySelector('[data-palette-menu]');
  const choices = [...picker.querySelectorAll('[data-palette-choice]')];
  if (!toggle || !menu || !choices.length) return;

  function normalize(value) {
    // Keep existing users who previously selected “Midnight blue” on the blue family.
    if (value === 'midnight') return 'blue';
    return allowed.includes(value) ? value : 'wine';
  }

  function storedPalette() {
    try { return normalize(localStorage.getItem('idowu-portfolio-palette')); }
    catch (_) { return 'wine'; }
  }

  function updateMetaColor(palette) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const table = root.dataset.theme === 'light' ? lightMeta : darkMeta;
    meta.content = table[palette] || table.wine;
  }

  function setPalette(palette, persist = true) {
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

    if (persist) {
      try { localStorage.setItem('idowu-portfolio-palette', value); } catch (_) { /* storage disabled */ }
      window.dispatchEvent(new CustomEvent('portfolio-palette-change', { detail: { palette: value } }));
    }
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

  setPalette(root.dataset.palette || storedPalette(), false);

  toggle.addEventListener('click', () => (menu.hidden ? open() : close()));
  choices.forEach((choice) => choice.addEventListener('click', () => {
    setPalette(choice.dataset.paletteChoice);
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
  window.addEventListener('storage', (event) => { if (event.key === 'idowu-portfolio-palette') setPalette(event.newValue, false); });
})();
