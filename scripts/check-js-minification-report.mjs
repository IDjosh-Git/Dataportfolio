import fs from 'node:fs';
const report=JSON.parse(fs.readFileSync('reports/js-minification.json','utf8'));
if (!Array.isArray(report.files)||!report.files.length) throw new Error('Minification report has no files');
if (report.files.some(x=>!x.file.endsWith('.js')||x.minifiedBytes<=0||x.minifiedBytes>x.originalBytes)) throw new Error('Invalid JavaScript minification output');
const original=report.files.reduce((n,x)=>n+x.originalBytes,0);
const minified=report.files.reduce((n,x)=>n+x.minifiedBytes,0);
if(original!==report.totalOriginal||minified!==report.totalMinified) throw new Error('Minification report totals mismatch');
console.log(`Verified ${report.files.length} minified files; saved ${original-minified} bytes (${((original-minified)/original*100).toFixed(1)}%).`);
