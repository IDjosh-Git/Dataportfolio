import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('every public and private page uses the shared loader component',()=>{
 const pages=['index','projects','profile','certifications','contact','case-study','questions','reset-password','owner'];
 for(const name of pages){
  const html=fs.readFileSync(`public/${name}.html`,'utf8');
  assert.match(html,/href="unified-glass-loader\.css(?:\?v=[^"]*)?" data-unified-loader/,name);
  assert.equal((html.match(/class="[^"]*\bsite-load-indicator\b[^"]*"/g)||[]).length,1,`${name} has one loader root`);
  for(const className of ['site-load-brand','site-load-brand-mark','site-load-josh-logo','site-load-brand-caption','site-load-track'])
   assert.match(html,new RegExp(`class="[^"]*\\b${className}\\b`),`${name} has ${className}`);
  assert.doesNotMatch(html,/site-load-(?:emblem|shell|monogram|orbit)/,`${name} has no legacy loader`);
  assert.doesNotMatch(html,/<style id="(?:public-brand-loader|unified-studio-loader|josh-static-loader-logo)">/,`${name} has no duplicate inline loader styles`);
 }
});
test('the shared loader owns visual styling, Studio startup states, and reduced motion',()=>{
 const css=fs.readFileSync('public/unified-glass-loader.css','utf8');
 assert.match(css,/\.site-load-indicator\s*\{\s*--load-bg/);
 assert.match(css,/html\.owner-admin-page\[data-studio-startup\]/);
 assert.match(css,/studio-startup-reload/);
 assert.match(css,/prefers-reduced-motion/);
 assert.doesNotMatch(css,/backdrop-filter|premium-loader-(?:halo|aura|float)/);
 for(const name of ['home','case','owner','questions','reset']){
  const pageCss=fs.readFileSync(`styles/pages/${name}.css`,'utf8');
  assert.doesNotMatch(pageCss,/\.site-load-[\w-]*/);
 }
});
test('brand cache persists across tabs with safe fallback',()=>{const js=fs.readFileSync('public/portfolio-branding.js','utf8');assert.match(js,/localStorage\.setItem\(CACHE_KEY/);assert.match(js,/localStorage\.getItem\(CACHE_KEY/);assert.match(js,/img\.onerror = \(\) => \{ img\.hidden = true/);});
