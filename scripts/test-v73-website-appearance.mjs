import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const html=fs.readFileSync('public/owner.html','utf8');
const controller=fs.readFileSync('public/owner-palette.js','utf8');
const bootstrap=fs.readFileSync('public/site-palette-bootstrap.js','utf8');
test('predefined website appearance retires all editable colour controls',()=>{
 assert.match(html,/<select id="studioThemeSelect"/);
 assert.equal((html.match(/<select id="studioThemeSelect"[\s\S]*?<\/select>/)[0].match(/<option /g)||[]).length,30);
 assert.doesNotMatch(html,/data-theme-colour=|data-edit-colour=|id="studioColourHex"|<details class="studio-customize-theme"/);
 assert.doesNotMatch(controller,/draftThemes|setThemeColours|closeRolePicker/);
 assert.match(controller,/delete patch\['appearance.themes'\]/);
 assert.match(controller,/\.eq\('updated_at', row.updated_at\)/);
});
test('system default and retired overrides use curated preset and preserve personal mode',async()=>{
 const {window:w}=new JSDOM('<html data-palette="orange" data-theme="dark"></html>',{url:'https://example.com/',runScripts:'outside-only'});
 w.matchMedia=()=>({matches:true,addEventListener(){}});
 w.fetch=async()=>({ok:true,json:async()=>[{active_palette:'blue',site_copy:{'appearance.mode':'system','appearance.themes':{blue:{primary:'#FF0000'}}}}]});
 try{
  w.eval(bootstrap);await w.PortfolioSitePalette.ready;
  const root=w.document.documentElement;
  assert.equal(root.dataset.siteMode,'system');assert.equal(root.dataset.theme,'light');
  assert.equal(w.PortfolioSitePalette.resolveTheme('blue',{primary:'#FF0000'},'light').primary,'#2957AE');
  assert.equal(root.style.getPropertyValue('--resolved-primary'),'#2957AE');
  w.localStorage.setItem('idowu-portfolio-theme','dark');root.dataset.theme='dark';
  w.PortfolioSitePalette.applyMode('system');assert.equal(root.dataset.theme,'dark');
 }finally{w.close();}
});
