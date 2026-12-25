import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
const names=['index.html','profile.html','projects.html','certifications.html','contact.html'];
const links=['/','/profile.html','/projects.html','/certifications.html','/contact.html'];
const expectedSections={
 'index.html':['home','featured-work','home-selected-work','report-process','home-credentials','youtube'],
 'profile.html':['what-i-do','about'],
 'projects.html':['v58-page-intro','projects'],
 'certifications.html':['v58-page-intro','v50Credentials'],
 'contact.html':['v58-page-intro','contact']
};
for(const name of names){
 test(`${name} starts with final five-page navigation and theme-aware progress`,()=>{
  const html=fs.readFileSync(`public/${name}`,'utf8');
  const desktop=html.match(/<nav aria-label="Primary navigation"[\s\S]*?<\/nav>/)?.[0];
  const mobile=html.match(/<nav aria-label="Mobile navigation"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(desktop && mobile);
  for(const nav of [desktop,mobile]){
   const hrefs=[...nav.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
   assert.deepEqual(hrefs.slice(0,5),links);
  }
  assert.match(html, /id="public-first-paint"/);
  assert.match(html, /site-load-indicator/);
  assert.match(html, /portfolio-motion\.js/);
 });
 test(`${name} contains only its own content sections`,()=>{
  const {window}=new JSDOM(htmlFor(name));
  try {
   const sections=[...window.document.getElementById('main-content').children]
    .map(element=>element.id || element.className);
   assert.deepEqual(sections,expectedSections[name]);
  } finally {
   window.close();
  }
 });
}
function htmlFor(name) { return fs.readFileSync(`public/${name}`,'utf8'); }
test('multipage script never replaces live navigation nodes',()=>{
 const script=fs.readFileSync('public/portfolio-v58-pages.js','utf8');
 assert.doesNotMatch(script,/replaceChildren|insertBefore/);
});
test('public content waits for published appearance and opens on request failure',async()=>{
 const files=[...names,'case-study.html','questions.html','reset-password.html'];
 for(const file of files){
  const html=htmlFor(file);
  assert.match(html,/id="public-appearance-gate"/);
  assert.match(html,/\.public-page-startup:not\(\.public-nav-ready\) \.site-load-indicator\{animation:none!important;opacity:1!important;visibility:visible!important\}/);
  assert.match(html,/html:not\(\.public-page-startup\) \.site-load-indicator\{display:none!important\}/);
  assert.match(html,/dataset\.palette='monochrome'/);
  assert.match(html,/\.site-load-track i\{background:var\(--startup-accent\)!important\}/);
  assert.doesNotMatch(html,/DOMContentLoaded[^\n]*classList\.add\('public-nav-ready'\)/);
 }
 const bootstrap=fs.readFileSync('public/site-palette-bootstrap.js','utf8');
 const motion=fs.readFileSync('public/portfolio-motion.js','utf8');
 for(const succeeds of [true,false]){
  const {window:w}=new JSDOM('<html class="site-palette-pending" data-palette="orange"><body><div class="site-load-indicator"></div></body></html>',{
   url:'https://portfolio.example/',runScripts:'outside-only'
  });
  try {
   const root=w.document.documentElement;
   let resolveRequest;
   w.fetch=()=>new Promise(resolve=>{resolveRequest=resolve;});
   w.console.warn=()=>{};
   w.matchMedia=()=>({matches:true});
   w.requestAnimationFrame=callback=>callback();
   w.eval(bootstrap);
   w.eval(motion);
   w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
   assert(root.classList.contains('site-palette-pending'));
   assert(!root.classList.contains('public-nav-ready'));
   assert(w.document.querySelector('.site-load-indicator'));
   resolveRequest({ok:succeeds,status:503,json:async()=>[{active_palette:'mint',site_copy:{'appearance.mode':'light'}}]});
   await w.PortfolioSitePalette.ready;
   assert(!root.classList.contains('site-palette-pending'));
   assert(root.classList.contains('public-nav-ready'));
   assert.equal(root.dataset.palette,succeeds?'mint':'orange');
   if(succeeds) assert.equal(root.dataset.theme,'light');
   assert.equal(w.document.querySelector('.site-load-indicator'),null);
  } finally {
   w.close();
  }
 }
});
test('returning visitors keep the last published palette if the request fails',async()=>{
 const {window:w}=new JSDOM('<html data-palette="monochrome" data-theme="dark"></html>',{
  url:'https://portfolio.example/',runScripts:'outside-only'
 });
 try {
  const root=w.document.documentElement;
  const key='idowu-portfolio-published-appearance-v1';
  w.localStorage.setItem(key,JSON.stringify({palette:'galactic',mode:'light'}));
  w.localStorage.setItem('idowu-portfolio-theme','dark');
  w.console.warn=()=>{};
  let succeed=false;
  w.fetch=async()=>({ok:succeed,status:503,json:async()=>[{active_palette:'mint',site_copy:{'appearance.mode':'dark'}}]});
  w.eval(fs.readFileSync('public/site-palette-bootstrap.js','utf8'));
  assert.equal(root.dataset.palette,'galactic');
  assert.equal(root.dataset.siteMode,'light');
  assert.equal(root.dataset.theme,'dark');
  assert.equal(await w.PortfolioSitePalette.ready,false);
  assert.equal(root.dataset.palette,'galactic');
  succeed=true;
  assert.equal(await w.PortfolioSitePalette.refresh(),true);
  assert.equal(root.dataset.palette,'mint');
  assert.deepEqual(JSON.parse(w.localStorage.getItem(key)),{palette:'mint',mode:'dark'});
 } finally {
  w.close();
 }
});
test('the outgoing document clears a completed loader before a history restore',()=>{
 const {window:w}=new JSDOM('<html><body><div class="site-load-indicator"></div></body></html>',{
  url:'https://portfolio.example/',runScripts:'outside-only'
 });
 try {
  w.matchMedia=()=>({matches:false});
  w.requestAnimationFrame=callback=>callback();
  w.eval(fs.readFileSync('public/portfolio-motion.js','utf8'));
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  assert(w.document.querySelector('.site-load-indicator.is-complete'));
  w.dispatchEvent(new w.PageTransitionEvent('pagehide',{persisted:true}));
  w.dispatchEvent(new w.PageTransitionEvent('pageshow',{persisted:true}));
  assert.equal(w.document.querySelector('.site-load-indicator'),null);
  assert(w.document.documentElement.classList.contains('public-nav-ready'));
 } finally {
  w.close();
 }
});
test('only same-origin document navigation covers the outgoing portfolio page',()=>{
 const {window} = new JSDOM('<html data-public-page="home"></html>', {
  url:'https://portfolio.example/', runScripts:'outside-only'
 });
 try {
  window.navigation = new window.EventTarget();
  window.eval(fs.readFileSync('public/portfolio-v58-pages.js','utf8'));
  const covered = () => window.document.documentElement.classList.contains('public-page-departing');
  const signal = new window.AbortController();
  const navigate = (url, sameDocument=false, downloadRequest=null) => {
   const event = new window.Event('navigate');
   Object.assign(event, {destination:{url, sameDocument}, downloadRequest, signal:signal.signal});
   window.navigation.dispatchEvent(event);
  };
  navigate('https://portfolio.example/#youtube',true);
  navigate('https://elsewhere.example/projects.html');
  navigate('https://portfolio.example/work.pdf',false,'work.pdf');
  assert.equal(covered(),false);
  navigate('https://portfolio.example/projects.html');
  assert.equal(covered(),true);
  window.dispatchEvent(new window.PageTransitionEvent('pageshow'));
  assert.equal(covered(),true);
  window.dispatchEvent(new window.PageTransitionEvent('pageshow',{persisted:true}));
  assert.equal(covered(),false);
  navigate('https://portfolio.example/profile.html');
  signal.abort();
  assert.equal(covered(),false);
 } finally {
  window.close();
 }
});
