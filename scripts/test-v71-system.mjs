import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pruneRouteCss,extractSharedRuntime} from './optimize-delivery.mjs';
test('all public pages share the editorial shell and stylesheet',()=>{
 for(const page of ['index','profile','projects','certifications','contact','case-study','videos','questions']){
  const html=fs.readFileSync('public/'+page+'.html','utf8');
  assert.ok(html.includes('editorial-public-system.css'),page);
  assert.ok(html.includes('editorial-site-header'),page);
  assert.ok(html.includes('editorial-site-footer'),page);
 }
});
test('route pruning preserves mixed selectors, negation, global and conditional semantics',()=>{
 const css='#home .a{color:red}.global,#projects .b{color:blue}body:not(#projects){color:red}@media(max-width:600px){#projects .x{color:red}.keep{color:blue}}@keyframes a{from{opacity:0}to{opacity:1}}';
 const result=pruneRouteCss(css,'home');
 assert.ok(result.includes('#home .a'));assert.ok(result.includes('.global{'));assert.ok(result.includes('body:not(#projects)'));assert.ok(!result.includes('#projects .b'));assert.ok(!result.includes('#projects .x'));assert.ok(result.includes('.keep'));assert.ok(result.includes('@keyframes'));
});
test('shared runtime extraction only hoists byte-identical utility implementations',()=>{
 const one='      function normalizeTitle(value) {\n        return String(value);\n      }';
 const two='      function normalizeTitle(value) {\n        return String(value).trim();\n      }';
 assert.deepEqual(extractSharedRuntime([one,two]).names,[]);
 assert.deepEqual(extractSharedRuntime([one,one]).names,['normalizeTitle']);
});

 test('legacy malformed selectors remain intact while later valid rules are pruned',()=>{
 const css='.bad) .x{color:red}#projects .x{color:blue}.keep{color:green}';
 assert.equal(pruneRouteCss(css,'home'),'.bad) .x{color:red}.keep{color:green}');
});
