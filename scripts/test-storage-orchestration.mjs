import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import fs from 'node:fs';import {JSDOM} from 'jsdom';
import {encrypt,decrypt,publicAsset,validateManifest,configuration,handleStorage,handleStorageBackup} from '../lib/storage-orchestration.mjs';
import {LEGACY_MEDIA} from '../lib/storage-legacy-allowlist.mjs';
const key='ab'.repeat(32),uid='12345678-1234-4234-8234-123456789abc',email='esoterikjoshua@gmail.com',site='https://idjoshportfolio.vercel.app';
const env={SUPABASE_URL:'https://hotysnqorkqbiconjskl.supabase.co',SUPABASE_ANON_KEY:'synthetic-key',STUDIO_OWNER_USER_ID:uid,STUDIO_OWNER_EMAIL:email,GOOGLE_OAUTH_CLIENT_SECRET:'mock-google-secret',PORTFOLIO_STORAGE_KEY:key,CLOUDFLARE_API_TOKEN:'mock-cf-secret',PORTFOLIO_STORAGE_AUTOMATION:'1'};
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
