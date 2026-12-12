/** Minify generated first-party JavaScript. Validate all output before replacing any file. */
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
let minify;
try { ({minify}=require('terser')); }
catch { console.error('Terser unavailable. Install the pinned dependency before minifying.'); process.exit(1); }
const root=path.resolve('public');
if (!fs.existsSync(root)) throw new Error('Generated public directory is missing; run the build first.');
const files=fs.readdirSync(root).filter(n=>n.endsWith('.js')&&!n.endsWith('.min.js')).sort();
if (!files.length) throw new Error('No first-party JavaScript files found; refusing a no-op minification.');
const outputs=[];
for (const name of files) {
  const file=path.join(root,name);
  const source=fs.readFileSync(file,'utf8');
  const result=await minify(source,{compress:false,mangle:false,format:{comments:/@license|@preserve|^!/}});
  if (result.error || !result.code) throw new Error(`Unable to minify ${name}`);
  const code=result.code+'\n';
  if (Buffer.byteLength(code)>Buffer.byteLength(source)) throw new Error(`Minification increased size of ${name}`);
  outputs.push({file,name,source,code});
}
// No source is changed until every file has passed validation.
for (const output of outputs) {
  const tmp=output.file+'.minify-tmp';
  fs.writeFileSync(tmp,output.code);
  fs.renameSync(tmp,output.file);
}
const report=outputs.map(({name,source,code})=>({file:name,originalBytes:Buffer.byteLength(source),minifiedBytes:Buffer.byteLength(code)}));
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/js-minification.json',JSON.stringify({files:report,totalOriginal:report.reduce((s,x)=>s+x.originalBytes,0),totalMinified:report.reduce((s,x)=>s+x.minifiedBytes,0)},null,2)+'\n');
console.log(`Minified ${report.length} generated JavaScript files (no compression or mangling).`);
