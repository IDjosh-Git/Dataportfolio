import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve('public');
const pages = fs.readdirSync(root).filter(f=>f.endsWith('.html'));
let revised=0;
for(const page of pages){
 const file=path.join(root,page); let html=fs.readFileSync(file,'utf8');
 html=html.replace(/(<(?:link|script)\b[^>]*?\b(?:href|src)=["'])([^"']+)(["'][^>]*>)/gi,(full,a,url,b)=>{
  if (/^(?:https?:|\/\/|data:|#|\/)/i.test(url)) return full;
  const [asset,query='']=url.split('?');
  if (!/\.(?:css|js)$/i.test(asset) || !fs.existsSync(path.join(root,asset))) return full;
  const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,asset))).digest('hex').slice(0,12);
  const params=new URLSearchParams(query);params.set('v',hash);
  const next=`${asset}?${params.toString()}`;
  if(next!==url) revised++;
  return a+next+b;
 });
 fs.writeFileSync(file,html);
}
console.log(`Fingerprint-based asset versions updated (${revised} references).`);
