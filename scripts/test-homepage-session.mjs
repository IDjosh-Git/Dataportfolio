import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {JSDOM} from 'jsdom';
test('homepage and dashboard initialise when restored authentication precedes deferred scripts',async()=>{
 const read=file=>fs.readFileSync('public/'+file,'utf8'),dom=new JSDOM(read('owner.html'),{runScripts:'outside-only',url:'https://portfolio.example/owner.html'}),w=dom.window;
 w.document.getElementById('adminPanel').classList.remove('hidden');const project={id:'project-one',title:'Published evidence',summary:'A documented dashboard',is_published:true};
 const client={auth:{getUser:async()=>({data:{user:{id:'owner',email:'owner@example.com'}}})},from:table=>{const query={select(){return query},eq(){return query},single(){return query},order(){return query},then(resolve){return Promise.resolve(resolve({data:table==='portfolio_profile'?{id:'main',site_copy:{},name:'Owner'}:[project]}))}};return query;}};
 w.supabaseClient=client;w.PORTFOLIO_CONFIG={ownerEmail:'owner@example.com'};w.PortfolioFeatureSelection={resolve:()=>({status:'published',mode:'manual',project})};w.eval(read('owner-homepage-editor.js'));
 await new Promise(resolve=>setTimeout(resolve,30));assert.match(w.document.getElementById('homeEditorStatus').textContent,/Homepage loaded/);assert.equal(w.document.getElementById('overviewCaseStudyStatus').textContent,'Published');assert.equal(w.document.getElementById('overviewCaseStudyLabel').textContent,project.title);w.close();
});
