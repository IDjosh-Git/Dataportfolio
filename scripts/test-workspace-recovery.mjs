import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const read=file=>fs.readFileSync('public/'+file,'utf8');
const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
function cloudBrowser(database=new Map()){
 const dom=new JSDOM('<!doctype html>',{runScripts:'outside-only',url:'https://portfolio.example/owner.html'}),w=dom.window;
 w.crypto.randomUUID=()=>crypto.randomUUID();let user='owner';
 w.supabaseClient={auth:{getUser:async()=>({data:{user:{id:user}}})},from:()=>{
  let op='read',row,filters={};const q={select(){return q},eq(k,v){filters[k]=v;return q},maybeSingle(){return q},insert(v){op='insert';row=v;return q},update(v){op='update';row=v;return q},delete(){op='delete';return q},then(resolve){
   const key=(row?.user_id||filters.user_id)+':'+(row?.key||filters.key),old=database.get(key);
   if(op==='read')return Promise.resolve(resolve({data:old||null}));
   if(op==='insert'&&old)return Promise.resolve(resolve({error:{code:'23505'}}));
   if(op!=='insert'&&old?.revision!==filters.revision)return Promise.resolve(resolve({data:[]}));
   if(op==='delete')database.delete(key);else database.set(key,structuredClone(row));
   return Promise.resolve(resolve({data:[{revision:row?.revision||old?.revision}]}));
  }};return q;
 }};
 w.eval(read('admin-cloud-state.js'));return {dom,w,db:database,setUser:id=>{user=id}};
}
test('cloud recovery compares revisions and cannot overwrite a newer tab',async()=>{
 const first=cloudBrowser(),second=cloudBrowser(first.db);
 await first.w.PortfolioCloudState.read('draft:new');await second.w.PortfolioCloudState.read('draft:new');
 await first.w.PortfolioCloudState.write('draft:new',{values:{title:'First'}});
 await assert.rejects(second.w.PortfolioCloudState.write('draft:new',{values:{title:'Second'}}),error=>error.code==='conflict');
 assert.equal(first.db.get('owner:draft:new').value.values.title,'First');
 await second.w.PortfolioCloudState.read('draft:new');await second.w.PortfolioCloudState.write('draft:new',{values:{title:'Resolved'}});
 await assert.rejects(first.w.PortfolioCloudState.remove('draft:new'),error=>error.code==='conflict');
 first.dom.window.close();second.dom.window.close();
});
test('cloud recovery keys are scoped to authenticated identities',async()=>{
 const ui=cloudBrowser();await ui.w.PortfolioCloudState.write('draft:new',{private:'owner'});ui.setUser('other');
 assert.equal(await ui.w.PortfolioCloudState.read('draft:new'),null);
 assert.equal(ui.db.get('owner:draft:new').value.private,'owner');ui.dom.window.close();
});
test('autosave restores text without restoring publication, verification or destructive media flags',async()=>{
 const dom=new JSDOM(`<form id="projectForm"><input id="editingProjectId" type="hidden"><input id="projectTitle"><input id="projectPublished" type="checkbox" checked><input id="projectClientVerified" type="checkbox" checked><input id="caseField_impact_verified" type="checkbox" checked><input id="removeCurrentCover" type="checkbox"><input id="projectReport" type="file"></form><span id="projectAutosaveStatus"></span><button id="projectAutosaveRestore"></button><button id="projectAutosaveDiscard"></button>`,{runScripts:'outside-only',url:'https://portfolio.example/owner.html'}),w=dom.window;
 const value={time:Date.now(),values:{projectTitle:'Recovered',projectPublished:true,projectClientVerified:true,caseField_impact_verified:true,removeCurrentCover:true}};
 w.PortfolioCloudState={identity:async()=>({user:{id:'owner'}}),read:async()=>({value}),write:async()=>{},remove:async()=>{}};
 w.supabaseClient={};w.confirm=()=>true;w.eval(read('admin-project-autosave.js'));await tick();
 w.document.getElementById('projectAutosaveRestore').click();await tick();
 assert.equal(w.document.getElementById('projectTitle').value,'Recovered');
 for(const id of ['projectPublished','projectClientVerified','caseField_impact_verified','removeCurrentCover'])assert.equal(w.document.getElementById(id).checked,false);
 w.close();
});
async function galleryBrowser(){
 const dom=new JSDOM('<input id="projectReport" type="file"><input id="projectPdfGalleryEnabled" type="checkbox"><span id="projectPdfGalleryStatus"></span><div id="projectPdfGalleryPreview"></div>',{runScripts:'outside-only',url:'https://portfolio.example/owner.html'}),w=dom.window;
 let finishPage;const gated=new Promise(resolve=>finishPage=resolve),revoked=[];
 w.File=File;w.URL.createObjectURL=()=>`blob:https://portfolio.example/${crypto.randomUUID()}`;w.URL.revokeObjectURL=url=>revoked.push(url);
 w.HTMLCanvasElement.prototype.getContext=()=>({});w.HTMLCanvasElement.prototype.toBlob=function(done){done(new Blob(['jpeg'],{type:'image/jpeg'}));};
 const pdf={numPages:2,getPage:async n=>({getViewport:({scale})=>({width:100*scale,height:150*scale}),render:()=>({promise:n===2?gated:Promise.resolve()}),cleanup(){}})};
 w.testPdfjs=async()=>({GlobalWorkerOptions:{},getDocument:()=>({promise:Promise.resolve(pdf),destroy(){}})});
 w.eval(read('admin-pdf-gallery.js').replace("await import('./vendor/pdf.mjs')",'await window.testPdfjs()'));
 Object.defineProperty(w.document.getElementById('projectReport'),'files',{value:[new File(['%PDF-test'],'test.pdf',{type:'application/pdf'})]});
 w.document.getElementById('projectPdfGalleryEnabled').checked=true;w.document.getElementById('projectReport').dispatchEvent(new w.Event('change'));
 await tick();return {w,dom,finishPage,revoked};
}
test('PDF gallery cannot save partial rendering and releases preview URLs on reset',async()=>{
 const ui=await galleryBrowser();assert.equal(ui.w.PortfolioPdfGallery.ready(),false);assert.equal(ui.w.PortfolioPdfGallery.files().length,0);
 ui.finishPage();await tick();assert.equal(ui.w.PortfolioPdfGallery.ready(),true);assert.equal(ui.w.PortfolioPdfGallery.files().length,2);assert.equal(ui.w.document.querySelectorAll('img').length,2);
 ui.w.PortfolioPdfGallery.reset();assert.equal(ui.revoked.length,2);assert.equal(ui.w.PortfolioPdfGallery.files().length,0);ui.w.close();
});
test('reset during PDF rendering discards late pages',async()=>{
 const ui=await galleryBrowser();ui.w.PortfolioPdfGallery.reset();ui.finishPage();await tick();
 assert.equal(ui.w.PortfolioPdfGallery.files().length,0);assert.equal(ui.w.document.querySelectorAll('img').length,0);ui.w.close();
});

test('guided editor exposes a navigation control for every mounted section',async()=>{
 const dom=new JSDOM(read('owner.html'),{runScripts:'outside-only',url:'https://portfolio.example/owner.html'}),w=dom.window;
 w.CSS={escape:x=>x};w.HTMLElement.prototype.scrollIntoView=function(){};
 await new Promise(resolve=>w.document.readyState==='loading'?w.document.addEventListener('DOMContentLoaded',resolve,{once:true}):resolve());
 w.eval(read('admin-v52-unified.js'));
 const sections=[...w.document.querySelectorAll('.project-editor-section')];
 for(const section of sections){const key=section.id.replace('projectSection_',''),button=w.document.querySelector(`[data-project-step="${key}"]`);assert(button,`Missing editor navigation for ${key}`);button.click();assert.equal(section.hidden,false);assert.equal(sections.filter(s=>!s.hidden).length,1);assert.equal(button.getAttribute('aria-current'),'step');}
 const form=w.document.getElementById('projectForm');form.addEventListener('submit',event=>event.preventDefault());form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(sections.filter(s=>!s.hidden).length,1);
 w.dispatchEvent(new w.Event('portfolio-project-editor-reset'));assert.equal(sections.filter(s=>!s.hidden).length,1);assert.equal(w.document.getElementById('projectSection_overview').hidden,false);
 w.close();
});

test('public preview includes saved media and unpublished gallery without publishing',()=>{
 const dom=new JSDOM(`<form id="projectForm"></form><button id="openExactProjectPreview"></button><input id="projectTitle" value="Draft"><input id="editingProjectId" value="example"><input id="projectTools"><input id="projectCover" type="file">`,{runScripts:'outside-only',url:'https://portfolio.example/owner.html'}),w=dom.window;
 let payload;w.PortfolioCaseStudyFields={keys:[]};w.PortfolioPdfGallery={existing:()=>[{path:'gallery/saved.jpg'}],preview:()=>['blob:https://portfolio.example/unsaved']};
 let send;w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.setInterval=fn=>{send=fn;return 1};w.setTimeout=()=>1;
 w.eval(read('admin-exact-preview.js'));w.PortfolioProjectPreview.setExisting({cover_path:'covers/existing.jpg',report_path:'reports/existing.pdf'});w.document.getElementById('openExactProjectPreview').click();
 const frame=w.document.querySelector('iframe');assert(frame);frame.contentWindow.postMessage=message=>{payload=message.project;};send();
 assert.equal(payload.cover_path,'covers/existing.jpg');assert.equal(payload.report_path,'reports/existing.pdf');assert.equal(payload.preview_gallery_urls[0],'blob:https://portfolio.example/unsaved');assert.equal(payload.is_published,false);
 w.document.querySelector('dialog button').click();assert.equal(w.document.querySelector('dialog'),null);assert.equal(w.document.activeElement.id,'openExactProjectPreview');w.close();
});
