/** Safe, idempotent HTML image optimization; preserve eager loader and LCP images. */
import fs from 'node:fs';
import path from 'node:path';
const dir='public';let updated=0;
for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.html'))){
 const file=path.join(dir,name);const original=fs.readFileSync(file,'utf8');
 const html=original.replace(/<img\b[^>]*>/gi,tag=>{
   if(/\b(?:loading|fetchpriority)\s*=/.test(tag)||/site-load|hero|logo|avatar|brand|profile/i.test(tag)) return tag;
   updated++;
   return tag.replace(/\s*\/?\s*>$/,end=>` loading="lazy" decoding="async"${end}`);
 });
 if(html!==original)fs.writeFileSync(file,html);
}
console.log(`HTML image hints added to ${updated} noncritical images.`);
