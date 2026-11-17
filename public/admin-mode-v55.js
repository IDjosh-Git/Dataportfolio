(() => {
  'use strict';
  const button = document.getElementById('adminModeIcon');
  if (!button) return;
  const key = 'portfolio-admin-appearance-v55';
  let mode = 'dark';
  try { mode = localStorage.getItem(key) === 'light' ? 'light' : 'dark'; } catch (_) {}
  function render() {
    document.documentElement.dataset.adminMode = mode;
    button.querySelector('.admin-mode-glyph').textContent = mode === 'dark' ? '☀' : '☾';
    const next = mode === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', `Switch admin to ${next} mode`);
    button.title = `Switch admin to ${next} mode`;
    button.setAttribute('aria-pressed', String(mode === 'dark'));
  }
  button.addEventListener('click', () => {
    mode = mode === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, mode); } catch (_) {}
    render();
  });
  render();
})();
