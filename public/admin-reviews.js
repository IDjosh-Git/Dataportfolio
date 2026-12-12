(() => {
'use strict';
const byId=id=>document.getElementById(id);
const client=window.supabaseClient;
const owner=window.PORTFOLIO_CONFIG?.ownerEmail?.toLowerCase();
const panel=byId('panel-reviews');if(!client||!panel)return;
const list=byId('reviewAdminList'), message=byId('reviewAdminMessage');
let records=[],projects=[],page=0,hasMore=false,busy=false,requestId=0;
const perPage=20;
function say(value, error=false){message.textContent=value;message.style.color=error?'var(--danger,var(--text))':'';}
function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=String(text);return node;}
const timed=(promise,label)=>window.AdminWorkspace?.withTimeout
 ? window.AdminWorkspace.withTimeout(promise,10000,label)
 : Promise.resolve(promise);
async function authorized(){
 const {data,error}=await timed(client.auth.getUser(),'Owner verification');
 if(error)throw error;
 return data?.user?.email?.toLowerCase()===owner;
}
function describeLoadError(error){
 const code=String(error?.code||'');
 const detail=String(error?.message||'Unknown database error');
 if(code==='42501'||/permission denied/i.test(detail))return 'Review access is denied. Check the authenticated SELECT grant and owner-only RLS policy for project_reviews.';
 if(code==='42P01'||code==='PGRST205'||/not find the table|does not exist/i.test(detail))return 'The project_reviews table is unavailable to the API. Check its schema and Data API exposure.';
 if(/jwt|session|token|401|403/i.test(detail))return 'Your sign-in session has expired or is not authorized. Sign out and sign in again.';
 return detail.slice(0,240);
}
function safeDate(value){const date=new Date(value);return Number.isNaN(date.valueOf())?'':date.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});}
function projectName(id){return projects.find(p=>p.id===id)?.title||'Project';}
let globalStats=null;
const matchSearch=r=>{const q=(byId('reviewSearch')?.value||'').trim().toLocaleLowerCase();return !q||[r.reviewer_name,r.title,r.body,projectName(r.project_id)].some(v=>String(v||'').toLocaleLowerCase().includes(q));};
function drawStats(){const stats=byId('reviewAdminStats');stats.replaceChildren();const count=globalStats?.total??records.length;const rated=globalStats?.avg??(records.length?records.reduce((n,r)=>n+Number(r.rating||0),0)/records.length:null);const pending=globalStats?.pending??records.filter(r=>r.status==='pending').length;
for(const [icon,label,value] of [['▤','Total Reviews',`${count}${!globalStats&&hasMore?'+':''}`],['★','Average Rating',rated===null?'—':`${rated.toFixed(1)} / 5.0`],['◷','Pending Approvals',`${pending}`]]){const card=el('div','review-admin-stat');card.append(el('span','review-admin-stat-icon',icon));const content=el('div','review-admin-stat-copy');content.append(el('span','metric-label',label),el('strong','metric-value',value));card.append(content);stats.append(card);}
const badge=byId('reviewPendingBadge');badge.hidden=!pending;badge.textContent=String(pending);}
function render(){list.replaceChildren();drawStats();const visible=records.filter(matchSearch).filter(r=>byId('reviewStatusFilter').value!=='five'||r.rating===5);if(!visible.length){list.append(el('p','review-admin-empty','No reviews match your current filters.'));return;}
for(const review of visible){const card=el('article','review-admin-card');card.dataset.reviewId=review.id;const head=el('div','review-admin-head');const who=el('div','review-admin-person');const avatar=el('span','review-admin-avatar',String(review.reviewer_name||'V').trim().slice(0,1).toUpperCase());avatar.setAttribute('aria-hidden','true');const identity=el('div','review-admin-identity');identity.append(el('strong','',review.reviewer_name||'Visitor'));const meta=el('div','review-admin-meta');meta.append(el('span','review-admin-project',projectName(review.project_id)),el('time','',safeDate(review.created_at)));identity.append(meta);who.append(avatar,identity);head.append(who,el('span','review-admin-status status-'+review.status,review.status==='rejected'?'Hidden':review.status));card.append(head);
const score=el('div','review-admin-rating');const stars=el('span','review-admin-stars','★'.repeat(review.rating)+'☆'.repeat(5-review.rating));stars.setAttribute('aria-label',`${review.rating} out of 5 stars`);score.append(stars,el('span','review-admin-rating-num',`${review.rating}.0`));card.append(score);if(review.title)card.append(el('h3','review-admin-title',review.title));
const copy=el('p','review-admin-copy',review.body);card.append(copy);if(String(review.body||'').length>210){copy.classList.add('is-clamped');const more=el('button','review-admin-readmore','Read more');more.type='button';more.setAttribute('aria-expanded','false');more.addEventListener('click',()=>{const expanded=copy.classList.toggle('is-clamped')===false;more.textContent=expanded?'Show less':'Read more';more.setAttribute('aria-expanded',String(expanded));});card.append(more);}
const actions=el('div','review-admin-actions');for(const [status,label,style] of [['approved','Approve / Publish','is-primary'],['rejected','Flag / Hide',''],['pending','Move to Pending','']]){if(status===review.status)continue;const button=el('button','review-action '+style,label);button.type='button';button.addEventListener('click',()=>moderate(review,status,button));actions.append(button);}const del=el('button','review-action is-danger','Delete');del.type='button';del.addEventListener('click',()=>deleteReview(review,card));actions.append(del);card.append(actions);list.append(card);}
}
async function loadGlobalStats(){try{const base=client.from('project_reviews');const [{count:total,error:e1},{count:pending,error:e2},{data:ratings,error:e3}]=await Promise.all([base.select('id',{count:'exact',head:true}),client.from('project_reviews').select('id',{count:'exact',head:true}).eq('status','pending'),client.from('project_reviews').select('rating').limit(1000)]);if(e1||e2||e3)throw e1||e2||e3;globalStats={total:total??0,pending:pending??0,avg:ratings?.length?ratings.reduce((n,r)=>n+Number(r.rating||0),0)/ratings.length:null};}catch(_){globalStats=null;}}
async function deleteReview(review,card){if(busy)return;if(!window.confirm(`Permanently delete the review by ${review.reviewer_name||'Visitor'}? This cannot be undone.`))return;if(!await authorized()){say('Your admin session has expired. Sign in again.',true);return;}busy=true;list.querySelectorAll('button').forEach(b=>b.disabled=true);say('Deleting review…');try{const {data,error}=await client.from('project_reviews').delete().eq('id',review.id).select('id');if(error)throw error;if(!data?.some(r=>r.id===review.id))throw Error('Deletion could not be confirmed. Check database permissions.');card.classList.add('is-removing');records=records.filter(r=>r.id!==review.id);window.PortfolioPublishing?.notify('reviews');await loadGlobalStats();render();say('Review permanently deleted.');}catch(error){say('Delete failed: '+(error.message||'Please retry.'),true);list.querySelectorAll('button').forEach(b=>b.disabled=false);}finally{busy=false;}}
async function fetchProjects(){const {data,error}=await client.from('portfolio_projects').select('id,title').order('title');if(error)throw error;projects=data||[];const select=byId('reviewProjectFilter');const current=select.value;select.replaceChildren(new Option('All projects','all'));for(const project of projects)select.add(new Option(project.title||'Untitled',project.id));select.value=[...select.options].some(opt=>opt.value===current)?current:'all';}
async function fetchReviews(reset=true){
 if(busy)return;
 busy=true;
 const id=++requestId;
 if(reset){page=0;records=[];byId('reviewLoadMore').hidden=true;}
 say('Loading reviews…');
 try{
  if(!await authorized())throw new Error('Your session is not the portfolio owner. Sign in with the owner account.');
  let query=client.from('project_reviews')
   .select('id,project_id,reviewer_name,rating,title,body,status,created_at')
   .order('created_at',{ascending:false})
   .range(page*perPage,(page+1)*perPage-1);
  const status=byId('reviewStatusFilter').value;
  const project=byId('reviewProjectFilter').value;
  if(status!=='all'&&status!=='five')query=query.eq('status',status);
  if(status==='five')query=query.eq('rating',5);
  if(project!=='all')query=query.eq('project_id',project);
  const {data,error}=await timed(query,'Review database request');
  if(error)throw error;
  if(id!==requestId)return;
  records=records.concat(data||[]);
  hasMore=(data||[]).length===perPage;
  byId('reviewLoadMore').hidden=!hasMore;
  await loadGlobalStats();
  render();
  say(`${records.length} review(s) loaded.`);
 }catch(error){
  if(!reset&&page>0)page--;
  if(id===requestId){render();say('Unable to load reviews: '+describeLoadError(error),true);}
 }finally{busy=false;}
}
async function moderate(review,status,button){if(busy)return;if(!await authorized()){say('Your admin session has expired. Sign in again.',true);return;}busy=true;const buttons=list.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);say('Saving decision…');try{const {data,error}=await client.from('project_reviews').update({status,reviewed_at:new Date().toISOString()}).eq('id',review.id).select('id,status').single();if(error)throw error;if(data?.status!==status)throw Error('The review status could not be confirmed.');review.status=status;window.PortfolioPublishing?.notify('reviews');await loadGlobalStats();say(`Review ${status}. The public case study will display approved reviews on its next refresh.`);if(byId('reviewStatusFilter').value!=='all'&&byId('reviewStatusFilter').value!==status&&byId('reviewStatusFilter').value!=='five')records=records.filter(item=>item.id!==review.id);render();}catch(error){say('Moderation failed: '+(error.message||'Please retry.'),true);buttons.forEach(b=>b.disabled=false);}finally{busy=false;}}
byId('reviewSearch')?.addEventListener('input',render);byId('reviewStatusFilter').addEventListener('change',()=>fetchReviews());byId('reviewProjectFilter').addEventListener('change',()=>fetchReviews());byId('refreshVisitorReviews').addEventListener('click',()=>fetchReviews());byId('reviewLoadMore').addEventListener('click',()=>{page++;fetchReviews(false);});byId('tab-reviews')?.addEventListener('click',async()=>{if(!projects.length){try{await fetchProjects();}catch(e){say('Projects could not be loaded: '+e.message,true);}}await fetchReviews();});
client.auth.onAuthStateChange((_event,session)=>{if(!session){records=[];projects=[];globalStats=null;render();say('Sign in to manage reviews.');}});
})();