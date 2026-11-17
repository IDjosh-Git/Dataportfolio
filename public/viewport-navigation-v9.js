/* Viewport Navigation V9: active = section owning the largest visible part of the page.
   No click-locked state, no duplicate menu handlers, and no URL/hash churn on scroll. */
(() => {
  'use strict';
  if (document.documentElement.dataset.publicPage) return; // Multi-page navigation uses aria-current=page in HTML.
  const header = document.getElementById('siteHeader');
  const desktop = [...document.querySelectorAll('.site-header .nav-links a[href^="#"]')];
  const mobile = [...document.querySelectorAll('#mobilePanel > a[href^="#"]')];
  const contactButton = document.querySelector('.site-header .nav-contact[href="#contact"]');
  const links = [...desktop, ...mobile, ...(contactButton ? [contactButton] : [])];
  if (!header || !links.length || header.dataset.viewportNavReady === 'true') return;
  header.dataset.viewportNavReady = 'true';

  // These are actual visual blocks, in document order, not simply menu links.
  // Featured Work belongs to Projects; the AI/contact zone belongs to Contact.
  const landmarks = [
    ['home', 'home'],
    ['featured-work', 'projects'],
    ['projects', 'projects'],
    ['what-i-do', 'what-i-do'],
    ['about', 'about'],
    ['capabilities', 'capabilities'],
    ['why-work-with-me', 'about'],
    ['process', 'about'],
    ['youtube', 'youtube'],
    ['ai', 'contact'],
    ['contact', 'contact']
  ];
  const targets = landmarks.map(([id,nav]) => ({id,nav,element:document.getElementById(id)}))
    .filter(item => item.element);
  if (!targets.length) return;
  let scheduled = false;
  let active = '';

  function apply(id) {
    if (id === active) return;
    active = id;
    header.dataset.activeSection = id;
    for (const link of links) {
      const selected = link.getAttribute('href') === `#${id}`;
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function update() {
    scheduled = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const viewport = Math.max(window.innerHeight || 0, 1);
    const navBottom = Math.max(0, header.getBoundingClientRect().bottom);
    const viewTop = Math.min(viewport - 1, navBottom + 10);
    const viewBottom = Math.max(viewTop + 1, viewport - Math.min(18, viewport * .025));
    // A visible content interval is bounded by the next major section start.
    // This correctly handles Tools & Skills nested inside About Me.
    const visible = targets
      .filter(item => !item.element.closest('[hidden]') && item.element.getClientRects().length)
      .map(item => ({...item, top:item.element.getBoundingClientRect().top}))
      .sort((a,b) => a.top - b.top);
    let strongest = null;
    for (let i=0; i<visible.length; i++) {
      const item = visible[i];
      const next = visible[i+1];
      const zoneEnd = next ? next.top : Number.POSITIVE_INFINITY;
      const overlap = Math.max(0, Math.min(zoneEnd, viewBottom) - Math.max(item.top, viewTop));
      if (!overlap) continue;
      // Dedicate the majority of the usable viewport to the selected section.
      // Adjacent zones sharing a navigation destination sum their visible area.
      if (!strongest) strongest = new Map();
      strongest.set(item.nav, (strongest.get(item.nav) || 0) + overlap);
    }
    let current = 'home';
    if (strongest && strongest.size) {
      current = [...strongest].sort((a,b) => b[1] - a[1])[0][0];
    } else if (visible.length) {
      const firstAhead = visible.find(item => item.top > viewTop);
      current = firstAhead ? (visible[visible.indexOf(firstAhead)-1] || firstAhead).nav : visible.at(-1).nav;
    }
    const scrollable = Math.max(1, document.documentElement.scrollHeight - viewport);
    const progress = Math.max(0, Math.min(100, 100 * scrollY / scrollable));
    header.style.setProperty('--v9-scroll-progress', `${progress.toFixed(2)}%`);
    apply(current);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  // Scroll, viewport changes, dynamic content, and history navigation all
  // resolve through the same viewport calculation — no competing active states.
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('hashchange', schedule);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('load', schedule);
  document.addEventListener('visibilitychange', () => {if(!document.hidden) schedule();});
  links.forEach(link => link.addEventListener('click', () => {
    // Let native anchor scrolling finish; active feedback follows what is visible.
    schedule();
  }));
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(schedule);
    // Dynamic Supabase data can change section heights after first paint.
    targets.forEach(item => observer.observe(item.element));
  }
  const mobilePanel = document.getElementById('mobilePanel');
  const menuButton = document.getElementById('menuBtn');
  menuButton?.addEventListener('click', () => {
    if (!mobilePanel || menuButton.getAttribute('aria-expanded') !== 'true') return;
    const selected = mobilePanel.querySelector('a[aria-current="location"]');
    if (selected) {
      const panelBox = mobilePanel.getBoundingClientRect();
      const itemBox = selected.getBoundingClientRect();
      // Scroll inside the menu only. scrollIntoView() can unexpectedly move
      // the whole document and change which section owns the viewport.
      if (itemBox.bottom > panelBox.bottom - 15)
        mobilePanel.scrollTop += itemBox.bottom - panelBox.bottom + 15;
      else if (itemBox.top < panelBox.top + 15)
        mobilePanel.scrollTop -= panelBox.top + 15 - itemBox.top;
    }
  });
  schedule();
})();
