(() => {
 'use strict';
 const api='https://hotysnqorkqbiconjskl.supabase.co';
 const key='sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
 const params=new URLSearchParams(location.search);
 const id=params.get('id')||'';
 const $=q=>document.getElementById(q);
 const readURL=path=>api+'/storage/v1/object/public/portfolio-media/'+String(path).split('/').map(encodeURIComponent).join('/');
 function hrefExternal(value){try{const url=new URL(value,location.href);return url.protocol==='https:'?url.href:null}catch(_){return null}}
 function clarify(text){return String(text||'').replace(/\breal-time\s+/gi,'').replace(/\blive shipment mapping\b/gi,'shipment mapping').replace(/\blive completion-rate\b/gi,'completion-rate')}
 function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
 function toggleNotFound(message){$('caseLoading').hidden=true;$('caseNotFound').hidden=false; if(message) $('caseNotFound').querySelector('p').textContent=message}
 async function loadData(){
  let published=null;
  try{const response=await fetch(api+'/rest/v1/portfolio_projects?is_published=eq.true&select=*&order=sort_order.asc,created_at.asc',{headers:{apikey:key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(9000)});if(response.ok){const data=await response.json();if(Array.isArray(data))published=data}}catch(_){/* fallback shown */}
  return {projects:published||[],remoteAvailable:published!==null};
 }
 function safeImage(container,p){container.replaceChildren();if(p.cover_path){const image=new Image();image.alt=p.title+' — project preview';image.decoding='async';image.loading='eager';image.fetchPriority='high';image.onerror=()=>{image.remove();container.append(create('div','case-media-fallback','DATA / INSIGHT'))};image.src=readURL(p.cover_path);container.append(image)}else container.append(create('div','case-media-fallback','DATA / INSIGHT'))}
 function showDetails(p,projects){
  document.title=p.title+' | Case study · '+(window.PortfolioPageIdentity?.currentName?.()||'Portfolio');
  const canonical=document.querySelector('link[rel=canonical]');
  if(canonical) canonical.href='https://idjoshportfolio.vercel.app/case-study.html?id='+encodeURIComponent(String(p.id));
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
  const facts = $('caseFactsList');
  facts.replaceChildren();
  const narrative = String(p.description || '');
  const sourceEvidence = /\b(synthetic|fictional|sample|simulated|mock)\b/i.test(narrative + ' ' + (p.summary || ''));
  const provenance = sourceEvidence
    ? 'The published project description identifies sample, synthetic or fictional data; see the narrative for context.'
    : 'The published record does not identify a verified source. This should not be interpreted as live client data.';
  const items = [
    ['Problem / context', p.summary || 'Not separately documented.'],
    ['Objective', 'Not separately specified in the published project record.'],
    ['My role', 'The detailed responsibilities are not separately documented.'],
    ['Data / source', provenance],
    ['Tools', Array.isArray(p.tools) && p.tools.length ? p.tools.join(' · ') : 'Not specified.'],
    ['Approach', narrative.trim() ? 'See the published methodology and project narrative below.' : 'Not separately documented.'],
    ['Findings / results', 'See the project narrative for documented observations. Independently verified business outcomes have not been provided.'],
    ['Limitations', 'Source provenance and production deployment have not been independently verified.']
  ];
  for (const [term, value] of items) {
    const item = create('div', 'case-fact');
    item.append(create('dt', '', term), create('dd', '', value));
    facts.append(item);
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
  if(story){story.split(/\n\s*\n/).filter(Boolean).forEach(part=>description.append(create('p','',clarify(part.trim()))))}
  else description.append(create('div','case-empty','A detailed project narrative has not yet been published. The available project overview and supporting links are shown here.'));
  for(const [name,title] of [['challenge','Challenge'],['approach','Approach'],['outcome','Outcome']]){
   if(p[name]){description.append(create('h3','',title));description.append(create('p','',clarify(p[name])))}
  }
  const links=$('caseLinks');links.replaceChildren();
  const actions=[[p.report_path?readURL(p.report_path):'', 'View report ↗'],[p.external_url||'', 'View live project ↗']];
  actions.forEach(([url,label])=>{const dest=hrefExternal(url);if(!dest)return;const link=create('a','case-action case-action-outline',label);link.href=dest;link.target='_blank';link.rel='noopener noreferrer';links.append(link)});
  if(!links.children.length)links.append(create('p','case-empty','Report or live demo links have not been added to this project.'));
  safeImage($('caseHeroMedia'),p);
  const other=projects.filter(q=>q.id!==p.id).slice(0,3);const list=$('caseRelatedList');list.replaceChildren();list.className='case-related-list';
  other.forEach((q,index)=>{const card=create('a');card.href='case-study.html?id='+encodeURIComponent(String(q.id));card.append(create('span','',String(index+1).padStart(2,'0')+' / '+(q.category||'PROJECT').toUpperCase()),create('strong','',q.title),create('span','','OPEN CASE STUDY ↗'));list.append(card)});
  $('caseRelated').hidden=!other.length;
  $('caseDetail').hidden=false;$('caseLoading').hidden=true;
 }
 // The monogram is styled through shared palette tokens; no redundant image swapping.
 window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;if(max>0)$('caseProgress').style.width=Math.min(100,scrollY/max*100)+'%'},{passive:true});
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
