/* Owner overview uses existing authenticated data; it never calls or alters the API. */
(() => {
 'use strict';
 function init(){
  const root=document.getElementById('adminPanel');
  if(!root)return;
  // Delegate to the existing tab controller, preserving save/edit/auth behavior.
  root.addEventListener('click',event=>{
    const btn=event.target.closest('[data-admin-go]');if(!btn||!root.contains(btn))return;
    const tab=root.querySelector(`#adminTabList [data-tab="${btn.dataset.adminGo}"]`);
    tab?.click();
    // Give the newly selected panel a sensible keyboard focus target.
    const heading=root.querySelector(`#panel-${btn.dataset.adminGo} h2`);
    if(heading){ heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
  });
  const totals={all:document.getElementById('overviewAllProjects'),published:document.getElementById('overviewPublishedProjects'),draft:document.getElementById('overviewDraftProjects')};
  const recent=document.getElementById('overviewRecentProjects');
  function renderOverview(event){
   const items=Array.isArray(event.detail?.projects)?event.detail.projects:[];
   if(totals.all)totals.all.textContent=items.length.toLocaleString();
   const published=items.filter(item=>item.is_published).length;
   if(totals.published)totals.published.textContent=published.toLocaleString();
   if(totals.draft)totals.draft.textContent=(items.length-published).toLocaleString();
   if(!recent)return;
   recent.replaceChildren();
   if(!items.length){recent.textContent='No projects yet. Add one to start your portfolio library.';return;}
   const sorted=[...items].sort((a,b)=>{
    const x=Date.parse(a.updated_at||a.created_at||0)||0;
    const y=Date.parse(b.updated_at||b.created_at||0)||0;
    return y-x;
   });
   sorted.slice(0,4).forEach(item=>{
    const row=document.createElement('div');row.className='admin-recent-project';
    const title=document.createElement('strong');title.textContent=item.title||'Untitled project';
    const status=document.createElement('span');status.textContent=item.is_published?'Published':'Draft';
    row.append(title,status);recent.append(row);
   });
  }
  window.addEventListener('portfolio-projects-updated',renderOverview);
  if(Array.isArray(window.portfolioProjectsSnapshot)) renderOverview({detail:{projects:window.portfolioProjectsSnapshot}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
