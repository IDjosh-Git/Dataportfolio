import fs from 'node:fs';
import path from 'node:path';
const totals={css:0,js:0,images:0};const files=[];
function walk(dir){if(!fs.existsSync(dir))return;for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const full=path.join(dir,entry.name);if(entry.isDirectory())walk(full);else if(entry.isFile()){
 const group=/\.css$/i.test(full)?'css':/\.m?js$/i.test(full)?'js':/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(full)?'images':null;
 if(group){const bytes=fs.statSync(full).size;totals[group]+=bytes;files.push({file:full,bytes,group});}
 }}}
walk('public');files.sort((a,b)=>b.bytes-a.bytes);
const warnings=files.filter(x=>x.bytes>({images:512000,js:409600,css:307200}[x.group])).map(x=>`${x.file}: large ${x.group} asset`);
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/performance-audit.json',JSON.stringify({totalsBytes:totals,assetCount:files.length,largest:files.slice(0,20),warnings,notes:'Advisory audit; no lossy asset rewrites'},null,2)+'\n');
console.log(`Performance audit complete: ${files.length} assets; ${warnings.length} warnings.`);

if(process.env.PORTFOLIO_ENFORCE_BUDGET === "1" && warnings.length){console.error("Performance budgets exceeded; see reports/performance-audit.json");process.exitCode=1;}
