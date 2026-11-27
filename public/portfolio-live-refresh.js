/* V14: revalidate published data without forcing a full page reload.
   Fresh page visits fetch from the public Data API; active tabs additionally
   respond to owner broadcasts and periodically check for other-device edits. */
(() => {
  'use strict';
  let lastRefresh = 0;
  let pending = false;
  let busy = false;
  const minimumGap = 1500;
  async function refresh(reason = 'return') {
    if (document.hidden) return;
    if (busy) { pending = true; return; }
    if (Date.now() - lastRefresh < minimumGap && reason !== 'published' && reason !== 'queued') return;
    lastRefresh = Date.now();
    busy = true;
    try {
      await Promise.allSettled([
        window.PortfolioPublicData?.refresh?.(),
        window.PortfolioSitePalette?.refresh?.(),
        window.PortfolioHomepageStats?.refresh?.(),
        window.PortfolioYouTube?.refresh?.(),
        window.PortfolioVisitorReviews?.refresh?.(),
        window.PortfolioCaseStudy?.refresh?.()
      ].filter(Boolean));
      window.dispatchEvent(new CustomEvent('portfolio-public-data-refreshed', {detail:{reason}}));
    } finally {
      busy = false;
      if (pending) { pending = false; void refresh('queued'); }
    }
  }
  window.PortfolioLiveRefresh = Object.freeze({refresh});
  window.addEventListener('portfolio-content-published', () => { void refresh('published'); });
  window.addEventListener('pageshow', e => {if (e.persisted) void refresh('return');});
  window.addEventListener('focus', () => {void refresh('return');});
  document.addEventListener('visibilitychange', () => {if (!document.hidden) void refresh('return');});
  // Other devices cannot use browser-local broadcasts, so check in an open tab.
  window.setInterval(() => {if (!document.hidden) void refresh('poll');}, 75000);
})();
