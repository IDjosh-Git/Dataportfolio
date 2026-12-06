/* V58.40.7–9: mobile workflow, quick navigation, accessible notices and edit protection. */
(() => {
  'use strict';
  const root = document.getElementById('adminPanel');
  if (!root) return;
  const $ = (sel, parent=document) => parent.querySelector(sel);
  const $$ = (sel, parent=document) => Array.from(parent.querySelectorAll(sel));
  const toastRegion = document.createElement('div');
  toastRegion.className = 'v4079-toast-region';
  toastRegion.setAttribute('aria-live','polite');
  toastRegion.setAttribute('aria-label','Workspace notifications');
  document.body.append(toastRegion);
  function notify(message, kind='info') {
    const el=document.createElement('div'); el.className='v4079-toast v4079-toast-'+kind;
    el.setAttribute('role',kind==='error'?'alert':'status');
    const label=document.createElement('span'); label.textContent=String(message).slice(0,240);
    const close=document.createElement('button'); close.type='button'; close.textContent='×'; close.setAttribute('aria-label','Dismiss notification');
    close.addEventListener('click',()=>el.remove()); el.append(label,close); toastRegion.append(el);
    if (toastRegion.children.length>3) toastRegion.firstElementChild.remove();
    setTimeout(()=>el.remove(),6000);
  }
  // The existing workspace search remains the authoritative navigation filter.
  const search=$('#adminSectionSearch');
  if(search){
    search.setAttribute('aria-keyshortcuts','/ Control+k Meta+k');
    document.addEventListener('keydown',event=>{
      const tag=event.target?.tagName;
      const editing=event.target?.isContentEditable || ['INPUT','TEXTAREA','SELECT'].includes(tag);
      if ((event.key==='/'&&!editing) || ((event.key.toLowerCase()==='k')&&(event.ctrlKey||event.metaKey))) {
        event.preventDefault(); search.focus(); search.select();
        const toggle=$('#adminMobileNavToggle');
        if(matchMedia('(max-width: 1000px)').matches && toggle?.getAttribute('aria-expanded')!=='true') toggle?.click();
      }
      if(event.key==='Escape'&&document.activeElement===search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));search.blur();}
    });
  }
  // Edit protection: monitor only ordinary form controls; exclude autosaved project and
  // certificate editors, whose existing draft/persistence logic remains authoritative.
  const tracked = new WeakMap();
  const excluded = el => !!el.closest('#panel-project, #panel-certifications, [data-palette-menu], .palette-menu, [data-auto-save], [data-autosave]');
  function eligible(el){return el.matches('input:not([type=hidden]):not([type=search]):not([type=file]):not([type=checkbox]),textarea,select,input[type=checkbox]') && !excluded(el) && !el.disabled;}
  function signature(el){return el.type==='checkbox'?String(el.checked):String(el.value);}
  function track(el){if(eligible(el)&&!tracked.has(el))tracked.set(el,signature(el));}
  $$('.tab-page input,.tab-page textarea,.tab-page select',root).forEach(track);
  let dirty = new Set();
  function mark(el){track(el);if(!tracked.has(el))return; if(signature(el)===tracked.get(el))dirty.delete(el);else dirty.add(el);}
  root.addEventListener('input',event=>{if(event.target instanceof HTMLElement)mark(event.target);},true);
  root.addEventListener('change',event=>{if(event.target instanceof HTMLElement)mark(event.target);},true);
  // Reset dirty tracking after an explicit form submit; asynchronous save failures
  // should still be reported by the original form's own handler.
  root.addEventListener('reset',event=>{setTimeout(()=>{ $$('.tab-page input,.tab-page textarea,.tab-page select',event.target).forEach(el=>{if(eligible(el)){tracked.set(el,signature(el));dirty.delete(el);}});},0);},true);
  function hasDirty(){for(const el of dirty){if(!el.isConnected || !eligible(el)){dirty.delete(el);continue;} if(signature(el)!==tracked.get(el))return true;dirty.delete(el);}return false;}
  window.addEventListener('beforeunload',event=>{if(!hasDirty())return;event.preventDefault();event.returnValue='';});
  // Do not block in-app navigation with a custom dialog: the existing navigation
  // has its own persistence logic, and a generic interception could break it.
  // Accessible toast feedback for explicitly initiated shortcuts.
  $$('.v4078-shortcut-row [data-admin-go]').forEach(btn=>btn.addEventListener('click',()=>{
    const name=btn.textContent.trim();notify('Opening '+name);
  }));
  // Narrow screen: make tab panels focusable and ensure sidebar closes after selection.
  $$('.tab-page',root).forEach(panel=>panel.setAttribute('tabindex','0'));
  const nav=$('#adminNavigationRail');
  nav?.addEventListener('click',event=>{
    const tab=event.target.closest('[data-tab]');
    if(!tab || !matchMedia('(max-width: 1000px)').matches)return;
    const close=$('#adminMobileNavClose');
    if(close && $('#adminMobileNavToggle')?.getAttribute('aria-expanded')==='true')setTimeout(()=>close.click(),0);
  });
  window.PortfolioAdminNotice=notify;
})();
