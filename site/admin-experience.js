/* Progressive UX enhancements; the existing Supabase data operations remain unchanged. */
(() => {
  const ready = () => {
    const search=document.getElementById('adminSectionSearch');
    const tabs=[...document.querySelectorAll('#adminTabList [data-tab]')];
    const current=document.getElementById('adminCurrentSection');
    const status=document.getElementById('adminMessage');
    const toast=document.getElementById('adminToast');
    if (!search || !tabs.length) return;
    const synonyms={profile:'name email contact photo biography headline',about:'story journey experience introduction',headings:'text website content page labels',skills:'capabilities professional expertise',project:'add new case study upload portfolio',manage:'existing projects delete edit published',youtube:'video channel learning tutorial'};
    function filter() {
      const query=search.value.trim().toLowerCase();
      let count=0;
      for (const btn of tabs) {
        const match= !query || `${btn.textContent} ${synonyms[btn.dataset.tab]||''}`.toLowerCase().includes(query);
        btn.classList.toggle('admin-filtered-out',!match);
        if(match) count++;
      }
      search.setAttribute('aria-label',count ? `Find a section, ${count} matching` : 'No matching sections, clear search to see all');
    }
    search.addEventListener('input',filter);
    search.addEventListener('keydown',e=>{
      if(e.key==='Escape'){ search.value='';filter();search.blur(); }
      if(e.key==='Enter') {const match=tabs.find(t=>!t.classList.contains('admin-filtered-out'));if(match){e.preventDefault();match.click(); search.value='';filter();}}
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'') && !document.activeElement?.isContentEditable && !document.getElementById('adminPanel')?.classList.contains('hidden')) { e.preventDefault();search.focus(); }
    });
    const updateSection=()=>{const selected=tabs.find(t=>t.getAttribute('aria-selected')==='true');if(selected&&current) current.textContent=selected.querySelector('.tab-label')?.textContent?.trim()||selected.textContent.trim();};
    tabs.forEach(t=>t.addEventListener('click',()=>{updateSection();search.value='';filter();}));
    new MutationObserver(updateSection).observe(document.getElementById('adminTabList'),{attributes:true,attributeFilter:['aria-selected'],subtree:true});
    updateSection();
    let timer;
    if(status&&toast){ new MutationObserver(()=>{
      const message=status.textContent.trim(); if(!message)return;
      toast.textContent=message;toast.dataset.error=status.dataset.error||'false';toast.hidden=false;
      clearTimeout(timer);timer=setTimeout(()=>{toast.hidden=true},6500);
    }).observe(status,{childList:true,characterData:true,subtree:true}); }
    // Warn about accidentally abandoning unsaved edits without obstructing normal saves.
    let dirty=false;
    const forms=[...document.querySelectorAll('#adminPanel form')];
    forms.forEach(form=>{
      form.addEventListener('input',()=>{dirty=true});
      form.addEventListener('change',()=>{dirty=true});
      form.addEventListener('submit',()=>{dirty=false});
      form.addEventListener('reset',()=>{dirty=false});
    });
    window.addEventListener('beforeunload',e=>{if(dirty && !document.getElementById('adminPanel')?.classList.contains('hidden')){e.preventDefault();e.returnValue='';}});
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
