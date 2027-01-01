import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read = path => fs.readFileSync('public/'+path,'utf8');
test('PWA manifest and public pages have valid installation assets',()=>{
 const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.display,'standalone');assert.equal(m.start_url,'/');
 for(const page of ["index.html","profile.html","projects.html","certifications.html","contact.html"]){assert.match(read(page), /href="\/manifest\.webmanifest"/);assert.match(read(page), /src="\/pwa-install\.js(?:\?v=[a-f0-9]{12})?"/);}
 for(const icon of m.icons){const data=fs.readFileSync('public'+icon.src);if(icon.type==='image/png'){const [w,h]=icon.sizes.split('x').map(Number);assert.equal(data.readUInt32BE(16),w);assert.equal(data.readUInt32BE(20),h);}}
});
test('PWA worker only intercepts public navigations and has an offline fallback',async()=>{
 const events={};vm.runInNewContext(read('sw.js'),{URL,Set,Response,fetch:()=>Promise.reject(new Error('offline')),self:{location:{origin:'https://example.test'},addEventListener:(name,fn)=>events[name]=fn}});
 const request=(url,method='GET',mode='navigate')=>{let result;events.fetch({request:{url,method,mode},respondWith:p=>result=p});return result;};
 for(const route of ['/owner.html','/reset-password.html','/api/ai','/?type=recovery','https://other.test/'])assert.equal(request(new URL(route,'https://example.test').href),undefined);
 assert.equal(request('https://example.test/','POST'),undefined);assert.equal(request('https://example.test/','GET','cors'),undefined);
 const response=await request('https://example.test/projects.html');assert.equal(response.status,503);assert.match(await response.text(),/You are offline/);
});
