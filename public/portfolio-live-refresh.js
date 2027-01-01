/* V14: revalidate published data without forcing a full page reload.
   Fresh page visits fetch from the public Data API; active tabs additionally
   respond to owner broadcasts and periodically check for other-device edits. */
(() => {
  'use strict';
  let lastRefresh = 0;
  let publicationPending = false;
  let busy = false;
  const minimumGap = 30000;
  async function refresh(reason = 'return') {
    if (reason === 'published') publicationPending = true;
    if (document.hidden || busy) return;
    if (publicationPending) reason = 'published';
    if (Date.now() - lastRefresh < minimumGap && reason !== 'published') return;
    publicationPending = false;
    lastRefresh = Date.now();
    busy = true;
    try {
      await Promise.allSettled([
        window.PortfolioPublicData?.refresh?.(),
        window.PortfolioSitePalette?.refresh?.(),
        window.PortfolioHomepageStats?.refresh?.(),
        window.PortfolioYouTube?.refresh?.(),
        window.PortfolioVisitorReviews?.refresh?.(),
        window.PortfolioCaseStudy?.refresh?.(),
        window.PortfolioPageIdentity?.refresh?.()
      ].filter(Boolean));
      window.dispatchEvent(new CustomEvent('portfolio-public-data-refreshed', {detail:{reason}}));
    } finally {
      busy = false;
      if (publicationPending) void refresh('published');
    }
  }
  window.PortfolioLiveRefresh = Object.freeze({refresh});
  window.addEventListener('portfolio-content-published', () => { void refresh('published'); });
  window.addEventListener('pageshow', e => {if (e.persisted) void refresh('return');});
  window.addEventListener('focus', () => {void refresh('return');});
  document.addEventListener('visibilitychange', () => {if (!document.hidden) void refresh('return');});
  // Other devices cannot use browser-local broadcasts, so check in an open tab.
  window.setInterval(() => {if (!document.hidden) void refresh('poll');}, 120000);
})();
