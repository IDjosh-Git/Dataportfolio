import test from 'node:test';import assert from 'node:assert/strict';import {publicObject,privateObject,objectURL} from '../lib/r2-storage-contract.mjs';import {copyPublic,inventoryPlan} from './r2-migrate-public.mjs';
const owner='00000000-0000-0000-0000-000000000001',job='00000000-0000-0000-0000-000000000002';
const png=Buffer.from('89504e470d0a1a0a','hex');
const inventory={origin:'https://hotysnqorkqbiconjskl.supabase.co',bucket:'portfolio-media',items:[{path:'gallery/example.png',bytes:png.length,mime:'image/png'}]};
const response=()=>new Response(png,{headers:{'Content-Type':'image/png'}});
test('public/private separation, MIME and owner constraints',()=>{
 const publicRef=publicObject('gallery/example.png','image/png',8);assert.equal(publicRef.key,'published/gallery/example.png');
 assert.equal(privateObject(owner,owner+'/'+job+'/input.pdf','application/pdf',100).bucket,'portfolio-ai-private');
 assert.throws(()=>privateObject(job,owner+'/'+job+'/input.pdf','application/pdf',100));
 for(const key of ['gallery/../private.png','gallery/%2e%2e/a.png','sources/x.png'])assert.throws(()=>publicObject(key,'image/png',8));
 assert.throws(()=>publicObject('gallery/x.png','image/jpeg',8));
 assert.throws(()=>objectURL('https://example.com','sources/private.png'));
 assert.equal(objectURL('https://example.com',publicRef.key),'https://example.com/published/gallery/example.png');
});
test('migration is conditional and repeatable, verifies metadata',async()=>{
 let uploaded=0;const store=new Map();
 const head=async x=>store.get(x.key);
 const put=async(x,bytes,sha256)=>{uploaded++;assert(!store.has(x.key));store.set(x.key,{size:bytes.length,sha256,mime:x.mime});};
 const opts={fetcher:async()=>response(),head,put};
 const first=await copyPublic(inventory,opts);assert.equal(first[0].status,'copied');
 const second=await copyPublic(inventory,opts);assert.equal(second[0].status,'verified-existing');assert.equal(uploaded,1);
 store.set(first[0].key,{size:1,sha256:'other',mime:'image/png'});await assert.rejects(copyPublic(inventory,opts),/conflict/);
});
test('HTTP 402 stops before writing and invalid inventory is refused',async()=>{
 let calls=0;await assert.rejects(copyPublic(inventory,{fetcher:async()=>{calls++;return new Response('restricted',{status:402})},head:async()=>null,put:async()=>{throw Error('unexpected write')}}),/402/);assert.equal(calls,1);
 assert.throws(()=>inventoryPlan({...inventory,items:[{...inventory.items[0],path:'private/input.png'}]}));
});
