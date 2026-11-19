import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
const names=['index.html','profile.html','projects.html','certifications.html','contact.html'];
const links=['/','/profile.html','/projects.html','/certifications.html','/contact.html'];
const expectedSections={
 'index.html':['home','featured-work','youtube','cinemaDialog','ai'],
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
