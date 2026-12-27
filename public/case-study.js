(() => {
 'use strict';
 const api='https://hotysnqorkqbiconjskl.supabase.co';
 const key='sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
 const params=new URLSearchParams(location.search);
 const id=params.get('id')||'';
 const adminPreview=params.get('admin_preview')==='1';
 const $=q=>document.getElementById(q);
 const readURL=path=>api+'/storage/v1/object/public/portfolio-media/'+String(path).split('/').map(encodeURIComponent).join('/');
 let caseNavEntries=[];
 let caseNavFrame=0;
 function updateCaseLocation(){
  caseNavFrame=0;
  if($('caseDetail').hidden||!caseNavEntries.length)return;
  let active=caseNavEntries[0].link;
  for(const {link,section} of caseNavEntries){
   const offset=parseFloat(getComputedStyle(section).scrollMarginTop)||0;
   if(section.getBoundingClientRect().top<=offset+16)active=link;
  }
  for(const {link} of caseNavEntries){
   if(link===active)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  }
 }
 function scheduleCaseLocation(){
  if(!caseNavFrame)caseNavFrame=requestAnimationFrame(updateCaseLocation);
 }
 window.addEventListener('scroll',scheduleCaseLocation,{passive:true});
 window.addEventListener('resize',scheduleCaseLocation);
 function hrefExternal(value){if(typeof value!=='string'||!value.trim())return null;try{const url=new URL(value,location.href);return url.protocol==='https:'?url.href:null}catch(_){return null}}
 function clarify(text){return String(text||'').replace(/\breal-time\s+/gi,'').replace(/\blive shipment mapping\b/gi,'shipment mapping').replace(/\blive completion-rate\b/gi,'completion-rate')}
 function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
 function toggleNotFound(message){$('caseLoading').hidden=true;$('caseNotFound').hidden=false; if(message) $('caseNotFound').querySelector('p').textContent=message}
 async function loadData(){
  let published=null;
  try{const response=await fetch(api+'/rest/v1/portfolio_projects?is_published=eq.true&select=*&order=sort_order.asc,created_at.asc',{headers:{apikey:key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(9000)});if(response.ok){const data=await response.json();if(Array.isArray(data))published=data}}catch(_){/* fallback shown */}
  return {projects:published||[],remoteAvailable:published!==null};
 }
 function safeImage(container, project) {
  const preview = adminPreview && /^data:image\/(?:png|jpeg|webp);base64,/.test(project.preview_cover_data_url || '');
  const src = preview ? project.preview_cover_data_url : (project.cover_path ? readURL(project.cover_path) : '');
  container.replaceChildren();
  container.hidden = !src;
  if (!src) return;
  const image = new Image();
  image.alt = project.title + ' — project preview';
  image.decoding = 'async';
  image.loading = 'eager';
  image.fetchPriority = 'high';
  image.onerror = () => {
   if (image.parentNode !== container) return;
   image.remove();
   container.hidden = true;
  };
  container.append(image);
  if (!adminPreview && project.cover_path) {const full=create('a','case-original-image','Open full-resolution dashboard ↗');full.href=src;full.target='_blank';full.rel='noopener noreferrer';container.append(full);}
  if (!adminPreview && window.PortfolioResponsiveMedia) window.PortfolioResponsiveMedia.set(image, src, {widths:[640,960,1440],sizes:'(max-width: 760px) 94vw, 1000px'}); else image.src = src;
 }
 function showDetails(p,projects){
  document.title=p.title+' | Case study · '+(window.PortfolioPageIdentity?.currentName?.()||'Portfolio');
  const canonical=document.querySelector('link[rel=canonical]');
  if(canonical) {if(adminPreview) canonical.remove();else canonical.href='https://idjoshportfolio.vercel.app/case-study.html?id='+encodeURIComponent(String(p.id));}
  if (!adminPreview) {
    const description = String(p.summary || p.description || 'Project details and methodology.').replace(/\s+/g,' ').trim().slice(0,160);
    for (const [selector,content] of [['meta[name="description"]',description],['meta[property="og:title"]',String(p.title)],['meta[property="og:description"]',description]]) {
      let meta=document.querySelector(selector);
      if (!meta) {meta=document.createElement('meta');const property=selector.includes('property=');meta.setAttribute(property?'property':'name',selector.match(/"([^"]+)"/)[1]);document.head.append(meta);}
      meta.content=content;
    }
  }
  $('caseTitle').textContent=p.title;
  $('caseCategory').textContent=(p.category||'Analytics project').toUpperCase();
  $('caseSummary').textContent=clarify(p.summary||p.description||'Project details and methodology.');
  $('caseOverviewText').textContent=clarify(p.summary||'This project forms part of the published analytics portfolio.');
  $('caseProjectDate').textContent=p.project_date?String(p.project_date):'PORTFOLIO CASE STUDY';
  // Aggregate star ratings are calculated from approved visitor submissions,
  // never from owner-entered legacy counts or scores.
  // The approved-review controller manages the aggregate rating asynchronously.
  const review = p.client_review && typeof p.client_review === 'object' ? p.client_review : null;
  const verified = review?.verified === true && String(review.name || '').trim() && String(review.quote || '').trim();
  $('caseTestimonial').hidden = !verified;
  $('caseReviewCard').hidden = !verified;
  $('caseReviewEmpty').hidden = Boolean(verified);
  if (verified) {
    const name = String(review.name).trim();
    $('caseReviewText').textContent = String(review.quote).trim();
    $('caseReviewAuthor').textContent = name;
    $('caseReviewAttribution').textContent = [review.role, review.company].filter(Boolean).join(' · ') || 'Client testimonial — publication permission confirmed';
    $('caseReviewAvatar').textContent = name.charAt(0).toUpperCase();
  }
  const fields = window.PortfolioCaseStudyFields.fromProject(p);
  const facts = $('caseFactsList');
  facts.replaceChildren();
  const factsData = [
    ['Category',p.category],
    ['Date',p.project_date],
    ['My contribution',fields.role],
    ['Data / provenance',fields.data_sources],
    ['Tools',Array.isArray(p.tools) && p.tools.length ? p.tools.join(' · ') : '']
  ].filter(([,value]) => String(value || '').trim());
  for(const [term, value] of factsData){const item=create('div','case-fact');item.append(create('dt','',term),create('dd','',String(value)));facts.append(item)}
  $('caseFacts').hidden = factsData.length===0;
  function fillText(id, value) {
    const el=$(id);el.replaceChildren();
    const content=String(value||'').trim();
    if(!content) return false;
    content.split(/\n\s*\n/).filter(Boolean).forEach(part=>el.append(create('p','',clarify(part.trim()))));
    return true;
  }
  const problem=fillText('caseProblemText',fields.problem || p.challenge);
  const objectives=fillText('caseObjectivesText',fields.objectives);
  $('caseObjectivesWrap').hidden=!objectives;
  $('caseProblem').hidden=!(problem||objectives);
  const approach=fillText('caseApproachText',fields.approach || p.approach);
  const role=fillText('caseRoleText',fields.role);
  const data=fillText('caseDataText',fields.data_sources);
  $('caseRoleWrap').hidden=!role;
  $('caseDataWrap').hidden=!data;
  $('caseApproach').hidden=!(approach||role||data);
  $('caseSolution').hidden=!fillText('caseSolutionText',fields.solution);
  $('caseImpact').hidden=!fillText('caseImpactText',window.PortfolioCaseStudyFields.publicImpact(fields));
  const evidenceNotes=fillText('caseEvidenceText',fields.evidence);
  const limitations=fillText('caseLimitationsText',fields.limitations);
  const learnings=fillText('caseLearningsText',fields.learnings);
  $('caseLimitationsWrap').hidden=!limitations;
  $('caseLearningsWrap').hidden=!learnings;
  $('caseLearnings').hidden=!(limitations||learnings);
  const prompt=typeof p.project_prompt === 'string' ? p.project_prompt.trim() : '';
  $('casePromptSection').hidden = !prompt;
  if(prompt) $('casePromptText').textContent=prompt;
  $('caseCopyPrompt').onclick = async () => {
    try { await navigator.clipboard.writeText(prompt); $('caseCopyStatus').textContent='Copied to clipboard'; }
    catch (_) { $('caseCopyStatus').textContent='Clipboard unavailable. Select the text above to copy.'; }
  };
  const tools=Array.isArray(p.tools)?p.tools:[];
  $('caseToolSummary').textContent=tools.slice(0,3).join(' • ');
  const stack=$('caseTools');stack.replaceChildren();tools.forEach(t=>stack.append(create('span','',t)));
  $('caseStack').hidden=!tools.length;
  const story=String(p.description||'').trim();
  const description=$('caseDescription');description.replaceChildren();
  if(story){window.ProjectNarrativeFormat?.render(description,clarify(story));}
  if(p.outcome && !fields.impact){
    description.append(create('h3','','Project-reported outcome'));
    description.append(create('p','',clarify(p.outcome)));
  }
  $('caseNarrative').hidden=!description.childElementCount;
  const links=$('caseLinks');links.replaceChildren();
  const actions=[[p.report_path?readURL(p.report_path):'', 'View report'],[p.external_url||'', /^https:\/\/app\.powerbi\.com\//i.test(p.external_url || '') ? 'Open Power BI report' : 'Open project site']];
  for (const [url,label] of actions) {
    const href=hrefExternal(url);
    if (!href) continue;
    const link=create('a','case-evidence-link');
    const arrow=create('span','case-evidence-link__arrow','↗');
    arrow.setAttribute('aria-hidden','true');
    link.href=href;
    link.target='_self';
    link.append(create('span','case-evidence-link__label',label),arrow);
    links.append(link);
  }
  $('caseEvidence').hidden=!(evidenceNotes||links.childElementCount);
  const gallery=$('caseMediaGalleryList');gallery.replaceChildren();const previewImages=adminPreview&&Array.isArray(p.preview_gallery_urls)?p.preview_gallery_urls.filter(url=>typeof url==='string'&&url.startsWith('blob:'+location.origin+'/')).slice(0,12):[];for(const url of previewImages){const figure=create('figure'),image=create('img');image.src=url;image.alt='Unsaved PDF page preview';figure.append(image);gallery.append(figure);}const images=previewImages.length?[]:Array.isArray(p.media_gallery)?p.media_gallery.slice(0,24):[];for(const item of images){const path=typeof item==='string'?item:item?.path;if(!path||path.split('/').some(part=>!part||part==='.'||part==='..')||!/^gallery\/[a-zA-Z0-9_./-]+$/.test(path))continue;const figure=create('figure');const image=create('img');image.loading='lazy';image.alt='Project evidence image';const original=readURL(path);if(window.PortfolioResponsiveMedia)window.PortfolioResponsiveMedia.set(image,original,{widths:[640,960,1440],sizes:'(max-width: 760px) 90vw, 900px'});else image.src=original;const full=create('a','case-original-image','Open full-resolution image ↗');full.href=window.PortfolioResponsiveMedia?.staticURL(original)||original;full.target='_blank';full.rel='noopener noreferrer';figure.append(image,full);gallery.append(figure);} $('caseMediaGallery').hidden=!gallery.children.length;
  // Sidebar links match the visible sections: no broken anchors to unpublished material.
  caseNavEntries=[];
  for (const link of $('caseSectionNav').querySelectorAll('a[href^="#"]')) {
    const section=$(link.getAttribute('href').slice(1));
    link.hidden=!section||section.hidden;
    if(link.hidden)link.removeAttribute('aria-current');
    else caseNavEntries.push({link,section});
  }
  for (const link of document.querySelectorAll('[data-case-story-step]')) {
    const section=$(link.getAttribute('href')?.slice(1) || '');
    link.hidden=!section||section.hidden;
  }
  safeImage($('caseHeroMedia'),p);
  const other=projects.filter(q=>q.id!==p.id).slice(0,3);const list=$('caseRelatedList');list.replaceChildren();list.className='case-related-list';
  other.forEach((q,index)=>{const card=create('a');card.href='case-study.html?id='+encodeURIComponent(String(q.id));card.append(create('span','',String(index+1).padStart(2,'0')+' / '+(q.category||'PROJECT').toUpperCase()),create('strong','',q.title),create('span','','OPEN CASE STUDY ↗'));list.append(card)});
  $('caseRelated').hidden=!other.length;
  $('caseDetail').hidden=false;
  scheduleCaseLocation();$('caseLoading').hidden=true;
 }
 // The monogram is styled through shared palette tokens; no redundant image swapping.
 let progressFrame=0;
 const updateProgress=()=>{progressFrame=0;const max=document.documentElement.scrollHeight-innerHeight;if(max>0){const progress=$('caseProgress');if(progress)progress.style.width=Math.min(100,scrollY/max*100)+'%';}};
 const scheduleProgress=()=>{if(!progressFrame)progressFrame=requestAnimationFrame(updateProgress);};
 window.addEventListener('scroll',scheduleProgress,{passive:true});
 window.addEventListener('resize',scheduleProgress,{passive:true});
 scheduleProgress();
 if(adminPreview){
  const noindex=document.createElement('meta');noindex.name='robots';noindex.content='noindex,nofollow,noarchive';document.head.append(noindex);
  if(!window.opener&&window.parent===window){toggleNotFound('Open this preview from your Admin editor.');return;}
  const banner=document.createElement('div');banner.textContent='PRIVATE PREVIEW — NOT PUBLISHED';banner.setAttribute('role','status');banner.style.cssText='position:sticky;top:0;z-index:999;background:#172c3d;color:white;text-align:center;padding:12px;font-weight:700';document.body.prepend(banner);
  window.addEventListener('message',event=>{if(event.origin!==location.origin||(window.opener?event.source!==window.opener:event.source!==window.parent)||event.data?.type!=='portfolio-admin-preview')return;const project=event.data.project;if(!project||typeof project!=='object')return;showDetails(project,[project]);});
  return;
 }
 if(!/^[0-9a-f-]{36}$/i.test(id)){toggleNotFound('This project link is invalid. Return to the portfolio to choose a project.');return}
 async function refreshCase(){
  try {
    const {projects,remoteAvailable}=await loadData();
    if (!remoteAvailable) {toggleNotFound('Could not verify the latest published project. Please try again.');$('caseDetail').hidden=true;return;}
    const project=projects.find(q=>String(q.id)===id);
    if(project){$('caseNotFound').hidden=true;showDetails(project,projects);}
    else {$('caseDetail').hidden=true;toggleNotFound('This project is no longer published. Return to the portfolio to choose another.');}
  } catch(_) {toggleNotFound('Could not load this case study right now. Please try again.');}
}
window.PortfolioCaseStudy=Object.freeze({refresh:refreshCase});
void refreshCase();
})();
