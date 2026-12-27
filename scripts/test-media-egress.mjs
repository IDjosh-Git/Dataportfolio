import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {JSDOM} from 'jsdom';
test('public responsive media does not restart an identical in-flight image',()=>{
 const dom=new JSDOM('<img id="image">',{url:'https://idjoshportfolio.vercel.app/',runScripts:'outside-only'}),w=dom.window;
 w.eval(fs.readFileSync('public/portfolio-responsive-media.js','utf8'));
 const img=w.document.getElementById('image'),src='https://hotysnqorkqbiconjskl.supabase.co/storage/v1/object/public/portfolio-media/gallery/example.png';
 w.PortfolioResponsiveMedia.set(img,src);
 assert.match(img.getAttribute('src'),/^\/_vercel\/image\?/);
 assert.equal(img.loading,'lazy');assert.equal(img.decoding,'async');
 const signature=img.dataset.mediaSignature;const observer=new w.MutationObserver(()=>{});observer.observe(img,{attributes:true});
 w.PortfolioResponsiveMedia.set(img,src);assert.equal(observer.takeRecords().length,0);assert.equal(img.dataset.mediaSignature,signature);
 assert.equal(w.PortfolioResponsiveMedia.eligible(src+'?token=secret'),false);dom.window.close();
});
test('production image cache and test-only deployment configuration',()=>{
 const c=JSON.parse(fs.readFileSync('vercel.json','utf8'));assert(c.images.minimumCacheTTL>=86400);assert.equal(c.git.deploymentEnabled['egress-validation'],false);
 const workflow=fs.readFileSync('.github/workflows/production-audit.yml','utf8');assert(!/^  push:/m.test(workflow));
});
