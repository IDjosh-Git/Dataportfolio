import test from 'node:test';
import assert from 'node:assert/strict';
import {groundDraft,unsupportedNumbers} from '../lib/project-analysis.mjs';
test('reviewed dashboard transcription supports numeric observational narrative',()=>{
 const reviewedText='Addidas Sales Report Revenue $899.9m Cost $567.8m Profit $332.1m Quantities 2.5m Region by Revenue';
 const draft={suggestions:{summary:'Dashboard shows revenue of $899.9 million and profit of $332.1m.',description:'The dashboard compares revenue $899.9m, cost $567.8 million and quantities 2.5m.',impact:'Sales increased 20%'},evidence:[{field:'summary',excerpt:'Revenue $899.9m',status:'inferred'},{field:'description',excerpt:'Cost $567.8m',status:'inferred'},{field:'impact',excerpt:'Profit $332.1m',status:'inferred'}],warnings:[]};
 const result=groundDraft(draft,{data:'image',reviewedText});
 assert.match(result.suggestions.summary,/899.9/);
 assert.match(result.suggestions.description,/567.8/);
 assert.equal(result.suggestions.impact,'');
 assert.equal(result.evidence.find(e=>e.field==='summary').status,'supported');
});
test('numeric variants normalize without accepting invented values',()=>{
 assert.deepEqual(unsupportedNumbers('$899.9 million', '$899.9m'),[]);
 assert.deepEqual(unsupportedNumbers('$899.9 million', '$899.8m'),['$899.9 million']);
});
