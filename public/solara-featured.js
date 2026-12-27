(() => {
  'use strict';
  const list = document.getElementById('solaraRunwayList');
  const grid = document.getElementById('publicProjectsGrid');
  if (!list || !grid) return;
  const activeLabel = document.getElementById('solaraActiveNumber');
  const totalLabel = document.getElementById('solaraProjectTotal');
  const progress = document.getElementById('solaraRailProgress');
  const sourceURL = 'https://hotysnqorkqbiconjskl.supabase.co/storage/v1/object/public/portfolio-media/';
  const pathURL = (path) => window.PortfolioCloudMedia?.resolve(path) || sourceURL + String(path).split('/').map(encodeURIComponent).join('/');
  let observer;
  let activeProjects = [];
  let lastSignature = "";
  const pad = i => String(i + 1).padStart(2,'0');
  function fromStatic() {
    return Array.from(grid.querySelectorAll('.project')).map(card => ({
      id:card.dataset.projectId || card.dataset.liveProjectId,
      title:card.querySelector('.project-body h3')?.textContent?.trim() || '',
      summary:card.querySelector('.project-body>p')?.textContent?.trim() || '',
      category:card.dataset.category || 'Project',
      tools:card.querySelector('.project-tools')?.textContent?.split('•').map(s=>s.trim()).filter(Boolean) || []
    })).filter(p=>p.id && p.title);
  }
  const select = p => [...new Map(p.filter(q=>q?.id && q?.title).map(q=>[String(q.id),q])).values()].slice(0,4);
  function setActive(index) {
    if (activeLabel) activeLabel.textContent=pad(index);
    Array.from(progress?.querySelectorAll('a')||[]).forEach((a,i)=>{
      if (i===index) a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
    });
  }
  function render(projects) {
    const selected=select(projects);
    if (!selected.length) return;
    const signature = JSON.stringify(selected.map(p => [p.id,p.title,p.category,p.summary,p.cover_path,p.tools]));
    if (signature === lastSignature) return;
    lastSignature = signature;
    activeProjects=selected;
    observer?.disconnect();
    list.replaceChildren();progress?.replaceChildren();
    if(totalLabel)totalLabel.textContent=pad(selected.length-1);
    selected.forEach((p,i)=>{
      const a=document.createElement('a');a.className='solara-feature';a.href='case-study.html?id='+encodeURIComponent(String(p.id));
      a.id='featured-case-'+(i+1);a.dataset.caseId=String(p.id);
      a.setAttribute('aria-label','Read full case study: '+p.title);
      const imageShell=document.createElement('div');imageShell.className='solara-feature-picture';
      if(p.cover_path){const img=new Image();img.loading=i===0?'eager':'lazy';img.decoding='async';img.alt='';if(window.PortfolioResponsiveMedia)window.PortfolioResponsiveMedia.set(img,pathURL(p.cover_path));else img.src=pathURL(p.cover_path);img.onerror=()=>{img.remove();const fallback=document.createElement('span');fallback.className='solara-image-fallback';fallback.textContent=p.title;imageShell.append(fallback)};imageShell.append(img)}
      else{const placeholder=document.createElement('span');placeholder.className='solara-image-fallback';placeholder.textContent=p.title;imageShell.append(placeholder)}
      const content=document.createElement('div');content.className='solara-feature-content';
      const num=document.createElement('span');num.className='solara-feature-index';num.textContent=pad(i)+' / '+pad(selected.length-1);
      const category=document.createElement('div');category.className='solara-feature-topline';
      const cat=document.createElement('span');cat.textContent=p.category||'Project';const tech=document.createElement('span');tech.textContent=(Array.isArray(p.tools)?p.tools:[]).slice(0,2).join(' · ');category.append(cat,tech);
      const heading=document.createElement('h4');heading.textContent=p.title;
      const para=document.createElement('p');para.textContent=p.summary||p.description||'Explore this project and its details.';
      const cta=document.createElement('span');cta.className='solara-feature-cta';cta.textContent='Explore full case study';const arrow=document.createElement('span');arrow.className='solara-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');cta.append(arrow);
      content.append(num,category,heading,para,cta);a.append(imageShell,content);list.append(a);
      if(progress){const tick=document.createElement('a');tick.href='#featured-case-'+(i+1);tick.setAttribute('aria-label','Jump to featured project '+(i+1)+': '+p.title);progress.append(tick)}
    });
    if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
      if(visible.length) setActive(Array.from(list.children).indexOf(visible[0].target));
      entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('solara-visible')});
    },{rootMargin:'-18% 0px -25% 0px',threshold:[0,.15,.3,.6]});
    list.querySelectorAll('.solara-feature').forEach(el=>observer.observe(el));}
    setActive(0);
  }
  window.portfolioSolaraRunway={render};
  window.addEventListener('portfolio-projects-loaded',event=>{if(Array.isArray(event.detail?.projects))render(event.detail.projects)});
  // Immediate fallback is fully navigable even when published project API is unavailable.
  const fallback=fromStatic();
  fallback.forEach(p=>{const card=grid.querySelector('[data-project-id="'+p.id+'"]');if(!card)return;
    const cover=card.querySelector('.project-cover');
    if(cover && !cover.querySelector('.solara-cover-link')){const link=document.createElement('a');link.className='solara-cover-link';link.href='case-study.html?id='+encodeURIComponent(p.id);link.setAttribute('aria-label','Read full case study: '+p.title);cover.append(link)}
    const actions=card.querySelector('.project-actions');if(actions && !actions.querySelector('.solara-case-link')){const link=document.createElement('a');link.className='project-btn primary solara-case-link';link.href='case-study.html?id='+encodeURIComponent(p.id);link.textContent='View case study ↗';actions.prepend(link)}
  });
  render(fallback);
  grid.querySelectorAll('.project').forEach(card=>{
    const title=card.querySelector('.project-body h3');
    const id=card.dataset.projectId||card.dataset.liveProjectId;
    if (!title || !id || title.querySelector('.solara-title-link')) return;
    const link=document.createElement('a');link.className='solara-title-link';link.href='case-study.html?id='+encodeURIComponent(id);
    link.textContent=title.textContent.trim();title.replaceChildren(link);
  });
})();
