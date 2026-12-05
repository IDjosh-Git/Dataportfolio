import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('Admin projects use bounded paginated Supabase reads',()=>{
 const src=fs.readFileSync('public/owner.html','utf8');
 assert.match(src,/\.range\(offset, offset \+ pageSize - 1\)/);
 assert.match(src,/\.order\("id", \{ ascending: true \}\)/);
 assert.match(src,/loadedProjects = allProjects/);
});
test('Static asset caching preserves HTML revalidation',()=>{
 const cfg=JSON.parse(fs.readFileSync('vercel.json','utf8'));
 assert.ok(cfg.headers.some(h=>h.source.includes('woff2')&&h.headers.some(x=>x.key==='Cache-Control')));
 assert.ok(cfg.headers.some(h=>h.source==='/'&&h.headers.some(x=>x.value.includes('no-cache'))));
});
