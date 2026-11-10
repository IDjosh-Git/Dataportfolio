import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=f=>fs.readFileSync(f,'utf8');
const owner=read('public/owner.html'),home=read('public/index.html');
const manifest=JSON.parse(read('styles/manifest.json')).bundles;
const source=read('public/admin-workspace-health.js');
function mockWorkspace(){
  const window={};
  const document={readyState:'loading',addEventListener(){},getElementById(){return null;}};
  vm.runInNewContext(source,{window,document,Promise,setTimeout,clearTimeout,Error,AbortController,URL,CustomEvent:class{}}, {timeout:2000});
  return window.AdminWorkspace;
}
test('premium design has one semantic foundation across five deployment bundles',()=>{
 for(const [name,layers] of Object.entries(manifest)){
  assert(layers.includes('portfolio-premium-foundation-2026.css'),name);
  assert.equal(layers.filter(x=>x==='portfolio-premium-foundation-2026.css').length,1,name);
  if(name==='portfolio-home.css'){assert.deepEqual(layers.filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).slice(-6,-1),['portfolio-premium-public-2026.css','portfolio-profile-footer-v8.css','portfolio-navigation-viewport-v9.css','homepage-kinetic-v11.css','portfolio-premium-v12.css']);}
  if(name==='portfolio-owner.css')assert.equal(layers.at(-2),'portfolio-premium-v12.css');
 }
 for(const name of ['portfolio-premium-foundation-2026.css','portfolio-premium-public-2026.css','portfolio-premium-admin-2026.css','portfolio-premium-v12.css']){
  const css=read('styles/modules/'+name);
  assert.match(css,/var\(--/);
  assert.match(css,/max-width:/);
 }
});
test('admin nav is unique, ordered by public sections, and has accessible destination names',()=>{
 const nav=owner.split('id="adminTabList"')[1]?.split('</div>')[0];assert(nav);
 const tabs=[...nav.matchAll(/data-tab="([^"\s]+)"/g)].map(x=>x[1]);
 assert.deepEqual(tabs,['overview','homepage','services','about','skills','profile','headings','project','manage','reviews','youtube','settings']);
 for(const key of ['Home','About Me','What I Do','Tools & Skills','Identity & Contact','Published Projects'])assert(nav.includes(key),key);
 assert.equal(tabs.length,new Set(tabs).size);
 for(const route of ['#what-i-do','#home','#about','#capabilities','#projects','#youtube','#contact'])assert(nav.includes(`data-public-target="${route}"`),route);
});
test('What I Do service editor is coupled to actual four public cards and Supabase merge',()=>{
 const js=read('public/owner-services.js');
 for(let i=0;i<4;i++){
  for(const key of ['title','description','tags'])assert(owner.includes(`name="services.${i}.${key}"`));
  for(const key of ['title','description','tags'])assert(home.includes(`data-service-${key}="${i}"`));
 }
 assert(owner.includes('id="studioServicesSave"'));
 assert(js.includes('portfolio_profile'));
 assert(js.includes(".eq('updated_at',before.updated_at)"));
 assert(home.includes('homepageCopy[prefix+\'title\']'));
});
test('profile fetch is initialized before inline owner controller; retry control is visible only after errors',()=>{
 assert.match(owner,/<script src="admin-workspace-health\.js\?v=[^"]+"><\/script>/);
 assert(owner.indexOf('admin-workspace-health.js')<owner.indexOf('const supabaseClient = supabase.createClient'));
 assert(owner.includes('id="retryProfileLoad"'));
 assert(owner.includes('id="profileRecovery" hidden'));
 assert(owner.includes('readOwnerProfile(supabaseClient)'));
});
test('transient Failed to fetch retries and recovers without creating new data',async()=>{
 const workspace=mockWorkspace();let count=0;
 const client={from(table){assert.equal(table,'portfolio_profile');return {select(cols){assert.equal(cols,'*');return {eq(field,id){assert.equal(field,'id');assert.equal(id,'main');return {maybeSingle:async()=>{count++;if(count===1)throw new TypeError('Failed to fetch');return {data:{id:'main',name:'Published Profile'},error:null};}}}}}}}};
 const result=await workspace.readOwnerProfile(client);
 assert.equal(count,2);assert.equal(result.data.id,'main');assert.equal(result.error,null);
 assert(!workspace.explainProfileError(new Error('Failed to fetch')).includes('saved successfully'));
});
test('permission failures are not blindly retried and are explained',async()=>{
 const workspace=mockWorkspace();let count=0;
 const client={from(){return {select(){return {eq(){return {maybeSingle:async()=>{count++;return {data:null,error:{status:403,message:'permission denied'}};}}}}}}}};
 const r=await workspace.readOwnerProfile(client);
 assert.equal(count,1);assert.equal(r.error.status,403);
 assert.match(workspace.explainProfileError(r.error),/permission|sign in/i);
});

