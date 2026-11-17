(() => {
  'use strict';
  const pages = {home:'/',profile:'/profile.html',projects:'/projects.html',certifications:'/certifications.html',contact:'/contact.html'};
  const page = document.documentElement.dataset.publicPage || 'home';
  const target = {home:'/',projects:'/projects.html',about:'/profile.html',profile:'/profile.html',capabilities:'/profile.html', 'what-i-do':'/profile.html', certifications:'/certifications.html',v50Credentials:'/certifications.html',contact:'/contact.html',youtube:'/#youtube',ai:'/#ai','featured-work':'/#featured-work'};
  const mapHash = hash => target[hash.slice(1)] || (hash === '#home' ? '/' : null);
  if(page==='home' && location.hash && mapHash(location.hash) && !['#home','#youtube','#ai','#featured-work'].includes(location.hash)) {
    location.replace(mapHash(location.hash));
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
      if(dest && dest !== location.pathname + location.hash){event.preventDefault();location.assign(dest)}
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',rewrite,{once:true});else rewrite();
})();
