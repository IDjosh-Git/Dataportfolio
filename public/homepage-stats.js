/* Read-only quick statistics: shared Supabase profile, not browser/local storage. */
(() => {
  'use strict';
  const defaults = [
    { label: 'Published projects', value: '12' },
    { label: 'Experience since', value: '2025' },
    { label: 'Industry categories', value: '8' }
  ];
  const root = document.querySelector('.home-quick-stats');
  if (!root) return;
  const url = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_profile?id=eq.main&select=homepage_stats';
  const key = 'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
  const clean = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max && !/[\u0000-\u001f\u007f]/u.test(value);
  function validate(rows) {
    return Array.isArray(rows) && rows.length === 3 && rows.every(item => item && clean(item.value, 24) && clean(item.label, 64));
  }
  function render(rows) {
    const entries = validate(rows) ? rows : defaults;
    for (let i = 0; i < 3; i++) {
      const val = root.querySelector(`[data-home-stat-value="${i}"]`);
      const label = root.querySelector(`[data-home-stat-label="${i}"]`);
      if (val) val.textContent = entries[i].value.trim();
      if (label) label.textContent = entries[i].label.trim();
    }
  }
  render(defaults); // Working values remain visible if the connection fails.
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6000);
  fetch(url, { headers: { apikey: key, Accept: 'application/json' }, cache: 'no-store', signal: controller.signal })
    .then(response => { if (!response.ok) throw new Error('Stats unavailable'); return response.json(); })
    .then(records => { if (records?.[0]) render(records[0].homepage_stats); })
    .catch(() => { /* Preserve the verified seed values; no invented data and no layout shift. */ })
    .finally(() => window.clearTimeout(timeout));
  window.PortfolioHomepageStats = Object.freeze({ render, validate });
})();
