/* Progressive UX enhancements; the existing Supabase data operations remain unchanged. */
(() => {
  const ready = () => {
    const search=document.getElementById('adminSectionSearch');
    const tabs=[...document.querySelectorAll('#adminTabList [data-tab]')];
    const current=document.getElementById('adminCurrentSection');
    const toast=document.getElementById('adminToast');
    if (!search || !tabs.length) return;
    const synonyms={profile:'name email contact photo biography headline',about:'story journey experience introduction',services:'what i do service cards titles descriptions tags consulting',headings:'text website content page labels',homepage:'hero headline introduction buttons statistics featured spotlight',skills:'capabilities professional expertise',project:'add new case study upload portfolio',manage:'existing projects delete edit published',youtube:'video channel learning tutorial'};
    function filter() {
      const query=search.value.trim().toLowerCase();
      let count=0;
      for (const btn of tabs) {
        const match= !query || `${btn.textContent} ${synonyms[btn.dataset.tab]||''}`.toLowerCase().includes(query);
        btn.classList.toggle('admin-filtered-out',!match);
        if(match) count++;
      }
      const empty=document.getElementById('adminSearchEmpty');
      if(empty)empty.hidden=Boolean(count || !query);
      search.setAttribute('aria-label',count ? `Find a section, ${count} matching` : 'No matching sections, clear search to see all');
    }
    search.addEventListener('input',filter);
    search.setAttribute('aria-keyshortcuts','/ Control+k Meta+k');
    search.addEventListener('keydown',e=>{
      if(e.key==='Escape'){ search.value='';filter();search.blur(); }
      if(e.key==='Enter') {const match=tabs.find(t=>!t.classList.contains('admin-filtered-out'));if(match){e.preventDefault();match.click(); search.value='';filter();}}
    });
    document.addEventListener('keydown',e=>{
      if((e.key.toLowerCase()==='k' && (e.ctrlKey||e.metaKey)) && !e.altKey && !document.getElementById('adminPanel')?.classList.contains('hidden')){e.preventDefault();window.dispatchEvent(new Event('portfolio-admin-search-focus'));search.focus();return;}
      if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'') && !document.activeElement?.isContentEditable && !document.getElementById('adminPanel')?.classList.contains('hidden')) { e.preventDefault();window.dispatchEvent(new Event('portfolio-admin-search-focus'));search.focus(); }
    });
    const updateSection=()=>{const selected=tabs.find(t=>t.getAttribute('aria-selected')==='true');if(selected&&current) current.textContent=selected.querySelector('.tab-label')?.textContent?.trim()||selected.textContent.trim();};
    tabs.forEach(t=>t.addEventListener('click',()=>{updateSection();search.value='';filter();}));
    new MutationObserver(updateSection).observe(document.getElementById('adminTabList'),{attributes:true,attributeFilter:['aria-selected'],subtree:true});
    updateSection();
    // One short-lived presentation lifecycle for both legacy status messages
    // and direct notifications from the admin studio settings controller.
    let dismissTimer, hideTimer, revealFrame;
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const presentToast=()=>{
      if(!toast || !toast.textContent.trim())return;
      clearTimeout(dismissTimer);
      clearTimeout(hideTimer);
      if(revealFrame)cancelAnimationFrame(revealFrame);
      toast.hidden=false;
      toast.classList.remove('is-visible');
      // Allow the browser to paint the initial position before sliding in.
      revealFrame=requestAnimationFrame(()=>{
        toast.classList.add('is-visible');
        revealFrame=0;
      });
      dismissTimer=setTimeout(()=>{
        toast.classList.remove('is-visible');
        hideTimer=setTimeout(()=>{toast.hidden=true;},reduceMotion.matches?0:250);
      },2250);
    };
    if(toast){
      new MutationObserver(presentToast).observe(toast,{
        childList:true,characterData:true,subtree:true
      });
      if(!toast.hidden && toast.textContent.trim())presentToast();
    }
    // The dashboard's setStatus helper owns actionable toast messages.
    // Do not observe every status update: delayed data-loading feedback should
    // remain inline and must not cover an editor while the owner is scrolling.
    // Warn about accidentally abandoning unsaved edits without obstructing normal saves.
    const dirtyForms = new Set();
    const announce=()=>window.dispatchEvent(new Event('portfolio-admin-dirty-change'));
    let allowConfirmedSignOut=false;
    const critical = new Set(['profileForm','projectForm','homepageStatsForm','homepageEditorForm','studioServicesForm']);
    window.AdminUnsaved={
      markSaved(form){if(form){dirtyForms.delete(form);form.dataset.unsaved='false';announce();}},
      hasUnsaved(){return dirtyForms.size>0},
      setSignOutConfirmed(value){allowConfirmedSignOut=Boolean(value)},
      isDirty(form){return !!form&&dirtyForms.has(form)},
      confirmTabChange(){
        const current=document.querySelector('#adminPanel .tab-page.active');
        const dirtyHere=[...dirtyForms].filter(form=>current?.contains(form));
        if(!dirtyHere.length)return true;
        return window.confirm('There are unsaved changes in this section. Switching sections will keep your draft, but it is NOT published. Continue?');
      }
    };
    document.querySelectorAll('#adminPanel form').forEach(form=>{
      form.addEventListener('input',()=>{dirtyForms.add(form);form.dataset.unsaved='true';announce();});
      form.addEventListener('change',()=>{dirtyForms.add(form);form.dataset.unsaved='true';announce();});
      // Critical forms clear ONLY after confirmed backend success.
      // Other existing form handlers retain their original save lifecycle.
      if(!critical.has(form.id))form.addEventListener('submit',()=>{ /* Keep warning until backend confirms; other editors use their existing lifecycle. */ });
      form.addEventListener('reset',()=>{dirtyForms.delete(form);form.dataset.unsaved='false';announce();});
    });
    window.addEventListener('beforeunload',e=>{
      if(!allowConfirmedSignOut&&dirtyForms.size&&!document.getElementById('adminPanel')?.classList.contains('hidden')){e.preventDefault();e.returnValue='';}
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
