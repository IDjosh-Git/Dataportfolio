// One-time, bounded transfer of explicitly allowlisted public media. Never called by build.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const ORIGIN='https://hotysnqorkqbiconjskl.supabase.co';
const BASE=ORIGIN+'/storage/v1/object/public/portfolio-media/';
const LIMIT=15*1024*1024;
const types={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/avif':'avif'};
export function validateInventory(inventory){
 if(inventory.origin!==ORIGIN||inventory.bucket!=='portfolio-media'||!Array.isArray(inventory.items)||inventory.items.length>100)throw Error('Invalid public media inventory');
 const seen=new Set();let bytes=0;
 for(const item of inventory.items){
  if(!/^(covers|gallery)\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|avif)$/i.test(item.path)||item.path.split('/').some(p=>!p||p==='.'||p==='..')||seen.has(item.path)||!Object.hasOwn(types,item.mime)||!Number.isSafeInteger(item.bytes)||item.bytes<1||item.bytes>5*1024*1024)throw Error('Unapproved media entry');
  seen.add(item.path);bytes+=item.bytes;
 }
 if(bytes>LIMIT)throw Error('Media byte budget exceeded');
 return inventory.items;
}
function magicMatches(data,mime){
 if(mime==='image/png')return data.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));
 if(mime==='image/jpeg')return data[0]===255&&data[1]===216&&data[2]===255;
 if(mime==='image/webp')return data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP';
 if(mime==='image/avif')return data.toString('ascii',4,8)==='ftyp'&&/avif|avis/.test(data.toString('ascii',8,32));
 return false;
}
export async function downloadMedia(inventory,fetcher=fetch){
 const items=validateInventory(inventory),files=new Map(),map={};let received=0;
 for(const item of items){
  const url=BASE+item.path.split('/').map(encodeURIComponent).join('/');
  const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(20000)});
  if(response.status===402||response.status===429){await response.body?.cancel();throw Error('Supabase bandwidth restriction: HTTP '+response.status+'. Transfer stopped without retry.');}
  if(!response.ok||response.headers.get('content-type')?.split(';')[0].toLowerCase()!==item.mime){await response.body?.cancel();throw Error('Public image unavailable or unexpected content type: '+response.status);}
  const reader=response.body.getReader();const chunks=[];let size=0;
  try{
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;received+=value.byteLength;if(size>item.bytes||received>LIMIT){await reader.cancel();throw Error('Media byte budget exceeded');}chunks.push(Buffer.from(value));}
  }finally{reader.releaseLock();}
  const data=Buffer.concat(chunks);if(size!==item.bytes||!magicMatches(data,item.mime))throw Error('Media changed or failed format validation; refresh inventory.');
  const file=createHash('sha256').update(data).digest('hex')+'.'+types[item.mime];
  files.set(file,data);map[item.path]='/assets/mirrored-media/'+file;
 }
 return {map,files,received};
}
export function updateMap(source,map){
 const re=/\/\* MIRROR_MAP_START \*\/[\s\S]*?\/\* MIRROR_MAP_END \*\//;
 if(!re.test(source))throw Error('Mirror map marker missing');
 return source.replace(re,()=> '/* MIRROR_MAP_START */'+JSON.stringify(map)+'/* MIRROR_MAP_END */');
}
async function main(){
 const inventory=JSON.parse(await fs.readFile('docs/public-media-mirror-allowlist.json','utf8'));
 const target='public/portfolio-responsive-media.js',source=await fs.readFile(target,'utf8');
 const {map,files,received}=await downloadMedia(inventory);
 const next=updateMap(source,map);const dir='public/assets/mirrored-media';await fs.mkdir(dir,{recursive:true});
 for(const [name,data] of files)await fs.writeFile(path.join(dir,name),data);
 await fs.writeFile(target,next);
 console.log('Mirrored '+Object.keys(map).length+' published images; '+received+' bytes, '+files.size+' unique static objects.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
