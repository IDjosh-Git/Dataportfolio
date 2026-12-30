import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import fs from 'node:fs';import {JSDOM} from 'jsdom';
import {encrypt,decrypt,publicAsset,validateManifest,validatePendingManifest,configuration,handleStorage,handleStorageBackup} from '../lib/storage-orchestration.mjs';
import {LEGACY_MEDIA} from '../lib/storage-legacy-allowlist.mjs';
const key='ab'.repeat(32),uid='12345678-1234-4234-8234-123456789abc',email='esoterikjoshua@gmail.com',site='https://idjoshportfolio.vercel.app';
const env={VERCEL_ENV:'production',SUPABASE_URL:'https://hotysnqorkqbiconjskl.supabase.co',SUPABASE_ANON_KEY:'synthetic-key',STUDIO_OWNER_USER_ID:uid,STUDIO_OWNER_EMAIL:email,GOOGLE_OAUTH_CLIENT_SECRET:'mock-google-secret',PORTFOLIO_STORAGE_KEY:key,CLOUDFLARE_API_TOKEN:'mock-cf-secret',PORTFOLIO_STORAGE_AUTOMATION:'1'};
const auth='Bearer '+('a'.repeat(40));
const req=(action,params={},origin=site,bearer=auth)=>new Request(site+'/api/storage-orchestrator',{method:'POST',headers:{origin,'x-requested-with':'DataPortfolioStudio',authorization:bearer,'content-type':'application/json'},body:JSON.stringify({action,...params})});
const rj=(d,status=200)=>Response.json(d,{status});
const user={id:uid,email,email_confirmed_at:'2026-01-01'};
test('authenticated encryption binds refresh credentials to owner and rejects tampering',()=>{
 const c=encrypt('synthetic-refresh',key,'owner:'+uid);assert.ok(!c.includes('synthetic-refresh'));assert.equal(decrypt(c,key,'owner:'+uid).toString(),'synthetic-refresh');
 assert.throws(()=>decrypt(c,key,'wrong-owner'));const x=JSON.parse(c);x.tag=Buffer.alloc(16).toString('base64');assert.throws(()=>decrypt(JSON.stringify(x),key,'owner:'+uid));
});
test('only explicit public MIME, folder and signature are permitted',()=>{
 const png=Buffer.from('89504e470d0a1a0a','hex'),f=publicAsset(png,'image/png','covers');
 assert.match(f.reference,/^cdn\/[a-f0-9]{64}\.png$/);assert.equal(f.sha256,createHash('sha256').update(png).digest('hex'));
 for(const [b,m,c] of [[png,'image/png','private'],[png,'image/png','gallery'],[png,'application/pdf','reports'],[Buffer.from('%PDF-1.7'),'application/pdf','covers'],[png,'image/svg+xml','covers']])assert.throws(()=>publicAsset(b,m,c));
});
test('manifest preserves four seeds and rejects unsafe paths, duplicates or incomplete sets',()=>{
 const seeds=[['hero-analytics-workspace.webp',89764,'image/webp'],['hero-workspace.webp',55960,'image/webp'],['josh-loader-logo.webp',27698,'image/webp'],['pwa-icon-192.png',18752,'image/png']].map(([name,size,mime],i)=>({path:'/assets/'+name,size,mime,sha256:String(i).repeat(64),hash:String(i).repeat(32)}));
 assert.equal(validateManifest(seeds).length,4);assert.throws(()=>validateManifest(seeds.slice(1)));assert.throws(()=>validateManifest([...seeds,seeds[0]]));assert.throws(()=>validateManifest([...seeds,{...seeds[0],path:'/private/file.png'}]));
});
test('disabled feature is inert and wrong origin is rejected without contacting providers',async()=>{
 let called=0;const fetcher=async()=>{called++;throw Error('must not call');};
 let r=await handleStorage(req('status'),{env:{},fetcher});assert.deepEqual(await r.json(),{ok:true,enabled:false});
 r=await handleStorage(req('connect',{code:'synthetic-code'},'https://evil.example'),{env,fetcher});assert.equal(r.status,403);assert.equal(called,0);
});
test('owner identity and Supabase HTTP 402 fail closed',async()=>{
 let calls=0;let r=await handleStorage(req('status'),{env,fetcher:async()=>{calls++;return rj({...user,email:'wrong@example.com'});}});assert.equal(r.status,403);assert.equal(calls,1);
 r=await handleStorage(req('status'),{env,fetcher:async()=>rj({},402)});assert.equal(r.status,402);
});
test('Google code exchange encrypts the refresh token and never returns provider tokens',async()=>{
 let row;
 const fetcher=async(url,opts)=>{
  if(url.includes('/auth/v1/user'))return rj(user);
  if(url==='https://oauth2.googleapis.com/token'){assert.equal(opts.body.get('grant_type'),'authorization_code');assert.equal(opts.body.get('redirect_uri'),site);return rj({access_token:'synthetic-access',refresh_token:'synthetic-refresh',scope:'https://www.googleapis.com/auth/drive.file'});}
  if(url.includes('/about?'))return rj({user:{emailAddress:email},storageQuota:{limit:'16106127360',usage:'0'}});
  if(url.includes('/rest/v1/portfolio_storage_connections')){row=JSON.parse(opts.body);return rj([row]);}
  throw Error('Unexpected provider');
 };
 const r=await handleStorage(req('connect',{code:'synthetic-one-time-code'}),{env,fetcher});assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true,connected:true});assert.equal(row.user_id,uid);assert.equal(decrypt(row.refresh_ciphertext,key,'portfolio-drive:'+uid).toString(),'synthetic-refresh');assert.ok(!JSON.stringify(row).includes('synthetic-refresh'));
});
test('stored connection automatically refreshes and only lists verified private Drive objects',async()=>{
 let refresh=0;
 const fetcher=async(url,opts)=>{
  if(url.includes('/auth/v1/user'))return rj(user);
  if(url.includes('/rest/v1/portfolio_storage_connections'))return rj([{google_email:email,refresh_ciphertext:encrypt('synthetic-refresh',key,'portfolio-drive:'+uid)}]);
  if(url==='https://oauth2.googleapis.com/token'){refresh++;assert.equal(opts.body.get('grant_type'),'refresh_token');assert.equal(opts.body.get('refresh_token'),'synthetic-refresh');return rj({access_token:'synthetic-access'});}
  if(url.includes('/about?'))return rj({user:{emailAddress:email},storageQuota:{limit:'16106127360',usage:'1073741824'}});
  if(url.includes('/files?'))return rj({files:[{id:'private123456',name:'File',size:'12',ownedByMe:true,shared:false,trashed:false},{id:'shared1234567',name:'Other',ownedByMe:true,shared:true}]});
  throw Error('Unexpected provider');
 };
 const r=await handleStorage(req('list'),{env,fetcher});assert.equal(r.status,200);const out=await r.json();assert.equal(refresh,1);assert.equal(out.files.length,1);assert.equal(out.files[0].id,'private123456');assert.ok(!JSON.stringify(out).includes('synthetic-access'));
});
test('a private upload cannot enter public publication without explicit consent',async()=>{
 const r=await handleStorage(req('publish',{assetKey:'drive/private/originals/a',publicConfirmed:false}),{env,fetcher:async(url)=>{assert.ok(url.includes('/auth/v1/user'));return rj(user);}});assert.equal(r.status,400);
});
test('cron is secret-gated and cannot run without explicit scheduled configuration',async()=>{
 let calls=0;const fetcher=async()=>{calls++;throw Error('must not call');};const secret='s'.repeat(32);
 const r=await handleStorageBackup(new Request(site+'/api/storage-backup'),{env:{...env,CRON_SECRET:secret},fetcher});assert.equal(r.status,401);
 const q=await handleStorageBackup(new Request(site+'/api/storage-backup',{headers:{authorization:'Bearer '+secret}}),{env:{...env,CRON_SECRET:secret},fetcher});assert.deepEqual(await q.json(),{ok:true,skipped:true});assert.equal(calls,0);
 assert.equal(configuration(env).scheduled,false);
});
test('legacy inventory only includes previously approved public images',()=>{
 assert.equal(LEGACY_MEDIA.length,50);assert.ok(LEGACY_MEDIA.every(x=>/^(covers|gallery)\/[A-Za-z0-9_-]+\.(png|jpe?g|webp)$/i.test(x.path)&&x.bytes>0&&x.mime.startsWith('image/')));
});
test('new CDN references resolve only to the fixed content-addressed public origin',()=>{
 const dom=new JSDOM('',{url:site,runScripts:'outside-only'});dom.window.eval(fs.readFileSync('public/portfolio-cloud-media.js','utf8'));const c=dom.window.PortfolioCloudMedia;
 assert.equal(c.resolve('cdn/'+'a'.repeat(64)+'.png'),c.origin+'/published/'+'a'.repeat(64)+'.png');
 for(const p of ['cdn/../private.png','cdn/evil.pdf','private/report.pdf','https://evil.example/x.png','cdn/'+'b'.repeat(64)+'.html'])assert.equal(c.resolve(p),'');dom.window.close();
});

test('backup encryption key must be distinct from refresh-token key',()=>{
 assert.equal(configuration({...env,PORTFOLIO_BACKUP_KEY:key}).backup,false);
 assert.equal(configuration({...env,PORTFOLIO_BACKUP_KEY:'cd'.repeat(32)}).backup,true);
});
test('legacy source HTTP 402 stops without contacting Google, Cloudflare or changing a record',async()=>{
 const item=LEGACY_MEDIA[0];const touched=[];
 const f=async(url,opts)=>{touched.push({url,method:opts.method});
  if(url.includes('/auth/v1/user'))return rj(user);
  if(url.includes('/rest/v1/portfolio_projects?'))return rj([{id:uid,cover_path:item.path,media_gallery:[],updated_at:'2026-01-01'}]);
  if(url.includes('/storage/v1/object/public/portfolio-media/'))return rj({},402);
  throw Error('Unexpected provider');
 };
 const r=await handleStorage(req('migrate-legacy',{publicConfirmed:true}),{env,fetcher:f});assert.equal(r.status,402);assert.equal(touched.length,3);assert.ok(touched.every(x=>!x.method||x.method==='GET'));
});
test('previously uploaded draft media can only be published from a matching stored project reference',async()=>{
 const touched=[];const f=async(url)=>{touched.push(url);if(url.includes('/auth/v1/user'))return rj(user);if(url.includes('/rest/v1/portfolio_projects?'))return rj([{id:uid,cover_path:'covers/approved.png',media_gallery:[]}]);throw Error('Unexpected provider');};
 let r=await handleStorage(req('publish-existing',{projectId:uid,path:'covers/other.png',category:'covers',publicConfirmed:true}),{env,fetcher:f});assert.equal(r.status,403);assert.equal(touched.length,2);
 r=await handleStorage(req('publish-existing',{projectId:uid,path:'covers/../private.png',category:'covers',publicConfirmed:true}),{env,fetcher:f});assert.equal(r.status,400);
});
test('direct private upload is reserved, verified by Google SHA-256, and marked in Supabase',async()=>{
 const sha='a'.repeat(64),fileId='generated123456',parent='folderparent123456',root='folderroot123456',assetKey='drive/private/originals/'+sha;
 let stored=null,uploaded=false,mutations=0;
 const folderInfo=id=>({id,mimeType:'application/vnd.google-apps.folder',ownedByMe:true,shared:false,trashed:false});
 const fetcher=async(url,opts)=>{
  const u=new URL(url);
  if(u.pathname==='/auth/v1/user')return rj(user);
  if(u.pathname==='/rest/v1/portfolio_storage_connections')return rj([{google_email:email,refresh_ciphertext:encrypt('synthetic-refresh',key,'portfolio-drive:'+uid)}]);
  if(u.hostname==='oauth2.googleapis.com')return rj({access_token:'synthetic-access'});
  if(u.pathname==='/drive/v3/about')return rj({user:{emailAddress:email},storageQuota:{limit:'16106127360',usage:'0'}});
  if(u.pathname==='/drive/v3/files'&&(!opts.method||opts.method==='GET'))return rj({files:[folderInfo(u.searchParams.get('q').includes("value='root'")?root:parent)]});
  if(u.pathname==='/drive/v3/files/generateIds')return rj({ids:[fileId]});
  if(u.pathname==='/drive/v3/files/'+parent)return rj(folderInfo(parent));
  if(u.pathname==='/rest/v1/portfolio_storage_assets'){
    if(opts.method==='POST'){stored=JSON.parse(opts.body);mutations++;return rj([stored]);}
    if(opts.method==='PATCH'){Object.assign(stored,JSON.parse(opts.body));mutations++;return rj([stored]);}
    return rj(stored?[stored]:[]);
  }
  if(u.pathname==='/upload/drive/v3/files'){assert.equal(opts.headers.Origin,site);const p=JSON.parse(opts.body);assert.equal(p.parents[0],parent);assert.equal(p.appProperties.intent,'private');return new Response('',{status:200,headers:{Location:'https://www.googleapis.com/upload/drive/v3/files?upload_id=synthetic-session'}});}
  if(u.pathname==='/drive/v3/files/'+fileId){if(!uploaded)return rj({},404);return rj({id:fileId,ownedByMe:true,shared:false,trashed:false,size:'12',sha256Checksum:sha,mimeType:'application/octet-stream',parents:[parent],appProperties:{portfolio:'dataportfolio-automation-v1',intent:'private'}});}
  throw Error('Unexpected provider '+u.pathname);
 };
 const file={name:'original.pbix',mime:'application/octet-stream',bytes:12,sha256:sha,intent:'private',category:'originals'};
 const begun=await handleStorage(req('drive-start',{file}),{env,fetcher});assert.equal(begun.status,200);const out=await begun.json();assert.equal(out.assetKey,assetKey);assert.equal(out.fileId,fileId);assert.equal(stored.verified,false);
 uploaded=true;const finished=await handleStorage(req('drive-finalize',{assetKey}),{env,fetcher});assert.equal(finished.status,200);assert.equal(stored.verified,true);assert.equal(mutations,2);
 const again=await handleStorage(req('drive-start',{file}),{env,fetcher});assert.equal(again.status,200);assert.equal((await again.json()).alreadyUploaded,true);assert.equal(mutations,2);
});

test('OAuth exchange reports only allowlisted Google error codes and never raw details',async()=>{
 for(const [reason,http,expected] of [['invalid_client',401,'invalid_client'],['redirect_uri_mismatch',400,'redirect_uri_mismatch'],['unauthorized_client',400,'unauthorized_client'],['invalid_grant',400,'invalid_grant'],['synthetic-sensitive-data',400,'unclassified_error']]){
  const fetcher=async(url)=>{if(url.includes('/auth/v1/user'))return rj(user);if(url==='https://oauth2.googleapis.com/token')return rj({error:reason,error_description:'synthetic-secret-never-display'},http);throw Error('unexpected provider');};
  const res=await handleStorage(req('connect',{code:'synthetic-one-time-code'}),{env,fetcher});const out=await res.json();
  assert.equal(res.status,reason==='invalid_grant'?409:502);assert.ok(out.error.includes('('+expected+', HTTP '+http+')'));assert.ok(!JSON.stringify(out).includes('synthetic-secret-never-display'));assert.ok(!JSON.stringify(out).includes('synthetic-sensitive-data'));
 }
});
test('OAuth secret formatting errors stop before contacting the token endpoint',async()=>{
 let requests=0;
 const res=await handleStorage(req('connect',{code:'synthetic-one-time-code'}),{env:{...env,GOOGLE_OAUTH_CLIENT_SECRET:' synthetic-secret '},fetcher:async(url)=>{requests++;assert.ok(url.includes('/auth/v1/user'));return rj(user);}});
 assert.equal(res.status,503);assert.equal(requests,1);const out=await res.json();assert.match(out.error,/surrounding whitespace/);assert.ok(!out.error.includes('synthetic-secret'));
});

for(const scenario of ['normal','lost-response-after-commit','uncommitted-file'])test('owner live storage verification: '+scenario,async()=>{
 const owner=fs.readFileSync('public/owner.html','utf8'),card=owner.match(/<article class="studio-setting-card hidden" id="storageAutomationCard"[\s\S]*?<\/article>/)?.[0];assert.ok(card);
 const dom=new JSDOM('<div id="adminPanel"></div><div id="authPanel" class="hidden"></div>'+card,{url:site,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,expected='0605fb401481c189764904132057c87a1f45b4ec78ee626bb5ae792a26aa8a79';
 Object.defineProperty(w.crypto,'subtle',{value:{digest:async(_,b)=>Uint8Array.from(createHash('sha256').update(Buffer.from(b)).digest()).buffer}});
 w.File=class{constructor(parts,name,{type}){this.name=name;this.type=type;this.bytes=Buffer.concat(parts.map(p=>Buffer.from(p)));this.size=this.bytes.length;}async arrayBuffer(){return Uint8Array.from(this.bytes).buffer;}};
 if(!w.AbortSignal.timeout)w.AbortSignal.timeout=()=>new w.AbortController().signal;
 w.supabaseClient={auth:{getSession:async()=>({data:{session:{access_token:'synthetic-session-token'}}})}};
 const requests=[];let accepted=false;w.confirm=()=>accepted;
 w.fetch=async(url,opts)=>{
  if(url.startsWith('https://www.googleapis.com/upload/drive/v3/files?')){requests.push({action:'PUT',name:opts.body.name});assert.equal(opts.headers['Content-Range'],'bytes 0-'+(opts.body.size-1)+'/'+opts.body.size);if(scenario!=='normal')throw new TypeError('Failed to fetch');return rj({});}
  assert.equal(url,'/api/storage-orchestrator');const p=JSON.parse(opts.body);requests.push(p);
  if(p.action==='status')return rj({ok:true,enabled:true,google:true,connected:true,cloudflare:true,backup:false});
  if(p.action==='list')return rj({ok:true,remaining:1024**3,files:[]});
  if(p.action==='drive-start')return rj({ok:true,assetKey:p.file.intent,sessionUrl:'https://www.googleapis.com/upload/drive/v3/files?upload_id=mock',accessToken:'mock-access'});
  if(p.action==='drive-finalize')return scenario==='uncommitted-file'?rj({ok:false,error:'Google upload has not completed.'},404):rj({ok:true,verified:true,assetKey:p.assetKey});
  if(p.action==='publish')return rj({ok:true,reference:'cdn/'+expected+'.png',sha256:expected});
  throw Error('Unexpected operation');
 };
 const until=async(fn)=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,10));}throw Error('Verification test did not finish');};
 try{
  w.eval(fs.readFileSync('public/admin-storage-automation.js','utf8'));await until(()=>!w.document.getElementById('storagePrivateActions').disabled);
  const button=w.document.getElementById('storageLiveTest');assert.equal(button.disabled,false);
  button.click();assert.equal(requests.filter(p=>p.action==='drive-start').length,0);
  accepted=true;button.click();if(scenario==='uncommitted-file'){await until(()=>w.document.getElementById('storageLiveTestStatus').textContent.startsWith('Live verification stopped:'));assert.match(w.document.getElementById('storageLiveTestStatus').textContent,/Drive final verification failed: Google upload has not completed/);assert.deepEqual(requests.filter(p=>!['status','list'].includes(p.action)).map(p=>p.action),['drive-start','PUT','drive-finalize']);return;}await until(()=>w.document.getElementById('storageLiveTestStatus').textContent.startsWith('Live storage verified:'));
  const ops=requests.filter(p=>!['status','list'].includes(p.action));
  assert.deepEqual(ops.map(p=>p.action),['drive-start','PUT','drive-finalize','drive-start','PUT','drive-finalize','publish']);
  assert.equal(ops[0].file.name,'dataportfolio-storage-test.txt');assert.equal(ops[0].file.intent,'private');assert.equal(ops[0].file.publicConfirmed,false);
  assert.equal(ops[3].file.sha256,expected);assert.equal(ops[3].file.intent,'public-media');assert.equal(ops[3].file.publicConfirmed,true);assert.equal(ops[6].assetKey,'public-media');
 }finally{dom.window.close();}
});

test('pending CDN reconciliation requires exactly one new path and preserves each existing hash and size',()=>{
 const seeds=[['/assets/hero-analytics-workspace.webp',89764,'image/webp'],['/assets/hero-workspace.webp',55960,'image/webp'],['/assets/josh-loader-logo.webp',27698,'image/webp'],['/assets/pwa-icon-192.png',18752,'image/png']].map(([path,size,mime],i)=>({path,size,mime,sha256:String(i+1).repeat(64),hash:String(i+1).repeat(32)}));
 const f=publicAsset(Buffer.from('89504e470d0a1a0a','hex'),'image/png','covers'),next=[...seeds,{path:f.path,size:f.size,mime:f.mime,sha256:f.sha256,hash:f.hash}];
 assert.deepEqual(validatePendingManifest(seeds,next),next);
 assert.throws(()=>validatePendingManifest(seeds,seeds));
 assert.throws(()=>validatePendingManifest(seeds,next.map((x,i)=>i===0?{...x,sha256:'a'.repeat(64)}:x)));
});

test('local and preview deployments never enable live storage even with copied flags',()=>{
 assert.equal(configuration({...env,VERCEL_ENV:'development'}).enabled,false);
 assert.equal(configuration({...env,VERCEL_ENV:'preview'}).enabled,false);
 assert.equal(configuration({...env,VERCEL_ENV:undefined}).enabled,false);
 assert.equal(configuration({...env,PORTFOLIO_AUTO_ARCHIVE:'1',PORTFOLIO_MAINTENANCE_KEY:'ef'.repeat(32)}).auto,true);
});
test('maintenance cannot execute locally, on a preview or without an authenticated production owner',async()=>{
 const f=async()=>{throw Error('provider should not be contacted');};
 for(const VERCEL_ENV of ['development','preview']){
  const res=await handleStorage(req('maintenance'),{env:{...env,VERCEL_ENV},fetcher:f});assert.equal(res.status,503);
  const cron=await handleStorageBackup(new Request(site+'/api/storage-backup',{headers:{authorization:'Bearer '+'z'.repeat(64)}}),{env:{...env,VERCEL_ENV,CRON_SECRET:'z'.repeat(64)},fetcher:f});assert.equal(cron.status,401);
 }
});
test('settings show a responsive automation dashboard and avoid destructive automatic reloads',()=>{
 const html=fs.readFileSync('public/owner.html','utf8'),css=fs.readFileSync('public/portfolio-owner.css','utf8'),refresh=fs.readFileSync('public/admin-settings-auto-refresh.js','utf8');
 for(const id of ['storageArchiveMetric','storageBackupMetric','storageMaintenanceMetric','workspaceAutoRefreshStatus'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(css,/@media\(max-width:480px\)/);assert.match(refresh,/studioSaveDock/);assert.ok(!refresh.includes('location.reload'));
});

test('Drive migration shows verified counts, retries and completion, and resumes when a file enters the queue',async()=>{
 const html=fs.readFileSync('public/owner.html','utf8');
 const summary=html.match(/<div class="settings-summary"[\s\S]*?<\/div>/)?.[0];
 const card=html.match(/<article class="studio-setting-card hidden" id="storageAutomationCard"[\s\S]*?<\/article>/)?.[0];
 assert.ok(summary&&card);
 const dom=new JSDOM('<div id="adminPanel"></div><div id="authPanel" class="hidden"></div>'+summary+card,{url:site,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,$=id=>w.document.getElementById(id);
 let now=Date.now();
 w.Date.now=()=>now;
 let maintenance={archive_verified:499,archive_total:500,archive_retry_count:1};
 w.supabaseClient={auth:{getSession:async()=>({data:{session:{access_token:'fixture'}}})}};
 if(!w.AbortSignal.timeout)w.AbortSignal.timeout=()=>new w.AbortController().signal;
 w.fetch=async(url,opts)=>{
  assert.equal(url,'/api/storage-orchestrator');
  const {action}=JSON.parse(opts.body);
  if(action==='status')return rj({ok:true,enabled:true,auto:true,google:true,connected:true,maintenance});
  if(action==='list')return rj({ok:true,remaining:1024**3,files:[{id:'syntheticFileId',name:'Example PDF'}]});
  if(action==='maintenance')return rj({ok:true});
  assert.fail('Unexpected storage action '+action);
 };
 try{
  w.eval(fs.readFileSync('public/admin-storage-automation.js','utf8'));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal($('storageArchiveMetric').textContent,'499 of 500 verified · 99%');
  assert.equal($('storageArchiveProgress').hidden,false);
  assert.equal($('storageArchiveProgress').value,99);
  assert.equal($('storageArchiveStatus').textContent,'1 file remaining · 1 file scheduled for retry');
  assert.equal($('storageFileList').closest('details').open,false);

  maintenance={archive_verified:500,archive_total:500,archive_retry_count:0};
  now+=120000;
  await w.PortfolioStorageAutomation.refresh();
  assert.equal($('storageArchiveMetric').textContent,'500 of 500 verified · 100%');
  assert.equal($('storageArchiveProgress').value,100);
  assert.equal($('storageArchiveStatus').textContent,'Migration complete');

  maintenance={archive_verified:500,archive_total:501,archive_retry_count:0};
  now+=120000;
  await w.PortfolioStorageAutomation.refresh();
  assert.equal($('storageArchiveStatus').textContent,'1 file remaining');
 }finally{w.close();}
});

test('deployment checks the current host root route and recovers from a transient failure',async()=>{
 const dom=new JSDOM('<base href="/studio/"><div id="studioDeploySettingsStatus"></div><div id="studioDeployDetails"></div>',{url:site+'/studio/owner.html',runScripts:'outside-only'});
 const w=dom.window,$=id=>w.document.getElementById(id),hits=[];
 try{
  w.fetch=async url=>{
   hits.push(url.href);
   if(hits.length===1)return rj({},503);
   if(hits.length===2)return rj({status:'reachable'});
   return new Response('Not found',{status:404});
  };
  const until=async(label)=>{
   for(let i=0;i<120;i++){
    if($('studioDeploySettingsStatus').textContent===label)return;
    await new Promise(resolve=>setTimeout(resolve,10));
   }
   assert.fail('Deployment status did not become '+label);
  };
  w.eval(fs.readFileSync('public/admin-workspace-health.js','utf8'));
  await until('Server route reachable');
  assert.deepEqual(hits,[site+'/api/workspace-health',site+'/api/workspace-health']);
  w.dispatchEvent(new w.Event('online'));
  await until('Server route unverified');
  assert.match($('studioDeployDetails').textContent,/HTTP 404/);
  assert.equal(hits.length,3);
 }finally{w.close();}
});

test('owner can read a verified archived project attachment and changed bytes are rejected',async()=>{
 const auto={...env,PORTFOLIO_AUTO_ARCHIVE:'1',PORTFOLIO_MAINTENANCE_KEY:'ef'.repeat(32)};
 const path='reports/fixture.pdf',mime='application/pdf',bytes=Buffer.from('%PDF-1.7 test');
 const source={bucket_id:'portfolio-media',name:path,bytes:bytes.length,mime,version:'fixture-version'};
 const sha256=createHash('sha256').update(bytes).digest('hex');
 const expectedKey='source/'+createHash('sha256').update(JSON.stringify([source.bucket_id,path,source.version,source.bytes,mime])).digest('hex');
 const row={provider:'drive',verified:true,mime,bytes:bytes.length,sha256,drive_file_id:'driveFixtureId',parent_id:'privateFolderId',intent:'private'};
 let corrupt=false,verified=true,owner=user;
 const fetcher=async(url)=>{
  if(url.includes('/auth/v1/user'))return rj(owner);
  if(url.includes('/rpc/portfolio_storage_inventory'))return rj([source]);
  if(url.includes('/portfolio_storage_assets?')){
   assert.equal(new URL(url).searchParams.get('asset_key'),'eq.'+expectedKey);return rj([{...row,verified}]);
  }
  if(url.includes('/portfolio_storage_connections?'))return rj([{google_email:email,refresh_ciphertext:encrypt('fixture',key,'portfolio-drive:'+uid)}]);
  if(url==='https://oauth2.googleapis.com/token')return rj({access_token:'mock-token'});
  if(url.includes('/about?'))return rj({user:{emailAddress:email},storageQuota:{limit:'16106127360',usage:'0'}});
  if(url.endsWith('?alt=media'))return new Response(corrupt?Buffer.alloc(bytes.length):bytes);
  if(url.includes('/files/driveFixtureId?'))return rj({id:row.drive_file_id,ownedByMe:true,shared:false,trashed:false,size:row.bytes,mimeType:mime,sha256Checksum:sha256,parents:[row.parent_id],appProperties:{portfolio:'dataportfolio-automation-v1',intent:'private'}});
  assert.fail('Unexpected provider request');
 };
 const run=()=>handleStorage(req('read-project-file',{path}),{env:auto,fetcher});
 const result=await run();assert.equal(result.status,200);assert.equal(result.headers.get('cache-control'),'no-store');assert.deepEqual(Buffer.from(await result.arrayBuffer()),bytes);
 corrupt=true;assert.equal((await run()).status,409);
 verified=false;assert.equal((await run()).status,404);
 owner={...user,id:'different-owner'};assert.equal((await run()).status,403);
});
