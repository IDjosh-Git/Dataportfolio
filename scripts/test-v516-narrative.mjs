import test from 'node:test';
import assert from 'node:assert/strict';
import {removeUnverifiedNumberClaims,groundDraft} from '../lib/project-analysis.mjs';
test('retains qualitative narrative when unsupported number is present',()=>{
 const out=removeUnverifiedNumberClaims('The report compares rental types. Revenue increased 89%. It includes a vehicle selection filter.','rental types vehicle selection filter');
 assert.match(out.text,/compares rental types/);
 assert.match(out.text,/vehicle selection filter/);
 assert.doesNotMatch(out.text,/89%/);
});
test('grounded narrative remains suggested after numeric sentence removal',()=>{
 const d={suggestions:{description:'The dashboard compares rental types. Revenue increased 89%. The dashboard shows vehicle filters.'},evidence:[{field:'description',source_index:1,location:'p1',excerpt:'The dashboard compares rental types. The dashboard shows vehicle filters.',status:'supported'}],warnings:[]};
 groundDraft(d,{text:'The dashboard compares rental types. The dashboard shows vehicle filters.'});
 assert.match(d.suggestions.description,/rental types/);
 assert.doesNotMatch(d.suggestions.description,/89%/);
});
