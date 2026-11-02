/* Workspace actions: no independent session controller or fabricated metrics. */
(()=>{'use strict';const $=id=>document.getElementById(id);
function go(id){document.querySelector(`#adminTabList [data-tab="${id}"]`)?.click()}
function count(id,n){const el=$(id);if(el)el.textContent=Number.isFinite(n)?n.toLocaleString():'Unavailable'}
function message(msg,isError=false){const el=$('adminMessage');if(el){el.textContent=msg;el.dataset.error=String(isError)}}
async function updateReviews(){
 const client=window.supabaseClient; if(!client)return count('overviewPendingReviews',NaN);
 try{const auth=await window.AdminWorkspace.withTimeout(client.auth.getUser(),8000,'Owner verification');
   if(auth.error||auth.data?.user?.email?.toLowerCase()!==window.PORTFOLIO_CONFIG?.ownerEmail?.toLowerCase())return count('overviewPendingReviews',NaN);
   const {count:total,error}=await window.AdminWorkspace.withTimeout(client.from('project_reviews').select('id',{count:'exact',head:true}).eq('status','pending'),8000,'Review count');
   if(error)throw error;count('overviewPendingReviews',total);
 }catch{count('overviewPendingReviews',NaN)}
}
function skills(){const data=window.currentProfile?.skills;if(Array.isArray(data))count('overviewActiveSkills',data.length)}
function init(){if(!$('adminPanel'))return;
 skills();window.addEventListener('portfolio-admin-session-ready',()=>{skills();void updateReviews()});
 window.addEventListener('portfolio-skills-updated',skills);
 $('studioNewSkill')?.addEventListener('click',()=>{go('skills');$('addSkillRow')?.click();$('skillEditorRows')?.lastElementChild?.querySelector('input')?.focus()});
 const showAppearance=()=>{
   const section=$('adminAppearanceSlot');
   if(!section)return message('Appearance controls are unavailable.',true);
   section.closest('.admin-appearance-editor')?.scrollIntoView({behavior:'smooth',block:'center'});
   section.querySelector('[data-palette-toggle]')?.focus({preventScroll:true});
 };
 $('studioToggleTheme')?.addEventListener('click',showAppearance);
 $('studioSettingsTheme')?.addEventListener('click',showAppearance);
 function refresh(){if(confirm('Reload the workspace? Any unsaved edits will be lost.'))location.reload()}
 $('studioClearCache')?.addEventListener('click',refresh);$('studioRefresh')?.addEventListener('click',refresh);
 $('studioClearCache')?.setAttribute('aria-label','Reload current workspace data without clearing sign-in');
 const panel=$('panel-overview');if(panel)new MutationObserver(()=>{if(!panel.hidden){skills();void updateReviews()}}).observe(panel,{attributes:true,attributeFilter:['hidden','class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
