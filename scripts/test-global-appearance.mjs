import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const bootstrap = readFileSync('public/site-palette-bootstrap.js', 'utf8');
const owner = readFileSync('public/owner.html','utf8');
const palette = readFileSync('public/owner-palette.js','utf8');
function makePage({saved={active_palette:'agency',site_copy:{'appearance.mode':'light'}},local=null}={}) {
 const events=[],requests=[];
 const root={dataset:{palette:'wine',theme:'dark'},style:{},classList:{remove(name){events.push(['removed',name]);}}};
 const meta={content:''},icon={href:''};
 const document={documentElement:root,querySelector:s=>s==='meta[name="theme-color"]'?meta:null,getElementById:id=>id==='themeFavicon'?icon:null};
 const window={dispatchEvent:event=>events.push([event.type,event.detail])};
 class CustomEvent{constructor(type,{detail}){this.type=type;this.detail=detail;}}
 const fetch=async url=>{requests.push(url);return {ok:true,json:async()=>[saved]};};
 const localStorage={getItem:key=>key==='idowu-portfolio-theme'?local:null};
 vm.runInNewContext(bootstrap,{document,window,fetch,localStorage,CustomEvent,Set,AbortController,setTimeout,clearTimeout});
 return {root,requests,events,ready:window.PortfolioSitePalette.ready,window};
}
test('published JSON mode and palette become defaults on a new device',async()=>{
 const p=makePage();await p.ready;
 assert.equal(p.root.dataset.palette,'agency');assert.equal(p.root.dataset.theme,'light');
 assert.equal(p.root.dataset.siteMode,'light');
 assert(p.requests[0].includes('active_palette,site_copy'));
 assert(!p.requests[0].includes('active_theme_mode'));
 assert(p.events.some(e=>e[0]==='portfolio-site-mode-change'));
});
test('visitor preference overrides shared light/dark without overriding palette',async()=>{
 const p=makePage({saved:{active_palette:'solara',site_copy:{'appearance.mode':'light'}},local:'dark'});await p.ready;
 assert.equal(p.root.dataset.palette,'solara');assert.equal(p.root.dataset.theme,'dark');assert.equal(p.root.dataset.siteMode,'light');
});
test('unmigrated database still displays saved palette without SQL errors',async()=>{
 const p=makePage({saved:{active_palette:'orange',site_copy:{}}});await p.ready;
 assert.equal(p.root.dataset.palette,'orange'); assert.equal(p.requests.length,1);
});
test('one owner-only appearance controller, no floating duplicate or schema migration dependency',()=>{
 assert(owner.includes('id="adminAppearanceSlot"'));
 for(const value of ['dark','light']) assert(owner.includes(`data-site-mode-choice="${value}"`));
 assert(!owner.includes('data-theme-switch'),'owner floating color switch must be absent');
 assert.equal((palette.match(/async function persistMode/g)||[]).length,1);
 assert.equal((palette.match(/async function flushModeChanges/g)||[]).length,1);
 assert(palette.includes("paintMode(mode); // Update the slider/ARIA before any network work."));
 assert.equal((palette.match(/async function savePalette/g)||[]).length,1);
 assert(palette.includes(".update({active_palette: palette})"));
 assert(palette.includes("'appearance.mode': mode"));
 assert(palette.includes(".select('site_copy,updated_at')"));
 assert(palette.includes(".eq('updated_at', row.updated_at)"));
 assert(palette.includes('client.auth.getUser()'));
 assert(!palette.includes('active_theme_mode'));
 assert(!palette.includes('localStorage.setItem'));
 const shortcut=readFileSync('public/admin-studio-saas.js','utf8');
 assert(shortcut.includes("section.closest('.admin-appearance-editor')"));
 assert(!shortcut.includes("querySelector('[data-theme-switch]')"));
});

test('admin appearance is above workspace content and spans the mobile actions grid',()=>{
 const css=readFileSync('styles/modules/auth-appearance-studio-2026.css','utf8');
 assert.match(css,/#adminPanel \.admin-top\s*\{[^}]*position:relative;z-index:20/);
 assert.match(css,/#adminPanel \.admin-appearance-editor\s*\{[^}]*grid-column:1 \/ -1;width:100%/);
 assert.match(css,/#adminPanel \.palette-menu\s*\{[^}]*max-width:min\(252px,calc\(100vw - 56px\)\)/);
});
