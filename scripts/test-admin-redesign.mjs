import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {JSDOM} from 'jsdom';
const read=name=>fs.readFileSync('public/'+name,'utf8');
test('project cards have independent spacing and admin wrappers expose the workspace canvas',()=>{
 const css=read('portfolio-owner.css');
 assert.match(css,/\.admin-redesign \.manage-grid\{display:grid;gap:14px\}/);
 assert.match(css,/\.manage-grid > \.manage-card\{[^}]*border:1px solid var\(--ad-line\)!important;[^}]*border-radius:12px/);
 assert.match(css,/\.admin-redesign :is\(\.tab-page,\.ad-page-layout,\.ad-page-body,\.manage-grid,[^}]+\.ad-page-body > form\{background:transparent!important;border:0!important/);
 assert.match(css,/\.admin-redesign :is\(\.owner-homeprofile-editor,\.owner-home-stats,\.v50-cert-manager\)\{[^}]*border-top:1px solid var\(--ad-line\)/);
});
async function studio(){const dom=new JSDOM(read('owner.html'),{runScripts:'outside-only',url:'https://portfolio.example/owner.html'}),w=dom.window;await new Promise(r=>w.document.readyState==='loading'?w.document.addEventListener('DOMContentLoaded',r,{once:true}):r());w.CSS={escape:s=>s};w.HTMLElement.prototype.scrollIntoView=function(){};w.eval(read('admin-v52-unified.js'));const controls=[...w.document.querySelectorAll('input,select,textarea,button')];w.eval(read('admin-redesign.js'));w.eval(read('admin-mode-v55.js'));return {w,dom,controls};}

test('dashboard shortcuts still work when a data refresh replaces their content',async()=>{
 const ui=await studio(),w=ui.w;let navigations=0;w.document.querySelector('#adminTabList [data-tab="manage"]').addEventListener('click',()=>navigations++);w.eval(read('admin-studio.js'));
 const replacement=w.document.createElement('button');replacement.dataset.adminGo='manage';replacement.innerHTML='<span>Manage projects</span>';w.document.getElementById('panel-overview').append(replacement);replacement.querySelector('span').click();assert.equal(navigations,1);w.close();
});
test('redesign composes all twelve management pages without replacing bound controls',async()=>{const ui=await studio();assert.equal(ui.w.document.querySelectorAll('.ad-page-heading').length,12);assert.equal(ui.w.document.querySelectorAll('.ad-page-guide').length,10);for(const original of ui.controls)assert(original.isConnected,original.id||original.textContent);const ids=[...ui.w.document.querySelectorAll('[id]')].map(n=>n.id);assert.equal(new Set(ids).size,ids.length);ui.w.close();});
test('Homepage sections open as focused pages and retain their save forms',async()=>{
 const {w}=await studio();
 try {
  w.eval(read('owner-homepage-editor.js'));
  const panel=w.document.getElementById('panel-homepage');
  panel.hidden=false;
  const overview=panel.querySelector('#homepageEditorOverview');
  const page=panel.querySelector('#homeEditorPage');
  const form=panel.querySelector('#homepageEditorForm');
  const buttons=[...overview.querySelectorAll('[data-homepage-section]')];
  const tabs=[...page.querySelectorAll('[data-homepage-tab]')];
  assert.deepEqual(buttons.map(button=>button.dataset.homepageSection),['hero','profile','featured','reportProcess','stats']);
  assert.deepEqual(tabs.map(tab=>tab.dataset.homepageTab),['hero','profile','featured','reportProcess','stats']);
  assert.equal(overview.hidden,false);
  assert.equal(page.hidden,true);
  const titles={hero:'Hero',profile:'Profile card',featured:'Featured project',reportProcess:'How I Build Reports',stats:'Quick stats'};
  for(const button of buttons) {
   button.click();
   const section=panel.querySelector(`[data-homepage-editor="${button.dataset.homepageSection}"]`);
   const selectedTab=tabs.find(tab=>tab.dataset.homepageTab===button.dataset.homepageSection);
   assert.equal(page.hidden,false);
   assert.equal(panel.querySelector('#homeEditorPageTitle').textContent,titles[button.dataset.homepageSection]);
   assert.equal(selectedTab.getAttribute('aria-pressed'),'true');
   assert.equal(tabs.filter(tab=>tab.getAttribute('aria-pressed')==='true').length,1);
   assert.equal(button.getAttribute('aria-current'),'page');
   assert.equal(buttons.filter(item=>item.dataset.selected==='true').length,1);
   assert.equal(section.hidden,false);
   assert.equal([...panel.querySelectorAll('[data-homepage-editor]')].filter(item=>!item.hidden).length,1);
   if(button.dataset.homepageSection==='stats') {
    assert.equal(form.hidden,true);
    assert.equal(panel.querySelector('#homepageStatsForm').closest('#homeEditorStats'),section);
    assert.equal(panel.querySelector('#saveHomepageStats').form.id,'homepageStatsForm');
   } else {
    assert.equal(form.hidden,false);
    const fields=[...section.querySelectorAll('input,select,textarea')];
    assert(fields.length>0);
    assert(fields.every(field=>field.form.id==='homepageEditorForm'));
   }
   panel.querySelector('[data-homepage-back]').click();
   assert.equal(overview.hidden,false);
   assert.equal(page.hidden,true);
   assert.equal(button.getAttribute('aria-current'),'page');
  }
  tabs.find(tab=>tab.dataset.homepageTab==='featured').click();
  assert.equal(panel.querySelector('[data-homepage-editor="featured"]').hidden,false);
  assert.equal(panel.querySelector('[data-homepage-editor="hero"]').hidden,true);
  assert.equal(tabs.find(tab=>tab.dataset.homepageTab==='featured').getAttribute('aria-pressed'),'true');
  panel.querySelector('[data-homepage-back]').click();
  assert.equal(w.document.activeElement,buttons.find(button=>button.dataset.homepageSection==='featured'));
  assert.equal(panel.querySelector('#homeSaveBtn').form.id,'homepageEditorForm');
 } finally {
  w.close();
 }
});
test('Homepage focused editors remain hidden when the legacy form layout applies',()=>{
 const css=read('portfolio-owner.css');
 assert.match(css,/#homepageEditorForm:not\(\[hidden\]\)\{display:grid!important/);
 assert.match(css,/\.homepage-editor-tab\[aria-pressed="true"\]/);
 assert.match(css,/\.homepage-editor-shortcut\[data-selected="true"\]/);
});
test('Dashboard prioritizes actions and metrics ahead of projects and diagnostics',async()=>{
 const {w}=await studio();
 try {
  const panel=w.document.getElementById('panel-overview');
  assert.equal(panel.querySelector('.ad-page-heading h2').textContent,'Dashboard');
  assert(panel.querySelector('.ad-page-heading [data-admin-go="project"]'));
  assert(panel.querySelector('.ad-page-heading #studioNewSkill'));
  assert.equal(panel.querySelectorAll('.studio-kpi-icon svg').length,4);
  const body=panel.querySelector('.ad-page-body');
  const sections=[...body.children].filter(element=>!element.classList.contains('ad-legacy-heading'));
  assert.deepEqual(sections.map(element=>element.className),[
   'studio-kpi-grid','dashboard-work-grid','studio-workspace-strip','ad-health-disclosure'
  ]);
  assert(panel.querySelector('.dashboard-work-grid #overviewRecentProjects'));
  assert(panel.querySelector('.dashboard-work-grid #overviewCaseStudyDescription'));
  assert.equal(panel.querySelector('.ad-health-disclosure').open,false);
 } finally {
  w.close();
 }
});
test('identity and writing forms gain distinct field groups while retaining form ownership',async()=>{const ui=await studio();assert.equal(ui.w.document.querySelectorAll('#profileForm .ad-editor-card').length,3);for(const id of ['profileName','shortBio','publicEmail','experienceStartDate'])assert.equal(ui.w.document.getElementById(id).form.id,'profileForm');assert.equal(ui.w.document.getElementById('aboutBioEditor').form.id,'aboutEditorForm');assert.equal(ui.w.document.querySelector('.ad-ai-workspace').open,false);assert(ui.w.document.querySelector('.ad-ai-workspace #aiDraftFiles'));ui.w.close();});
test('admin appearance uses one icon-only toggle and does not alter public theme',async()=>{const ui=await studio();const before=ui.w.document.documentElement.dataset.theme;const icon=ui.w.document.getElementById('adminModeIcon');assert.ok(icon);assert.equal(ui.w.document.querySelector('.ad-studio-mode'),null);const initialMode=ui.w.document.documentElement.dataset.adminMode;assert.ok(['light','dark'].includes(initialMode));icon.click();assert.equal(ui.w.document.documentElement.dataset.theme,before);assert.equal(ui.w.document.documentElement.dataset.adminMode,initialMode==='dark'?'light':'dark');icon.click();assert.equal(ui.w.document.documentElement.dataset.adminMode,initialMode);ui.w.close();});
test('library search and visibility filters act on real project identities',async()=>{const ui=await studio(),w=ui.w;w.portfolioProjectsSnapshot=[{id:'a',is_published:true},{id:'b',is_published:false}];const list=w.document.getElementById('adminProjects');list.innerHTML='<article class="manage-card">Sales dashboard<button data-edit-project="a">Edit</button></article><article class="manage-card">Private analysis<button data-edit-project="b">Edit</button></article>';await new Promise(r=>setTimeout(r,0));const filter=w.document.getElementById('adProjectVisibility');filter.value='draft';filter.dispatchEvent(new w.Event('change'));assert.equal(list.children[0].hidden,true);assert.equal(list.children[1].hidden,false);const search=w.document.getElementById('adProjectSearch');search.value='missing';search.dispatchEvent(new w.Event('input'));assert.equal(w.document.getElementById('adProjectCount').textContent,'0 of 2 projects');assert.equal(w.document.querySelector('.ad-empty-state').hidden,false);w.close();});
test('original guided editor remains operable inside redesigned project workspace',async()=>{const ui=await studio();for(const button of ui.w.document.querySelectorAll('[data-project-step]')){button.click();assert.equal(ui.w.document.getElementById('projectSection_'+button.dataset.projectStep).hidden,false);}assert.equal(ui.w.document.getElementById('projectSubmitBtn').form.id,'projectForm');ui.w.close();});
