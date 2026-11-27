/* Mobile Studio navigation; does not touch data editors or publishing. */
(()=>{
  function init(){
    const panel=document.getElementById('adminPanel');
    const toggle=document.getElementById('adminMobileNavToggle');
    const rail=document.getElementById('adminNavigationRail');
    const overlay=document.getElementById('adminMobileNavBackdrop');
    const closeButton=document.getElementById('adminMobileNavClose');
    const search=document.getElementById('adminSectionSearch');
    const tabs=[...document.querySelectorAll('#adminTabList [role="tab"]')];
    const current=document.getElementById('adminMobileCurrent');
    if(!panel||!toggle||!rail||!tabs.length)return;
    const compact=window.matchMedia('(max-width:1000px)');
    let previouslyFocused=null;
    function setOpen(open,restoreFocus=true){
      const isOpen=Boolean(open && compact.matches && !panel.classList.contains('hidden'));
      const changed = isOpen !== rail.classList.contains('is-open');
      if(isOpen && changed)previouslyFocused=document.activeElement;
      rail.classList.toggle('is-open',isOpen);
      if(overlay)overlay.hidden=!isOpen;
      toggle.setAttribute('aria-expanded',String(isOpen));
      document.body.classList.toggle('admin-drawer-open',isOpen);
      if(isOpen){rail.setAttribute('role','dialog');rail.setAttribute('aria-modal','true');rail.setAttribute('aria-label','Dashboard sections');if(changed)(closeButton || search)?.focus({preventScroll:true});}
      else{
        rail.removeAttribute('role');rail.removeAttribute('aria-modal');rail.setAttribute('aria-label','Admin navigation');
        if(changed && restoreFocus && compact.matches) (previouslyFocused?.isConnected ? previouslyFocused : toggle)?.focus({preventScroll:true});
      }
    }
    function sync(){
      const selected=tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs.find(t=>t.classList.contains('active'))||tabs[0];
      if (!current || !selected) return;
      const label = selected.querySelector('.tab-label')?.textContent.trim() || selected.textContent.trim();
      if (current.textContent !== label) current.textContent = label;
    }
    toggle.addEventListener('click',()=>setOpen(!rail.classList.contains('is-open')));
    overlay?.addEventListener('click',()=>setOpen(false));
    closeButton?.addEventListener('click',()=>setOpen(false));
    tabs.forEach(t=>t.addEventListener('click',()=>requestAnimationFrame(()=>{
      sync();
      // Close even if the editor vetoes navigation for unsaved drafts.
      // The active section remains selected and its Save button stays reachable.
      if(compact.matches)setOpen(false);
    })));
    document.addEventListener('keydown',e=>{
      if(!rail.classList.contains('is-open'))return;
      if(e.key==='Escape'){e.preventDefault();setOpen(false);return;}
      if(e.key!=='Tab')return;
      const items=[...rail.querySelectorAll('button:not([disabled]):not([hidden]),input:not([disabled]),a[href]')]
        .filter(el=>el.tabIndex>=0 && el.getClientRects().length && getComputedStyle(el).visibility!=='hidden');
      if(!items.length)return;
      const first=items[0],last=items[items.length-1];
      if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
    });
    compact.addEventListener('change',e=>{if(!e.matches)setOpen(false,false);});
    new MutationObserver(()=>{sync();if(panel.classList.contains('hidden'))setOpen(false,false);})
      .observe(panel,{attributes:true,attributeFilter:['class']});
    let navSyncFrame = 0;
    new MutationObserver(() => {
      if (navSyncFrame) return;
      navSyncFrame = requestAnimationFrame(() => {
        navSyncFrame = 0;
        sync();
      });
    }).observe(document.getElementById('adminTabList'),
      {attributes:true,attributeFilter:['aria-selected','class'],subtree:true});
    setOpen(false,false);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
