/* The legacy homepage_stats[1].value is deliberately NOT a source of years. */
(() => {
  'use strict';
  const defaults = [
    { label: 'Published projects', value: '12' },
    { label: 'Experience since', value: '2025' },
    { label: 'Industry Experience', value: '8' }
  ];
  const root = document.querySelector('.home-quick-stats');
  if (!root) return;
  const url = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_profile?id=eq.main&select=homepage_stats,experience_start_date,experience_text,industries';
  const projectsUrl = 'https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_projects?is_published=eq.true&select=is_published';
  const key = 'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP'; // Public Supabase publishable key, not a secret.
  const clean = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max && !/[\u0000-\u001f\u007f]/u.test(value);
  let savedProfile = null;
  let lastFetch = 0;
  let inFlight = false;
  let publishedProjects = null;
  function projectCount(rows) {
    if (!Array.isArray(rows)) return null;
    return String(rows.filter(row => row && row.is_published === true).length);
  }
  function industryCategoryCount(profile) {
    const values = profile?.industries;
    if (!Array.isArray(values) && typeof values !== 'string') return null;
    const entries = (Array.isArray(values) ? values : [values])
      .flatMap(value => typeof value === 'string' ? value.split(',') : [])
      .filter(value => value.trim());
    return String(entries.length);
  }
  function validate(rows) {
    return Array.isArray(rows) && rows.length === 3 && rows.every(item => item && clean(item.value, 24) && clean(item.label, 64));
  }
  function experienceValue(profile) {
    const start = profile?.experience_start_date || null;
    const read = window.PortfolioExperience?.readDate?.(start);
    const years = window.PortfolioExperience?.completeYears?.(start);
    if (read && years !== -1) {      return { value: `Since ${read.year}`, detail: `Professional analytics experience since ${start}.` };
    }
    // No unsupported number of years: use the existing published year, if provided.
    const stated = /\b(?:19|20)\d{2}\b/.exec(String(profile?.experience_text || ''));    if (!read && stated) return { value: `Since ${stated[0]}`, detail: 'Year reported in the published professional profile.' };
    return { value: read ? 'Start date pending' : 'Experience', detail: 'Exact experience start date is not available.' };
  }
  function render(rows, profile = savedProfile, projects = publishedProjects) {
    const entries = validate(rows) ? rows : defaults;
    const calculated = experienceValue(profile);
    const projectsCount = projectCount(projects);
    const industriesCount = industryCategoryCount(profile);
    for (let i = 0; i < 3; i++) {
      const val = root.querySelector('[data-home-stat-value="' + i + '"]');
      const label = root.querySelector('[data-home-stat-label="' + i + '"]');
      if (val) {
        val.textContent = i === 1 ? calculated.value
          : i === 0 && projectsCount !== null ? projectsCount
          : i === 2 && industriesCount !== null ? industriesCount
          : entries[i].value.trim();
        if (i === 1) {
          val.title = calculated.detail;
          const since = /^Since (\d{4})$/.exec(calculated.value);
          if (since && root.classList.contains('hero-stats-strip')) {
            const prefix = document.createElement('small');
            prefix.className = 'hero-stat-since';
            prefix.textContent = 'Since';
            val.replaceChildren(prefix, ' ' + since[1]);
          }
        }
      }
      if (label) {
        const text = entries[i].label.trim();
        label.textContent = i === 1 && text === 'Experience since' ? 'Professional experience'
          : i === 2 && /^(Industry Experience|Industry categories)$/i.test(text) ? 'Industries covered'
          : text;
      }
    }
    root.setAttribute('aria-busy', 'false');
  }
  function refreshDisplay() { render(savedProfile?.homepage_stats, savedProfile, publishedProjects); }
  async function load() {
    if (inFlight) return;
    inFlight = true;
    lastFetch = Date.now();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    try {
      const [profileResponse, projectResponse] = await Promise.all([
        fetch(url, { headers: { apikey: key, Accept: 'application/json' }, cache: 'no-store', signal: controller.signal }).catch(() => null),
        fetch(projectsUrl, { headers: { apikey: key, Accept: 'application/json' }, cache: 'no-store', signal: controller.signal }).catch(() => null)
      ]);
      if (profileResponse?.ok) { const rows = await profileResponse.json(); if (rows?.[0]) savedProfile = rows[0]; }
      if (projectResponse?.ok) publishedProjects = await projectResponse.json();
    } catch (_) { // Keep the safe year-only fallback or the last verified saved date.
    } finally {
      window.clearTimeout(timeout);
      inFlight = false;
      refreshDisplay();
    }
  }
  render(defaults);
  void load();
  // Update the computed value as anniversaries pass, without editing shared data.
  window.setInterval(refreshDisplay, 30 * 60 * 1000);
  const checkUpdates = () => {
    refreshDisplay();
    if (Date.now() - lastFetch > 60000) void load();
  };
  window.addEventListener('focus', checkUpdates);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdates(); });
  window.PortfolioHomepageStats = Object.freeze({ render, validate, refresh: load });
})();
