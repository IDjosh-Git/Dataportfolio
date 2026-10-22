(() => {
 'use strict';
 const api='https://hotysnqorkqbiconjskl.supabase.co';
 const key='sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
 const params=new URLSearchParams(location.search);
 const id=params.get('id')||'';
 const $=q=>document.getElementById(q);
 const readURL=path=>api+'/storage/v1/object/public/portfolio-media/'+String(path).split('/').map(encodeURIComponent).join('/');
 function hrefExternal(value){try{const url=new URL(value,location.href);return ['https:','http:'].includes(url.protocol)?url.href:null}catch(_){return null}}
 function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
 function toggleNotFound(message){$('caseLoading').hidden=true;$('caseNotFound').hidden=false; if(message) $('caseNotFound').querySelector('p').textContent=message}
 async function loadData(){
  let fallback=[];try{const r=await fetch('projects-fallback.json');if(r.ok)fallback=await r.json()}catch(_){/* cached static file unavailable */}
  let published=[];
  try{const response=await fetch(api+'/rest/v1/portfolio_projects?is_published=eq.true&select=*&order=sort_order.asc,created_at.asc',{headers:{apikey:key,Accept:'application/json'}});if(response.ok){const data=await response.json();if(Array.isArray(data))published=data}}catch(_){/* fallback shown */}
  return {projects:published.length?published:fallback,remoteAvailable:published.length>0};
 }
 function safeImage(container,p){container.replaceChildren();if(p.cover_path){const image=new Image();image.alt='';image.decoding='async';image.onload=()=>{};image.onerror=()=>{image.remove();container.append(create('div','case-media-fallback','DATA / INSIGHT'))};image.src=readURL(p.cover_path);container.append(image)}else container.append(create('div','case-media-fallback','DATA / INSIGHT'))}
 function showDetails(p,projects){
  document.title=p.title+' | Case study · Idowu Joshua';
  $('caseTitle').textContent=p.title;
  $('caseCategory').textContent=(p.category||'Analytics project').toUpperCase();
  $('caseSummary').textContent=p.summary||p.description||'Project details and methodology.';
  $('caseOverviewText').textContent=p.summary||'This project forms part of the published analytics portfolio.';
  $('caseProjectDate').textContent=p.project_date?String(p.project_date):'PORTFOLIO CASE STUDY';
  // Ratings and testimonials are shown only when real metadata has been published.
  const score = Number(p.review_rating);
  const count = Number(p.review_count);
  const validRating = p.review_rating !== undefined && p.review_rating !== null && Number.isFinite(score) && score >= 0 && score <= 5 && Number.isInteger(count) && count > 0;
  $('caseProof').hidden = false;
  $('caseRatingStars').replaceChildren();
  $('caseRatingLabel').textContent = 'Not rated yet';
  if (validRating) {
    $('caseRatingStars').replaceChildren();
    for (let i=0;i<5;i++) {
      const star=document.createElementNS('http://www.w3.org/2000/svg','svg');star.setAttribute('viewBox','0 0 24 24');star.setAttribute('width','20');star.setAttribute('height','20');
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M12 2.5 15.1 8.8 22 9.8 17 14.7 18.2 21.6 12 18.3 5.8 21.6 7 14.7 2 9.8 8.9 8.8Z');path.setAttribute('fill',i < Math.round(score) ? 'currentColor' : 'none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.5');star.append(path);$('caseRatingStars').append(star);
    }
    $('caseRatingLabel').textContent = `${score.toFixed(1)} / 5 · ${count} ${count === 1 ? 'review' : 'reviews'}`;
  }
  const review = p.client_review;
  const validReview = review && typeof review === 'object' && typeof review.quote === 'string' && review.quote.trim() && typeof review.name === 'string' && review.name.trim();
  $('caseTestimonial').hidden = false;
  $('caseReviewCard').hidden = !validReview;
  $('caseReviewEmpty').hidden = Boolean(validReview);
  if (validReview) {
    $('caseReviewText').textContent=review.quote.trim();
    $('caseReviewAuthor').textContent=review.name.trim();
    $('caseReviewAttribution').textContent=[review.role,review.company].filter(Boolean).join(' · ');
    $('caseReviewAvatar').textContent=review.name.trim().slice(0,1).toUpperCase();
  }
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
  if(!tools.length)stack.append(create('span','','Data analytics'));
  const description=$('caseDescription');description.replaceChildren();
  const story=String(p.description||'').trim();
  if(story){story.split(/\n\s*\n/).filter(Boolean).forEach(part=>description.append(create('p','',part.trim())))}
  else description.append(create('div','case-empty','A detailed project narrative has not yet been published. The available project overview and supporting links are shown here.'));
  for(const [name,title] of [['challenge','Challenge'],['approach','Approach'],['outcome','Outcome']]){
   if(p[name]){description.append(create('h3','',title));description.append(create('p','',String(p[name])))}
  }
  const links=$('caseLinks');links.replaceChildren();
  const actions=[[p.report_path?readURL(p.report_path):'', 'Open report ↗'],[p.external_url||'', 'View live project ↗']];
  actions.forEach(([url,label])=>{const dest=hrefExternal(url);if(!dest)return;const link=create('a','case-action case-action-outline',label);link.href=dest;link.target='_blank';link.rel='noopener noreferrer';links.append(link)});
  if(!links.children.length)links.append(create('p','case-empty','Report or live demo links have not been added to this project.'));
  safeImage($('caseHeroMedia'),p);
  const other=projects.filter(q=>q.id!==p.id).slice(0,3);const list=$('caseRelatedList');list.replaceChildren();list.className='case-related-list';
  other.forEach((q,index)=>{const card=create('a');card.href='case-study.html?id='+encodeURIComponent(String(q.id));card.append(create('span','',String(index+1).padStart(2,'0')+' / '+(q.category||'PROJECT').toUpperCase()),create('strong','',q.title),create('span','','OPEN CASE STUDY ↗'));list.append(card)});
  $('caseRelated').hidden=!other.length;
  $('caseDetail').hidden=false;$('caseLoading').hidden=true;
 }
 function markTheme(){let palette=document.documentElement.dataset.palette||'wine';$('caseBrandIcon').src='assets/portfolio-mark-'+palette+'.svg'}
 window.addEventListener('portfolio-palette-change',markTheme);
 window.addEventListener('storage',markTheme);
 markTheme();
 window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;if(max>0)$('caseProgress').style.width=Math.min(100,scrollY/max*100)+'%'},{passive:true});
 if(!/^[0-9a-f-]{36}$/i.test(id)){toggleNotFound('This project link is invalid. Return to the portfolio to choose a project.');return}
 loadData().then(({projects})=>{const p=projects.find(q=>String(q.id)===id);if(p)showDetails(p,projects);else toggleNotFound()}).catch(()=>toggleNotFound('Could not load this case study right now. Please return to the portfolio and try again.'));
})();
