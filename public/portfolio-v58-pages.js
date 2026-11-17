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
    const navItems = [
      ['Home','/'],['Professional Profile','/profile.html'],['Projects','/projects.html'],['Certifications','/certifications.html'],['Contact','/contact.html']
    ];
    const desktop = document.querySelector('.nav-links');
    if (desktop) {
      desktop.replaceChildren(...navItems.map(([label,href])=>{
        const a=document.createElement('a');a.href=href;
        const span=document.createElement('span');span.className='nav-link-title';span.textContent=label;a.append(span);
        if (href===pages[page]) a.setAttribute('aria-current','page');
        return a;
      }));
    }
    const mobile = document.getElementById('mobilePanel');
    if(mobile) {
      mobile.querySelectorAll(':scope > a').forEach(a=>a.remove());
      const footer=mobile.querySelector('.mobile-panel-footer');
      navItems.forEach(([label,href],index)=>{
        const a=document.createElement('a');a.href=href;
        const num=document.createElement('span');num.className='mobile-link-number';num.setAttribute('aria-hidden','true');num.textContent=String(index+1).padStart(2,'0');
        const name=document.createElement('span');name.className='mobile-link-label';name.textContent=label;
        const arrow=document.createElement('span');arrow.className='mobile-link-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';
        a.append(num,name,arrow);if(href===pages[page])a.setAttribute('aria-current','page');
        mobile.insertBefore(a,footer);
      });
    }
    // Keep section search and dynamically generated links usable across pages.
    document.addEventListener('click',event=>{
      const a=event.target.closest?.('a[href^="#"]');if(!a)return;
      const dest=mapHash(a.getAttribute('href'));
      if(dest && dest !== location.pathname + location.hash){event.preventDefault();location.assign(dest)}
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',rewrite,{once:true});else rewrite();
})();
