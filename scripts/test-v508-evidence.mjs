import test from 'node:test';
import assert from 'node:assert/strict';
import {groundDraft,unsupportedNumbers} from '../lib/project-analysis.mjs';
test('numbers must be present in verified evidence',()=>{
 assert.deepEqual(unsupportedNumbers('Revenue increased 25%', 'Revenue increased 15%'),['25%']);
 assert.deepEqual(unsupportedNumbers('Revenue 25%', 'Revenue 25%'),[]);
});
test('unsupported numbers in a narrative are withheld',()=>{
 const draft={suggestions:{summary:'Revenue grew 25%.'},evidence:[{field:'summary',excerpt:'Revenue grew 15%',status:'supported',source_index:1,location:'p1'}],warnings:[]};
 const result=groundDraft(draft,{text:'Revenue grew 15%',location:'p1'});
 assert.equal(result.suggestions.summary,'');
 assert.match(result.warnings.join(' '),/numerical claims/);
});
test('supported numeric claims are retained',()=>{
 const draft={suggestions:{summary:'Revenue grew 15%.'},evidence:[{field:'summary',excerpt:'Revenue grew 15%',status:'supported',source_index:1,location:'p1'}],warnings:[]};
 assert.equal(groundDraft(draft,{text:'Revenue grew 15%',location:'p1'}).suggestions.summary,'Revenue grew 15%.');
});
