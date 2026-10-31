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
  function go(id){hide();const el=document.getElementById(id);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});history.replaceState(null,'',`#${id}`);window.dispatchEvent(new Event('hashchange'))}}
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
  // The active link follows the section actually reached, not an arbitrary
  // look-ahead distance into the next section. Anchor clicks take precedence
  // while the browser animates toward their destination.
  const desktopLinks=[...document.querySelectorAll('.nav-links a[href^="#"]')];
  const mobileLinks=[...document.querySelectorAll('#mobilePanel>a[href^="#"]')];
  const allLinks=[...desktopLinks,...mobileLinks];
  const tracked=[...new Set(allLinks.map(link=>link.getAttribute('href').slice(1)))].map(id=>({id,el:document.getElementById(id)})).filter(item=>item.el).sort((a,b)=>a.el.compareDocumentPosition(b.el)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  const header=document.getElementById('siteHeader');
  let pending=false, targetId=null, targetUntil=0;
  const headerOffset=()=>Math.max(72,Math.min(160,(header?.getBoundingClientRect().height||88)+14));
  function setActive(id){
    for(const link of allLinks){
      const active=link.getAttribute('href')==='#'+id;
      if(active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  function currentSection(){
    const boundary=headerOffset();
    let current='home';
    for(const item of tracked){
      if(item.el.getBoundingClientRect().top<=boundary) current=item.id;
    }
    // At the bottom of the document, allow Contact to be selected even
    // when the browser cannot scroll its heading fully to the sticky header.
    if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3){
      const last=tracked[tracked.length-1];
      if(last && last.el.getBoundingClientRect().top<window.innerHeight) current=last.id;
    }
    return current;
  }
  function updateCurrent(){
    pending=false;
    if(targetId){
      const target=document.getElementById(targetId);
      if(target && performance.now()<targetUntil){
        setActive(targetId);
        if(Math.abs(target.getBoundingClientRect().top-headerOffset())>35 && window.scrollY>0) return;
      }
      targetId=null;
    }
    setActive(currentSection());
  }
  function scheduleUpdate(){if(!pending){pending=true;requestAnimationFrame(updateCurrent)}}
  for(const link of allLinks)link.addEventListener('click',()=>{
    targetId=link.getAttribute('href').slice(1);
    targetUntil=performance.now()+1800;
    setActive(targetId);
    requestAnimationFrame(scheduleUpdate);
  });
  for(const type of ['wheel','touchstart'])window.addEventListener(type,()=>{targetId=null;scheduleUpdate()},{passive:true});
  window.addEventListener('scroll',scheduleUpdate,{passive:true});
  window.addEventListener('resize',scheduleUpdate);
  window.addEventListener('scrollend',()=>{targetId=null;scheduleUpdate()});
  window.addEventListener('hashchange',()=>{
    const id=decodeURIComponent(location.hash.slice(1));
    if(tracked.some(section=>section.id===id)){
      targetId=id;targetUntil=performance.now()+1100;setActive(id);
    }
    scheduleUpdate();
  });
  window.addEventListener('pageshow',scheduleUpdate);
  scheduleUpdate();
  // Contact email is read from the live link, so changes in the owner dashboard are respected.
  const copy=document.getElementById('copyPortfolioEmail');
  if(copy){const toast=document.createElement('div');toast.className='wine-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);let timeout;
    function announce(message){toast.textContent=message;toast.dataset.visible='true';clearTimeout(timeout);timeout=setTimeout(()=>{toast.dataset.visible='false'},2700)}
    copy.addEventListener('click',async()=>{const link=document.querySelector('#profileEmail a[href^="mailto:"]')||document.querySelector('a[data-profile-link="email"][href^="mailto:"]');const email=link?.getAttribute('href')?.slice(7).split('?')[0];if(!email){announce('Contact email is not available yet.');return}
      try{await navigator.clipboard.writeText(decodeURIComponent(email));announce('Email address copied to clipboard.')}catch(_){announce('Copy unavailable. Use the email button beside it.')}})
  }
})();
