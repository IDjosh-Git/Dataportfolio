import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const source=fs.readFileSync('public/site-palette-bootstrap.js','utf8');
const lum=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('30 unique presets, 60 accessible colour pairs, grouped dropdown and valid icon assets',async()=>{
 const {window:w}=new JSDOM('<html data-palette="orange" data-theme="dark"></html>',{url:'https://example.com',runScripts:'outside-only'});
 w.fetch=async()=>({ok:true,json:async()=>[]});w.matchMedia=()=>({matches:false,addEventListener(){}});
 try{
 w.eval(source);await w.PortfolioSitePalette.ready;const api=w.PortfolioSitePalette;
 assert.equal(api.registry.length,30);assert.equal(new Set(api.registry.map(r=>r.key)).size,30);
 const markup=fs.readFileSync('public/owner.html','utf8');const select=markup.match(/<select id="studioThemeSelect"[\s\S]*?<\/select>/)[0];assert.equal((select.match(/<optgroup /g)||[]).length,5);
 for(const entry of api.registry){
 assert.ok(select.includes('value="'+entry.key+'"'));assert.ok(fs.existsSync('public/assets/portfolio-mark-'+entry.key+'.svg'));
 for(const mode of ['light','dark']){
  const p=api.resolveTheme(entry.key,{},mode);for(const [fg,bg] of [['text','bg'],['surfaceText','surface'],['onPrimary','primary'],['link','bg'],['surfaceLink','surface']])assert.ok(contrast(p[fg],p[bg])>=4.5,entry.key+' '+mode+' '+fg);
  assert.ok(contrast(p.primary,p.bg)>=3,entry.key+' '+mode+' action contrast');
  assert.notEqual(p.bg,p.surface,entry.key+' '+mode+' surface distinction');
  api.apply(entry.key);api.applyMode(mode,true);
  assert.equal(w.document.documentElement.dataset.themePreset,entry.key);
  assert.equal(w.document.documentElement.dataset.palette,entry.base);
  assert.equal(w.document.documentElement.style.getPropertyValue('--auth-bg'),p.bg);
 }}
 }finally{w.close();}
});
test('new theme saves through backward-compatible profile field and existing appearance JSON',async()=>{
 const {window:w}=new JSDOM('<html data-palette="orange" data-theme="dark"></html>',{url:'https://example.com',runScripts:'outside-only'});
 w.fetch=async()=>({ok:true,json:async()=>[{active_palette:'blue',site_copy:{'appearance.preset':'azure-intelligence','appearance.mode':'light'}}]});
 try{w.eval(source);await w.PortfolioSitePalette.ready;assert.equal(w.document.documentElement.dataset.themePreset,'azure-intelligence');assert.equal(w.document.documentElement.dataset.palette,'blue');assert.equal(JSON.parse(w.localStorage.getItem('idowu-portfolio-published-appearance-v1')).palette,'azure-intelligence');}finally{w.close();}
});
