import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const source=fs.readFileSync('public/portfolio-release-refresh.js','utf8');
const identity='1'.repeat(40),next='2'.repeat(40);
function harness({path='/',privatePreview=false,online=true}={}){
 const doc=new EventTarget(),win=new EventTarget();let now=20000,remote=identity,reloads=0,requests=0,modal=false;
 const storage=new Map(),timers=[];const el={hidden:false,closest:()=>null,getClientRects:()=>[{}]};
 doc.hidden=false;doc.body={classList:{contains:()=>false},append:()=>{}};doc.activeElement=null;
 doc.querySelector=s=>s.includes('portfolio-release-id')?{content:identity}:null;
 doc.querySelectorAll=()=>[];doc.getElementById=id=>id==='aiWindow'&&modal?el:null;
 doc.createElement=()=>({style:{},setAttribute(){},append(){},addEventListener(){},remove(){}});
 win.setInterval=(fn,ms)=>timers.push({fn,ms});win.confirm=()=>false;
 const nav={onLine:online};
 vm.runInNewContext(source,{window:win,document:doc,location:{pathname:path,search:privatePreview?'?admin_preview=1':'',reload(){reloads++;}},navigator:nav,URLSearchParams,Date:{now:()=>now},AbortSignal,fetch:async(url,options)=>{requests++;assert.equal(url,'/delivery-release.json');assert.equal(options.cache,'no-store');return {ok:true,json:async()=>({releaseId:remote})};},sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
 return {win,doc,nav,timers,setRelease:r=>remote=r,setModal:v=>modal=v,advance:ms=>now+=ms,counts:()=>({reloads,requests})};
}
test('release checks compare the embedded version and wait for a protected modal to close',async()=>{
 const h=harness();await h.win.PortfolioReleaseRefresh.check();assert.equal(h.counts().reloads,0);
 h.setRelease(next);h.setModal(true);h.advance(6000);await h.win.PortfolioReleaseRefresh.check();
 assert.equal(h.win.PortfolioReleaseRefresh.pending(),next);assert.equal(h.counts().reloads,0);
 h.setModal(false);h.advance(9000);h.timers.find(t=>t.ms===5000).fn();assert.equal(h.counts().reloads,1);
 h.timers.find(t=>t.ms===5000).fn();assert.equal(h.counts().reloads,1);
});
test('private preview never polls and offline or malformed releases do not reload',async()=>{
 const preview=harness({privatePreview:true});assert.equal(preview.counts().requests,0);
 const h=harness({online:false});assert.equal(h.counts().requests,0);
 h.nav.onLine=true;h.setRelease('invalid');await h.win.PortfolioReleaseRefresh.check();assert.equal(h.counts().reloads,0);
});
test('the signed-in Studio is never force refreshed',async()=>{
 const h=harness({path:'/owner.html'});await h.win.PortfolioReleaseRefresh.check();h.setRelease(next);h.advance(6000);await h.win.PortfolioReleaseRefresh.check();assert.equal(h.counts().reloads,0);
});
test('the production build embeds its release identity in public pages and Studio',()=>{
 const build=fs.readFileSync('scripts/optimize-delivery.mjs','utf8');assert.match(build,/portfolio-release-id/);assert.match(build,/releaseId:identity/);
 for(const page of ['index','profile','projects','certifications','contact','case-study','videos','questions','owner'])assert.match(fs.readFileSync('public/'+page+'.html','utf8'),/portfolio-release-refresh\.js/);
 assert.doesNotMatch(fs.readFileSync('public/reset-password.html','utf8'),/portfolio-release-refresh\.js/);
});

test('assistant removes extra controls and resets through a real icon button',()=>{
 for(const p of ['index','profile','projects','certifications','contact','case-study','videos','questions']){
  const html=fs.readFileSync('public/'+p+'.html','utf8');
  assert.doesNotMatch(html,/id="(?:aiRemember|aiCharacterCount|aiStatusText)"/);
  assert.match(html,/aria-label="Reset conversation" class="ai-clear" id="aiClear"/);
  assert.match(html,/id="aiGenerationControls" hidden/);
 }
});
