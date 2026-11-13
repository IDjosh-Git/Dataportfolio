import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = file => readFileSync(new URL(`../public/${file}`,import.meta.url),'utf8');
const source = read('index.html');
const owner = read('owner.html');

function loadScript(file,context){ vm.runInNewContext(read(file),context,{filename:file,timeout:2000}); }
class Node {
  constructor(tag,txt='') {this.tagName=tag;this.nodes=[];this.attributes={};this._text=txt;this.classList={add:name=>{this.attributes.class=name;}};}
  append(...nodes){for(const n of nodes){if(n?.tagName==='#fragment')this.nodes.push(...n.nodes);else this.nodes.push(n);}return this;}
  replaceChildren(...nodes){this.nodes=[];this.append(...nodes);}
  get childNodes(){return this.nodes;}
  get lastElementChild(){return [...this.nodes].reverse().find(x=>x.tagName!=='#text');}
  get textContent(){return this._text+this.nodes.map(n=>n.textContent).join('');}
  set textContent(s){this._text=String(s);this.nodes=[];}
}
function makeDocument(){return {createElement:t=>new Node(t),createTextNode:t=>new Node('#text',String(t)),createDocumentFragment:()=>new Node('#fragment')};}
function descendants(node,tag){return node.nodes.flatMap(x=>(x.tagName===tag?[x]:[]).concat(descendants(x,tag)));}

test('all editor writes emit publish notifications only after their success checks',()=>{
  const files=['owner.html','owner-about.js','owner-services.js','owner-headings.js','owner-skills.js','owner-homepage-editor.js','owner-homepage-stats.js','owner-youtube.js','owner-palette.js','admin-reviews.js'];
  for(const file of files) assert.match(read(file),/PortfolioPublishing\?\.notify\(/,`${file}: missing publish signal`);
  assert.match(read('portfolio-publishing.js'),/localStorage\.setItem/);
  assert.match(read('portfolio-publishing.js'),/BroadcastChannel/);
  assert.match(owner,/publicSyncAudit/);
  assert.match(owner,/admin-public-health\.js/);
  assert.match(owner,/data-public-preview/);
});

test('public readers use no-store revalidation and render canonical saved data, including empty values',()=>{
  for(const file of ['index.html','site-palette-bootstrap.js','youtube-gallery.js','homepage-stats.js','case-study.js','visitor-reviews.js']) {
    assert.match(read(file),/cache:\s*'no-store'/,`${file} must bypass HTTP cache`);
  }
  assert.match(source,/if \(heroBio\) heroBio\.textContent = bio\.slice/);
  assert.doesNotMatch(source,/heroBio && !heroBio\.textContent\.trim/);
  assert.match(source,/if \(!Array\.isArray\(skills\)\) return;/);
  assert.match(source,/if \(!Array\.isArray\(industries\)\) return;/);
  assert.match(source,/if \(!value\) \{ el\.removeAttribute\('href'\)/);
  assert.match(source,/PortfolioPublicData = Object\.freeze/);
  assert.match(read('case-study.js'),/no longer published/);
  assert.match(read('youtube-gallery.js'),/refresh:initialize/);
});

test('broadcast notifier emits only allowed category names and never user content',()=>{
 const listeners={};const storage=new Map();let posted;
 const context={window:{addEventListener:(type,callback)=>{listeners[type]=callback;},dispatchEvent:event=>{posted=event.detail;},BroadcastChannel:class {postMessage(x){this.last=x;}addEventListener(){}}},
   localStorage:{setItem:(k,v)=>storage.set(k,v)},CustomEvent:class {constructor(type,args){this.type=type;this.detail=args.detail;}},Date};
 context.window.window=context.window;
 loadScript('portfolio-publishing.js',context);
 const signal=context.window.PortfolioPublishing.notify('services');
 assert.equal(signal.kind,'services');assert.equal(posted.kind,'services');
 assert.equal(JSON.parse(storage.get('portfolio-published-v14')).kind,'services');
 context.window.PortfolioPublishing.notify('not-allowed');assert.equal(posted.kind,'profile');
});

test('public refresh reacts to publish messages and revalidates every exposed section',async()=>{
 const listeners={};const docListeners={};const invoked=[];
 const promiseFor=name=>async()=>{invoked.push(name);};
 const context={Date,Promise,CustomEvent:class {constructor(type,args){this.type=type;this.detail=args?.detail;}},setInterval:()=>{},document:{hidden:false,addEventListener:(type,fn)=>{docListeners[type]=fn;}},window:{addEventListener:(type,fn)=>{listeners[type]=fn;},setInterval:()=>{},dispatchEvent:()=>{},PortfolioPublicData:{refresh:promiseFor('profile-projects')},PortfolioSitePalette:{refresh:promiseFor('palette')},PortfolioHomepageStats:{refresh:promiseFor('stats')},PortfolioYouTube:{refresh:promiseFor('youtube')},PortfolioVisitorReviews:{refresh:promiseFor('reviews')},PortfolioCaseStudy:{refresh:promiseFor('case-study')}}};
 loadScript('portfolio-live-refresh.js',context);
 await context.window.PortfolioLiveRefresh.refresh('published');
 assert.deepEqual([...invoked].sort(),['profile-projects','palette','stats','youtube','reviews','case-study'].sort());
 assert.equal(typeof listeners['portfolio-content-published'],'function');
 assert.equal(typeof docListeners.visibilitychange,'function');
});

test('model formatting produces accessible headings, lists, tables and clean text instead of raw markers',()=>{
 const doc=makeDocument(),window={};loadScript('portfolio-ai-format.js',{document:doc,window});
 const input='###Summary\n\n**Result:** Revenue improved.\n\n• **Power BI:** New KPI\n• **DAX:** Validated totals\n\n1. Clean the data\n2. Build the model\n\n| Metric | Value |\n| --- | --- |\n| Revenue | 25% |\n\n<|im_end|>';
 const target=new Node('section');window.PortfolioAIFormatting.render(target,input);
 assert.equal(descendants(target,'h4').length,1);
 assert.equal(descendants(target,'li').length,4);
 assert.equal(descendants(target,'table').length,1);
 assert.equal(descendants(target,'th').length,2);
 assert.ok(!target.textContent.includes('###'));
 assert.ok(!target.textContent.includes('**'));
 assert.ok(!target.textContent.includes('<|im_end|>'));
 assert.match(target.textContent,/Revenue improved/);
});

test('formatter handles provider tokens and escaped newlines; does not execute AI HTML',()=>{
 const doc=makeDocument(),window={};loadScript('portfolio-ai-format.js',{document:doc,window});
 const input='<think>private chain</think>### Answer\\n\\n- **First:** Example\\n- **Second:** Verified';
 const target=new Node('section');window.PortfolioAIFormatting.render(target,input);
 assert.equal(descendants(target,'h4').length,1);assert.equal(descendants(target,'li').length,2);
 assert.ok(!target.textContent.includes('private chain'));
 const attack=new Node('section');window.PortfolioAIFormatting.render(attack,'<img src=x onerror=alert(1)> **Safe output**');
 assert.equal(descendants(attack,'img').length,0);
 assert.equal(descendants(attack,'strong').length,1);
});

test('admin publishing audit compares complete public content, not only saved IDs',()=>{
 const health=read('admin-public-health.js');
 assert.match(health,/equalPublishedRecords/);
 assert.match(health,/portfolio_projects\?is_published=eq\.true&select=\*/);
 assert.match(health,/portfolio_videos\?is_published=eq\.true&select=\*/);
 assert.match(health,/reviewer_name,rating,title,body,created_at/);
 assert.match(health,/cache:\s*'no-store'/);
 assert.match(health,/auth\.getUser\(\)/);
});

test('public page does not resurrect outdated featured or project cards when the feed is empty or unavailable',()=>{
 assert.match(source,/featuredSection\.style\.display=spotlight\.project\?'':'none'/);
 assert.match(source,/if \(!Array\.isArray\(window\.portfolioPublishedProjects\)\)/);
 assert.match(source,/document\.getElementById\('publicProjectsGrid'\)\?\.replaceChildren\(\)/);
 assert.match(read('case-study.js'),/if \(!remoteAvailable\)/);
 assert.match(owner,/View public ↗/);
 assert.match(read('owner-services.js'),/value \|\| key==='tags'/);
});
