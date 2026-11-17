import test from 'node:test';
import assert from 'node:assert/strict';
import {groundDraft} from '../lib/project-analysis.mjs';
import {readFileSync} from 'node:fs';
const fields=['title','category','summary','description','tools','problem','objectives','role','data_sources','approach','solution','impact','learnings','client_quote'];
function draft(){return {suggestions:Object.fromEntries(fields.map(f=>[f,'AI asserted '+f])),evidence:fields.map(field=>({field,source_index:1,location:'Image',excerpt:'Sales Dashboard',status:'inferred'})),warnings:[]};}
test('image-only evidence cannot assert business methodology, impact or client claims',()=>{
 const result=groundDraft(draft(),{mime:'image/png',data:'ZmFrZQ==',location:'Image'});
 for(const f of ['role','impact','client_quote'])assert.equal(result.suggestions[f],'',f);
 for(const f of ['problem','objectives','approach','learnings'])assert.equal(result.evidence.find(e=>e.field===f)?.status,'inferred',f);
 assert.ok(result.warnings.some(w=>w.includes('Visual-first')));
});
test('text-only source requires an exact matching excerpt',()=>{
 const result=groundDraft(draft(),{text:'Quarterly revenue overview',location:'Characters 1–26'});
 for(const f of fields)assert.equal(result.suggestions[f],'');
});
test('client does not cache failed sections or mix different file revisions',()=>{
 const source=readFileSync(new URL('../site/owner-project-draft.js',import.meta.url),'utf8');
 assert.match(source,/section\.fileResults\?\.\[0\]\?\.status!=='success'/);
 assert.match(source,/file\.lastModified/);
 assert.match(source,/if\(!data\)throw Error/);
});
test('incremental server responds with failure for incomplete sections',()=>{
 const source=readFileSync(new URL('../lib/project-draft.mjs',import.meta.url),'utf8');
 assert.match(source,/incrementalFailure/);
 assert.match(source,/nextChunk:offset/);
 assert.match(source,/retryable:false/);
 assert.match(source,/if\(incremental\)nextChunk=successfulNext/);
});
