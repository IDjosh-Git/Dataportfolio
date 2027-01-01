/* Shared portfolio discovery: shortcuts, category links and verified public search. */
(() => {
 'use strict';
 const button=document.getElementById('wineQuickNav');
 if(!button||document.getElementById('wineCommand'))return;
 const shapes={home:'M3 10l9-7 9 7v10H3zM9 20v-8h6v8',profile:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 8 0 0 1 16 0',projects:'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',certifications:'M18 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0M8 14l-2 8 6-3 6 3-2-8',videos:'M3 5h18v14H3zM10 9l5 3-5 3z',questions:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 4h.01',contact:'M3 5h18v14H3zM3 6l9 7 9-7',dashboard:'M3 3h7v10H3zM14 3h7v6h-7zM3 17h7v4H3zM14 13h7v8h-7z',analysis:'M4 20V12m6 8V4m6 16v-8m4 8v-5M2 21h20',report:'M14 2H5v20h14V8zM14 2v6h5M8 13h8M8 17h7',tools:'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',ai:'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',filter:'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6',close:'M6 6l12 12M18 6 6 18',search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0M16 16l5 5',arrow:'M7 17 17 7M7 7h10v10'};
 const icon=(name,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(shapes[name]||shapes.projects)+'"/></svg>';
 const sections=[['home','Home','Introduction and featured work','/'],['profile','Profile','Background, services and skills','/profile.html'],['projects','Projects','Case studies and dashboards','/projects.html'],['certifications','Certifications','Professional qualifications','/certifications.html'],['videos','Videos','Analytics tutorials and YouTube','/videos.html'],['questions','FAQ','Frequently asked questions','/questions.html'],['contact','Contact','Get in touch','/contact.html']].map(([icon,label,hint,url])=>({icon,label,hint,url}));
 const categories=[['dashboard','Dashboards','Interactive business intelligence'],['analysis','Data analysis','Insights and analytical work'],['report','Reports','Research and reporting']].map(([icon,label,hint])=>({icon,label,hint,url:'/projects.html?category='+icon}));
 const extras=[{icon:'tools',label:'Tools & skills',hint:'Technologies and capabilities',url:'/profile.html#capabilities'},{icon:'ai',label:'Portfolio assistant',hint:'Ask about published work',url:'/#ai'}];
 const panel=document.createElement('div');panel.id='wineCommand';panel.className='wine-command';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','wineCommandTitle');
 panel.innerHTML='<div class="wine-command-box discovery-panel"><div class="discovery-heading"><div class="discovery-heading-icon">'+icon('filter',24)+'</div><div><span class="discovery-eyebrow">PORTFOLIO DISCOVERY</span><h2 id="wineCommandTitle">Explore portfolio</h2><p>Find a section, project or technology.</p></div><button type="button" id="wineCommandClose" class="wine-command-close" aria-label="Close quick navigation">'+icon('close')+'</button></div><div class="discovery-search">'+icon('search')+'<input id="wineCommandInput" type="search" autocomplete="off" aria-label="Search website sections and projects" placeholder="Search projects, sections or tools…" role="combobox" aria-autocomplete="list" aria-controls="wineCommandList" aria-expanded="true"><button id="wineCommandClear" type="button" aria-label="Clear discovery search" hidden>'+icon('close',16)+'</button></div><div id="wineCommandList" class="wine-command-list" role="listbox" aria-label="Matching portfolio destinations"></div><p id="wineCommandStatus" class="discovery-status" role="status" aria-live="polite"></p><div class="wine-command-foot"><span>Find published work in one place</span><span class="discovery-keyboard">↑ ↓ Navigate · Enter Open · Esc Close</span></div></div>';
 document.body.appendChild(panel);
 const input=panel.querySelector('#wineCommandInput'),list=panel.querySelector('#wineCommandList'),clear=panel.querySelector('#wineCommandClear'),status=panel.querySelector('#wineCommandStatus');
 let lastFocus=null,activeIndex=0,results=[],projects=[],loading=false,failed=false,request=null;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=s=>String(s??'').trim().toLocaleLowerCase();
 const toolsOf=p=>Array.isArray(p.tools)?p.tools.filter(t=>typeof t==='string'&&t.trim()).map(t=>t.trim()):[];
 function setGlyph(open){const svg=button.querySelector('svg');if(svg){svg.innerHTML='<path d="'+shapes[open?'close':'filter']+'"/>';svg.setAttribute('viewBox','0 0 24 24');}button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Close portfolio discovery':'Explore portfolio filters');button.title=open?'Close portfolio discovery':'Explore portfolio (Ctrl+K or ⌘K)';}
 function collect(rows){projects=Array.isArray(rows)?rows.filter(p=>p&&p.is_published===true&&p.id&&p.title):[];}
 async function loadProjects(){
  if(Array.isArray(window.portfolioPublishedProjects)){collect(window.portfolioPublishedProjects);redraw();return;}
  if(request)return;const controller=new AbortController();request=controller;loading=true;failed=false;redraw();
  const timer=setTimeout(()=>controller.abort(),8000);
  try{const response=await fetch('https://hotysnqorkqbiconjskl.supabase.co/rest/v1/portfolio_projects?is_published=eq.true&select=id,title,category,tools,summary,is_published&order=created_at.desc',{headers:{apikey:'sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GHlURXmP',Accept:'application/json'},cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Project search unavailable');const rows=await response.json();if(!Array.isArray(rows))throw Error('Invalid public projects');if(request===controller)collect(rows);}
  catch(_){if(request===controller){failed=true;projects=[];}}
  finally{clearTimeout(timer);if(request===controller){request=null;loading=false;if(!panel.hidden)redraw();}}
 }
 function redraw(){
  const query=norm(input.value),match=item=>!query||query.split(/\s+/).every(word=>norm(item.label+' '+item.hint+' '+(item.keywords||'')).includes(word));
  const tools=[...new Map(projects.flatMap(toolsOf).map(t=>[norm(t),t])).values()].sort((a,b)=>a.localeCompare(b));
  const technology=tools.filter(t=>!query||norm(t).includes(query)).slice(0,query?16:8).map(t=>({label:t,hint:'Projects using this technology',url:'/projects.html?tool='+encodeURIComponent(t),icon:'tools'}));
  const work=projects.map(p=>({label:String(p.title),hint:toolsOf(p).slice(0,3).join(' · ')||String(p.category||'Project'),keywords:String(p.summary||'')+' '+String(p.category||''),url:'/case-study.html?id='+encodeURIComponent(p.id),icon:['dashboard','analysis','report'].includes(p.category)?p.category:'projects'})).filter(match).slice(0,query?18:6);
  const groups=[['Quick navigation',sections.filter(match)],['Explore by category',categories.filter(match)],['More ways to explore',extras.filter(match)],['Technologies',technology],['Published projects',work]];
  results=groups.flatMap(g=>g[1]);activeIndex=Math.max(0,Math.min(activeIndex,results.length-1));let offset=0;
  list.innerHTML=groups.filter(g=>g[1].length).map(([label,items])=>'<section class="discovery-group" role="group" aria-label="'+esc(label)+'"><h3>'+esc(label)+'</h3><div class="discovery-grid">'+items.map(item=>{const i=offset++;return '<button type="button" class="wine-command-item" id="wine-item-'+i+'" role="option" aria-selected="'+(i===activeIndex)+'" data-active="'+(i===activeIndex)+'" data-index="'+i+'"><span class="wine-command-icon">'+icon(item.icon)+'</span><span class="discovery-item-copy"><strong>'+esc(item.label)+'</strong><small>'+esc(item.hint)+'</small></span><span class="wine-command-arrow">'+icon('arrow',14)+'</span></button>';}).join('')+'</div></section>').join('')||'<div class="wine-command-empty">No matching results. Try a project title, technology or section.</div>';
  clear.hidden=!input.value;if(results.length)input.setAttribute('aria-activedescendant','wine-item-'+activeIndex);else input.removeAttribute('aria-activedescendant');
  status.textContent=loading?'Loading published projects…':failed?'Project search is unavailable. Navigation and category shortcuts still work.':query?results.length+' matching destinations':'Browse sections, categories and published work.';
 }
 function highlight(){list.querySelectorAll('.wine-command-item').forEach((el,i)=>{el.dataset.active=String(i===activeIndex);el.setAttribute('aria-selected',String(i===activeIndex));});input.setAttribute('aria-activedescendant','wine-item-'+activeIndex);document.getElementById('wine-item-'+activeIndex)?.scrollIntoView({block:'nearest'});}
 function show(){if(!panel.hidden){hide();return;}const menu=document.getElementById('menuBtn');if(menu?.getAttribute('aria-expanded')==='true')menu.click();lastFocus=document.activeElement;panel.hidden=false;document.body.classList.add('wine-dialog-open');setGlyph(true);input.value='';activeIndex=0;projects=[];failed=false;redraw();input.focus({preventScroll:true});loadProjects();}
 function hide(){if(panel.hidden)return;panel.hidden=true;document.body.classList.remove('wine-dialog-open');setGlyph(false);if(request){const old=request;request=null;loading=false;old.abort();}const target=lastFocus?.getClientRects?.().length?lastFocus:button.getClientRects().length?button:document.getElementById('menuBtn');target?.focus?.({preventScroll:true});}
 function go(index){const item=results[index];if(!item)return;hide();location.assign(item.url);}
 setGlyph(false);button.addEventListener('click',show);panel.querySelector('#wineCommandClose').addEventListener('click',hide);clear.addEventListener('click',()=>{input.value='';activeIndex=0;redraw();input.focus();});
 panel.addEventListener('click',e=>{if(e.target===panel){hide();return;}const item=e.target.closest?.('.wine-command-item');if(item)go(Number(item.dataset.index));});
 input.addEventListener('input',()=>{activeIndex=0;redraw();});
 window.addEventListener('portfolio-projects-loaded',e=>{if(!panel.hidden){collect(e.detail?.projects);redraw();}});
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();panel.hidden?show():hide();return;}
  if(panel.hidden)return;
  if(e.key==='Escape'){e.preventDefault();hide();return;}
  if(e.key==='Tab'){const nodes=[...panel.querySelectorAll('input,button:not([hidden]):not([disabled])')].filter(el=>el.getClientRects().length);if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0]?.focus();}return;}
  if(document.activeElement===input&&['ArrowDown','ArrowUp'].includes(e.key)&&results.length){e.preventDefault();activeIndex=(activeIndex+(e.key==='ArrowDown'?1:-1)+results.length)%results.length;highlight();}
  if(e.key==='Enter'&&results.length&&document.activeElement===input){e.preventDefault();go(activeIndex);}
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)hide();});
  // The active section is owned by viewport-navigation-v9.js. Its dominant
  // visible-region tracker replaces the previous sticky-header threshold.
  // Contact email is read from the live link, so changes in the owner dashboard are respected.
  const copy=document.getElementById('copyPortfolioEmail');
  if(copy){const toast=document.createElement('div');toast.className='wine-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);let timeout;
    function announce(message){toast.textContent=message;toast.dataset.visible='true';clearTimeout(timeout);timeout=setTimeout(()=>{toast.dataset.visible='false'},2700)}
    copy.addEventListener('click',async()=>{const link=document.querySelector('#profileEmail a[href^="mailto:"]')||document.querySelector('a[data-profile-link="email"][href^="mailto:"]');const email=link?.getAttribute('href')?.slice(7).split('?')[0];if(!email){announce('Contact email is not available yet.');return}
      try{await navigator.clipboard.writeText(decodeURIComponent(email));announce('Email address copied to clipboard.')}catch(_){announce('Copy unavailable. Use the email button beside it.')}})
  }
})();
