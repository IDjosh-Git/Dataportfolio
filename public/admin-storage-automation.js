// Owner-authorized automatic storage routing. The only browser Google token is
// a short-lived drive.file token for a single direct upload. No tokens persisted.
(()=>{
'use strict';
const $=id=>document.getElementById(id),card=$('storageAutomationCard');
if(!card)return;
const production='https://idjoshportfolio.vercel.app',scope='https://www.googleapis.com/auth/drive.file';
const clientId='600882714798-4hk6oslq7chq9e96q583645d51uok3ku.apps.googleusercontent.com';
const ownerEmail='esoterikjoshua@gmail.com';
const status=$('storageAutomationStatus'),actions=$('storagePrivateActions');
let config=null,configInFlight=null,codeClient=null,googlePromise=null,busy=false,generation=0,driveReady=false,maintenanceInFlight=false,lastRefresh=0,lastMaintenance=0;
const enabledOrigin=()=>location.origin===production;
const otherLiveOrigin=()=>!enabledOrigin();
const hide=(el,hidden)=>{if(el){el.hidden=hidden;el.classList.toggle('hidden',hidden);}};
const visible=()=>!$('adminPanel')?.classList.contains('hidden')&&$('authPanel')?.classList.contains('hidden');
function message(s){status.textContent=s;}
function reset(){generation++;driveReady=false;config=null;configInFlight=null;codeClient=null;actions.disabled=true;$('storageConnect').disabled=true;$('storageDisconnect').disabled=true;$('storageFileList').replaceChildren();$('storageQuota').textContent='';$('storagePrivateFile').value='';$('storagePrivateConsent').checked=false;$('storageLiveTestStatus').textContent='';renderMaintenance(null,false);hide(card,true);}
async function api(action,params={}){
 if(!enabledOrigin()||!visible())throw Error('Open the verified production Portfolio Studio.');
 const g=generation,{data,error}=await window.supabaseClient.auth.getSession();
 const token=data?.session?.access_token;if(error||!token)throw Error('Sign into Studio first.');
 let r;try{r=await fetch('/api/storage-orchestrator',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'X-Requested-With':'DataPortfolioStudio'},body:JSON.stringify({action,...params}),cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(125000)});}catch{throw Error('Could not reach the storage server during '+action+'. Check the network and retry from Studio.');}
 const out=await r.json().catch(()=>({}));if(g!==generation||!visible())throw Error('Studio session ended.');
 if(!r.ok||out.ok!==true)throw Error(out.error||'Storage operation is unavailable (HTTP '+r.status+').');return out;
}
function loadGoogle(){
 if(window.google?.accounts?.oauth2?.initCodeClient)return Promise.resolve();
 if(!googlePromise)googlePromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.referrerPolicy='strict-origin-when-cross-origin';
  script.onload=()=>window.google?.accounts?.oauth2?.initCodeClient?resolve():reject(Error('Google consent is unavailable.'));
  script.onerror=()=>{script.remove();reject(Error('Could not load Google authorization.'));};document.head.append(script);
 }).catch(e=>{googlePromise=null;throw e;});return googlePromise;
}
async function setupConsent(){
 if(codeClient)return;await loadGoogle();if(!visible())return;
 const g=generation;
 codeClient=window.google.accounts.oauth2.initCodeClient({client_id:clientId,scope,ux_mode:'popup',login_hint:ownerEmail,include_granted_scopes:false,select_account:true,
 callback:async r=>{
  if(g!==generation||!visible())return;
  if(r.error||!r.code){message('Google permission was not granted.');return;}
  await run(async()=>{await api('connect',{code:r.code});config=null;await refresh(true);message('Google Drive connected. Future sessions renew authorization automatically.');});
 },error_callback:()=>{if(g===generation)message('Google consent window closed or blocked.');}});
 $('storageConnect').disabled=false;hide($('storageConnect'),false);
}
function renderList(out){
 $('storageQuota').textContent='Available within the free Google allowance: '+(Number(out.remaining)/1024**3).toFixed(2)+' GiB (64 MiB safety reserve).';
 const list=$('storageFileList');list.replaceChildren();
 for(const f of out.files||[]){if(!/^[A-Za-z0-9_-]{10,200}$/.test(f.id))continue;const li=document.createElement('li'),a=document.createElement('a');a.href='https://drive.google.com/open?id='+encodeURIComponent(f.id);a.target='_blank';a.rel='noopener noreferrer';a.textContent=String(f.name||'Private file');li.append(a,document.createTextNode(' — '+Math.ceil(Number(f.size||0)/1024)+' KiB'));list.append(li);}
}
async function refresh(force=false){
 if(!enabledOrigin()||!visible())return {enabled:false};
 if(config&&!force)return config;
 if(configInFlight)return configInFlight;
 const g=generation;
 configInFlight=(async()=>{
  const next=await api('status');
  if(g!==generation)return {enabled:false};
  config=next;
  hide(card,!next.enabled);driveReady=false;
  // Never mix the old manual full-manifest publisher with automated publication.
  hide($('manualCloudMediaCard'),true);hide($('drivePrivateCard'),true);
  renderMaintenance(next.maintenance,next.auto);
  if(!next.enabled)return next;
  $('storageBackupNow').disabled=!next.backup;
  $('storageLegacyMigrate').disabled=!next.cloudflare;
  $('storageLiveTest').disabled=!next.cloudflare;
  $('storageDisconnect').disabled=!next.connected;
  actions.disabled=true;$('storageConnect').disabled=true;hide($('storageConnect'),true);
  if(!next.google){message('Automation configured but secure Google credentials or encryption key are missing.');return next;}
  if(!next.connected){message('Connect Google Drive once. Your later Studio sessions will refresh automatically.');await setupConsent();return next;}
  try{const out=await api('list');renderList(out);driveReady=true;actions.disabled=false;message('Google Drive automatically authenticated. '+(next.cloudflare?'Cloudflare publishing configured.':'Cloudflare credentials not configured.')+(next.scheduled?' Daily encrypted backups enabled.':''));}
  catch(e){message(e.message);await setupConsent();}
  return next;
 })().finally(()=>{configInFlight=null;});return configInFlight;
}
async function run(fn){if(busy||maintenanceInFlight)return;busy=true;actions.disabled=true;$('storageRefresh').disabled=true;
 try{await fn();}catch(e){message(e?.message||'Storage operation failed.');}
 finally{busy=false;$('storageRefresh').disabled=false;actions.disabled=!(driveReady&&visible());}
}
async function upload(file,intent,category,publicConfirmed=false){
 if(!file||file.size<1||file.size>(intent==='public-media'?20:50)*1024*1024)throw Error('Invalid file size.');
 const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
 const mime=file.type||'application/octet-stream';
 const started=await api('drive-start',{file:{name:file.name.slice(0,200),mime,bytes:file.size,sha256,intent,category,publicConfirmed}});
 let transferIssue='';
 if(!started.alreadyUploaded){
  const u=new URL(started.sessionUrl);if(u.origin!=='https://www.googleapis.com'||u.pathname!=='/upload/drive/v3/files'||!u.searchParams.has('upload_id')||!started.accessToken)throw Error('Unexpected Google upload destination.');
  try{
   const r=await fetch(u.href,{method:'PUT',headers:{Authorization:'Bearer '+started.accessToken,'Content-Type':mime,'Content-Range':'bytes 0-'+(file.size-1)+'/'+file.size},body:file,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(180000)});
   if(!r.ok)transferIssue='Google upload response HTTP '+r.status+'.';
  }catch{transferIssue='Google upload response was unavailable (network or cross-origin response restriction).';}
  // A browser fetch rejection can happen after Drive commits the file. Never retransmit
  // blindly and never infer success from the upload response. Verify the reserved ID,
  // exact checksum, size, ownership, permissions and metadata via the authenticated API.
 }
 try{
  const out=await api('drive-finalize',{assetKey:started.assetKey});
  if(out.verified!==true||out.assetKey!==started.assetKey)throw Error('The backend did not confirm the reserved file.');
 }catch(e){
  throw Error((transferIssue?transferIssue+' ':'')+'Drive final verification failed: '+(e?.message||'Unknown error.')+' No automatic re-upload; the original and reservation were retained.');
 }
 return started.assetKey;
}
async function optimize(file,folder){
 if(!file.type.startsWith('image/')||file.size<250000||!window.createImageBitmap)return file;
 let image;try{
  image=await createImageBitmap(file);const scale=Math.min(1,1600/Math.max(image.width,image.height)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));c.getContext('2d').drawImage(image,0,0,c.width,c.height);
  const type=folder==='gallery'?'image/jpeg':'image/webp',blob=await new Promise(ok=>c.toBlob(ok,type,0.86));
  return blob?.type===type&&blob.size<file.size?new File([blob],file.name.replace(/\.[^.]+$/,type==='image/jpeg'?'.jpg':'.webp'),{type}):file;
 }catch{return file;}finally{image?.close();}
}
async function publishPublic(file,folder){
 if(otherLiveOrigin())throw Error('Publish media from '+production+' to keep storage routing secure.');
 const c=await refresh();if(!c.enabled)throw Error('Production storage automation is unavailable; no Supabase fallback was used.');
 if(!c.google||!c.cloudflare||!c.connected)throw Error('Complete the one-time automated storage connection before publishing. No Supabase storage fallback was used.');
 // The existing Studio form calls this only for explicit public saves, never for AI
 // source files or draft project saves. Private Drive staging happens before CDN publication.
 const optimized=await optimize(file,folder);
 message('Backing up approved public media privately…');
 const key=await upload(optimized,'public-media',folder,true);
 message('Verifying and publishing public media on Cloudflare…');
 const out=await api('publish',{assetKey:key,publicConfirmed:true});
 if(!/^cdn\/[a-f0-9]{64}\.(png|jpg|webp|pdf)$/.test(out.reference||''))throw Error('Cloudflare returned an invalid reference.');
 message('Public media verified. Saving the Supabase project reference.');return out.reference;
}
$('storageRefresh').addEventListener('click',()=>run(async()=>{config=null;await refresh(true);}));
$('storageConnect').addEventListener('click',()=>{if(visible()&&codeClient)codeClient.requestCode();});
$('storageDisconnect').addEventListener('click',()=>{if(window.confirm('Disconnect automatic Google authorization? Your Drive files will remain unchanged.'))void run(async()=>{await api('disconnect');config=null;codeClient=null;await refresh(true);message('Google Drive disconnected; files retained.');});});
$('storagePrivateUpload').addEventListener('click',()=>run(async()=>{
 const file=$('storagePrivateFile').files[0];if(!file||!$('storagePrivateConsent').checked)throw Error('Select a private file and confirm the storage destination.');
 await upload(file,'private',$('storageCategory').value);$('storagePrivateFile').value='';$('storagePrivateConsent').checked=false;renderList(await api('list'));message('Private file uploaded, verified and registered in Supabase.');
}));
// Explicit owner-confirmed live smoke test. Synthetic, deterministic files only;
// the public PNG is never referenced by a project. Retained for repeat verification.
$('storageLiveTest').addEventListener('click',()=>{
 if(busy||!driveReady||!config?.cloudflare)return;
 if(!window.confirm('Verify live storage with two small synthetic test files? A private text file and a harmless public test PNG will be retained for repeat verification. No project records or existing files will be changed.'))return;
 void run(async()=>{
  const result=$('storageLiveTestStatus');
  const report=s=>{result.textContent=s;message(s);};
  try{
   report('Verifying private Drive upload and Supabase metadata…');
   const privateFile=new File(['DataPortfolio synthetic storage verification v1\n'],'dataportfolio-storage-test.txt',{type:'text/plain'});
   await upload(privateFile,'private','originals');
   report('Private file verified. Verifying public PNG backup and Cloudflare publication…');
   const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGNUz5jIgA0wYRUdtBIA5V4BMG94/L4AAAAASUVORK5CYII='),ch=>ch.charCodeAt(0));
   const image=new File([png],'dataportfolio-storage-test.png',{type:'image/png'});
   const key=await upload(image,'public-media','covers',true);
   const out=await api('publish',{assetKey:key,publicConfirmed:true});
   const expected='0605fb401481c189764904132057c87a1f45b4ec78ee626bb5ae792a26aa8a79';
   if(out.sha256!==expected||out.reference!=='cdn/'+expected+'.png')throw Error('Public test file verification did not match the expected hash.');
   renderList(await api('list'));
   report('Live storage verified: private Drive file, private PNG backup, Cloudflare byte-for-byte publication and Supabase metadata. No project content changed.');
  }catch(e){result.textContent='Live verification stopped: '+(e?.message||'Unexpected error.');throw e;}
 });
});
$('storageBackupNow').addEventListener('click',()=>run(async()=>{const out=await api('backup');renderList(await api('list'));message(out.alreadySaved?'Today’s encrypted portfolio data backup already exists.':'Encrypted portfolio data backup verified.');}));
$('storageLegacyMigrate').addEventListener('click',()=>{if(!window.confirm('Migrate only the reviewed existing published cover and gallery images? Originals will remain in Supabase.'))return;void run(async()=>{
 for(let i=0;i<50;i++){const out=await api('migrate-legacy',{publicConfirmed:true});message('Verified existing public media; '+out.remaining+' approved files remaining.');if(out.done){message('Approved legacy public media migration completed. Originals retained.');return;}}
 message('Migration batch limit reached. Refresh and resume if needed.');
});});
async function publishExisting(projectId,path,category){
 if(!path||/^cdn\/[a-f0-9]{64}\.(png|jpg|webp|pdf)$/.test(path))return path;
 if(otherLiveOrigin())throw Error('Publish from '+production+' to keep storage routing secure.');
 const c=await refresh();if(!c.enabled)throw Error('Production storage automation is unavailable.');
 if(!c.google||!c.cloudflare||!c.connected)throw Error('Complete the one-time storage connection before publishing this draft.');
 const out=await api('publish-existing',{projectId,path,category,publicConfirmed:true});
 if(!/^cdn\/[a-f0-9]{64}\.(png|jpg|webp|pdf)$/.test(out.reference||''))throw Error('Existing public media could not be verified.');
 return out.reference;
}
function retainOriginals(){return true;}
function renderMaintenance(state,enabled){
 const set=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
 const total=state?.archive_total,verified=state?.archive_verified;
 const hasCount=enabled&&Number.isSafeInteger(total)&&Number.isSafeInteger(verified)&&total>0&&verified>=0&&verified<=total;
 const percent=hasCount?Math.floor(verified*100/total):0;
 const progress=$('storageArchiveProgress');
 if(progress){progress.value=percent;progress.hidden=!hasCount;}
 set('storageArchiveMetric',hasCount?verified+' of '+total+' verified · '+percent+'%':enabled?'—':'Unavailable');
 const remaining=hasCount?total-verified:0;
 const retries=Number.isSafeInteger(state?.archive_retry_count)?state.archive_retry_count:0;
 const retryNote=retries>0?' · '+retries+(retries===1?' file scheduled for retry':' files scheduled for retry'):'';
 const archiveStatus=hasCount
  ? remaining===0?'Migration complete':remaining+(remaining===1?' file remaining':' files remaining')+retryNote
  : !enabled?'Automatic migration is unavailable.':state?.last_run&&!state.last_error&&total===0?'No files to migrate.':'Waiting for archive status.';
 const progressStatus=$('storageArchiveStatus');
 if(progressStatus&&progressStatus.textContent!==archiveStatus)progressStatus.textContent=archiveStatus;
 set('storageBackupMetric',state?.last_backup||'Not yet verified');
 set('storageMaintenanceMetric',enabled?(state?.last_error?'Retry scheduled':state?.lease_until&&Date.parse(state.lease_until)>Date.now()?'Working':'Automatic'):'Not configured');
 set('storageMaintenanceDetails',state?.last_error|| (state?.last_run?'Last run: '+new Date(state.last_run).toLocaleString():'Checks and archiving run automatically.'));
}
async function autoRefresh(){
 if(!enabledOrigin()||!visible()||document.hidden||busy||maintenanceInFlight||configInFlight)return;
 const now=Date.now();if(now-lastRefresh<30000)return;lastRefresh=now;
 try{
  const c=await refresh(true);
  if(c.auto&&c.connected&&driveReady&&now-lastMaintenance>=120000){
   lastMaintenance=now;maintenanceInFlight=true;
   try{await api('maintenance');await refresh(true);}finally{maintenanceInFlight=false;}
  }
 }catch(e){message(e?.message||'Automatic status check will retry.');}
}
async function readProjectFile(path){
 if(!enabledOrigin()||!visible())return null;
 const {data,error}=await window.supabaseClient.auth.getSession();
 const token=data?.session?.access_token;
 if(error||!token)return null;
 const request=await fetch('/api/storage-orchestrator',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'X-Requested-With':'DataPortfolioStudio'},body:JSON.stringify({action:'read-project-file',path}),cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(35000)});
 if(!request.ok)return null;
 return request.blob();
}
window.PortfolioStorageAutomation=Object.freeze({publishPublic,publishExisting,retainOriginals,readProjectFile,refresh:autoRefresh});
if(enabledOrigin()){
 window.addEventListener('focus',()=>void autoRefresh());
 window.addEventListener('online',()=>void autoRefresh());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void autoRefresh();});
 setInterval(()=>void autoRefresh(),120000);
}
window.addEventListener('portfolio-admin-session-ready',()=>{if(!busy&&enabledOrigin())void autoRefresh();});
$('logoutBtn')?.addEventListener('click',reset);
new MutationObserver(()=>{if(!visible())reset();}).observe($('adminPanel'),{attributes:true,attributeFilter:['class']});
window.addEventListener('pagehide',reset);
if(visible()&&enabledOrigin())void autoRefresh();else if(!enabledOrigin()){hide($('manualCloudMediaCard'),true);hide($('drivePrivateCard'),true);}
})();
