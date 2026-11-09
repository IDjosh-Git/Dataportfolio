import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const pages={
 'index.html':'portfolio-home.css','owner.html':'portfolio-owner.css',
 'case-study.html':'portfolio-case.css','questions.html':'portfolio-questions.css',
 'reset-password.html':'portfolio-reset.css'
};
const manifest=JSON.parse(read('styles/manifest.json')).bundles;
test('mint is an independently selectable, persistable sixth portfolio palette',()=>{
 const owner=read('public/owner.html');
 assert.match(owner,/data-palette-choice="mint"/);
 assert.match(owner,/data-swatch="mint"/);
 assert.match(owner,/>Mint Circuit</);
 const code=read('public/owner-palette.js');
 assert.match(code,/allowed\s*=\s*\[[^\]]*'mint'/);
 assert.match(code,/update\(\{active_palette: palette\}\)/);
 assert.match(code,/labels = \{[^\n]*mint: 'Mint Circuit'/);
 for(const name of ['ui-enhancements.js','site-palette-bootstrap.js','theme-personalities.js']){
  assert.match(read('public/'+name),/mint/,name);
 }
 const migration=read('portfolio-mint-circuit-theme-v16.sql');
 assert.match(migration,/CHECK \(active_palette IN \([^)]*'mint'/);
 assert.doesNotMatch(migration,/UPDATE public\.portfolio_profile/i);
 assert(existsSync('public/assets/portfolio-mark-mint.svg'));
});
test('all public and private pages have the new compact animated 3D loader',()=>{
 const css=read('styles/modules/experience-finish-2026.css');
 for(const page of Object.keys(pages)){
  const html=read('public/'+page);
  assert.equal((html.match(/class="site-load-indicator"/g)||[]).length,1,page);
  assert.equal((html.match(/class="site-load-face site-load-/g)||[]).length,6,page);
  assert.match(html,/site-load-orbit/);assert.match(html,/site-load-floor/);
  assert(!html.includes('site-load-footer'),page);
  assert(!html.includes('site-load-glow'),page);
 }
 for(const mark of ['perspective:420px','transform-style:preserve-3d','@keyframes site-load-cube','@keyframes site-load-orbit','pointer-events:none','site-load-safety','prefers-reduced-motion:reduce']) assert(css.includes(mark),mark);
 assert.doesNotMatch(css,/\.site-load-shell\{[^}]*backdrop-filter/s);
 const js=read('public/portfolio-motion.js');
 assert.match(js,/420 - \(performance\.now\(\) - start\)/);
 assert.doesNotMatch(js,/fetch\(/);
});
test('public/Netlify copies and CSS build contain Mint Circuit after semantic layers',()=>{
 for(const [page,bundle] of Object.entries(pages)){
  const html=read('public/'+page);
  assert.equal(html,read('site/'+page),page);
  assert(manifest[bundle].includes('mint-circuit-theme.css'),bundle);
  assert(manifest[bundle].indexOf('mint-circuit-theme.css')>manifest[bundle].indexOf('experience-finish-2026.css'),bundle);
  assert(manifest[bundle].indexOf('mint-circuit-theme.css')<manifest[bundle].indexOf('portfolio-premium-v12.css'),bundle);
  const css=read('public/'+bundle);
  assert.match(css,/html\[data-palette="mint"\]/);
  assert.match(css,/html\[data-theme="light"\]\[data-palette="mint"\]/);
  assert.equal(css,read('site/'+bundle));
 }
 const css=read('styles/modules/mint-circuit-theme.css');
 for(const mark of ['--site-bg:', '--site-on-accent:','--admin-bg:', '--admin-primary:', '.palette-swatch[data-swatch="mint"]']) assert(css.includes(mark));
});
test('fresh visitor receives saved Mint Circuit even if document originally uses Solara',async()=>{
 const script=read('public/site-palette-bootstrap.js');
 const root={dataset:{palette:'solara',theme:'dark'},style:{},classList:{remove(){}}};
 const meta={content:''};const icon={href:''};const events=[];
 const win={dispatchEvent:e=>events.push(e.type)};
 const doc={documentElement:root,querySelector:q=>q==='meta[name="theme-color"]'?meta:null,getElementById:id=>id==='themeFavicon'?icon:null};
 class CustomEvent{constructor(type,{detail}){this.type=type;this.detail=detail;}}
 const context={window:win,document:doc,fetch:async()=>({ok:true,json:async()=>[{active_palette:'mint',site_copy:{'appearance.mode':'light'}}]}),localStorage:{getItem:()=>null},CustomEvent,AbortController,setTimeout,clearTimeout,console};
 vm.runInNewContext(script,context);
 await win.PortfolioSitePalette.ready;
 assert.equal(root.dataset.palette,'mint');assert.equal(root.dataset.theme,'light');
 assert.equal(meta.content,'#f6fbf9');assert.match(icon.href,/portfolio-mark-mint\.svg/);
 assert(events.includes('portfolio-palette-change'));
});
