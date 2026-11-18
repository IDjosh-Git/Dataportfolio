/* V52 unified Admin: optional compact navigation, preserving existing tabs and publishing. */
(()=>{
  'use strict';
  const admin=document.getElementById('adminPanel');
  const brand=admin?.querySelector('.admin-rail-brand');
  const rail=admin?.querySelector('#adminNavigationRail');
  if(!admin||!brand||!rail||brand.querySelector('.admin-rail-collapse'))return;
  const toggle=document.createElement('button');
  toggle.type='button';toggle.className='admin-rail-collapse';toggle.setAttribute('aria-controls','adminNavigationRail');
  toggle.innerHTML='<span class="admin-rail-toggle-icon" aria-hidden="true">⇤</span>';
  const search=document.getElementById('adminSectionSearch');
  const searchWrap=rail.querySelector('.admin-workspace-search');
  const searchButton=document.createElement('button');
  searchButton.type='button';searchButton.className='admin-compact-search';searchButton.setAttribute('aria-label','Expand sidebar and search sections');searchButton.title='Search sections';searchButton.textContent='⌕';
  searchWrap?.parentNode?.insertBefore(searchButton,searchWrap);
  const setCollapsed=(collapsed)=>{
    admin.classList.toggle('admin-rail-collapsed',collapsed);
    toggle.setAttribute('aria-expanded',String(!collapsed));
    toggle.setAttribute('aria-label',collapsed?'Expand sidebar':'Collapse sidebar');
    toggle.title=collapsed?'Expand sidebar':'Collapse sidebar';
    toggle.querySelector('.admin-rail-toggle-icon').textContent=collapsed?'⇥':'⇤';
    searchButton.hidden=!collapsed;
    searchButton.tabIndex=collapsed?0:-1;
    rail.querySelectorAll('.tab-btn').forEach(button=>{
      const label=button.querySelector('.tab-label')?.textContent?.trim();
      if(label)button.title=label;
    });
  };
  brand.appendChild(toggle);
  let initial=false;
  try{initial=localStorage.getItem('portfolio-admin-compact-sidebar')==='true';}catch(_){}
  setCollapsed(initial);
  const expandForSearch=()=>{
    if(!admin.classList.contains('admin-rail-collapsed'))return;
    setCollapsed(false);
    try{localStorage.setItem('portfolio-admin-compact-sidebar','false');}catch(_){}
  };
  searchButton.addEventListener('click',()=>{expandForSearch();search?.focus({preventScroll:true});});
  window.addEventListener('portfolio-admin-search-focus',()=>{expandForSearch();search?.focus({preventScroll:true});});
  toggle.addEventListener('click',()=>{
    const next=!admin.classList.contains('admin-rail-collapsed');
    setCollapsed(next);
    try{localStorage.setItem('portfolio-admin-compact-sidebar',String(next));}catch(_){}
  });
})();

/* V52.2: consistent context/navigation for every existing management panel. */
(()=>{
 'use strict';
 const root=document.getElementById('adminPanel');
 if(!root)return;
 const tabs=[...root.querySelectorAll('#adminTabList .tab-btn[data-tab]')];
 const safePublicTarget=value=>{
  if(value==='dashboard'||value==='all')return '/';
  return /^#[a-z0-9-]+$/i.test(value||'')?'/'+value:'/';
 };
 for(const tab of tabs){
  const key=tab.dataset.tab;
  const panel=root.querySelector('#panel-'+CSS.escape(key));
  if(!panel||panel.querySelector('.admin-v52-context'))continue;
  const label=tab.querySelector('.tab-label')?.textContent?.trim()||key;
  const toolbar=document.createElement('div');toolbar.className='admin-v52-context';
  const title=document.createElement('div');title.className='admin-v52-context-copy';
  const eyebrow=document.createElement('span');eyebrow.className='admin-v52-eyebrow';eyebrow.textContent='PORTFOLIO STUDIO / '+label.toUpperCase();
  const description=document.createElement('span');description.className='admin-v52-context-description';description.textContent=tab.getAttribute('aria-description')||'Manage this portfolio section';
  title.append(eyebrow,description);
  const actions=document.createElement('div');actions.className='admin-v52-context-actions';
  const publicLink=document.createElement('a');publicLink.className='admin-v52-public-link';publicLink.href=safePublicTarget(tab.dataset.publicTarget);publicLink.target='_blank';publicLink.rel='noopener noreferrer';publicLink.textContent=tab.dataset.publicTarget==='all'?'View website ↗':'View public section ↗';
  publicLink.setAttribute('aria-label',`Open public website for ${label} in a new tab`);
  actions.append(publicLink);toolbar.append(title,actions);panel.prepend(toolbar);
 }
 const activeLabel=()=>tabs.find(tab=>tab.getAttribute('aria-selected')==='true')?.querySelector('.tab-label')?.textContent?.trim()||'Dashboard';
 const updateTitle=()=>{const name=activeLabel();document.title=`${name} · Portfolio Studio`;};
 const observer=new MutationObserver(updateTitle);
 for(const tab of tabs)observer.observe(tab,{attributes:true,attributeFilter:['aria-selected']});
 updateTitle();
})();
/* V52.3: accessible guided editor navigation; all original fields remain mounted. */
(()=>{
 'use strict';
 const init=()=>{
  const form=document.getElementById('projectForm');if(!form)return;
  const buttons=[...form.querySelectorAll('[data-project-step]')];
  const sections=[...form.querySelectorAll('.project-editor-section')];
  const go=key=>{
   const target=document.getElementById('projectSection_'+key);if(!target)return;
   sections.forEach(section=>{section.hidden=section!==target;});
   buttons.forEach(button=>{const active=button.dataset.projectStep===key;button.classList.toggle('is-active',active);button.setAttribute('aria-current',active?'step':'false');});
   target.scrollIntoView({behavior:'auto',block:'start'});
  };
  buttons.forEach(button=>button.addEventListener('click',()=>go(button.dataset.projectStep)));
  // Keep all sections available for existing validators and public preview generation.
  const invalid=e=>{const section=e.target.closest('.project-editor-section');if(section)go(section.id.replace('projectSection_',''));};
  form.addEventListener('invalid',invalid,true);
  // Hidden steps remain mounted and are included when saving. Invalid fields
  // reveal their own step through the invalid listener above.
  form.addEventListener('reset',()=>queueMicrotask(()=>go('overview')));
  window.addEventListener('portfolio-project-editor-reset',()=>go('overview'));
  // Default to overview; AI upload remains visible above the steps.
  go('overview');
  // Restore the last editor step after the step navigation is initialized.
  {
   const saved=(()=>{try{return sessionStorage.getItem('portfolio-studio-project-step')}catch(_){return null}})();
   if (saved && buttons.some(button=>button.dataset.projectStep===saved)) go(saved);
  }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
