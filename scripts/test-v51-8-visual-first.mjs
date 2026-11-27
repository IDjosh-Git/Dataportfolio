import test from 'node:test';
import assert from 'node:assert/strict';
import {groundDraft} from '../lib/project-analysis.mjs';
const base=()=>({suggestions:{summary:'A dashboard compares vehicle rental activity across categories.',description:'## Dashboard overview\n\nThe report shows vehicle categories and rental patterns.',problem:'The dashboard can help investigate rental demand.',impact:'Increased revenue by 40%.',client_quote:'Great work!'},evidence:[{field:'summary',source_index:1,location:'Page 1',excerpt:'Vehicle rental dashboard',status:'inferred'},{field:'description',source_index:1,location:'Page 1',excerpt:'Rental activity chart',status:'inferred'},{field:'problem',source_index:1,location:'Page 1',excerpt:'Rental demand',status:'inferred'}],warnings:[]});
test('image-only PDFs retain qualitative observational suggestions',()=>{
 const d=groundDraft(base(),{data:'base64',mime:'application/pdf',location:'Original PDF pages 1–2',text:''});
 assert.match(d.suggestions.summary,/dashboard/);
 assert.match(d.suggestions.description,/Dashboard overview/);
 assert.match(d.suggestions.problem,/investigate/);
 assert.equal(d.suggestions.impact,'');
 assert.equal(d.suggestions.client_quote,'');
 assert.equal(d.evidence.find(e=>e.field==='summary').status,'inferred');
});
test('unsupported numerical claims are withheld while other narrative remains',()=>{
 const d=base();d.suggestions.summary='The dashboard shows vehicle types. Revenue grew 45%.';
 const r=groundDraft(d,{data:'base64',mime:'application/pdf',text:''});
 assert.match(r.suggestions.summary,/vehicle types/);
 assert.doesNotMatch(r.suggestions.summary,/45/);
});
