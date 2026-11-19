(() => {
  'use strict';
  const root = document.documentElement;
  let recoveryTimer;
  function clearDeparture() {
    clearTimeout(recoveryTimer);
    root.classList.remove('public-page-departing');
  }
  function coverDeparture(url, signal) {
    if (url.origin !== location.origin) return;
    root.classList.add('public-page-departing');
    if (signal) signal.addEventListener('abort', clearDeparture, { once: true });
    else {
      clearTimeout(recoveryTimer);
      recoveryTimer = setTimeout(clearDeparture, 15000);
    }
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) clearDeparture();
  });
  if (window.navigation) {
    window.navigation.addEventListener('navigate', event => {
      if (!event.defaultPrevented && !event.destination.sameDocument &&
          event.downloadRequest == null && !event.formData && !event.signal.aborted) {
        coverDeparture(new URL(event.destination.url), event.signal);
      }
    });
    window.navigation.addEventListener('navigateerror', clearDeparture);
  } else {
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || (link.target && link.target.toLowerCase() !== '_self') ||
          link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.pathname !== location.pathname || url.search !== location.search) coverDeparture(url);
    });
  }
  const pages = {home:'/',profile:'/profile.html',projects:'/projects.html',certifications:'/certifications.html',contact:'/contact.html'};
  const page = document.documentElement.dataset.publicPage || 'home';
  const target = {home:'/',projects:'/projects.html',process:'/projects.html',about:'/profile.html',profile:'/profile.html',capabilities:'/profile.html', 'what-i-do':'/profile.html', certifications:'/certifications.html',v50Credentials:'/certifications.html',contact:'/contact.html',youtube:'/#youtube',ai:'/#ai','featured-work':'/#featured-work'};
  const mapHash = hash => target[hash.slice(1)] || (hash === '#home' ? '/' : null);
  if(page==='home' && location.hash && mapHash(location.hash) && !['#home','#youtube','#ai','#featured-work'].includes(location.hash)) {
    const destination = mapHash(location.hash);
    if (!window.navigation) coverDeparture(new URL(destination, location.href));
    location.replace(destination);
  }
  const rewrite = () => {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      const hash = a.getAttribute('href');
      const dest = mapHash(hash);
      if (!dest) return;
      if (hash === '#youtube' || hash === '#ai' || hash === '#featured-work') a.setAttribute('href',dest);
      else a.setAttribute('href',dest);
    });
    // V58.18: five-page navigation is authored directly in each HTML document.
    // Do not replace it at runtime: that previously exposed the legacy menu
    // for a frame and caused layout shifts during navigation.
    // Keep section search and dynamically generated links usable across pages.
    document.addEventListener('click',event=>{
      const a=event.target.closest?.('a[href^="#"]');if(!a)return;
      const dest=mapHash(a.getAttribute('href'));
      if(dest && dest !== location.pathname + location.hash){
        event.preventDefault();
        const url = new URL(dest, location.href);
        if (!window.navigation && (url.pathname !== location.pathname || url.search !== location.search)) coverDeparture(url);
        location.assign(dest);
      }
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',rewrite,{once:true});else rewrite();
})();
