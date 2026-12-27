// Static-only deployment. No R2, no Worker runtime, no billing subscription.
// Use --verify for existing published files; --deploy requires a scoped Workers Scripts Edit token.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const origin='https://portfolio-media.esoterikjoshua-801.workers.dev',account='801e63fc0fc3e004042890d1ba040a36',worker='portfolio-media';
const seedNames=["hero-analytics-workspace.webp","hero-workspace.webp","josh-loader-logo.webp","pwa-icon-192.png"];
const max=20*1024*1024;
const mimeExt={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','application/pdf':'pdf'};
const hash=b=>createHash('sha256').update(b).digest('hex');
const keyOK=p=>typeof p==='string'&&p.length<=200&&/^(covers|gallery|profile|branding|reports|certifications|badges)\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|pdf)$/i.test(p)&&!p.split('/').some(x=>!x||x==='.'||x==='..');
function magic(b,t){
 if(t==='image/png')return b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));
 if(t==='image/jpeg')return b[0]===255&&b[1]===216&&b[2]===255;
 if(t==='image/webp')return b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';
 if(t==='application/pdf')return b.toString('ascii',0,5)==='%PDF-';return false;
}
export function validatePackage(p){
 if(p?.version!==1||p.publicConfirmed!==true||!keyOK(p.sourcePath)||!Object.hasOwn(mimeExt,p.mediaType)||!Number.isSafeInteger(p.bytes)||p.bytes<1||p.bytes>max||typeof p.base64!=='string'||p.base64.length>Math.ceil(max/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(p.base64))throw Error('Invalid public media package');
 if((p.mediaType==='application/pdf')!==/\.pdf$/i.test(p.sourcePath))throw Error('Media type does not match public path');
 const b=Buffer.from(p.base64,'base64');if(b.length!==p.bytes||hash(b)!==p.sha256||!magic(b,p.mediaType))throw Error('Invalid media hash, size or signature');
 return {key:p.sourcePath,url:'/published/'+p.sha256+'.'+mimeExt[p.mediaType],bytes:b,mime:p.mediaType};
}
export function mapSource(s,map){const re=/\/\* PUBLIC_MAP_START \*\/[\s\S]*?\/\* PUBLIC_MAP_END \*\//;if(!re.test(s))throw Error('Missing public map marker');return s.replace(re,()=> '/* PUBLIC_MAP_START */'+JSON.stringify(map)+'/* PUBLIC_MAP_END */');}
async function inventory(){
 const files=new Map(),map={};let count=0,total=0;
 for(const name of seedNames){const bytes=await fs.readFile('public/assets/'+name);files.set('/assets/'+name,{bytes,mime:name.endsWith('.png')?'image/png':'image/webp'});}
 let names=[];try{names=await fs.readdir('cloudflare-public-media');}catch(e){if(e.code!=='ENOENT')throw e;}
 for(const name of names.sort()){
  if(!/^portfolio-public-[a-f0-9]{12}\.json$/.test(name))continue;
  const file='cloudflare-public-media/'+name;const stat=await fs.stat(file);
  if(!stat.isFile()||stat.size>Math.ceil(max/3)*4+2000)throw Error('Invalid package size');
  const x=validatePackage(JSON.parse(await fs.readFile(file,'utf8')));
  if(Object.hasOwn(map,x.key))throw Error('Duplicate public path; remove old package explicitly');
  map[x.key]=x.url;files.set(x.url,x);count++;total+=x.bytes;
  if(count>1000||total>250*1024*1024)throw Error('Application publication budget exceeded (1000 files or 250 MiB)');
 }
 return {files,map,count,total};
}
async function verify(files){
 for(const [url,x] of files){
  const r=await fetch(origin+url,{redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!r.ok||r.headers.get('content-type')?.split(';')[0]!==x.mime)throw Error('Cloudflare verification failed '+url+' HTTP '+r.status);
  const b=Buffer.from(await r.arrayBuffer());if(hash(b)!==hash(x.bytes))throw Error('Cloudflare byte verification failed '+url);
 }
}
async function deploy(files){
 const token=process.env.CLOUDFLARE_API_TOKEN;
 if(!token)throw Error('Configure a scoped Cloudflare Workers Scripts Edit credential in a protected environment. No deployment attempted.');
 // This legacy direct deployer must never replace an automation-managed manifest.
 if(process.env.PORTFOLIO_LEGACY_STATIC_DEPLOY!=='1')throw Error('Legacy static deployment is disabled. Use Studio storage orchestration. Read docs/storage-automation.md.');
 const base='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers';
 const request=async(url,method,body,auth=token)=>{
  const r=await fetch(url,{method,headers:{Authorization:'Bearer '+auth,...(body instanceof FormData?{}:{'Content-Type':'application/json'})},body:body instanceof FormData?body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
  const j=await r.json();if(!r.ok||!j.success)throw Error('Cloudflare deployment API returned HTTP '+r.status);return j.result;
 };
 const manifest={},lookup=new Map();
 for(const [name,x] of files){const h=hash(Buffer.from(x.bytes.toString('base64')+name.split('.').at(-1))).slice(0,32);manifest[name]={hash:h,size:x.bytes.length};lookup.set(h,x);}
 const s=await request(base+'/scripts/'+worker+'/assets-upload-session','POST',{manifest});
 let completion=s.buckets.length===0?s.jwt:null;
 for(const bucket of s.buckets){const form=new FormData();for(const h of bucket){const x=lookup.get(h);if(!x)throw Error('Unexpected Cloudflare asset hash');form.append(h,new Blob([x.bytes.toString('base64')],{type:x.mime}),h);}const r=await request(base+'/assets/upload?base64=true','POST',form,s.jwt);if(r?.jwt)completion=r.jwt;}
 if(!completion)throw Error('Cloudflare upload incomplete');
 const form=new FormData();form.append('metadata',new Blob([JSON.stringify({compatibility_date:'2026-12-27',assets:{jwt:completion,config:{html_handling:'none',not_found_handling:'none',_headers:'/assets/*\n  Cache-Control: public, max-age=86400\n  X-Content-Type-Options: nosniff\n  Access-Control-Allow-Origin: *\n/published/*\n  Cache-Control: public, max-age=31536000, immutable\n  X-Content-Type-Options: nosniff\n  Access-Control-Allow-Origin: *'}}})],{type:'application/json'}));
 await request(base+'/scripts/'+worker,'PUT',form);
 await request(base+'/scripts/'+worker+'/subdomain','POST',{enabled:true,previews_enabled:false});
}
async function main(){
 const {files,map,count,total}=await inventory();
 if(process.argv.includes('--deploy'))await deploy(files);
 if(process.argv.includes('--verify')||process.argv.includes('--deploy')){
  await verify(files);
  console.log('Verified '+files.size+' assets byte-for-byte on Cloudflare.');
  if(process.argv.includes('--write-map')){const target='public/portfolio-cloud-media.js';await fs.writeFile(target,mapSource(await fs.readFile(target,'utf8'),map));}
 }else console.log(JSON.stringify({seedAssets:seedNames.length,publishedPackages:count,publishedBytes:total,mode:'dry-run'}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
