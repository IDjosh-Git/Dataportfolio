/* Accessible quick-navigation command menu, active nav indicator and copy-contact microinteraction. */
(() => {
  'use strict';
  const sections = [
    {id:'home',label:'Homepage',hint:'Introduction and featured work',glyph:'⌂'},
    {id:'about',label:'About Me',hint:'Professional background and approach',glyph:'✧'},
    {id:'what-i-do',label:'Services',hint:'Power BI, analytics and training',glyph:'◈'},
    {id:'projects',label:'Projects',hint:'Case studies and dashboards',glyph:'▦'},
    {id:'capabilities',label:'Tools & Capabilities',hint:'Analytics tools, technical skills and platforms',glyph:'⌘'},
    {id:'youtube',label:'YouTube',hint:'Tutorials and video gallery',glyph:'▷'},
    {id:'ai',label:'Portfolio assistant',hint:'Ask a question about my work',glyph:'✳'},
    {id:'process',label:'My process',hint:'How I deliver projects',glyph:'◎'},
    {id:'profile',label:'Professional profile',hint:'Skills, qualifications and industry experience',glyph:'◉'},
    {id:'contact',label:'Contact',hint:'Get in touch about your project',glyph:'↗'}
  ];
  const openButton=document.getElementById('wineQuickNav');
  if (!openButton) return;
  const panel=document.createElement('div'); panel.className='wine-command';panel.id='wineCommand';panel.hidden=true;
  panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('aria-label','Quick navigation');
  panel.innerHTML=`<div class="wine-command-box"><div class="wine-command-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="wineCommandInput" type="search" autocomplete="off" aria-label="Search website sections" placeholder="Where would you like to go?"/><button type="button" class="wine-command-close" id="wineCommandClose" aria-label="Close quick navigation">Esc ✕</button></div><span class="wine-command-label">Explore portfolio</span><div class="wine-command-list" id="wineCommandList" role="listbox" aria-label="Matching website sections"></div><div class="wine-command-foot"><span>↑ ↓ Navigate · ↵ Open · Esc Close</span><span>Find anything in one place</span></div></div>`;
  document.body.appendChild(panel);
  const input=panel.querySelector('#wineCommandInput'), list=panel.querySelector('#wineCommandList');
  let lastFocus=null;let activeIndex=0;let results=sections;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function redraw(){
    const query=input.value.trim().toLocaleLowerCase();
    const resolved=sections.map(x=>({ ...x, label:(document.querySelector('.nav-links a[href="#' + x.id + '"] .nav-link-title') || document.querySelector('.nav-links a[href="#' + x.id + '"]'))?.textContent.trim() || x.label }));
    results=resolved.filter(x=>`${x.label} ${x.hint}`.toLocaleLowerCase().includes(query));
    activeIndex=Math.max(0,Math.min(activeIndex,results.length-1));
    list.innerHTML=results.length?results.map((item,i)=>`<button class="wine-command-item" id="wine-item-${i}" role="option" aria-selected="${i===activeIndex}" data-id="${esc(item.id)}" data-active="${i===activeIndex}"><span class="wine-command-icon" aria-hidden="true">${esc(item.glyph)}</span><span><strong>${esc(item.label)}</strong><small>${esc(item.hint)}</small></span><span class="wine-command-arrow" aria-hidden="true">↗</span></button>`).join(''):'<div class="wine-command-empty">No matching sections. Try “projects”, “YouTube”, or “contact”.</div>';
    if(results.length) input.setAttribute('aria-activedescendant',`wine-item-${activeIndex}`);else input.removeAttribute('aria-activedescendant');
  }
  function show(){lastFocus=document.activeElement;panel.hidden=false;document.body.classList.add('wine-dialog-open');openButton.setAttribute('aria-expanded','true');input.value='';activeIndex=0;redraw();input.focus()}
  function hide(){panel.hidden=true;document.body.classList.remove('wine-dialog-open');openButton.setAttribute('aria-expanded','false');lastFocus?.focus?.()}
  function go(id){hide();const el=document.getElementById(id);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});history.replaceState(null,'',`#${id}`)}}
  openButton.setAttribute('aria-expanded','false');openButton.addEventListener('click',show);
  panel.querySelector('#wineCommandClose').addEventListener('click',hide);
  panel.addEventListener('click',e=>{if(e.target===panel)hide();const item=e.target.closest?.('.wine-command-item');if(item)go(item.dataset.id)});
  input.addEventListener('input',()=>{activeIndex=0;redraw()});
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();panel.hidden?show():hide();return}
    if(panel.hidden)return;
    if(e.key==='Escape'){e.preventDefault();hide()}
    if(e.key==='Tab'){e.preventDefault();(document.activeElement===input?panel.querySelector('#wineCommandClose'):input).focus()}
    if(['ArrowDown','ArrowUp'].includes(e.key)&&results.length){e.preventDefault();activeIndex=(activeIndex+(e.key==='ArrowDown'?1:-1)+results.length)%results.length;redraw();list.children[activeIndex]?.scrollIntoView({block:'nearest'})}
    if(e.key==='Enter'&&results.length&&document.activeElement===input){e.preventDefault();go(results[activeIndex].id)}
  });
  // Highlight visible section in desktop navigation. Scroll-based fallback also handles sections inside carousels.
  const navLinks=[...document.querySelectorAll('.nav-links a[href^="#"]')];
  const tracked=navLinks.map(link=>({link,el:document.querySelector(link.getAttribute('href'))})).filter(s=>s.el);
  let scrollPending=false;
  function updateCurrent(){scrollPending=false;const y=window.scrollY+Math.min(195,innerHeight*.26);let current='home';const ordered=tracked.map(s=>({...s,top:s.el.getBoundingClientRect().top+window.scrollY})).sort((a,b)=>a.top-b.top);for(const s of ordered)if(s.top<=y)current=s.el.id;for(const s of tracked){if(s.el.id===current)s.link.setAttribute('aria-current','location');else s.link.removeAttribute('aria-current')}for(const link of document.querySelectorAll('#mobilePanel>a[href^="#"]')){if(link.getAttribute('href')==='#'+current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}
  addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(updateCurrent)}},{passive:true});addEventListener('resize',updateCurrent);updateCurrent();
  // Contact email is read from the live link, so changes in the owner dashboard are respected.
  const copy=document.getElementById('copyPortfolioEmail');
  if(copy){const toast=document.createElement('div');toast.className='wine-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);let timeout;
    function announce(message){toast.textContent=message;toast.dataset.visible='true';clearTimeout(timeout);timeout=setTimeout(()=>{toast.dataset.visible='false'},2700)}
    copy.addEventListener('click',async()=>{const link=document.querySelector('#profileEmail a[href^="mailto:"]')||document.querySelector('a[data-profile-link="email"][href^="mailto:"]');const email=link?.getAttribute('href')?.slice(7).split('?')[0];if(!email){announce('Contact email is not available yet.');return}
      try{await navigator.clipboard.writeText(decodeURIComponent(email));announce('Email address copied to clipboard.')}catch(_){announce('Copy unavailable. Use the email button beside it.')}})
  }
})();
