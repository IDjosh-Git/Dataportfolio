import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const code=readFileSync(join('public','site-palette-bootstrap.js'),'utf8');
function makePage({saved={active_palette:'blue',active_theme_mode:'light'},local=null,legacy=false}={}){
 const events=[];const requests=[];
 const root={dataset:{palette:'wine',theme:'dark'},style:{},classList:{remove(name){events.push(['removed',name]);}}};
 const meta={content:''};const icon={href:''};
 const doc={documentElement:root,querySelector:(s)=>s==='meta[name="theme-color"]'?meta:null,getElementById:(id)=>id==='themeFavicon'?icon:null};
 const window={dispatchEvent(event){events.push([event.type,event.detail]);}};
 class CustomEvent{constructor(type,{detail}){this.type=type;this.detail=detail;}}
 const fetch=async url=>{requests.push(url);if(legacy&&url.includes('active_theme_mode'))return {ok:false,status:400};return {ok:true,json:async()=>[saved]};};
 const localStorage={getItem:key=>key==='idowu-portfolio-theme'?local:null};
 const scope={document:doc,window,fetch,localStorage,CustomEvent,Set,AbortController,setTimeout,clearTimeout};
 vm.runInNewContext(code,scope);
 return {root,requests,events,ready:window.PortfolioSitePalette.ready,window,meta,icon};
}
test('shared admin palette and mode become defaults for a new browser',async()=>{
 const state=makePage({saved:{active_palette:'agency',active_theme_mode:'light'}});
 await state.ready;
 assert.equal(state.root.dataset.palette,'agency');
 assert.equal(state.root.dataset.theme,'light');
 assert.equal(state.root.dataset.siteMode,'light');
 assert.equal(state.root.style.colorScheme,'light');
 assert(state.requests[0].includes('active_palette,active_theme_mode'));
 assert(state.requests[0].includes('id=eq.main'));
 assert(state.events.some(x=>x[0]==='portfolio-site-mode-change'));
});
test('an intentional local contrast mode is preserved but published palette is shared',async()=>{
 const state=makePage({saved:{active_palette:'solara',active_theme_mode:'light'},local:'dark'});
 await state.ready;
 assert.equal(state.root.dataset.palette,'solara');
 assert.equal(state.root.dataset.theme,'dark');
 assert.equal(state.root.dataset.siteMode,'light');
});
test('pre-migration database retains global palette with graceful legacy query',async()=>{
 const state=makePage({saved:{active_palette:'orange'},legacy:true});
 await state.ready;
 assert.equal(state.root.dataset.palette,'orange');
 assert.equal(state.root.dataset.theme,'dark');
 assert.equal(state.requests.length,2);
 assert(state.requests[1].includes('select=active_palette&id=eq.main'));
});
test('admin controls are scoped to authenticated portal and use verified writes',()=>{
 const owner=readFileSync('public/owner.html','utf8');
 const script=readFileSync('public/owner-palette.js','utf8');
 assert(owner.includes('id="adminAppearanceSlot"'));
 assert(owner.includes('data-site-mode-choice="light"'));
 assert(owner.includes('data-site-mode-choice="dark"'));
 assert(script.includes(".update({ active_palette: palette })"));
 assert(script.includes('.update({active_theme_mode:mode})'));
 assert(script.includes('client.auth.getUser()'));
 assert(script.includes('new MutationObserver(syncPlacement)'));
 assert(!script.includes('localStorage.setItem'));
});
