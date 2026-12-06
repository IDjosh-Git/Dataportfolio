import fs from 'node:fs';
import {createHash} from 'node:crypto';
const webp='public/assets/josh-loader-logo.webp';
const failures=[];
if(!fs.existsSync(webp)) failures.push('Missing optimized Josh WebP asset');
for(const name of fs.readdirSync('public').filter(x=>x.endsWith('.html'))){
 const html=fs.readFileSync(`public/${name}`,'utf8');
 if(html.includes('josh-loader-logo.png')) failures.push(`${name} still references unoptimized loader logo`);
}
if(failures.length){console.error(failures.join('\n'));process.exit(1);}
console.log(`Optimized image validation passed (${createHash('sha256').update(fs.readFileSync(webp)).digest('hex').slice(0,12)}).`);
