import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const pages=['index.html','owner.html','case-study.html','questions.html','reset-password.html'];
const bundles=JSON.parse(read('styles/manifest.json')).bundles;
test('all five entry points use the single, fast, non-blocking navigation indicator',()=>{
 for(const page of pages){
  const html=read('public/'+page);
  assert.match(html,/class="site-load-indicator"/);
  assert.match(html,/portfolio-motion\.js/);
  assert(!html.includes('id="portfolio-intro"'));
  assert.match(read('public/portfolio-motion.js'),/DOMContentLoaded/);
 }
 const css=read('styles/modules/experience-finish-2026.css');
 assert.match(css,/\.site-load-indicator\{[\s\S]*?pointer-events:none/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/:focus-visible/);
});
test('monogram is shared and no five-image logo stack remains',()=>{
 for(const page of ['index.html','owner.html','case-study.html','questions.html']){
  const html=read('public/'+page);
  assert.match(html,/class="brand-initials"/);
  assert.doesNotMatch(html,/class="theme-logo/);
 }
 for(const name of ['wine','blue','orange','solara','agency']){
  const svg=read('public/assets/portfolio-mark-'+name+'.svg');
  assert.match(svg,/linearGradient/);
  assert.match(svg,/>IJ</);
 }
});
test('all compiled palettes load final design last and remain synchronized',()=>{
 const css=read('styles/modules/experience-finish-2026.css');
 assert.match(css,/html\[data-palette\]\{/); // Wine/default fallback
 for(const name of ['blue','orange','solara','agency']) assert.match(css,new RegExp('data-palette="'+name+'"'));
 for(const [bundle,modules] of Object.entries(bundles)){
  const last = {'portfolio-home.css':'portfolio-navigation-viewport-v9.css','portfolio-case.css':'portfolio-premium-foundation-2026.css','portfolio-owner.css':'portfolio-premium-admin-2026.css','portfolio-questions.css':'portfolio-premium-foundation-2026.css'}[bundle] || 'portfolio-premium-foundation-2026.css';
  assert.equal(modules.at(-1),last,bundle);
  assert.equal(read('public/'+bundle),read('site/'+bundle),bundle);
 }
});
test('spotlight has one status badge, one countdown, and a working case link',()=>{
 const html=read('public/index.html');
 assert.equal((html.match(/class="featured-project-cover-label"/g)||[]).length,1);
 assert.equal((html.match(/id="spotlightCountdown"/g)||[]).length,1);
 assert.match(html,/data-featured="primary-action"/);
 assert(!fs.existsSync('styles/modules/spotlight-weekly.css'));
});
