/* V12 premium icon system. Original, inline SVG strokes; no runtime CDN or icon font. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const shapes = {
    type:'<path d="M4 7V4h16v3M12 4v16M8 20h8"/>',
    review:'<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M7 18v3l4-3m-3-7 3 3 5-5"/>',
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z"/><path d="M9 21v-8h6v8"/>',
    projects:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M8 5V3h8v2M3 10h18M10 10v2h4v-2"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    sparkles:'<path d="m12 3 1.65 5.35L19 10l-5.35 1.65L12 17l-1.65-5.35L5 10l5.35-1.65L12 3ZM19 17l.75 2.25L22 20l-2.25.75L19 23l-.75-2.25L16 20l2.25-.75L19 17ZM4 2l.6 1.4L6 4l-1.4.6L4 6l-.6-1.4L2 4l1.4-.6L4 2Z"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 8 0 0 1 16 0v1"/>',
    skills:'<path d="m4 18 7-13 3 6 2-4 4 11H4ZM3 21h18"/>',
    play:'<path d="m9 6 10 6-10 6V6Z"/>',
    video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    dashboard:'<rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/>',
    chart:'<path d="M4 20V12m6 8V4m6 16v-8m4 8v-5M2 21h20"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h7"/>',
    edit:'<path d="M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 4 4 4M9 16l3.5-1 8.5-8.5a2.12 2.12 0 0 0-3-3L9.5 12 9 16Z"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    star:'<path d="m12 3 2.9 5.9 6.5.95-4.7 4.58 1.1 6.48-5.8-3.05-5.8 3.05 1.1-6.48-4.7-4.58 6.5-.95L12 3Z"/>',
    settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="none"/><circle cx="16" cy="17" r="2.5" fill="none"/>',
    shield:'<path d="m12 2 9 4v6c0 6-4 9-9 11-5-2-9-5-9-11V6l9-4Z"/><path d="m9 12 2 2 4-4"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3 3-4 6-4 9s1 6 4 9M12 3c3 3 4 6 4 9s-1 6-4 9"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
    refresh:'<path d="M20 7V3l-4 4 4 0A8 8 0 1 0 21 12M4 17v4l4-4H4"/>',
    arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    external:'<path d="M13 5h6v6M19 5 10 14"/><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    list:'<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    message:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 1 1 16.1-4Z"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>'
  };
  function icon(name) {
    if (!Object.hasOwn(shapes,name)) return null;
    const span = document.createElement('span'); span.className='premium-icon'; span.setAttribute('aria-hidden','true'); span.style.cssText='display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;line-height:1;vertical-align:middle;margin-inline-end:.42em';
    const svg = document.createElementNS(NS,'svg');
    for (const [key,value] of Object.entries({viewBox:'0 0 24 24',width:'1em',height:'1em',fill:'none',stroke:'currentColor','stroke-width':'1.85','stroke-linecap':'round','stroke-linejoin':'round',focusable:'false'})) svg.setAttribute(key,value);
    svg.innerHTML=shapes[name]; // This data is a local fixed icon definition, never user content.
    span.append(svg);return span;
  }
  function add(target,name,where='start') {
    if (!target || target.querySelector(':scope > .premium-icon')) return;
    const node=icon(name);if (!node) return;
    if(where==='end')target.append(node);else target.prepend(node);
  }
  function replace(target,name) {
    const node=icon(name); if(!target || !node) return;
    target.replaceChildren(node);
  }
  function replaceTile(target, name) {
    const node = icon(name);
    if (!target || !node) return;
    node.classList.add('premium-icon--tile');
    node.style.marginInlineEnd = '0';
    target.replaceChildren(node);
  }
  const tabs={overview:'dashboard',homepage:'home',services:'layers',about:'user',skills:'skills',profile:'user',headings:'type',project:'edit',manage:'projects',reviews:'review',youtube:'video',settings:'settings'};
  const nav={home:'home',projects:'projects','what-i-do':'sparkles',about:'user',profile:'user',capabilities:'skills',certifications:'file',youtube:'video',contact:'mail','/':'home','/profile.html':'user','/projects.html':'projects','/certifications.html':'file','/contact.html':'mail'};
  function apply(root=document){
    root.querySelectorAll('#adminTabList .tab-btn[data-tab]').forEach(button=>replaceTile(button.querySelector('.admin-nav-icon'),tabs[button.dataset.tab]||'dashboard'));
    const dashboard = { manage: 'projects', skills: 'layers', homepage: 'chart', reviews: 'review' };
    root.querySelectorAll('.studio-kpi-icon[data-dashboard-icon]').forEach(el=>replaceTile(el,dashboard[el.dataset.dashboardIcon]));
    root.querySelectorAll('.admin-rail-mark').forEach(el=>replaceTile(el,'dashboard'));
    root.querySelectorAll('.auth-field-icon').forEach((el,i)=>replace(el,i===0?'mail':'lock'));
    root.querySelectorAll('.auth-lock').forEach(el=>replace(el,'shield'));
    root.querySelectorAll('.admin-workspace-search > span[aria-hidden="true"]').forEach(el=>replace(el,'search'));
    root.querySelectorAll('[data-admin-go="project"],#studioNewSkill,#ownerAddVideo').forEach(el=>add(el,'plus'));
    root.querySelectorAll('[data-admin-go="manage"]').forEach(el=>add(el,'projects'));
    root.querySelectorAll('#studioClearCache').forEach(el=>add(el,'refresh'));
    root.querySelectorAll('.owner-video-delete').forEach(el=>add(el,'trash'));
    root.querySelectorAll('.owner-video-card .btn-secondary:not(.owner-video-delete)').forEach(el=>add(el,'edit'));
    root.querySelectorAll('.nav-links > a[href]').forEach(el=>{const href=el.getAttribute('href')||'';const path=new URL(href,location.href).pathname;const key=href.startsWith('#')?href.slice(1):path;add(el,nav[key]||'arrow');});
    root.querySelectorAll('.hero-actions > a[href="#projects"]').forEach(el=>add(el,'projects'));
    root.querySelectorAll('.hero-actions > a[href="#contact"]').forEach(el=>add(el,'mail'));
    root.querySelectorAll('.site-header .nav-contact').forEach(el=>add(el,'message'));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>apply(),{once:true});else apply();
  window.PortfolioPremiumIcons=Object.freeze({apply,icon,replace,add});
})();
