/** Validate each public HTML route and same-origin static references without network access. */
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const root=path.resolve('public');
const pages=fs.readdirSync(root).filter(n=>n.endsWith('.html'));
for(const page of pages){
 test(`public route ${page} has valid document and local references`,()=>{
  const html=fs.readFileSync(path.join(root,page),'utf8');
  assert.match(html,/<!doctype html/i);
  assert.match(html,/<title[\s>]/i);
  for(const match of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)){
   const url=match[1];
   if(!url||/^(?:https?:|data:|mailto:|tel:|#|javascript:|\/\/)/i.test(url))continue;
   const pathname=url.split(/[?#]/)[0];
   // Vercel serves Speed Insights from a platform route, not a public file.
   if(pathname==='/_vercel/speed-insights/script.js')continue;
   if(!pathname||/\{\{|\$\{|%[0-9A-F]{2}/i.test(pathname))continue;
   const target=path.resolve(pathname.startsWith('/')?root:path.join(root,path.dirname(page)),pathname.replace(/^\//,''));
   assert.ok(target.startsWith(root+path.sep)||target===root,`Escaping public root: ${page}: ${url}`);
   // Many pages intentionally use extensionless SPA redirects; check only asset links.
   if(/\.(?:css|js|mjs|png|jpe?g|webp|svg|woff2?|ico)$/i.test(pathname))
    assert.ok(fs.existsSync(target),`Missing asset in ${page}: ${url}`);
  }
 });
}
