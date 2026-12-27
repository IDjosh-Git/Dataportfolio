// Private owner-directed Drive transfers. No server proxy, stored tokens, public links or background jobs.
(()=>{
'use strict';
const $=id=>document.getElementById(id),card=$('drivePrivateCard');if(!card)return;
const configuredClientId='600882714798-4hk6oslq7chq9e96q583645d51uok3ku.apps.googleusercontent.com',configuredOwner='esoterikjoshua@gmail.com';
const scope='https://www.googleapis.com/auth/drive.file',base='https://www.googleapis.com/drive/v3',uploadBase='https://www.googleapis.com/upload/drive/v3/files',marker='dataportfolio-private-v1',max=50*1024*1024;
const status=$('drivePrivateStatus'),actions=$('driveActions'),authorize=$('driveAuthorize'),disconnect=$('driveDisconnect'),prepare=$('drivePrepare');
let token='',expires=0,client=null,generation=0,busy=false,loadPromise=null;
const message=s=>{status.textContent=s;};
const visibleOwner=()=>!$('adminPanel')?.classList.contains('hidden')&&$('authPanel')?.classList.contains('hidden');
const clear=()=>{generation++;token='';expires=0;client=null;actions.disabled=true;authorize.disabled=true;disconnect.disabled=true;$('driveFileList').replaceChildren();$('driveQuota').textContent='';$('driveFile').value='';$('drivePrivateConfirm').checked=false;};
const active=()=>visibleOwner()&&token&&Date.now()<expires;
async function owner(){if(!visibleOwner()||!await window.PortfolioDriveOwnerCheck?.()){clear();throw Error('Verify your Portfolio Studio session before using Drive.');}}
async function request(url,options={}){
 if(!active()){clear();throw Error('Drive authorization expired. Connect again.');}
 const u=new URL(url);if(u.protocol!=='https:'||u.hostname!=='www.googleapis.com'||u.port||u.username||u.password||!/^\/(drive\/v3\/|upload\/drive\/v3\/)/.test(u.pathname))throw Error('Unapproved Drive endpoint.');
 const g=generation;const response=await fetch(u.href,{...options,headers:{...(options.headers||{}),Authorization:'Bearer '+token},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(90000)});
 if(g!==generation||!active())throw Error('Drive session ended.');
 if(!response.ok){if(response.status===401)clear();throw Error('Google Drive returned HTTP '+response.status+'. Check authorization, available storage or Standard Tier quota. No automatic retry.');}
 return response;
}
function loadGoogle(){
 if(window.google?.accounts?.oauth2)return Promise.resolve();
 if(!loadPromise)loadPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.referrerPolicy='strict-origin-when-cross-origin';
  script.onload=()=>window.google?.accounts?.oauth2?resolve():reject(Error('Google authorization unavailable.'));
  script.onerror=()=>{script.remove();reject(Error('Google authorization could not load.'));};document.head.append(script);
 }).catch(e=>{loadPromise=null;throw e;});
 return loadPromise;
}
function safeClientId(v){return typeof v==='string'&&/^[A-Za-z0-9_-]{10,160}\.apps\.googleusercontent\.com$/.test(v);}
function safeId(v){return typeof v==='string'&&/^[A-Za-z0-9_-]{10,200}$/.test(v);}
function renderFiles(files){
 const list=$('driveFileList');list.replaceChildren();
 for(const f of files){if(!safeId(f.id)||f.ownedByMe!==true||f.shared!==false)continue;const li=document.createElement('li'),a=document.createElement('a');a.href='https://drive.google.com/open?id='+encodeURIComponent(f.id);a.target='_blank';a.rel='noopener noreferrer';a.textContent=String(f.name||'Private file');li.append(a,document.createTextNode(' — '+Math.ceil(Number(f.size||0)/1024)+' KiB'));list.append(li);}
}
async function quota(){
 const r=await request(base+'/about?fields=storageQuota,user(emailAddress)');const j=await r.json(),q=j.storageQuota;
 if(String(j.user?.emailAddress||'').toLowerCase()!==configuredOwner){clear();throw Error('Select the Google account linked to this portfolio.');}
 if(!q||!/^\d+$/.test(q.limit||'')||!/^\d+$/.test(q.usage||''))throw Error('Free storage limit cannot be confirmed. Use Google Drive manually instead.');
 const remaining=Math.max(0,Number(q.limit)-Number(q.usage));$('driveQuota').textContent='Account storage available: '+(remaining/1024**3).toFixed(2)+' GiB (shared with Gmail and Photos).';return remaining;
}
async function list(){
 const q=new URLSearchParams({q:"trashed = false and appProperties has { key='portfolio' and value='"+marker+"' }",fields:'nextPageToken,files(id,name,size,ownedByMe,shared)',pageSize:'100',orderBy:'createdTime desc'});
 const r=await request(base+'/files?'+q);const j=await r.json();renderFiles(Array.isArray(j.files)?j.files:[]);message(j.nextPageToken?'Showing the newest 100 files. Open Drive to browse older files.':'Private files refreshed.');
}
async function run(fn){if(busy)return;busy=true;actions.disabled=true;try{await owner();await fn();}catch(e){message(e?.message||'Drive operation failed.');}finally{busy=false;actions.disabled=!active();}}
prepare.addEventListener('click',async()=>{
 if(busy)return;busy=true;prepare.disabled=true;clear();
 try{
  await owner();const id=configuredClientId;if(!safeClientId(id)||$('driveClientId').value.trim()!==id)throw Error('Google OAuth client configuration is invalid.');
  await loadGoogle();if(!visibleOwner())throw Error('Portfolio session ended.');
  const g=generation;
  client=window.google.accounts.oauth2.initTokenClient({client_id:id,scope,include_granted_scopes:false,callback:async r=>{
   if(g!==generation||!visibleOwner())return;
   if(r.error||!r.access_token||!String(r.scope||'').split(/\s+/).includes(scope)){clear();message('Google Drive permission was not granted.');return;}
   token=r.access_token;expires=Date.now()+Math.max(0,Math.min(3600,Number(r.expires_in)||0)-30)*1000;
   try{await owner();if(g!==generation)return;disconnect.disabled=false;authorize.disabled=true;await quota();await list();actions.disabled=!active();}catch(e){clear();message(e.message);}
  },error_callback:()=>{if(g===generation)message('Google authorization popup closed or blocked.');}});
  authorize.disabled=false;message('Ready. Authorize only your intended Google account.');
 }catch(e){message(e.message);}finally{busy=false;prepare.disabled=false;}
});
authorize.addEventListener('click',()=>{if(visibleOwner()&&client)client.requestAccessToken({prompt:'consent select_account',login_hint:configuredOwner});});
disconnect.addEventListener('click',()=>{const old=token;clear();if(old)window.google?.accounts?.oauth2?.revoke(old,()=>{});message('Drive authorization cleared. Your files remain unchanged.');});
$('driveRefresh').addEventListener('click',()=>run(async()=>{await quota();await list();}));
$('driveUpload').addEventListener('click',()=>run(async()=>{
 const f=$('driveFile').files[0];if(!f||f.size<1||f.size>max||!$('drivePrivateConfirm').checked)throw Error('Select a file up to 50 MiB and confirm private storage.');
 if(f.size>await quota())throw Error('Not enough free Google storage. Upload stopped.');
 message('Uploading directly to your private Google Drive…');
 const meta={name:f.name.slice(0,200),appProperties:{portfolio:marker},mimeType:f.type||'application/octet-stream'};
 const fields='id,name,size,ownedByMe,shared';const r=await request(uploadBase+'?uploadType=resumable&fields='+fields,{method:'POST',headers:{'Content-Type':'application/json','X-Upload-Content-Type':meta.mimeType,'X-Upload-Content-Length':String(f.size)},body:JSON.stringify(meta)});
 const session=r.headers.get('location');if(!session)throw Error('Google did not provide an upload session.');
 const u=new URL(session);if(u.origin!=='https://www.googleapis.com'||u.pathname!=='/upload/drive/v3/files'||!u.searchParams.get('upload_id'))throw Error('Unexpected Google upload destination.');
 const completed=await request(u.href,{method:'PUT',headers:{'Content-Type':meta.mimeType},body:f});const saved=await completed.json();
 if(!safeId(saved.id)||saved.ownedByMe!==true||saved.shared!==false||Number(saved.size)!==f.size)throw Error('Upload response could not be verified as private. Inspect your Drive manually.');
 $('driveFile').value='';$('drivePrivateConfirm').checked=false;await list();message('Private upload verified. Original remains unchanged; no public sharing was enabled.');
}));
$('logoutBtn')?.addEventListener('click',clear);
new MutationObserver(()=>{if(!visibleOwner())clear();}).observe($('adminPanel'),{attributes:true,attributeFilter:['class']});
window.addEventListener('pagehide',clear);
})();
