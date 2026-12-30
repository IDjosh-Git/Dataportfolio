// Owner-only storage orchestration. No paid storage services, no public credentials,
// no arbitrary URLs, no storage deletion, no auth bypass, no private-to-public default.
import {createHash,createCipheriv,createDecipheriv,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
import {LEGACY_MEDIA} from './storage-legacy-allowlist.mjs';
const SITE='https://idjoshportfolio.vercel.app',SUPABASE='https://hotysnqorkqbiconjskl.supabase.co';
const GOOGLE_CLIENT='600882714798-4hk6oslq7chq9e96q583645d51uok3ku.apps.googleusercontent.com';
const GOOGLE_ACCOUNT='esoterikjoshua@gmail.com',SCOPE='https://www.googleapis.com/auth/drive.file';
const DRIVE='https://www.googleapis.com/drive/v3',DRIVE_UPLOAD='https://www.googleapis.com/upload/drive/v3/files';
const CDN='https://portfolio-media.esoterikjoshua-801.workers.dev';
const CF='https://api.cloudflare.com/client/v4/accounts/801e63fc0fc3e004042890d1ba040a36/workers';
const WORKER='portfolio-media',INITIAL_VERSION='2026-12-27T06:53:17.349116Z';
const MARKER='dataportfolio-automation-v1',MIB=1024*1024,MAX_PRIVATE=50*MIB,MAX_PUBLIC=20*MIB,MAX_CDN=250*MIB;
const SEEDS={'/assets/hero-analytics-workspace.webp':[89764,'image/webp'],'/assets/hero-workspace.webp':[55960,'image/webp'],'/assets/josh-loader-logo.webp':[27698,'image/webp'],'/assets/pwa-icon-192.png':[18752,'image/png']};
const PUBLIC_TYPES={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','application/pdf':'pdf'};
const PUBLIC_FOLDERS=new Set(['covers','gallery','profile','branding','reports','certifications','badges']);
const PRIVATE_CATEGORIES=new Set(['originals','ai-sources','media-backups','database-backups']);
const TABLES=new Set(['portfolio_storage_connections','portfolio_storage_assets','portfolio_cdn_state','portfolio_storage_maintenance','portfolio_profile','portfolio_projects','portfolio_videos']);
const FILE_FIELDS='id,name,mimeType,size,sha256Checksum,ownedByMe,shared,trashed,parents,appProperties';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHA=/^[a-f0-9]{64}$/,GOOGLE_ID=/^[A-Za-z0-9_-]{10,200}$/;
const hash=b=>createHash('sha256').update(b).digest('hex');
const now=()=>new Date().toISOString();
const err=(status,message)=>Object.assign(new Error(message),{status,safe:true});
const ensure=(yes,status,message)=>{if(!yes)throw err(status,message);};
const keyOK=k=>typeof k==='string'&&/^[a-f0-9]{64}$/i.test(k);
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export function encrypt(value,key,aad){
 ensure(keyOK(key),503,'Storage encryption key is not configured.');
 const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',Buffer.from(key,'hex'),iv);
 c.setAAD(Buffer.from(aad));const b=Buffer.concat([c.update(Buffer.from(value)),c.final()]);
 return JSON.stringify({v:1,iv:iv.toString('base64'),tag:c.getAuthTag().toString('base64'),data:b.toString('base64')});
}
export function decrypt(value,key,aad){
 try{const x=JSON.parse(value);if(x.v!==1||!keyOK(key))throw Error();
 const iv=Buffer.from(x.iv,'base64'),tag=Buffer.from(x.tag,'base64');if(iv.length!==12||tag.length!==16)throw Error();
 const c=createDecipheriv('aes-256-gcm',Buffer.from(key,'hex'),iv);c.setAAD(Buffer.from(aad));c.setAuthTag(tag);
 return Buffer.concat([c.update(Buffer.from(x.data,'base64')),c.final()]);
 }catch{throw err(409,'Encrypted connection cannot be opened. Reconnect Google Drive.');}
}
export function publicAsset(bytes,mime,folder){
 ensure(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=MAX_PUBLIC&&PUBLIC_FOLDERS.has(folder)&&Object.hasOwn(PUBLIC_TYPES,mime),400,'Invalid public media type, size or destination.');
 const b=bytes,valid=mime==='image/png'?b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')):mime==='image/jpeg'?b[0]===255&&b[1]===216&&b[2]===255:mime==='image/webp'?b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP':b.toString('ascii',0,5)==='%PDF-';
 ensure(valid,400,'Public media signature does not match its declared type.');
 ensure(folder!=='gallery'||mime==='image/jpeg',400,'Gallery pages must be JPEG images.');
 ensure(folder==='reports'||mime!=='application/pdf',400,'PDFs are allowed only in reports.');
 const sha256=hash(b),ext=PUBLIC_TYPES[mime];
 return {path:'/published/'+sha256+'.'+ext,reference:'cdn/'+sha256+'.'+ext,sha256,mime,size:b.length,hash:hash(Buffer.from(b.toString('base64')+ext)).slice(0,32)};
}
export function validateManifest(files){
 ensure(Array.isArray(files)&&files.length>=4&&files.length<=1004,409,'Invalid or oversized CDN manifest.');
 const seen=new Set();let sum=0;
 for(const f of files){ensure(f&&typeof f.path==='string'&&!seen.has(f.path)&&SHA.test(f.sha256)&&/^[a-f0-9]{32}$/.test(f.hash)&&Number.isSafeInteger(f.size)&&f.size>0&&f.size<=MAX_PUBLIC&&Object.hasOwn(PUBLIC_TYPES,f.mime),409,'Invalid CDN asset metadata.');
 const seed=SEEDS[f.path],expected='/published/'+f.sha256+'.'+PUBLIC_TYPES[f.mime];
 ensure(seed?(seed[0]===f.size&&seed[1]===f.mime):f.path===expected,409,'Unexpected CDN path.');
 seen.add(f.path);sum+=f.size;
 }
 ensure(Object.keys(SEEDS).every(x=>seen.has(x))&&sum<=MAX_CDN,409,'CDN manifest is missing a seed or exceeds the application storage budget.');
 return files;
}
export function validatePendingManifest(previous,pending){
 const old=validateManifest(previous),next=validateManifest(pending);
 const byPath=new Map(next.map(x=>[x.path,x]));
 ensure(next.length===old.length+1&&old.every(x=>{const y=byPath.get(x.path);return y&&['path','sha256','hash','size','mime'].every(k=>x[k]===y[k]);}),409,'Pending CDN manifest does not preserve every previously verified file. Manual review required.');
 return next;
}
function reply(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function failure(e){return reply({ok:false,error:e?.safe?e.message:'Storage operation failed safely. Existing references were not intentionally removed.'},e?.safe?e.status:502);}
async function bounded(r,max){
 ensure(r.ok,r.status===402?402:502,'Storage provider request failed (HTTP '+r.status+'). No automatic retry.');
 const n=Number(r.headers.get('content-length'));ensure(!n||n<=max,413,'Provider response exceeds the safety limit.');
 const reader=r.body?.getReader();ensure(reader,502,'Provider returned no response body.');
 let total=0;const parts=[];
 try{while(true){const x=await reader.read();if(x.done)break;total+=x.value.byteLength;ensure(total<=max,413,'Provider response exceeds the safety limit.');parts.push(Buffer.from(x.value));}}finally{try{await reader.cancel();}catch{}}
 return Buffer.concat(parts);
}
async function json(r,max=2*MIB){const b=await bounded(r,max);try{return JSON.parse(b.toString());}catch{throw err(502,'Provider returned invalid JSON.');}}
const qs=o=>new URLSearchParams(o).toString();
export function configuration(env){
 const base=env.SUPABASE_URL?.replace(/\/$/,'')===SUPABASE&&!!env.SUPABASE_ANON_KEY&&UUID.test(env.STUDIO_OWNER_USER_ID||'')&&env.STUDIO_OWNER_EMAIL?.toLowerCase()===GOOGLE_ACCOUNT;
 const enabled=env.VERCEL_ENV==='production'&&env.PORTFOLIO_STORAGE_AUTOMATION==='1',google=!!(base&&env.GOOGLE_OAUTH_CLIENT_SECRET&&keyOK(env.PORTFOLIO_STORAGE_KEY));
 const backupKeyOK=keyOK(env.PORTFOLIO_BACKUP_KEY)&&env.PORTFOLIO_BACKUP_KEY.toLowerCase()!==String(env.PORTFOLIO_STORAGE_KEY||'').toLowerCase();
 const gateway=keyOK(env.PORTFOLIO_MAINTENANCE_KEY),auto=enabled&&env.PORTFOLIO_AUTO_ARCHIVE==='1'&&google&&gateway;
 return {enabled,base:!!base,google,cloudflare:!!(base&&env.CLOUDFLARE_API_TOKEN),backup:!!(google&&backupKeyOK),auto,scheduled:!!(auto&&backupKeyOK&&env.PORTFOLIO_BACKUPS_ENABLED==='1'&&env.CRON_SECRET),migrationScheduled:!!(auto&&env.CLOUDFLARE_API_TOKEN&&env.CRON_SECRET)};
}
function service(env,fetcher){
 const config=configuration(env);
 const request=(u,options={},ms=15000)=>fetcher(u,{...options,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(ms)});
 async function owner(req){
  ensure(config.base,503,'Owner verification is not configured.');
  const bearer=req.headers.get('authorization')||'';
  ensure(/^Bearer [A-Za-z0-9._-]{30,8192}$/.test(bearer),401,'Sign into Portfolio Studio first.');
  const r=await request(SUPABASE+'/auth/v1/user',{headers:{apikey:env.SUPABASE_ANON_KEY,authorization:bearer}});
  ensure(r.ok,r.status===402?402:r.status>=500?503:401,'Supabase could not verify the owner session (HTTP '+r.status+').');
  const u=await json(r,64*1024);
  ensure(u.id===env.STUDIO_OWNER_USER_ID&&u.email?.toLowerCase()===GOOGLE_ACCOUNT&&u.email_confirmed_at,403,'Only the verified portfolio owner can manage storage.');
  return {uid:u.id,bearer,key:env.SUPABASE_ANON_KEY};
 }
 function serviceContext(){ensure(config.auto,503,'Scheduled storage credentials are not configured.');return {uid:env.STUDIO_OWNER_USER_ID,maintenance:true};}
 async function gateway(p){
  ensure(config.auto,503,'Maintenance gateway not configured.');
  const r=await request(SUPABASE+'/functions/v1/portfolio-storage-maintenance',{method:'POST',headers:{'Content-Type':'application/json','X-DataPortfolio-Maintenance-Key':env.PORTFOLIO_MAINTENANCE_KEY},body:JSON.stringify(p)},45000);
  ensure(r.ok,r.status===402?402:502,'Maintenance gateway '+p.action+' failed (HTTP '+r.status+'). Existing files retained.');return r;
 }
 async function db(ctx,table,params={},method='GET',body,prefer='return=representation',limit=6*MIB){
  ensure(TABLES.has(table),500,'Invalid storage table.');
  const r=ctx.maintenance?await gateway({action:'db',table,params,method,body,prefer}):await request(SUPABASE+'/rest/v1/'+table+'?'+qs(params),{method,headers:{apikey:ctx.key,authorization:ctx.bearer,'Content-Type':'application/json',Prefer:prefer},body:body===undefined?undefined:JSON.stringify(body)},20000);
  if(r.status===204)return [];
  return json(r,limit);
 }
 const filter=(ctx,extra={})=>({user_id:'eq.'+ctx.uid,...extra});
 const rows=(ctx,table,extra={})=>db(ctx,table,filter(ctx,extra));
 const put=(ctx,table,value,conflict)=>db(ctx,table,{on_conflict:conflict},'POST',{user_id:ctx.uid,...value},'resolution=merge-duplicates,return=representation');
 async function connection(ctx){return (await rows(ctx,'portfolio_storage_connections',{select:'refresh_ciphertext,google_email',limit:'1'}))[0];}
 const aad=ctx=>'portfolio-drive:'+ctx.uid;
 async function googleToken(params){
  ensure(config.google,503,'Configure the Google OAuth secret and storage encryption key first.');
  const secret=env.GOOGLE_OAUTH_CLIENT_SECRET;
  ensure(typeof secret==='string'&&secret.length>0&&secret===secret.trim()&&!/[\r\n]/.test(secret)&&!/^["']|["']$/.test(secret),503,'Google OAuth configuration: the Vercel client secret contains surrounding whitespace or quotation marks. Enter only the secret value.');
  const body=new URLSearchParams({client_id:GOOGLE_CLIENT,client_secret:secret,...params});
  const stage=params.grant_type==='refresh_token'?'refresh':'authorization code exchange';
  let r;try{r=await request('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});}catch{throw err(503,'Google OAuth '+stage+' could not reach the token endpoint. Retry once with a fresh authorization.');}
  if(!r.ok){
   // Only expose known, non-secret OAuth error identifiers and locally authored guidance.
   // Never forward Google error_description, response bodies, request parameters or credentials.
   let reason='';try{reason=(await r.json()).error;}catch{}
   const hints={
    invalid_client:'The OAuth client secret was rejected. Check that the active secret belongs to the configured Web client, is stored without quotes or whitespace, and was included in the latest production deployment.',
    unauthorized_client:'This OAuth client is not permitted to use the authorization code or refresh flow. Check the Web application client and Google Auth Platform configuration.',
    redirect_uri_mismatch:'Google rejected the redirect URI. Register https://idjoshportfolio.vercel.app exactly, without a trailing slash or path.',
    invalid_grant:stage==='refresh'?'Google authorization expired or was revoked. Reconnect Google Drive once.':'The authorization code is expired, already used, or does not match the OAuth client or redirect URI. Close the popup and begin a fresh consent request.',
    invalid_request:'Google rejected the token request parameters. Verify the Web application OAuth configuration.',
    invalid_scope:'Google rejected the requested scope. Verify that drive.file is configured.',
    unsupported_grant_type:'Google rejected the token grant type. Check the Web application client configuration.',
    access_denied:'Google denied permission. Verify the app audience and owner consent.',
    temporarily_unavailable:'Google OAuth is temporarily unavailable. Retry with a fresh consent request later.',
    server_error:'Google OAuth returned a server error. Retry with a fresh consent request later.'
   };
   const known=typeof reason==='string'&&Object.hasOwn(hints,reason);
   const label=known?reason:'unclassified_error';
   throw err(reason==='invalid_grant'?409:502,'Google OAuth '+stage+' failed ('+label+', HTTP '+r.status+'). '+(known?hints[reason]:'Google did not return a recognized OAuth error code. Contact support with this status; no credentials were exposed.'));
  }
  const t=await json(r,64*1024);ensure(typeof t.access_token==='string'&&t.access_token.length<8192,502,'Google did not issue an access token.');
  if(t.scope)ensure(t.scope.split(/\s+/).includes(SCOPE)&&t.scope.split(/\s+/).every(x=>x===SCOPE),403,'Unexpected Google permission scope. Reconnect with only drive.file.');
  return t;
 }
 async function google(token,path,options={},max=2*MIB){
  const u=new URL(path,DRIVE+'/');
  ensure(u.origin==='https://www.googleapis.com'&&(/^\/drive\/v3\//.test(u.pathname)||/^\/upload\/drive\/v3\/files(?:\/|$)/.test(u.pathname)),500,'Invalid Google Drive endpoint.');
  const r=await request(u.href,{...options,headers:{Authorization:'Bearer '+token,...options.headers}},90000);
  return json(r,max);
 }
 async function about(token){
  const a=await google(token,DRIVE+'/about?fields=storageQuota,user(emailAddress)');
  ensure(a.user?.emailAddress?.toLowerCase()===GOOGLE_ACCOUNT,403,'Select the Google account linked to DataPortfolio.');
  const q=a.storageQuota;ensure(q&&/^\d+$/.test(q.limit||'')&&/^\d+$/.test(q.usage||''),409,'Google storage allowance could not be confirmed.');
  // Never rely on storage purchased above the standard consumer free allowance.
  const remaining=Math.max(0,Math.min(Number(q.limit),15*1024**3)-Number(q.usage)-64*MIB);
  return {remaining};
 }
 async function connect(ctx,code){
  ensure(typeof code==='string'&&code.length>=10&&code.length<=4096,400,'Invalid Google authorization code.');
  const t=await googleToken({code,grant_type:'authorization_code',redirect_uri:SITE});
  await about(t.access_token);
  ensure(t.refresh_token&&t.scope?.split(/\s+/).includes(SCOPE),409,'Google did not issue offline access. Revoke the old app grant and connect again.');
  await put(ctx,'portfolio_storage_connections',{refresh_ciphertext:encrypt(t.refresh_token,env.PORTFOLIO_STORAGE_KEY,aad(ctx)),google_email:GOOGLE_ACCOUNT,updated_at:now()},'user_id');
  return {connected:true};
 }
 async function access(ctx){
  const c=await connection(ctx);ensure(c?.google_email===GOOGLE_ACCOUNT,409,'Connect Google Drive once to enable automatic authentication.');
  const refresh=decrypt(c.refresh_ciphertext,env.PORTFOLIO_STORAGE_KEY,aad(ctx)).toString();
  const t=await googleToken({refresh_token:refresh,grant_type:'refresh_token'});
  const q=await about(t.access_token);
  if(t.refresh_token)await put(ctx,'portfolio_storage_connections',{refresh_ciphertext:encrypt(t.refresh_token,env.PORTFOLIO_STORAGE_KEY,aad(ctx)),google_email:GOOGLE_ACCOUNT,updated_at:now()},'user_id');
  return {token:t.access_token,...q};
 }
 async function disconnect(ctx){
  const c=await connection(ctx);if(c){const token=decrypt(c.refresh_ciphertext,env.PORTFOLIO_STORAGE_KEY,aad(ctx)).toString();
   const r=await request('https://oauth2.googleapis.com/revoke',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token})});
   ensure(r.ok||r.status===400,502,'Google revocation was not confirmed. No credentials removed.');await db(ctx,'portfolio_storage_connections',filter(ctx),'DELETE',undefined,'return=minimal');}
  return {connected:false};
 }
 function privateFolderOK(f){return f?.ownedByMe===true&&f.shared===false&&!f.trashed&&GOOGLE_ID.test(f.id)&&f.mimeType==='application/vnd.google-apps.folder';}
 async function folder(token,category,parent){
  const query="trashed = false and mimeType = 'application/vnd.google-apps.folder' and appProperties has { key='portfolioFolder' and value='"+category+"' }"+(parent?" and '"+parent+"' in parents":" and 'root' in parents");
  const data=await google(token,DRIVE+'/files?'+qs({q:query,fields:'files(id,mimeType,ownedByMe,shared,trashed),nextPageToken',pageSize:'100',orderBy:'createdTime asc'}));
  ensure(!data.nextPageToken,409,'Too many application folders; inspect Drive.');
  const existing=(data.files||[]).find(privateFolderOK);if(existing)return existing.id;
  ensure(!(data.files||[]).length,409,'An application folder is shared or inaccessible; make it private.');
  const names={root:'DataPortfolio — Automated Private Storage',originals:'Original project files','ai-sources':'Private AI source documents','media-backups':'Public media originals','database-backups':'Encrypted data backups'};
  const f=await google(token,DRIVE+'/files?fields=id,mimeType,ownedByMe,shared,trashed',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:names[category],mimeType:'application/vnd.google-apps.folder',appProperties:{portfolioFolder:category},...(parent?{parents:[parent]}:{})})});
  ensure(privateFolderOK(f),409,'Drive did not confirm a private folder.');return f.id;
 }
 async function privateParent(token,category){
  const root=await folder(token,'root');return folder(token,category,root);
 }
 function fileInput(p){
  ensure(p&&typeof p.name==='string'&&p.name.length>0&&p.name.length<=200&&!/[\x00-\x1f\x7f]/.test(p.name)&&typeof p.mime==='string'&&/^[\w.+-]+\/[\w.+-]+$/.test(p.mime)&&p.mime.length<=100&&Number.isSafeInteger(p.bytes)&&p.bytes>0&&SHA.test(p.sha256),400,'Invalid file metadata.');
  ensure(['private','public-media','backup'].includes(p.intent),400,'Choose an explicit storage destination.');
  if(p.intent==='public-media'){ensure(p.publicConfirmed===true&&PUBLIC_FOLDERS.has(p.category)&&Object.hasOwn(PUBLIC_TYPES,p.mime)&&p.bytes<=MAX_PUBLIC,400,'Public publication requires confirmation and supported media up to 20 MiB.');}
  else {ensure(PRIVATE_CATEGORIES.has(p.category)&&p.bytes<=MAX_PRIVATE,400,'Invalid private file category or size.');if(p.intent==='backup')ensure(p.category==='database-backups'&&p.name.endsWith('.enc'),400,'Database backups must be encrypted .enc files.');else ensure(p.category!=='database-backups',400,'Use the encrypted backup workflow for database files.');}
  return p;
 }
 async function asset(ctx,key){return (await rows(ctx,'portfolio_storage_assets',{asset_key:'eq.'+key,limit:'1'}))[0];}
 async function begin(ctx,input,{backupKey,browser=false}={}){
  const p=fileInput(input),a=await access(ctx);
  ensure(p.bytes<=a.remaining,409,'Insufficient free Google storage. Upload stopped.');
  const parent=await privateParent(a.token,p.intent==='public-media'?'media-backups':p.category);
  // Content-addressed within each intent/category: retries do not create duplicate verified objects.
  const key=backupKey||'drive/'+p.intent+'/'+p.category+'/'+p.sha256,old=await asset(ctx,key);
  if(old){ensure(old.sha256===p.sha256&&old.bytes===p.bytes&&old.mime===p.mime&&GOOGLE_ID.test(old.drive_file_id),409,'Existing upload metadata differs.');
   if(old.verified){await verifyFile(ctx,key,a.token);return {alreadyUploaded:true,assetKey:key,fileId:old.drive_file_id};}
   // A previous request may have uploaded successfully before its response was lost.
   try{await verifyFile(ctx,key,a.token);return {alreadyUploaded:true,assetKey:key,fileId:old.drive_file_id};}catch(e){if(e.status!==404)throw e;}
  }
  const generated=old?old.drive_file_id:(await google(a.token,DRIVE+'/files/generateIds?count=1&space=drive&type=files')).ids?.[0];
  ensure(GOOGLE_ID.test(generated),502,'Google did not supply a valid file ID.');
  const row={asset_key:key,provider:'drive',intent:p.intent,category:p.category,name:p.name,mime:p.mime,bytes:p.bytes,sha256:p.sha256,drive_file_id:generated,parent_id:old?.parent_id||parent,verified:false};
  ensure(GOOGLE_ID.test(row.parent_id),409,'Invalid private upload folder.');
  const parentInfo=await google(a.token,DRIVE+'/files/'+row.parent_id+'?fields=id,mimeType,ownedByMe,shared,trashed');ensure(privateFolderOK(parentInfo),409,'Upload folder is not verified private.');
  if(!old){const inserted=await db(ctx,'portfolio_storage_assets',{},'POST',{user_id:ctx.uid,...row},'return=representation');ensure(inserted.length===1,409,'Could not reserve upload record.');}
  const r=await request(DRIVE_UPLOAD+'?uploadType=resumable&fields='+encodeURIComponent(FILE_FIELDS),{method:'POST',headers:{Authorization:'Bearer '+a.token,'Content-Type':'application/json','X-Upload-Content-Type':p.mime,'X-Upload-Content-Length':String(p.bytes),...(browser?{Origin:SITE}:{})},body:JSON.stringify({id:generated,name:p.name,mimeType:p.mime,parents:[row.parent_id],appProperties:{portfolio:MARKER,sha256:p.sha256,intent:p.intent}})},30000);
  ensure(r.ok,502,'Google could not create a private upload session (HTTP '+r.status+').');
  const loc=r.headers.get('location');let u;try{u=new URL(loc);}catch{throw err(502,'Google did not supply an upload session.');}
  ensure(u.origin==='https://www.googleapis.com'&&u.pathname==='/upload/drive/v3/files'&&u.searchParams.has('upload_id'),502,'Unexpected Google upload session.');
  // The short-lived drive.file access token is held only in verified owner browser memory for
  // direct file transfer. Neither refresh token nor OAuth secret crosses the browser boundary.
  return {assetKey:key,fileId:generated,sessionUrl:u.href,accessToken:a.token,alreadyUploaded:false};
 }
 async function verifyFile(ctx,key,token){
  ensure(typeof key==='string'&&key.length<=200,400,'Invalid asset reference.');
  const row=await asset(ctx,key);ensure(row?.provider==='drive'&&GOOGLE_ID.test(row.drive_file_id),404,'Upload record not found.');
  const a=token?{token}:await access(ctx);
  const r=await request(DRIVE+'/files/'+row.drive_file_id+'?fields='+encodeURIComponent(FILE_FIELDS),{headers:{Authorization:'Bearer '+a.token}});
  if(r.status===404)throw err(404,'Google upload has not completed.');
  const f=await json(r,64*1024);
  ensure(f.id===row.drive_file_id&&f.ownedByMe===true&&f.shared===false&&!f.trashed&&Number(f.size)===row.bytes&&f.sha256Checksum===row.sha256&&f.mimeType===row.mime&&f.parents?.includes(row.parent_id)&&f.appProperties?.portfolio===MARKER&&f.appProperties?.intent===row.intent,409,'File ownership, privacy, content hash or size could not be verified.');
  if(!row.verified){const out=await db(ctx,'portfolio_storage_assets',filter(ctx,{asset_key:'eq.'+key}),'PATCH',{verified:true});ensure(out.length===1,409,'Upload verification metadata was not saved.');}
  return {...row,verified:true};
 }
 async function list(ctx){
  const a=await access(ctx),r=await google(a.token,DRIVE+'/files?'+qs({q:"trashed = false and appProperties has { key='portfolio' and value='"+MARKER+"' }",fields:'nextPageToken,files(id,name,size,ownedByMe,shared,trashed)',pageSize:'100',orderBy:'createdTime desc'}));
  return {remaining:a.remaining,files:(r.files||[]).filter(f=>GOOGLE_ID.test(f.id)&&f.ownedByMe===true&&f.shared===false&&!f.trashed).map(f=>({id:f.id,name:f.name,size:Number(f.size)||0})),more:!!r.nextPageToken};
 }
 async function cf(path,method='GET',body,auth=env.CLOUDFLARE_API_TOKEN){
  ensure(config.cloudflare,503,'Configure a scoped Cloudflare Workers Scripts Edit token first.');
  const r=await request(CF+path,{method,headers:{Authorization:'Bearer '+auth,...(body instanceof FormData?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)},90000);
  ensure(r.ok,r.status===402?402:502,'Cloudflare API '+method+' '+path.split('?')[0]+' failed (HTTP '+r.status+'). No automatic write retry.');
  const j=await json(r,4*MIB);ensure(j.success===true,502,'Cloudflare API '+method+' '+path.split('?')[0]+' rejected publication.');return j.result;
 }
 async function cfVersion(){
  const s=(await cf('/scripts')).find(x=>x.id===WORKER);
  ensure(s&&s.has_assets===true&&s.has_modules===false&&typeof s.modified_on==='string',409,'The dedicated CDN is not static-only. Publication stopped.');
  return s.modified_on;
 }
 async function readCDN(f,{settle=false}={}){
  const attempts=settle?3:1;
  for(let i=0;i<attempts;i++){
   if(i)await new Promise(resolve=>setTimeout(resolve,1000*i));
   let r;try{r=await request(CDN+f.path,{headers:{'Cache-Control':'no-cache'}},15000);}catch{throw err(502,'Cloudflare public asset check could not reach '+f.path+'. Publication is not verified.');}
   if(r.status===404&&i+1<attempts){try{await r.body?.cancel();}catch{}continue;}
   ensure(r.ok, r.status===404?404:502,'Cloudflare public asset '+f.path+' returned HTTP '+r.status+'. Pending publication is preserved.');
   const mime=r.headers.get('content-type')?.split(';')[0];
   const b=await bounded(r,f.size);ensure(b.length===f.size&&mime===f.mime&&(!f.sha256||hash(b)===f.sha256),409,'Cloudflare public asset integrity check failed for '+f.path+'.');return b;
  }
 }
 async function seedState(ctx){
  let state=(await rows(ctx,'portfolio_cdn_state',{limit:'1'}))[0];
  if(state)return state;
  ensure(await cfVersion()===INITIAL_VERSION,409,'CDN changed outside the verified baseline. Reconcile it before automated publication.');
  const manifest=[];
  for(const [path,[size,mime]] of Object.entries(SEEDS)){const b=await readCDN({path,size,mime});manifest.push({path,size,mime,sha256:hash(b),hash:hash(Buffer.from(b.toString('base64')+PUBLIC_TYPES[mime])).slice(0,32)});}
  validateManifest(manifest);
  await db(ctx,'portfolio_cdn_state',{on_conflict:'user_id'},'POST',{user_id:ctx.uid,manifest,modified_on:INITIAL_VERSION},'resolution=ignore-duplicates,return=representation');
  state=(await rows(ctx,'portfolio_cdn_state',{limit:'1'}))[0];ensure(state,409,'CDN state could not be initialized.');return state;
 }
 async function publish(ctx,key,confirmed){
  ensure(confirmed===true,400,'Confirm this file is intended for public publication.');
  ensure(config.cloudflare,503,'Cloudflare automation credentials are missing.');
  const a=await access(ctx),row=await verifyFile(ctx,key,a.token);
  ensure(row.intent==='public-media'&&PUBLIC_FOLDERS.has(row.category)&&row.bytes<=MAX_PUBLIC,403,'Private originals cannot be published by this operation.');
  const r=await request(DRIVE+'/files/'+row.drive_file_id+'?alt=media',{headers:{Authorization:'Bearer '+a.token}},60000);
  const bytes=await bounded(r,row.bytes);ensure(bytes.length===row.bytes&&hash(bytes)===row.sha256,409,'Drive content verification failed.');
  const f=publicAsset(bytes,row.mime,row.category);
  await seedState(ctx);
  const lease=randomUUID(),until=new Date(Date.now()+5*60*1000).toISOString();
  const locked=await db(ctx,'portfolio_cdn_state',filter(ctx,{or:'(lease_until.is.null,lease_until.lt.'+now()+')'}),'PATCH',{lease_id:lease,lease_until:until});
  ensure(locked.length===1,409,'Another CDN publication is running. No files replaced.');
  const state=locked[0],ownLease=filter(ctx,{lease_id:'eq.'+lease});let keepPending=!!state.pending_manifest;
  try{
   let current=await cfVersion(),previous=validateManifest(state.manifest);
   if(state.pending_manifest){
    const pending=validatePendingManifest(previous,state.pending_manifest);
    ensure(current!==state.modified_on,409,'The pending CDN version has not been confirmed deployed. Review the Cloudflare deployment before resuming.');
    // Reconcile only after every expected path is readable and matches its recorded bytes.
    // Bound batches and total elapsed time; a failed check keeps the original pending manifest.
    const deadline=Date.now()+65000;
    for(let i=0;i<pending.length;i+=4){
     ensure(Date.now()<deadline,409,'Pending CDN verification reached its time budget. Manifest retained for manual reconciliation.');
     await Promise.all(pending.slice(i,i+4).map(x=>readCDN(x,{settle:true})));
    }
    ensure(await cfVersion()===current,409,'CDN changed during pending verification. Manifest retained.');
    const saved=await db(ctx,'portfolio_cdn_state',ownLease,'PATCH',{manifest:pending,modified_on:current,pending_manifest:null,updated_at:now()});
    ensure(saved.length===1,409,'Could not record verified pending publication.');previous=pending;keepPending=false;
   }else ensure(current===state.modified_on,409,'CDN was changed outside automation. Reconcile before publishing.');
   const already=previous.find(x=>x.path===f.path);
   const next=already?previous:validateManifest([...previous,{path:f.path,size:f.size,mime:f.mime,sha256:f.sha256,hash:f.hash}]);
   if(already){await readCDN(f,{settle:true});}
   else{
    const manifest=Object.fromEntries(next.map(x=>[x.path,{hash:x.hash,size:x.size}]));
    const byHash=new Map(next.map(x=>[x.hash,x]));
    const s=await cf('/scripts/'+WORKER+'/assets-upload-session','POST',{manifest});
    ensure(typeof s.jwt==='string'&&Array.isArray(s.buckets),502,'Invalid Cloudflare upload session.');
    let completion=s.buckets.length===0?s.jwt:null;
    for(const bucket of s.buckets){const form=new FormData();ensure(Array.isArray(bucket),502,'Invalid Cloudflare upload bucket.');
     for(const h of bucket){const x=byHash.get(h);ensure(x,502,'Unexpected Cloudflare upload hash.');
      const content=x.path===f.path?bytes:await readCDN(x);
      form.append(h,new Blob([content.toString('base64')],{type:x.mime}),h);
     }
     const uploaded=await cf('/assets/upload?base64=true','POST',form,s.jwt);if(uploaded?.jwt)completion=uploaded.jwt;
    }
    ensure(completion,502,'Cloudflare upload incomplete.');
    // Persist the intended full manifest before changing the deployed version.
    const pending=await db(ctx,'portfolio_cdn_state',ownLease,'PATCH',{pending_manifest:next});ensure(pending.length===1,409,'Publication lease was lost.');
    const form=new FormData();form.append('metadata',new Blob([JSON.stringify({compatibility_date:'2026-12-27',assets:{jwt:completion,config:{html_handling:'none',not_found_handling:'none',_headers:'/assets/*\n  Cache-Control: public, max-age=86400\n  X-Content-Type-Options: nosniff\n  Access-Control-Allow-Origin: *\n/published/*\n  Cache-Control: public, max-age=31536000, immutable\n  X-Content-Type-Options: nosniff\n  Access-Control-Allow-Origin: *'}}})],{type:'application/json'}));
    keepPending=true;await cf('/scripts/'+WORKER,'PUT',form);
    const subdomain=await cf('/scripts/'+WORKER+'/subdomain');
    if(subdomain.enabled!==true||subdomain.previews_enabled!==false)await cf('/scripts/'+WORKER+'/subdomain','POST',{enabled:true,previews_enabled:false});
    await readCDN(f,{settle:true});const version=await cfVersion();ensure(version!==current,409,'CDN deployment version is not yet confirmed. Reconciliation required.');
    const saved=await db(ctx,'portfolio_cdn_state',ownLease,'PATCH',{manifest:next,modified_on:version,pending_manifest:null,updated_at:now()});
    ensure(saved.length===1,409,'Publication was not recorded. Existing references are unchanged.');keepPending=false;
   }
   await put(ctx,'portfolio_storage_assets',{asset_key:f.reference,provider:'cloudflare',intent:'public-media',category:row.category,name:row.name,mime:f.mime,bytes:f.size,sha256:f.sha256,drive_file_id:row.drive_file_id,parent_id:row.parent_id,verified:true},'user_id,asset_key');
   return {reference:f.reference,url:CDN+f.path,sha256:f.sha256};
  }finally{
   // If deployment may have happened, keep pending manifest for operator reconciliation.
   // Never overwrite an unknown CDN version; leave existing assets and original file intact.
   try{await db(ctx,'portfolio_cdn_state',ownLease,'PATCH',{lease_id:null,lease_until:null,...(!keepPending?{pending_manifest:null}:{})});}catch{}
  }
 }
 async function stageAndPublish(ctx,path,mime,bytes,category){
  const media=publicAsset(bytes,mime,category);
  const start=await begin(ctx,{name:path.split('/').at(-1),mime,bytes:bytes.length,sha256:media.sha256,intent:'public-media',category,publicConfirmed:true});
  if(!start.alreadyUploaded){
   const upload=await request(start.sessionUrl,{method:'PUT',headers:{Authorization:'Bearer '+start.accessToken,'Content-Type':mime},body:bytes},90000);
   ensure(upload.ok,502,'Private media backup did not complete.');await verifyFile(ctx,start.assetKey,start.accessToken);
  }
  return publish(ctx,start.assetKey,true);
 }
 async function publishExisting(ctx,p){
  ensure(p.publicConfirmed===true&&UUID.test(p.projectId||'')&&['covers','reports','gallery'].includes(p.category)&&typeof p.path==='string'&&p.path.length<=200&&p.path.startsWith(p.category+'/')&&/^(covers|reports|gallery)\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|pdf)$/i.test(p.path)&&!p.path.split('/').some(x=>!x||x==='.'||x==='..'),400,'Existing publication requires an exact project media reference and explicit consent.');
  const rows=await db(ctx,'portfolio_projects',{select:'id,cover_path,report_path,media_gallery,is_published',id:'eq.'+p.projectId,limit:'1'});
  const project=rows[0];
  const match=project&&(p.category==='covers'?project.cover_path===p.path:p.category==='reports'?project.report_path===p.path:Array.isArray(project.media_gallery)&&project.media_gallery.some(x=>(typeof x==='string'?x:x?.path)===p.path));
  ensure(match,403,'Media is not referenced by this project.');
  const archive=await readArchived(ctx,'portfolio-media',p.path,MAX_PUBLIC).catch(()=>null);
  if(archive)return stageAndPublish(ctx,p.path,archive.mime,archive.bytes,p.category);
  const r=await request(SUPABASE+'/storage/v1/object/public/portfolio-media/'+p.path.split('/').map(encodeURIComponent).join('/'),{},30000);
  const mime=r.headers.get('content-type')?.split(';')[0];const bytes=await bounded(r,MAX_PUBLIC);
  return stageAndPublish(ctx,p.path,mime,bytes,p.category);
 }
 async function migrateLegacy(ctx){
  // One immutable, explicitly reviewed public object per invocation. A source HTTP 402,
  // changed object, concurrent project edit, or provider failure stops without deleting it.
  const projects=await db(ctx,'portfolio_projects',{select:'id,cover_path,media_gallery,updated_at',is_published:'eq.true',order:'id.asc',limit:'501'});
  ensure(Array.isArray(projects)&&projects.length<=500,409,'Published project inventory is too large for automatic migration.');
  const has=(p,path)=>p.cover_path===path||(Array.isArray(p.media_gallery)&&p.media_gallery.some(x=>(typeof x==='string'?x:x?.path)===path));
  const candidates=LEGACY_MEDIA.filter(x=>projects.some(p=>has(p,x.path)));
  if(!candidates.length)return {done:true,remaining:0};
  const x=candidates[0],category=x.path.split('/')[0];
  ensure(/^(covers|gallery)\/[A-Za-z0-9_-]+\.(png|jpe?g|webp)$/i.test(x.path)&&x.bytes>0&&x.bytes<=MAX_PUBLIC&&Object.hasOwn(PUBLIC_TYPES,x.mime),409,'Unexpected legacy inventory entry.');
  const r=await request(SUPABASE+'/storage/v1/object/public/portfolio-media/'+x.path.split('/').map(encodeURIComponent).join('/'),{},30000);
  ensure(r.headers.get('content-type')?.split(';')[0]===x.mime||!r.ok,409,'Legacy source type changed.');
  const bytes=await bounded(r,x.bytes);ensure(bytes.length===x.bytes,409,'Legacy source size changed.');
  const out=await stageAndPublish(ctx,x.path,x.mime,bytes,category);let updated=0;
  for(const p of projects.filter(p=>has(p,x.path))){
   const patch={updated_at:now()};
   if(p.cover_path===x.path)patch.cover_path=out.reference;
   if(Array.isArray(p.media_gallery)&&p.media_gallery.some(y=>(typeof y==='string'?y:y?.path)===x.path))patch.media_gallery=p.media_gallery.map(y=>typeof y==='string'?(y===x.path?out.reference:y):(y?.path===x.path?{...y,path:out.reference}:y));
   const result=await db(ctx,'portfolio_projects',{id:'eq.'+p.id,is_published:'eq.true',updated_at:p.updated_at?'eq.'+p.updated_at:'is.null'},'PATCH',patch);
   ensure(result.length===1,409,'Project changed during migration. Existing source retained; resume after refreshing.');
   updated++;
  }
  return {done:candidates.length===1,remaining:candidates.length-1,updated,reference:out.reference};
 }

 async function inventory(ctx){
  const r=ctx.maintenance?await gateway({action:'inventory'}):await request(SUPABASE+'/rest/v1/rpc/portfolio_storage_inventory',{method:'POST',headers:{apikey:ctx.key,authorization:ctx.bearer,'Content-Type':'application/json'},body:'{}'});
  const data=await json(r,2*MIB);ensure(Array.isArray(data)&&data.length<=500,409,'Portfolio inventory exceeds the bounded maintenance limit.');
  for(const item of data)item.bytes=Number(item.bytes);
  return data;
 }
 const sourceKey=x=>'source/'+hash(Buffer.from(JSON.stringify([x.bucket_id,x.name,x.version,x.bytes,x.mime])));
 async function sourceBytes(ctx,x){
  const r=ctx.maintenance?await gateway({action:'download',bucket:x.bucket_id,name:x.name,version:x.version}):await request(SUPABASE+'/storage/v1/object/'+(x.bucket_id==='portfolio-media'?'public/':'authenticated/')+x.bucket_id+'/'+x.name.split('/').map(encodeURIComponent).join('/'),{headers:{apikey:ctx.key,authorization:ctx.bearer}},30000);
  const b=await bounded(r,x.bytes);ensure(b.length===x.bytes,409,'Source object size changed during archiving.');return b;
 }
 async function readArchived(ctx,bucket,path,maxBytes){
  if(!config.auto)return null;
  const source=(await inventory(ctx)).find(item=>item.bucket_id===bucket&&item.name===path);
  if(!source||!Number.isSafeInteger(source.bytes)||source.bytes<1||source.bytes>maxBytes)return null;
  const key=sourceKey(source),prior=await asset(ctx,key);
  if(prior?.provider!=='drive'||prior.verified!==true||prior.bytes!==source.bytes||prior.mime!==source.mime)return null;
  const {token}=await access(ctx);
  const row=await verifyFile(ctx,key,token);
  const response=await request(DRIVE+'/files/'+row.drive_file_id+'?alt=media',{headers:{Authorization:'Bearer '+token}},12000);
  const bytes=await bounded(response,row.bytes);
  ensure(bytes.length===row.bytes&&hash(bytes)===row.sha256,409,'Verified Drive copy does not match the archived file.');
  return {bytes,mime:row.mime};
 }
 async function archiveOne(ctx,x){
  ensure(['portfolio-media','portfolio-ai-private'].includes(x.bucket_id)&&typeof x.name==='string'&&x.name.length<=240&&/^[A-Za-z0-9_./-]+$/.test(x.name)&&!x.name.split('/').some(p=>!p||p==='.'||p==='..')&&Number.isSafeInteger(x.bytes)&&x.bytes>0&&x.bytes<=MAX_PRIVATE&&typeof x.mime==='string'&&/^[\w.+-]+\/[\w.+-]+$/.test(x.mime)&&typeof x.version==='string',409,'A source file is outside the safe automatic transfer limits.');
  const b=await sourceBytes(ctx,x),category=x.bucket_id==='portfolio-ai-private'?'ai-sources':'originals';
  const key=sourceKey(x),sha256=hash(b);
  const start=await begin(ctx,{name:x.name.split('/').at(-1).slice(0,200),mime:x.mime,bytes:b.length,sha256,intent:'private',category});
  if(!start.alreadyUploaded){try{await request(start.sessionUrl,{method:'PUT',headers:{Authorization:'Bearer '+start.accessToken,'Content-Type':x.mime,'Content-Range':'bytes 0-'+(b.length-1)+'/'+b.length},body:b},30000);}catch{}}
  const row=await verifyFile(ctx,start.assetKey,start.accessToken);
  ensure(row.sha256===sha256&&row.bytes===b.length,409,'Private archive integrity verification failed.');
  await put(ctx,'portfolio_storage_assets',{asset_key:key,provider:'drive',intent:'private',category,name:x.name,mime:x.mime,bytes:b.length,sha256,drive_file_id:row.drive_file_id,parent_id:row.parent_id,verified:true},'user_id,asset_key');
 }
 function references(projects,profile){
  const wanted=new Map();
  const add=(p,cat)=>{if(typeof p==='string'&&p.startsWith(cat+'/')&&!p.split('/').some(x=>!x||x==='.'||x==='..'))wanted.set(p,cat);};
  for(const p of projects){add(p.cover_path,'covers');add(p.report_path,'reports');for(const y of Array.isArray(p.media_gallery)?p.media_gallery:[])add(typeof y==='string'?y:y?.path,'gallery');}
  if(profile){add(profile.profile_image_path,'profile');add(profile.site_copy?.['branding.logoPath'],'branding');for(const c of Array.isArray(profile.site_copy?.['profile.certifications'])?profile.site_copy['profile.certifications']:[])add(c?.badge_path,'certifications');}
  return wanted;
 }
 async function migratePublished(ctx,items,archived){
  const projects=await db(ctx,'portfolio_projects',{select:'id,cover_path,report_path,media_gallery,updated_at',is_published:'eq.true',order:'id.asc',limit:'501'});
  const profile=(await db(ctx,'portfolio_profile',{select:'id,profile_image_path,site_copy,updated_at',id:'eq.main',limit:'1'}))[0];
  ensure(Array.isArray(projects)&&projects.length<=500,409,'Published project inventory exceeds the bounded limit.');
  const wanted=references(projects,profile);
  const candidates=items.filter(x=>x.bucket_id==='portfolio-media'&&wanted.has(x.name)&&archived.has(sourceKey(x))&&x.bytes<=MAX_PUBLIC&&Object.hasOwn(PUBLIC_TYPES,x.mime)&&(wanted.get(x.name)!=='gallery'||x.mime==='image/jpeg')&&(x.mime!=='application/pdf'||wanted.get(x.name)==='reports'));
  if(!candidates.length)return {remaining:wanted.size,updated:0};
  const x=candidates[0],cat=wanted.get(x.name),row=await verifyFile(ctx,sourceKey(x)),a=await access(ctx);
  const r=await request(DRIVE+'/files/'+row.drive_file_id+'?alt=media',{headers:{Authorization:'Bearer '+a.token}},30000);
  const bytes=await bounded(r,row.bytes);ensure(bytes.length===row.bytes&&hash(bytes)===row.sha256,409,'Archive content changed before publication.');
  const out=await stageAndPublish(ctx,x.name,x.mime,bytes,cat);
  let updated=0;
  for(const p of projects){
   const patch={updated_at:now()};
   if(p.cover_path===x.name)patch.cover_path=out.reference;
   if(p.report_path===x.name)patch.report_path=out.reference;
   if(Array.isArray(p.media_gallery)&&p.media_gallery.some(y=>(typeof y==='string'?y:y?.path)===x.name))patch.media_gallery=p.media_gallery.map(y=>typeof y==='string'?(y===x.name?out.reference:y):(y?.path===x.name?{...y,path:out.reference}:y));
   if(Object.keys(patch).length===1)continue;
   const result=await db(ctx,'portfolio_projects',{id:'eq.'+p.id,is_published:'eq.true',updated_at:p.updated_at?'eq.'+p.updated_at:'is.null'},'PATCH',patch);
   ensure(result.length===1,409,'Project changed during migration. Source retained; next maintenance run will retry.');updated++;
  }
  if(profile){
   const patch={updated_at:now()},copy={...(profile.site_copy||{})};let changed=false;
   if(profile.profile_image_path===x.name)patch.profile_image_path=out.reference;
   if(copy['branding.logoPath']===x.name){copy['branding.logoPath']=out.reference;changed=true;}
   if(Array.isArray(copy['profile.certifications'])&&copy['profile.certifications'].some(c=>c?.badge_path===x.name)){copy['profile.certifications']=copy['profile.certifications'].map(c=>c?.badge_path===x.name?{...c,badge_path:out.reference}:c);changed=true;}
   if(changed)patch.site_copy=copy;
   if(Object.keys(patch).length>1){const result=await db(ctx,'portfolio_profile',{id:'eq.main',updated_at:profile.updated_at?'eq.'+profile.updated_at:'is.null'},'PATCH',patch);ensure(result.length===1,409,'Profile changed during migration. Source retained.');updated++;}
  }
  return {remaining:Math.max(0,wanted.size-1),updated};
 }
 async function maintenance(ctx){
  ensure(config.auto,503,'Automatic maintenance is not configured.');
  // Read-only health checks may overlap, but write tasks acquire one owner lease.
  await db(ctx,'portfolio_storage_maintenance',{on_conflict:'user_id'},'POST',{user_id:ctx.uid},'resolution=ignore-duplicates,return=representation');
  const lease=randomUUID(),locked=await db(ctx,'portfolio_storage_maintenance',filter(ctx,{or:'(lease_until.is.null,lease_until.lt.'+now()+')'}),'PATCH',{lease_id:lease,lease_until:new Date(Date.now()+4*60*1000).toISOString(),updated_at:now()});
  if(locked.length!==1)return {running:true};
  const own=filter(ctx,{lease_id:'eq.'+lease}),start=Date.now(),patch={last_run:now(),last_error:null};let result={};
  try{
   await access(ctx);
   const items=await inventory(ctx);
   const aliases=await rows(ctx,'portfolio_storage_assets',{select:'asset_key',asset_key:'like.source/*',provider:'eq.drive',verified:'eq.true',limit:'1000'});
   const archived=new Set(aliases.map(x=>x.asset_key));
   const queue=items.map(item=>({item,key:sourceKey(item)}));
   const todo=queue.filter(({key})=>!archived.has(key));
   patch.archive_total=queue.length;patch.archive_verified=queue.length-todo.length;

   // Retain retry state only for pending versions in the current owner inventory.
   const retries=Object.fromEntries(todo.flatMap(({key})=>{
    const entry=locked[0].archive_retries?.[key];
    return Number.isSafeInteger(entry?.attempts)&&entry.attempts>0&&Number.isFinite(entry.retryAfter)?[[key,entry]]:[];
   }));
   patch.archive_retries=retries;
   const ready=todo.find(({key})=>!retries[key]||retries[key].retryAfter<=start);
   // One operation per invocation, with daily backups prioritized independently of the archive queue.
   // The foreground session accelerates this queue; the daily cron progresses it offline.
   if(config.backup&&locked[0].last_backup!==new Date().toISOString().slice(0,10)&&!String(locked[0].last_error||'').startsWith('Backup retry:')){try{const b=await backup(ctx);patch.last_backup=b.date;result.backup=b;}catch(e){patch.last_error='Backup retry: '+(e?.safe?String(e.message).slice(0,230):'backup verification unavailable');return {backupPending:true,total:patch.archive_total,archived:patch.archive_verified};}}
   else if(ready){
    try{
     await archiveOne(ctx,ready.item);
     delete retries[ready.key];
     patch.archive_verified++;
    }catch(e){
     const attempts=Math.min((retries[ready.key]?.attempts??0)+1,5);
     const hours=Math.min(2**attempts,24);
     retries[ready.key]={attempts,retryAfter:Date.now()+hours*60*60*1000};
     const detail=e?.safe?String(e.message).slice(0,200):'Transfer could not be verified.';
     patch.last_error='File retry scheduled. '+detail;
    }
   }else if(!todo.length&&config.cloudflare){const p=await migratePublished(ctx,items,archived);result.publication=p;if(p.updated)patch.last_publication=now();}
   const archiveRetries=Object.keys(retries).length;
   if(archiveRetries&&!patch.last_error)patch.last_error=archiveRetries===1?'1 file is scheduled for retry.':archiveRetries+' files are scheduled for retry.';
   result={...result,total:patch.archive_total,archived:patch.archive_verified,archiveRetries,elapsedMs:Date.now()-start};
   return result;
  }catch(e){patch.last_error=e?.safe?String(e.message).slice(0,300):'Maintenance stopped safely. The next scheduled run will retry.';throw e;}
  finally{
   const saved=await db(ctx,'portfolio_storage_maintenance',own,'PATCH',{...patch,lease_id:null,lease_until:null,updated_at:now()});
   ensure(saved.length===1,409,'Maintenance status could not be saved because the lease expired.');
  }
 }
 async function maintenanceStatus(ctx){
  const row=(await rows(ctx,'portfolio_storage_maintenance',{select:'last_run,last_error,archive_total,archive_verified,last_backup,last_publication,lease_until,archive_retries',limit:'1'}))[0];
  if(!row)return null;
  const {archive_retries,...status}=row;
  return {...status,archive_retry_count:Object.keys(archive_retries??{}).length};
 }

 async function backup(ctx){
  ensure(config.backup,503,'Configure the independent backup encryption key first.');
  const day=new Date().toISOString().slice(0,10),backupKey='backup/'+day;
  const prior=await asset(ctx,backupKey);
  if(prior){await verifyBackup(ctx,backupKey,day);return {alreadySaved:true,date:day,restoreVerified:true};}
  // Bounded logical backup of only the portfolio's three core tables. No auth records,
  // tokens, library data, unrelated Atelier projects, or private AI material.
  const data={version:1,date:day,tables:{}};let size=0;
  for(const table of ['portfolio_profile','portfolio_projects','portfolio_videos']){
   const all=[];for(let offset=0;offset<=500;offset+=100){
    const page=await db(ctx,table,{select:'*',order:'id.asc',limit:'100',offset:String(offset)},'GET',undefined,'return=representation',5*MIB);
    ensure(Array.isArray(page),502,'Backup export was incomplete.');
    all.push(...page);size+=Buffer.byteLength(JSON.stringify(page));ensure(all.length<=500&&size<=5*MIB,413,'Backup exceeded the free-tier application safety budget.');
    if(page.length<100)break;
   }data.tables[table]=all;
  }
  const envelope=Buffer.from(encrypt(JSON.stringify(data),env.PORTFOLIO_BACKUP_KEY,'portfolio-backup-v1:'+day));
  const p={name:'dataportfolio-'+day+'.json.enc',mime:'application/octet-stream',bytes:envelope.length,sha256:hash(envelope),intent:'backup',category:'database-backups'};
  const started=await begin(ctx,p,{backupKey});
  if(!started.alreadyUploaded){
   const upload=await request(started.sessionUrl,{method:'PUT',headers:{Authorization:'Bearer '+started.accessToken,'Content-Type':p.mime},body:envelope},90000);
   ensure(upload.ok,502,'Encrypted backup upload did not complete.');await verifyFile(ctx,backupKey,started.accessToken);
  }
  await verifyBackup(ctx,backupKey,day);return {alreadySaved:false,date:day,bytes:envelope.length,restoreVerified:true};
 }
 async function verifyBackup(ctx,key,day){
  const a=await access(ctx),row=await verifyFile(ctx,key,a.token),r=await request(DRIVE+'/files/'+row.drive_file_id+'?alt=media',{headers:{Authorization:'Bearer '+a.token}},30000);
  const bytes=await bounded(r,row.bytes);ensure(bytes.length===row.bytes&&hash(bytes)===row.sha256,409,'Backup byte verification failed.');
  const restored=JSON.parse(decrypt(bytes.toString(),env.PORTFOLIO_BACKUP_KEY,'portfolio-backup-v1:'+day).toString());
  ensure(restored.version===1&&restored.date===day&&['portfolio_profile','portfolio_projects','portfolio_videos'].every(t=>Array.isArray(restored.tables?.[t])&&restored.tables[t].length<=500),409,'Backup restore validation failed.');
 }
 return {config,owner,serviceContext,connect,connection,access,disconnect,begin,verifyFile,list,publish,backup,migrateLegacy,publishExisting,maintenance,maintenanceStatus,readArchived};
}
// Called by the AI handlers only after verifying the owner or background worker.
export async function readArchivedAiSource(userId,path,maxBytes,{env=process.env,fetcher=fetch}={}){
 const s=service(env,fetcher);
 if(!s.config.auto||userId!==env.STUDIO_OWNER_USER_ID||!path.startsWith(userId+'/'))return null;
 return s.readArchived(s.serviceContext(),'portfolio-ai-private',path,maxBytes);
}
export async function handleStorage(req,{env=process.env,fetcher=fetch}={}){
 try{
  ensure(req.method==='POST'&&req.headers.get('origin')===SITE&&new URL(req.url).origin===SITE&&req.headers.get('x-requested-with')==='DataPortfolioStudio',403,'Use the production Portfolio Studio.');
  const p=await json(new Response(req.body,{headers:req.headers}),64*1024);
  const s=service(env,fetcher);
  if(!s.config.enabled){ensure(p.action==='status',503,'Storage automation is disabled.');return reply({ok:true,enabled:false});}
  const ctx=await s.owner(req);
  let result;
  switch(p.action){
   case 'read-project-file':{
    ensure(typeof p.path==='string'&&p.path.length<=200&&/^(covers|reports)\/[A-Za-z0-9_.-]+\.(png|jpe?g|webp|pdf)$/i.test(p.path),400,'Invalid project attachment path.');
    const file=await s.readArchived(ctx,'portfolio-media',p.path,MAX_PUBLIC);
    if(!file)return reply({ok:false},404);
    ensure(Object.hasOwn(PUBLIC_TYPES,file.mime),415,'Unsupported project attachment type.');
    let offset=0;
    const stream=new ReadableStream({
     pull(controller){
      if(offset>=file.bytes.length){controller.close();return;}
      const chunk=file.bytes.subarray(offset,offset+64*1024);
      offset+=chunk.length;
      controller.enqueue(chunk);
     }
    });
    return new Response(stream,{headers:{'Content-Type':file.mime,'Content-Disposition':'attachment','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
   }
   case 'status':{const c=s.config.google?await s.connection(ctx):null;result={...s.config,connected:!!c,maintenance:s.config.auto?await s.maintenanceStatus(ctx):null};break;}
   case 'connect':result=await s.connect(ctx,p.code);break;
   case 'disconnect':result=await s.disconnect(ctx);break;
   case 'list':result=await s.list(ctx);break;
   case 'maintenance':result=await s.maintenance(ctx);break;
   case 'drive-start':result=await s.begin(ctx,p.file,{browser:true});break;
   case 'drive-finalize':{const f=await s.verifyFile(ctx,p.assetKey);result={assetKey:f.asset_key,fileId:f.drive_file_id,verified:true};break;}
   case 'publish':result=await s.publish(ctx,p.assetKey,p.publicConfirmed);break;
   case 'backup':result=await s.backup(ctx);break;
   case 'migrate-legacy':ensure(p.publicConfirmed===true,400,'Confirm migration of the reviewed public media inventory.');result=await s.migrateLegacy(ctx);break;
   case 'publish-existing':result=await s.publishExisting(ctx,p);break;
   default:throw err(400,'Unknown storage operation.');
  }
  return reply({ok:true,...result});
 }catch(e){return failure(e);}
}
export async function handleStorageBackup(req,{env=process.env,fetcher=fetch}={}){
 try{
  ensure(env.VERCEL_ENV==='production'&&req.method==='GET'&&env.CRON_SECRET&&env.CRON_SECRET.length>=24&&same(req.headers.get('authorization'),'Bearer '+env.CRON_SECRET),401,'Unauthorized backup request.');
  const s=service(env,fetcher);if(!s.config.auto)return reply({ok:true,skipped:true});
  const ctx=s.serviceContext();return reply({ok:true,...await s.maintenance(ctx)});
 }catch(e){return failure(e);}
}
