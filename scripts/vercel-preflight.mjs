import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const errors=[];
if(Number(process.versions.node.split('.')[0])!==24) errors.push(`Node ${process.version} unsupported; use Node 24.x`);
if(pkg.engines?.node!=='24.x') errors.push('Set package.json engines.node to 24.x');
if(!fs.existsSync('package-lock.json')) errors.push('Missing package-lock.json; npm ci requires a lockfile');
for(const name of ['jsdom','pdf-lib','pdfjs-dist']) {try {require.resolve(name);}catch{errors.push(`Missing ${name}; run npm ci --include=dev`);}}
for(const file of ['styles/manifest.json','scripts/bundle-styles.mjs']) if(!fs.existsSync(file)) errors.push(`Missing build input: ${file}`);
if(errors.length){console.error('Vercel preflight failed:\n'+errors.map(e=>' - '+e).join('\n'));process.exit(1);}
console.log('Vercel preflight passed.');
