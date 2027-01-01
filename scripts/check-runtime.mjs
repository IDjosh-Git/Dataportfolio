import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const pages={'index.html':['portfolio-home.css','unified-glass-loader.css','premium-five-themes.css','public-navigation-layout.css','editorial-public-system.css','portfolio-panel.css','/public-navigation-component.css'],'owner.html':['portfolio-owner.css','unified-glass-loader.css','premium-five-themes.css'],'case-study.html':['portfolio-case.css','unified-glass-loader.css','premium-five-themes.css','public-navigation-layout.css','editorial-public-system.css','portfolio-panel.css','/public-navigation-component.css'],'questions.html':['portfolio-questions.css','unified-glass-loader.css','premium-five-themes.css','public-navigation-layout.css','editorial-public-system.css','portfolio-panel.css','/public-navigation-component.css'],'reset-password.html':['portfolio-reset.css','unified-glass-loader.css','premium-five-themes.css']};
let files=0;
for(const file of [...walk('public'),...walk('api'),...walk('lib'),...walk('netlify')]){
 if(/\.(?:js|mjs)$/.test(file)){const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});assert.equal(result.status,0,`${file}: ${result.stderr}`);files++;}
}
for(const [file,expectedStylesheets] of Object.entries(pages)){
 const bundle=expectedStylesheets[0];
 const html=fs.readFileSync('public/'+file,'utf8');const css=fs.readFileSync('public/'+bundle,'utf8');
 const linked=[...html.matchAll(/<link\b[^>]*href=["']([^"']+\.css)(?:\?[^"']*)?["'][^>]*>/gi)].map(m=>m[1]).filter(u=>!/^https?:/.test(u));const route = file === 'index.html' ? 'home' : file === 'owner.html' ? 'owner' : '';
 const variant = route && `premium-five-themes-${route}.css`;
 const expected = variant && fs.existsSync(path.join('public',variant))
   ? expectedStylesheets.map(name => name === 'premium-five-themes.css' ? variant : name)
   : expectedStylesheets;
 assert.deepEqual(linked,expected,`${file}: unexpected stylesheet order or missing stylesheet`);
 for(const stylesheet of linked)assert(fs.existsSync(path.join('public',stylesheet)),`${file}: missing stylesheet ${stylesheet}`);
 assert(html.includes('name="viewport"'));assert(html.includes('site-palette-bootstrap.js'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes(':focus-visible'));assert(css.includes('[hidden]{display:none!important}'));
 for(const match of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)){
  const target=match[1].split(/[?#]/)[0];if(!target||target.startsWith('/')||/^(https?:|data:|mailto:|tel:|\/\/|\{)/.test(target))continue;
  assert(fs.existsSync(path.join('public',target)),`${file}: missing ${target}`);
 }
}
for(const file of walk('public')){const rel=path.relative('public',file);assert(fs.existsSync(path.join('site',rel)),`Mirror missing ${rel}`);assert(fs.readFileSync(file).equals(fs.readFileSync(path.join('site',rel))),`Mirror differs: ${rel}`);}
assert.equal(walk('public').length,walk('site').length);
const home=fs.readFileSync('public/index.html','utf8');
assert(home.includes('id="featuredProjectCard"'),'Missing featured project card');
const contact=fs.readFileSync('public/contact.html','utf8');
for(const id of ['contactForm','contactName','contactEmail','contactSubject','contactMessage','contactSubmit','contactStatus'])assert(contact.includes(`id="${id}"`),`Missing interactive element ${id}`);
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));const used=Object.values(manifest.bundles).flat();assert.equal(used.length,5);assert.equal(fs.readdirSync('styles/pages').length,5);for(const f of used)assert(fs.existsSync('styles/pages/'+f));assert(!fs.existsSync('styles/modules'));
console.log(`Validated ${files} runtime scripts, five page stylesheets, local assets, contact controls and deployment mirror.`);
