import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import fs from 'node:fs';import {JSDOM} from 'jsdom';import {validatePackage,mapSource} from './cloudflare-static-media.mjs';
const png=Buffer.from('89504e470d0a1a0a','hex'),sha256=createHash('sha256').update(png).digest('hex'),p={version:1,publicConfirmed:true,sourcePath:'gallery/report.png',mediaType:'image/png',bytes:png.length,sha256,base64:png.toString('base64')};
test('public package rejects private, traversal, unconfirmed and mismatched data',()=>{
 const valid=validatePackage(p);assert.equal(valid.url,'/published/'+sha256+'.png');
 for(const x of [{...p,sourcePath:'private/report.png'},{...p,sourcePath:'gallery/../report.png'},{...p,sourcePath:'gallery/report.pdf'},{...p,sha256:'wrong'},{...p,publicConfirmed:false}])assert.throws(()=>validatePackage(x));
});
test('only verified exact map entries are eligible and unmigrated objects fall back',()=>{
 const dom=new JSDOM('<img id="i" src="/assets/hero-analytics-workspace.webp">',{url:'https://idjoshportfolio.vercel.app',runScripts:'outside-only'});
 const w=dom.window;w.eval(mapSource(fs.readFileSync('public/portfolio-cloud-media.js','utf8'),{'gallery/report.png':'/published/'+sha256+'.png','private/x.png':'/published/'+sha256+'.png'}));
 const a=w.PortfolioCloudMedia;assert.equal(a.resolve('gallery/report.png'),a.origin+'/published/'+sha256+'.png');assert.equal(a.resolve('gallery/other.png'),'');assert.equal(a.resolve('private/x.png'),'');
 a.useSeedHero(w.document.getElementById('i'));assert.equal(w.document.getElementById('i').src,a.origin+'/assets/hero-analytics-workspace.webp');dom.window.close();
});
