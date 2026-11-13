import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const manifest = JSON.parse(fs.readFileSync('styles/manifest.json','utf8')).bundles;
const paths = {
  'index.html':'portfolio-home.css',
  'case-study.html':'portfolio-case.css',
  'questions.html':'portfolio-questions.css',
  'owner.html':'portfolio-owner.css',
  'reset-password.html':'portfolio-reset.css'
};
const read = (f)=>fs.readFileSync(f,'utf8');

test('five entry pages load exactly one compiled local CSS bundle in the correct route',()=>{
 for(const [page,bundle] of Object.entries(paths)){
  const html=read('public/'+page);
  const styles=[...html.matchAll(/<link\b[^>]*?href=["']([^"']+\.css)(?:\?[^"']*)?["'][^>]*>/gi)].map(m=>m[1]).filter(h=>!h.startsWith('http'));
  assert.deepEqual(styles,[bundle],`${page} should load one local stylesheet`);
  assert(fs.existsSync('public/'+bundle));
  assert.equal(read('public/'+bundle),read('site/'+bundle));
  assert(html.includes('site-palette-bootstrap.js'),`${page}: palette loading missing`);
  assert(!html.includes('html.site-palette-pending{visibility:hidden!important}'),`${page}: page-wide blanking returned`); // intentionally fails if hidden first paint returns
 }
});

test('compiled CSS retains ordered modules and user-facing accessibility rules',()=>{
 for(const [bundle, modules] of Object.entries(manifest)){
  const css=read('public/'+bundle);
  assert(modules.length>=3,`${bundle}: modules missing`);
  let previous=-1;
  for(const module of modules){
    assert(fs.existsSync('styles/modules/'+module),`Missing source module ${module}`);
    const at=css.indexOf(`/* --- ${module} --- */`);
    assert(at>previous,`${bundle}: stylesheet order changed near ${module}`);
    previous=at;
  }
  assert(css.includes('[hidden]{display:none!important}'));
  assert(css.includes('prefers-reduced-motion:reduce'));
  assert(css.includes(':focus-visible'));
 }
});

test('all mirrored public routes resolve their local assets and support narrow screens',()=>{
 const htmlPages=['index.html','case-study.html','questions.html','owner.html','reset-password.html'];
 for(const page of htmlPages){
  const content=read('public/'+page);
  assert(content.includes('name="viewport"'),`${page}: viewport missing`);
  for(const match of content.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)){
    const target=match[1].split(/[?#]/)[0];
    if(!target||target.startsWith('/')||/^(?:https?:|mailto:|tel:|data:|\/\/)/.test(target))continue;
    if(/^\{|^#/.test(target))continue;
    assert(fs.existsSync(path.join('public',target)),`${page}: missing ${target}`);
  }
  assert.equal(content,read('site/'+page),`${page}: public/site drift`);
 }
});

test('retired standalone themes and duplicate navigation code no longer ship',()=>{
 assert(!fs.existsSync('public/hercules-theme.css'));
 assert(!fs.existsSync('public/navigation-hero-2026.js'));
 for(const file of fs.readdirSync('public').filter(name=>name.endsWith('.css')))
  assert(Object.keys(manifest).includes(file),`Unbundled legacy CSS shipped: ${file}`);
 const home=read('public/index.html');
 assert.equal((home.match(/id="menuBtn"/g)||[]).length,1);
 assert.equal((home.match(/id="mobilePanel"/g)||[]).length,1);
 assert.equal((home.match(/src="navigation-premium-final\.js/g)||[]).length,1);
});
