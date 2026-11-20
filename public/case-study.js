(() => {
 'use strict';
 const api='https://hotysnqorkqbiconjskl.supabase.co';
 const key='sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
 const params=new URLSearchParams(location.search);
 const id=params.get('id')||'';
 const adminPreview=params.get('admin_preview')==='1';
 const $=q=>document.getElementById(q);
 const readURL=path=>api+'/storage/v1/object/public/portfolio-media/'+String(path).split('/').map(encodeURIComponent).join('/');
 function hrefExternal(value){if(typeof value!=='string'||!value.trim())return null;try{const url=new URL(value,location.href);return url.protocol==='https:'?url.href:null}catch(_){return null}}
 function clarify(text){return String(text||'').replace(/\breal-time\s+/gi,'').replace(/\blive shipment mapping\b/gi,'shipment mapping').replace(/\blive completion-rate\b/gi,'completion-rate')}
 function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
 const imageDialog=create('dialog','case-image-dialog');imageDialog.setAttribute('aria-label','Project image preview');
 const dialogClose=create('button','case-image-dialog-close','Close image preview');dialogClose.type='button';
 const dialogImage=new Image();dialogImage.decoding='async';
 const dialogCaption=create('p','case-image-dialog-caption');
 imageDialog.append(dialogClose,dialogImage,dialogCaption);document.body.append(imageDialog);
 let imageTrigger=null;
 function closeImageDialog(){if(imageDialog.open)imageDialog.close()}
 function openImageDialog(image,trigger,caption){imageTrigger=trigger;dialogImage.src=image.currentSrc||image.src;dialogImage.alt=image.alt;dialogCaption.textContent=caption||image.alt||'Project image';imageDialog.showModal();dialogClose.focus()}
 dialogClose.addEventListener('click',closeImageDialog);
 imageDialog.addEventListener('click',event=>{if(event.target===imageDialog)closeImageDialog()});
 imageDialog.addEventListener('close',()=>{imageTrigger?.focus();imageTrigger=null;dialogImage.removeAttribute('src');dialogImage.alt='';});
 function toggleNotFound(message){$('caseLoading').hidden=true;$('caseNotFound').hidden=false; if(message) $('caseNotFound').querySelector('p').textContent=message}
 async function loadData(){
  let published=null;
  try{const response=await fetch(api+'/rest/v1/portfolio_projects?is_published=eq.true&select=*&order=sort_order.asc,created_at.asc',{headers:{apikey:key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(9000)});if(response.ok){const data=await response.json();if(Array.isArray(data))published=data}}catch(_){/* fallback shown */}
  return {projects:published||[],remoteAvailable:published!==null};
 }
 function safeImage(container,p){
  container.replaceChildren();
  const fallback=()=>container.append(create('div','case-media-fallback','DATA / INSIGHT'));
  if(!(p.preview_cover_data_url||p.cover_path)){fallback();return}
  const trigger=create('button','case-hero-image');trigger.type='button';trigger.setAttribute('aria-label',`View full-size preview: ${p.title}`);
  const image=new Image();image.alt=p.title+' — project preview';image.decoding='async';image.loading='eager';image.fetchPriority='high';
  trigger.append(image);trigger.addEventListener('click',()=>openImageDialog(image,trigger,`${p.title} · project preview`));
  image.onerror=()=>{trigger.remove();fallback()};
  image.src=(adminPreview&&/^data:image\/(?:png|jpeg|webp);base64,/.test(p.preview_cover_data_url||''))?p.preview_cover_data_url:readURL(p.cover_path);
  container.append(trigger);
 }
 function addGalleryImage(gallery,url,alt,caption,index){
  const figure=create('figure','case-media-figure'),trigger=create('button','case-media-open');trigger.type='button';
  trigger.setAttribute('aria-label',`View project image ${index+1} full size`);
  const image=new Image();image.alt=alt;image.loading='lazy';image.decoding='async';
  trigger.append(image);trigger.addEventListener('click',()=>openImageDialog(image,trigger,caption));
  image.onerror=()=>{trigger.remove();const error=create('span','case-media-error','This project image could not be loaded.');error.setAttribute('role','status');figure.prepend(error)};
  figure.append(trigger,create('figcaption','case-media-caption',caption));gallery.append(figure);image.src=url;
 }
 function showDetails(p,projects){
  document.title=p.title+' | Case study · '+(window.PortfolioPageIdentity?.currentName?.()||'Portfolio');
  const canonical=document.querySelector('link[rel=canonical]');
  if(canonical) {if(adminPreview) canonical.remove();else canonical.href='https://idjoshportfolio.vercel.app/case-study.html?id='+encodeURIComponent(String(p.id));}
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
  const actions=[[p.report_path?readURL(p.report_path):'', 'View report ↗'],[p.external_url||'', 'View project / demo ↗']];
  actions.forEach(([url,label])=>{const dest=hrefExternal(url);if(!dest)return;const link=create('a','case-action case-action-outline',label);link.href=dest;link.target='_blank';link.rel='noopener noreferrer';links.append(link)});
  $('caseEvidence').hidden=!(evidenceNotes||links.childElementCount);
  const gallery=$('caseMediaGalleryList');gallery.replaceChildren();
  const previewImages=adminPreview&&Array.isArray(p.preview_gallery_urls)?p.preview_gallery_urls.filter(url=>typeof url==='string'&&url.startsWith('blob:'+location.origin+'/')).slice(0,12):[];
  previewImages.forEach((url,index)=>addGalleryImage(gallery,url,`PDF page ${index+1} preview`,`PDF page ${String(index+1).padStart(2,'0')}`,index));
  const images=previewImages.length?[]:Array.isArray(p.media_gallery)?p.media_gallery.slice(0,24):[];
  images.forEach((item,index)=>{
   const path=typeof item==='string'?item:item?.path;
   if(!path||path.split('/').some(part=>!part||part==='.'||part==='..')||!/^gallery\/[a-zA-Z0-9_./-]+$/.test(path))return;
   const alt=typeof item==='object'&&typeof item.alt==='string'&&item.alt.trim()?item.alt.trim():`Project evidence image ${index+1}`;
   const caption=typeof item==='object'&&typeof item.caption==='string'&&item.caption.trim()?item.caption.trim():`Project evidence · ${String(index+1).padStart(2,'0')}`;
   addGalleryImage(gallery,readURL(path),alt,caption,index);
  });
  $('caseMediaGallery').hidden=!gallery.children.length;
  // Sidebar links match the visible sections: no broken anchors to unpublished material.
  for (const link of $('caseSectionNav').querySelectorAll('a[href^="#"]')) {
    const section=$(link.getAttribute('href').slice(1));
    link.hidden=!section||section.hidden;
  }
  safeImage($('caseHeroMedia'),p);
  const other=projects.filter(q=>q.id!==p.id).slice(0,3);const list=$('caseRelatedList');list.replaceChildren();list.className='case-related-list';
  other.forEach((q,index)=>{const card=create('a');card.href='case-study.html?id='+encodeURIComponent(String(q.id));card.append(create('span','',String(index+1).padStart(2,'0')+' / '+(q.category||'PROJECT').toUpperCase()),create('strong','',q.title),create('span','','OPEN CASE STUDY ↗'));list.append(card)});
  $('caseRelated').hidden=!other.length;
  $('caseDetail').hidden=false;$('caseLoading').hidden=true;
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
