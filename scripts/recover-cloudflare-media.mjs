// Recover only the already-reviewed published legacy cover/gallery inventory.
// No credentials, retries, original object mutations, or public Git commits.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validatePackage} from './cloudflare-static-media.mjs';
const input=JSON.parse(await fs.readFile('docs/cloudflare-public-allowlist.json','utf8'));
const origin='https://hotysnqorkqbiconjskl.supabase.co';
if(input.origin!==origin||input.bucket!=='portfolio-media'||!Array.isArray(input.items)||input.items.length>100)throw Error('Invalid approved inventory');
const max=15*1024*1024,seen=new Set();let planned=0;
for(const item of input.items){if(!/^(covers|gallery)\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp)$/i.test(item.path)||item.path.split('/').some(x=>!x||x==='.'||x==='..')||seen.has(item.path)||!Number.isSafeInteger(item.bytes)||item.bytes<1||item.bytes>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(item.mime))throw Error('Invalid approved source');seen.add(item.path);planned+=item.bytes;}
if(planned>max)throw Error('Approved byte budget exceeded');
const packages=[];let received=0;
for(const item of input.items){
 const url=origin+'/storage/v1/object/public/portfolio-media/'+item.path.split('/').map(encodeURIComponent).join('/');
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok){await response.body?.cancel();throw Error('Source GET returned HTTP '+response.status+'; recovery stopped without retry.');}
 if(response.headers.get('content-type')?.split(';')[0]!==item.mime){await response.body?.cancel();throw Error('Source content type changed');}
 const reader=response.body.getReader(),chunks=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;received+=value.byteLength;if(n>item.bytes||received>max){await reader.cancel();throw Error('Approved source byte budget exceeded');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
 if(n!==item.bytes)throw Error('Source size changed');const b=Buffer.concat(chunks);const p={version:1,publicConfirmed:true,sourcePath:item.path,mediaType:item.mime,bytes:n,sha256:createHash('sha256').update(b).digest('hex'),base64:b.toString('base64')};validatePackage(p);packages.push(p);
}
await fs.mkdir('cloudflare-public-media',{recursive:true});
for(const [i,p] of packages.entries())await fs.writeFile('cloudflare-public-media/portfolio-public-'+p.sha256.slice(0,12)+(i?'':'')+'.json',JSON.stringify(p));
console.log('Recovered '+packages.length+' verified published objects; '+received+' bytes. No source data modified.');
