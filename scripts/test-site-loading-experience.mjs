import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(p,'utf8');
const pages = ['index.html','case-study.html','questions.html','owner.html','reset-password.html'];
test('all five entries share the branded loading experience', () => {
 for(const page of pages){
  const html = read('public/'+page);
  assert.equal((html.match(/class="site-load-indicator"/g)||[]).length, 1, page);
  for(const token of ['site-load-shell','site-load-monogram','site-load-track','site-load-orb','portfolio-motion.js']) assert.ok(html.includes(token),page+' '+token);
 }
});
test('loading is themed, nonblocking, and has motion-safe fallback', () => {
 const css = read('styles/modules/experience-finish-2026.css');
 assert.match(css,/\.site-load-indicator\{[\s\S]*?pointer-events:none/);
 assert.match(css,/html\[data-theme="light"\] \.site-load-indicator/);
 assert.match(css,/site-load-safety/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/html\[data-palette\]\{/); // Wine is the default palette.
 for(const palette of ['blue','orange','solara','agency']) assert.ok(css.includes(`data-palette="${palette}"`));
});
test('loader finishes on DOM ready, never waits for APIs', () => {
 const js=read('public/portfolio-motion.js');
 for(const name of ['DOMContentLoaded','page-ready','is-complete','pageshow','420 -']) assert.ok(js.includes(name),name);
 assert.doesNotMatch(js,/fetch\(|addEventListener\('load'/);
});
