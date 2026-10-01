(() => {
  'use strict';
  const root = document.documentElement;
  const picker = document.querySelector('[data-palette-picker]');
  if (!picker) return;

  const allowed = ['hercules', 'wine', 'midnight', 'forest', 'amber', 'orchid'];
  const labels = {
    hercules: 'Hercules indigo',
    wine: 'Dark wine',
    midnight: 'Midnight blue',
    forest: 'Forest green',
    amber: 'Amber espresso',
    orchid: 'Orchid violet'
  };
  const metaColors = {
    hercules: '#0b1020',
    wine: '#0d080c',
    midnight: '#07101b',
    forest: '#07120e',
    amber: '#160e07',
    orchid: '#120817'
  };
  const toggle = picker.querySelector('[data-palette-toggle]');
  const menu = picker.querySelector('[data-palette-menu]');
  const choices = [...picker.querySelectorAll('[data-palette-choice]')];
  if (!toggle || !menu || !choices.length) return;

  function storedPalette() {
    try {
      const value = localStorage.getItem('idowu-portfolio-palette');
      return allowed.includes(value) ? value : 'hercules';
    } catch (_) {
      return 'wine';
    }
  }

  function updateMetaColor(palette) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = root.dataset.theme === 'light' ? '#f7f1f4' : (metaColors[palette] || metaColors.wine);
  }

  function setPalette(palette, persist = true) {
    const value = allowed.includes(palette) ? palette : 'hercules';
    root.dataset.palette = value;
    choices.forEach((choice) => {
      const active = choice.dataset.paletteChoice === value;
      choice.dataset.active = String(active);
      choice.setAttribute('aria-selected', String(active));
    });
    const current = toggle.querySelector('[data-palette-current]');
    if (current) current.textContent = labels[value];
    const icon = toggle.querySelector('.palette-toggle-icon');
    if (icon) icon.dataset.palette = value;
    updateMetaColor(value);
    if (persist) {
      try { localStorage.setItem('idowu-portfolio-palette', value); } catch (_) { /* storage disabled */ }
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
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown' && document.activeElement === toggle) {
      event.preventDefault();
      open();
    }
  });

  window.addEventListener('owner-theme-updated', () => updateMetaColor(root.dataset.palette || 'hercules'));
})();
