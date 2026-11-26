/* Text-only recovery; files, publication and verification flags require explicit review. */
(()=>{'use strict';
 const form=document.getElementById('projectForm');if(!form)return;
 const indicator=document.getElementById('projectAutosaveStatus'),restore=document.getElementById('projectAutosaveRestore'),discard=document.getElementById('projectAutosaveDiscard');
 const excludedTypes=new Set(['file','password','hidden']);
 const excludedFields=new Set(['projectPublished','projectClientVerified','caseField_impact_verified','projectPdfGalleryEnabled','removeCurrentCover','removeCurrentReport']);
 const isDraftField=field=>field instanceof Element && field.matches('input[id],select[id],textarea[id]') &&
  !excludedTypes.has(field.type) && !field.id.startsWith('aiDraft') && !excludedFields.has(field.id);
 const fields=()=>[...form.querySelectorAll('input[id],select[id],textarea[id]')].filter(isDraftField);
 let userId='',timer=0,key='',cloudKey='',dirty=false,epoch=0,conflict=false,cloudDraft=null,chain=Promise.resolve(),restoring=false;
 const say=s=>{if(indicator)indicator.textContent=s};
 function capture(){const values={};for(const x of fields())values[x.id]=x.type==='checkbox'?x.checked:x.id==='projectDescription'?(window.ProjectNarrativeFormat?.toPlainText?.(x.value)??x.value):x.value;return {time:Date.now(),values};}
 function localRead(){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null;}}
 function controls(){const exists=Boolean(localRead()||cloudDraft);if(restore)restore.hidden=!exists;if(discard)discard.hidden=!exists;}
 function localSave(data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false;}}
 async function save(){
  if(!key||!dirty||restoring)return;
  const data=capture(),target=cloudKey,version=epoch;dirty=false;
  const local=localSave(data);controls();say(local?'Saved on this device; syncing to cloud…':'Syncing text to cloud…');
  chain=chain.catch(()=>{}).then(async()=>{
   if(version!==epoch)return;
   if(conflict){say('Cloud conflict: restore the newer draft. Your edits remain on this device.');return;}
   try{await window.PortfolioCloudState.write(target,data);if(version===epoch){cloudDraft=data;say('Text saved privately to cloud. Media requires Save Project.');controls();}}
   catch(error){if(version===epoch){conflict=error.code==='conflict';say(error.message);}}
  });await chain;
 }
 async function restoreDraft(){
  if(!key)return;const version=epoch;let remote=null;
  try{remote=(await window.PortfolioCloudState.read(cloudKey))?.value;}catch{}
  if(version!==epoch)return;
  const local=localRead(),data=remote&&(!local||remote.time>local.time||conflict)?remote:local||remote;
  if(!data?.values)return;
  if(dirty&&!confirm('Replace the current editor text with the recovery draft?'))return;
  restoring=true;
  for(const x of fields())if(Object.hasOwn(data.values,x.id)){if(x.type==='checkbox')x.checked=Boolean(data.values[x.id]);else {const value=String(data.values[x.id]??'');x.value=x.id==='projectDescription'?(window.ProjectNarrativeFormat?.toPlainText?.(value)??value):value;}x.dispatchEvent(new Event('input',{bubbles:true}));}
  for(const id of ['projectPublished','projectClientVerified','caseField_impact_verified']){const field=document.getElementById(id);if(field)field.checked=false;}
  restoring=false;conflict=false;dirty=true;cloudDraft=remote;localSave(data);say('Recovered text as a draft. Review verification flags and reselect media before saving.');
 }
 async function refreshKey(){
  if(key&&dirty)localSave(capture());
  clearTimeout(timer);epoch++;dirty=false;conflict=false;cloudDraft=null;
  const id=document.getElementById('editingProjectId')?.value||'new',version=epoch;
  key=userId?`portfolio:recovery:${userId}:${id}`:'';cloudKey=`draft:${id}`;controls();
  if(!key)return;
  say(localRead()?'Recovery draft available on this device.':'Text changes will save privately to cloud and this device.');
  try{const data=await window.PortfolioCloudState.read(cloudKey);if(version!==epoch)return;cloudDraft=data?.value||null;conflict=Boolean(cloudDraft);controls();if(cloudDraft)say('Private cloud draft available. Restore or discard it before syncing new edits.');}
  catch(error){if(version===epoch)say(error.message+' Local recovery remains enabled.');}
 }
 form.addEventListener('input',e=>{if(restoring||!isDraftField(e.target))return;dirty=true;clearTimeout(timer);timer=setTimeout(save,900);});
 restore?.addEventListener('click',()=>void restoreDraft());
 discard?.addEventListener('click',async()=>{if(!key||!confirm('Discard the recovery copy? Published projects will be unchanged.'))return;const version=epoch;try{await chain;await window.PortfolioCloudState.remove(cloudKey);if(version!==epoch)return;localStorage.removeItem(key);cloudDraft=null;dirty=false;conflict=false;controls();say('Recovery draft discarded.');}catch(error){say(error.message);}});
 window.addEventListener('pagehide',()=>{if(key&&dirty)localSave(capture());});
 window.PortfolioProjectRecovery={
  async saved(){clearTimeout(timer);const oldKey=key,oldCloud=cloudKey;dirty=false;epoch++;try{localStorage.removeItem(oldKey)}catch{};try{await chain;await window.PortfolioCloudState.remove(oldCloud)}catch(error){say(error.message)}},
  refresh:refreshKey,flush:save
 };
 async function identity(){try{const {user}=await window.PortfolioCloudState.identity();userId=user.id;await refreshKey();}catch{say('Sign in to enable private recovery.');}}
 if(window.supabaseClient)void identity();else window.addEventListener('load',identity,{once:true});
 window.supabaseClient?.auth?.onAuthStateChange?.((_event,session)=>{if((session?.user?.id||'')!==userId){userId=session?.user?.id||'';void refreshKey();}});
})();
