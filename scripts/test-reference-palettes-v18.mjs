import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read = p => readFileSync(p,'utf8');
const manifest = JSON.parse(read('styles/manifest.json')).bundles;
const css = read('styles/modules/reference-palettes-v18.css');
const themes = [
  {id:'galactic',name:'Galactic Pulse',colors:['#0F1A2F','#2CE6D6','#FF4D8A','#E9E9F0']},
  {id:'alpine',name:'Alpine Dusk',colors:['#FFFFFF','#676F9D','#424769','#2D3250','#F9B17A']}
];
const html = read('public/owner.html');
const controller = read('public/owner-palette.js');
const bootstrap = read('public/site-palette-bootstrap.js');
const mode = read('public/ui-enhancements.js');
test('new references remain two independent selectable themes, and old themes stay available',()=>{
 for(const t of themes){
  assert.match(html,new RegExp(`data-palette-choice="${t.id}"`));
  assert.match(controller,new RegExp(`'${t.id}'`));
  assert.match(bootstrap,new RegExp(`'${t.id}'`));
  assert.match(mode,new RegExp(`'${t.id}'`));
  assert.match(read('public/theme-personalities.js'),new RegExp(`${t.id}:'unified'`));
  for(const c of t.colors) assert(css.toLowerCase().includes(c.toLowerCase()),`${t.name} ${c} absent`);
  assert(existsSync(`public/assets/portfolio-mark-${t.id}.svg`));
 }
 for(const p of ['wine','blue','orange','solara','agency','mint'])assert.match(controller,new RegExp(`'${p}'`));
 assert.match(controller,/\['galactic', 'alpine'\]\.includes\(palette\) && requestedMode !== 'dark'/);
 assert(!/localStorage\.setItem\([^)]*palette/.test(controller),'Admin palette must be published to Supabase');
 assert.match(controller,/\.update\(\{active_palette: palette\}\)/);
});
test('theme styling ships to all five HTML entry points and their built site copies',()=>{
 for(const [name,parts] of Object.entries(manifest)){
  assert(parts.includes('reference-palettes-v18.css'),name);
  assert(parts.indexOf('mint-circuit-theme.css')<parts.indexOf('reference-palettes-v18.css'),name);
  assert(parts.indexOf('reference-palettes-v18.css')<parts.indexOf('portfolio-premium-v12.css'),name);
  for(const t of themes){
   assert(read(`public/${name}`).includes(`data-palette="${t.id}"`),`${name} missing ${t.id}`);
  }
  assert.equal(read(`public/${name}`),read(`site/${name}`),`${name} not deployed`);
 }
 for(const page of ['index.html','owner.html','questions.html','case-study.html','reset-password.html']){
  const source=read(`public/${page}`);
  assert(source.includes('site-palette-bootstrap.js'),page);
  assert.equal(source,read(`site/${page}`),`${page} not in deployment`);
 }
});
test('both new themes have accessible light and dark mode tokens for public and Studio',()=>{
 for(const t of themes){
  for(const mode of ['light','dark']){
   const at = mode==='light' ? `[data-theme="light"]` : '';
   assert(css.includes(`html[data-palette="${t.id}"]${at} body:not(.owner-body)`),`missing ${t.id} ${mode} public tokens`);
   assert(css.includes(`html[data-palette="${t.id}"]${at} body.owner-body`),`missing ${t.id} ${mode} Studio tokens`);
  }
  assert(css.includes(`.palette-swatch[data-swatch="${t.id}"]`));
  assert(css.includes(`html[data-palette="${t.id}"] .site-load-indicator`));
 }
 assert(css.includes('prefers-reduced-motion:reduce'));
 assert(css.includes('max-height:min(72dvh,580px)'));
 assert.match(read('portfolio-reference-palettes-v18.sql'),/galactic.*alpine/s);
});
