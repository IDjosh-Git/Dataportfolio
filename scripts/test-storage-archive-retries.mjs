import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {encrypt,handleStorageBackup} from '../lib/storage-orchestration.mjs';

test('scheduled archive progresses past failed files and retries each source version independently',async t=>{
 const hour=60*60*1000,start=Date.parse('2026-12-30T09:00:00Z');
 t.mock.timers.enable({apis:['Date'],now:start});

 const uid='12345678-1234-4234-8234-123456789abc',email='esoterikjoshua@gmail.com';
 const env={
  VERCEL_ENV:'production',SUPABASE_URL:'https://hotysnqorkqbiconjskl.supabase.co',
  SUPABASE_ANON_KEY:'synthetic-key',STUDIO_OWNER_USER_ID:uid,STUDIO_OWNER_EMAIL:email,
  GOOGLE_OAUTH_CLIENT_SECRET:'mock-google-secret',PORTFOLIO_STORAGE_KEY:'ab'.repeat(32),
  PORTFOLIO_STORAGE_AUTOMATION:'1',PORTFOLIO_AUTO_ARCHIVE:'1',
  PORTFOLIO_MAINTENANCE_KEY:'ef'.repeat(32),CRON_SECRET:'s'.repeat(32)
 };
 const bytes=Buffer.from('PDF fixture');
 const sha256=createHash('sha256').update(bytes).digest('hex');
 const mime='application/pdf',folderId='fixturePrivateFolder',driveId='fixturePrivateFile';
 const driveKey='drive/private/originals/'+sha256;
 const driveRow={
  provider:'drive',intent:'private',sha256,bytes:bytes.length,mime,
  drive_file_id:driveId,parent_id:folderId,verified:true
 };
 const file=name=>({bucket_id:'portfolio-media',name,version:'v1',bytes:bytes.length,mime});
 const first=file('reports/a.pdf'),invalid=file('reports/invalid file.pdf'),second=file('reports/b.pdf');
 const inventory=[first,invalid,second],aliases=[],downloads=[];
 const maintenance={lease_id:null};
 let firstAvailable=false;
 const response=data=>Response.json(data);
 const fetcher=async (url,options)=>{
  if(url.endsWith('/portfolio-storage-maintenance')){
   const call=JSON.parse(options.body);
   if(call.action==='inventory')return response(inventory);
   if(call.action==='download'){
    downloads.push(call.name);
    return call.name===first.name&&!firstAvailable?new Response(null,{status:404}):new Response(bytes);
   }
   if(call.table==='portfolio_storage_maintenance'){
    if(call.method==='POST')return response([]);
    if(call.body.lease_id===null)assert.equal(call.params.lease_id,'eq.'+maintenance.lease_id);
    else assert.equal(maintenance.lease_id,null);
    Object.assign(maintenance,structuredClone(call.body));
    return response([maintenance]);
   }
   if(call.table==='portfolio_storage_connections'){
    return response([{google_email:email,refresh_ciphertext:encrypt('synthetic-refresh',env.PORTFOLIO_STORAGE_KEY,'portfolio-drive:'+uid)}]);
   }
   if(call.table==='portfolio_storage_assets'){
    if(call.method==='POST'){
     assert.equal(call.body.verified,true);
     assert.equal(call.body.sha256,sha256);
     aliases.push(call.body);
     return response([call.body]);
    }
    if(call.params.asset_key==='like.source/*')return response(aliases);
    if(call.params.asset_key==='eq.'+driveKey)return response([driveRow]);
   }
  }
  if(url==='https://oauth2.googleapis.com/token')return response({access_token:'synthetic-access'});
  if(url.includes('/about?'))return response({user:{emailAddress:email},storageQuota:{limit:'16106127360',usage:'0'}});
  if(url.includes('/files?'))return response({files:[{id:folderId,mimeType:'application/vnd.google-apps.folder',ownedByMe:true,shared:false,trashed:false}]});
  if(url.includes('/files/'+driveId+'?')){
   return response({id:driveId,ownedByMe:true,shared:false,trashed:false,size:bytes.length,
    sha256Checksum:sha256,mimeType:mime,parents:[folderId],
    appProperties:{portfolio:'dataportfolio-automation-v1',intent:'private'}});
  }
  assert.fail('Unexpected provider call: '+new URL(url).pathname);
 };
 const run=async()=>{
  const request=new Request('https://idjoshportfolio.vercel.app/api/storage-backup',{
   headers:{authorization:'Bearer '+env.CRON_SECRET}
  });
  const result=await handleStorageBackup(request,{env,fetcher});
  const data=await result.json();
  assert.equal(result.status,200,JSON.stringify(data));
  return data;
 };

 assert.equal((await run()).archiveRetries,1);
 const [firstKey]=Object.keys(maintenance.archive_retries);
 assert.deepEqual(maintenance.archive_retries[firstKey],{attempts:1,retryAfter:start+2*hour});

 t.mock.timers.tick(15*60*1000);
 assert.equal((await run()).archiveRetries,2);
 const invalidKey=Object.keys(maintenance.archive_retries).find(key=>key!==firstKey);
 assert.deepEqual(downloads,[first.name]);

 t.mock.timers.tick(15*60*1000);
 const progressed=await run();
 assert.equal(progressed.archived,1);
 assert.equal(progressed.total,3);
 assert.equal(progressed.archiveRetries,2);
 assert.deepEqual(downloads,[first.name,second.name]);

 assert.equal((await run()).archived,1);
 assert.deepEqual(downloads,[first.name,second.name]);
 t.mock.timers.setTime(start+2*hour);
 await run();
 assert.deepEqual(maintenance.archive_retries[firstKey],{attempts:2,retryAfter:start+6*hour});

 firstAvailable=true;
 inventory.splice(1,1);
 t.mock.timers.setTime(start+6*hour);
 const recovered=await run();
 assert.equal(recovered.archived,2);
 assert.equal(recovered.total,2);
 assert.equal(recovered.archiveRetries,0);
 assert.deepEqual(maintenance.archive_retries,{});
 assert.ok(invalidKey);
 assert.equal(maintenance.last_error,null);
 assert.equal(maintenance.lease_id,null);
 assert.deepEqual(aliases.map(row=>row.name),[second.name,first.name]);
});
