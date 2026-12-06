/** Read-only production audit: catches non-lazy media, missing image dimensions,
 * and potentially blocking scripts without altering working application code. */
import fs from 'node:fs';
import path from 'node:path';
const pages=fs.readdirSync('public').filter(n=>n.endsWith('.html'));
const issues=[];
for(const name of pages){
 const html=fs.readFileSync(path.join('public',name),'utf8');
 for(const match of html.matchAll(/<img\b[^>]*>/gi)){
  const tag=match[0];
  if(!/\b(?:width|height)\s*=/.test(tag))issues.push({page:name,type:'image-dimensions',sample:tag.slice(0,120)});
  if(!/\b(?:loading|fetchpriority)\s*=/.test(tag))issues.push({page:name,type:'image-priority',sample:tag.slice(0,120)});
 }
 for(const match of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["'][^"']+["'][^>]*>/gi)){
  const tag=match[0];
  if(!/\b(?:defer|async|type\s*=\s*["']module["'])\b/i.test(tag))issues.push({page:name,type:'blocking-script-review',sample:tag.slice(0,120)});
 }
}
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/runtime-performance.json',JSON.stringify({pagesChecked:pages.length,issueCount:issues.length,issues,advisory:true},null,2)+'\n');
console.log(`Runtime performance audit: ${pages.length} pages, ${issues.length} advisory findings.`);
