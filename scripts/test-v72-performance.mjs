import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {extractSharedRuntime} from './optimize-delivery.mjs';
const read=p=>fs.readFileSync(p,'utf8');
test('responsive media accepts only eligible public raster project objects',()=>{
 const context={window:{},location:{protocol:'https:',hostname:'idjoshportfolio.vercel.app',href:'https://idjoshportfolio.vercel.app/'},URL,WeakMap};
 vm.runInNewContext(read('public/portfolio-responsive-media.js'),context);
 const api=context.window.PortfolioResponsiveMedia;
 const prefix='https://hotysnqorkqbiconjskl.supabase.co/storage/v1/object/public/portfolio-media/';
 assert.equal(api.eligible(prefix+'covers/example.png'),true);
 for(const bad of [prefix+'gallery/example.svg',prefix+'gallery/example.png?token=abc',prefix+'private/example.png',prefix+'covers/%2e%2e/private.png','https://evil.example/gallery/test.png','data:image/png;base64,aaa'])assert.equal(api.eligible(bad),false,bad);
});
test('all public routes use the responsive media helper and preserve original URLs',()=>{
 for(const page of ['index','profile','projects','certifications','contact','case-study','questions','videos'])assert.ok(read('public/'+page+'.html').includes('portfolio-responsive-media.js'));
 const config=JSON.parse(read('vercel.json'));assert.deepEqual(config.images.sizes,[320,640,960,1440]);assert.equal(config.images.dangerouslyAllowSVG,false);
 assert.ok(read('public/case-study.js').includes('Open full-resolution image'));
});
test('common runtime generation extracts shared state and preserves route-specific function calls',()=>{
 const codes=['index','profile','projects','certifications','contact'].map(page=>[...read('public/'+page+'.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('window.PortfolioPublicData = Object.freeze'))[1]);
 const result=extractSharedRuntime(codes);
 assert.ok(result.names.length>=15);
 new vm.Script(result.module);
 for(const code of result.rewritten){new vm.Script(code);assert.ok(code.includes('PortfolioRuntimeUtils.create'));}
 assert.ok(result.rewritten.every((code,i)=>code.length<codes[i].length));
});
