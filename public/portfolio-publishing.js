/* V14: owner-publish notifications and cross-tab public refresh.
   Notifications carry only a content category, never private data or credentials. */
(() => {
  'use strict';
  const KEY = 'portfolio-published-v14';
  const CHANNEL = 'portfolio-published-v14';
  const known = new Set(['profile','homepage','about','services','skills','headings','appearance','projects','videos','reviews','stats']);
  let channel = null;
  try { if ('BroadcastChannel' in window) channel = new BroadcastChannel(CHANNEL); } catch (_) { /* unavailable */ }
  const event = detail => window.dispatchEvent(new CustomEvent('portfolio-content-published', {detail}));
  function notify(area) {
    const kind = known.has(area) ? area : 'profile';
    const detail = {kind, timestamp: Date.now()};
    event(detail);
    try { localStorage.setItem(KEY, JSON.stringify(detail)); } catch (_) { /* private mode */ }
    try { channel?.postMessage(detail); } catch (_) { /* unsupported */ }
    return detail;
  }
  function receive(detail) {
    if (!detail || !known.has(detail.kind)) return;
    event(detail);
  }
  window.addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return;
    try { receive(JSON.parse(e.newValue)); } catch (_) { /* malformed */ }
  });
  channel?.addEventListener('message', e => receive(e.data));
  window.PortfolioPublishing = Object.freeze({notify, known: Array.from(known)});
})();
