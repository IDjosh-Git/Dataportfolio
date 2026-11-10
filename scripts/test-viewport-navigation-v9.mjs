import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = file => fs.readFileSync(file,'utf8');
const page=read('public/index.html');
const code=read('public/viewport-navigation-v9.js');
const old=read('public/wine-modern.js');
const css=read('styles/modules/portfolio-navigation-viewport-v9.css');
const manifest=JSON.parse(read('styles/manifest.json')).bundles['portfolio-home.css'];
test('only viewport navigation controls the highlighted section',()=>{
 assert.equal((page.match(/src="viewport-navigation-v9\.js/g)||[]).length,1);
 assert.equal((page.match(/src="navigation-premium-final\.js/g)||[]).length,1);
 assert.ok(!old.includes('function currentSection('));
 assert.match(code,/const landmarks =/);
 assert.match(code,/strongest\.set/);
 assert.match(code,/aria-current/);
 assert.match(code,/requestAnimationFrame/);
 assert.match(code,/ResizeObserver/);
});
test('public links match actual section names and mobile equivalents',()=>{
 for(const [id,label] of [['what-i-do','What I Do'],['about','About Me'],['capabilities','Tools &amp; Skills']]) {
  assert.match(page,new RegExp('href="#'+id+'"[^>]*>\\s*<span[^>]*>'+label));
 }
});
test('both public and mobile links respect palette and accessibility',()=>{
 assert.deepEqual(manifest.filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).slice(-4,-1),['portfolio-navigation-viewport-v9.css','homepage-kinetic-v11.css','portfolio-premium-v12.css']);
 assert.match(css,/\[aria-current="location"\]/);
 assert.match(css,/var\(--site-accent\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/:focus-visible/);
});

