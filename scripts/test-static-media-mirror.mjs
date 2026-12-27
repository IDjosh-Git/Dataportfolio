import test from 'node:test';import assert from 'node:assert/strict';import {downloadMedia,validateInventory,updateMap} from './mirror-public-media.mjs';
const png=Buffer.from('89504e470d0a1a0a','hex');
const inventory={origin:'https://hotysnqorkqbiconjskl.supabase.co',bucket:'portfolio-media',items:[{path:'gallery/test.png',bytes:png.length,mime:'image/png'}]};
test('mirror uses content-addressed static files and preserves original URL mapping',async()=>{
 let calls=0;
 const result=await downloadMedia(inventory,async url=>{calls++;assert.match(url,/\/public\/portfolio-media\/gallery\/test\.png$/);return new Response(png,{headers:{'Content-Type':'image/png'}})});
 assert.equal(calls,1);assert.equal(result.received,png.length);assert.match(result.map['gallery/test.png'],/^\/assets\/mirrored-media\/[a-f0-9]{64}\.png$/);
 assert.match(updateMap('const m=/* MIRROR_MAP_START */{}/* MIRROR_MAP_END */;',result.map),/gallery\/test\.png/);
});
test('restriction halts immediately, private and traversing paths are rejected',async()=>{
 let calls=0;await assert.rejects(downloadMedia(inventory,async()=>{calls++;return new Response('restricted',{status:402})}),/restriction/);assert.equal(calls,1);
 for(const path of ['private/a.png','gallery/../private/a.png','gallery/a.pdf'])assert.throws(()=>validateInventory({...inventory,items:[{...inventory.items[0],path}]}));
 await assert.rejects(downloadMedia(inventory,async()=>new Response(Buffer.from('wrong'),{headers:{'Content-Type':'image/png'}})),/validation/);
});
