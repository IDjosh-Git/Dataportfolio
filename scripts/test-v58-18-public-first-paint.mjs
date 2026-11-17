import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const names=['index.html','profile.html','projects.html','certifications.html','contact.html'];
const links=['/','/profile.html','/projects.html','/certifications.html','/contact.html'];
for(const name of names){
 test(`${name} starts with final five-page navigation and theme-aware progress`,()=>{
  const html=fs.readFileSync(`public/${name}`,'utf8');
  const desktop=html.match(/<nav aria-label="Primary navigation"[\s\S]*?<\/nav>/)?.[0];
  const mobile=html.match(/<nav aria-label="Mobile navigation"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(desktop && mobile);
  for(const nav of [desktop,mobile]){
   const hrefs=[...nav.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
   assert.deepEqual(hrefs.slice(0,5),links);
  }
  assert.match(html, /id="public-first-paint"/);
  assert.match(html, /site-load-indicator/);
  assert.match(html, /portfolio-motion\.js/);
 });
}
test('multipage script never replaces live navigation nodes',()=>{
 const script=fs.readFileSync('public/portfolio-v58-pages.js','utf8');
 assert.doesNotMatch(script,/replaceChildren|insertBefore/);
});
