// One-time approved-public-assets migration. Not called by the build or an automatic schedule.
// Requires AWS CLI v2 and bucket-scoped R2 S3 credentials in environment variables.
// No source deletion, no overwrite, no retry of Supabase quota failures.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {publicObject} from '../lib/r2-storage-contract.mjs';
const exec=promisify(execFile);
const origin='https://hotysnqorkqbiconjskl.supabase.co';
const limit=15*1024*1024;
export function inventoryPlan(inventory){
 if(inventory.origin!==origin||inventory.bucket!=='portfolio-media'||!Array.isArray(inventory.items)||inventory.items.length>100)throw Error('Invalid inventory');
 let total=0;const seen=new Set();
 const items=inventory.items.map(item=>{
  if(!/^(covers|gallery)\//.test(item.path)||seen.has(item.path))throw Error('Unapproved object');
  seen.add(item.path);
  const object=publicObject(item.path,item.mime,item.bytes);
  total+=object.size;
  return {...object,source:item.path,url:origin+'/storage/v1/object/public/portfolio-media/'+item.path.split('/').map(encodeURIComponent).join('/')};
 });
 if(total>limit)throw Error('Migration exceeds byte budget');
 return items;
}
function validImage(bytes,mime){
 if(mime==='image/png')return bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));
 if(mime==='image/jpeg')return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if(mime==='image/webp')return bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
 if(mime==='image/avif')return bytes.toString('ascii',4,8)==='ftyp'&&/avif|avis/.test(bytes.toString('ascii',8,32));
 return false;
}
export async function copyPublic(inventory,{fetcher=fetch,put,head}){
 if(typeof put!=='function'||typeof head!=='function')throw Error('Destination must be configured');
 const items=inventoryPlan(inventory),report=[];
 for(const item of items){
  const r=await fetcher(item.url,{redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!r.ok){await r.body?.cancel();throw Error('Source returned HTTP '+r.status+'; transfer stopped without retry.');}
  if(r.headers.get('content-type')?.split(';')[0].toLowerCase()!==item.mime){await r.body?.cancel();throw Error('Source content type changed');}
  const reader=r.body.getReader(),chunks=[];let n=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>item.size){await reader.cancel();throw Error('Source size exceeded approved size');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
  const bytes=Buffer.concat(chunks);
  if(n!==item.size||!validImage(bytes,item.mime))throw Error('Source size or signature changed');
  const sha256=createHash('sha256').update(bytes).digest('hex');
  const previous=await head(item);
  if(previous&&(previous.sha256!==sha256||previous.size!==n||previous.mime!==item.mime))throw Error('Destination conflict: '+item.key);
  if(!previous)await put(item,bytes,sha256);
  const verified=await head(item);
  if(!verified||verified.sha256!==sha256||verified.size!==n||verified.mime!==item.mime)throw Error('Destination verification failed');
  report.push({source:item.source,key:item.key,bytes:n,sha256,status:previous?'verified-existing':'copied'});
 }
 return report;
}
async function main(){
 const inventory=JSON.parse(await fs.readFile('docs/r2-public-allowlist.json','utf8'));
 const plan=inventoryPlan(inventory);
 if(!process.argv.includes('--execute')){console.log(JSON.stringify({objects:plan.length,bytes:plan.reduce((s,x)=>s+x.size,0),destination:'portfolio-media',mode:'dry-run'},null,2));return;}
 const account=process.env.R2_ACCOUNT_ID||'';
 if(!/^[a-f0-9]{32}$/.test(account)||!process.env.AWS_ACCESS_KEY_ID||!process.env.AWS_SECRET_ACCESS_KEY)throw Error('Configure bucket-scoped R2 credentials securely before executing.');
 const endpoint='https://'+account+'.r2.cloudflarestorage.com';
 const aws=async(args)=>JSON.parse((await exec('aws',['--no-cli-pager','--region','auto','--endpoint-url',endpoint,'s3api',...args],{env:{...process.env,AWS_MAX_ATTEMPTS:'1'},timeout:30000,maxBuffer:1024*1024})).stdout||'{}');
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'portfolio-r2-'));
 const head=async(item)=>{try{const h=await aws(['head-object','--bucket',item.bucket,'--key',item.key]);return {size:h.ContentLength,mime:h.ContentType,sha256:h.Metadata?.sha256};}catch(e){if(/\(404\)|Not Found|NoSuchKey/i.test(String(e.stderr||'')))return null;throw Error('R2 metadata check failed');}};
 const put=async(item,bytes,hash)=>{const file=path.join(dir,'object');await fs.writeFile(file,bytes);try{await aws(['put-object','--bucket',item.bucket,'--key',item.key,'--body',file,'--content-type',item.mime,'--cache-control','public, max-age=86400','--metadata','sha256='+hash,'--if-none-match','*']);}finally{await fs.unlink(file).catch(()=>{});}};
 try{const report=await copyPublic(inventory,{put,head});await fs.writeFile('r2-migration-report.json',JSON.stringify(report,null,2)+'\n');console.log('Verified '+report.length+' objects. Source remains unchanged.');}finally{await fs.rm(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
