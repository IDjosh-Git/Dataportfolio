import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
import format from '../public/project-narrative-format.js';
import {internal} from '../lib/project-draft.mjs';
import {mergeDrafts} from '../lib/project-analysis.mjs';
const read=()=>fs.readFileSync('public/project-narrative-format.js','utf8');
test('AI responses wrapped in a Markdown code fence are still plain text',()=>{
 assert.equal(format.toPlainText('```markdown\n## Findings\n\n- **Revenue:** $500\n```'),'Findings\n\nRevenue: $500');
});
test('legacy Markdown becomes plain headings and paragraphs without losing figures',()=>{
 const result=format.toPlainText('# Overview\n\n**Revenue** reached $1.2M (+12.5%).\n\n- Used `Power BI` and _SQL_.\n1. Margin was -5%.\n\n---\n\n## Limitations ##\nNo verified impact.');
 assert.equal(result,'Overview\n\nRevenue reached $1.2M (+12.5%).\n\nUsed Power BI and SQL.\n\nMargin was -5%.\n\nLimitations\n\nNo verified impact.');
 assert.equal(format.toPlainText(result),result);
});
test('technical names, ordinary punctuation, negative values and arithmetic survive',()=>{
 const text='C# and C++ use snake_case and order_id.\nRevenue: $500; margin: -5%; change: +12%.\n2 * 3 * 4 = 24; x < 5; #analytics.';
 assert.equal(format.toPlainText(text),text);
});
test('links, tables, quote markers and formatting tags are converted to readable text',()=>{
 const result=format.toPlainText('> **Scope**\n\n| Tool | Value |\n| --- | --- |\n| SQL | 12% |\n\n[Evidence](https://example.com/report)\n\n<p>A <strong>documented</strong> result.</p>');
 assert.match(result,/Scope/);assert.match(result,/Tool    Value/);assert.match(result,/SQL    12%/);assert.match(result,/Evidence \(https:\/\/example.com\/report\)/);assert.match(result,/A documented result\./);assert.doesNotMatch(result,/\*\*|<strong>|\|/);
});
test('public narrative renders plain text without generated bullets or executable HTML',()=>{
 const dom=new JSDOM('<div id="story"></div>'),target=dom.window.document.getElementById('story');
 format.render(target,'## Story\n\n- **Documented** results.\n\n<img src=x onerror="alert(1)">');
 assert.equal(target.querySelectorAll('ul,ol,li,strong,h1,h2,h3,img,script').length,0);assert.match(target.textContent,/Documented results\./);assert.match(target.textContent,/<img/);assert.doesNotMatch(target.textContent,/##|\*\*/);dom.window.close();
});
test('editor cleans legacy input, pasted formatting and manually entered formatting on blur',async()=>{
 const dom=new JSDOM('<textarea id="projectDescription">## Existing\n\n**Text**</textarea>',{runScripts:'outside-only'}),w=dom.window;
 await new Promise(r=>w.document.readyState==='loading'?w.document.addEventListener('DOMContentLoaded',r,{once:true}):r());w.eval(read());const field=w.document.getElementById('projectDescription');assert.equal(field.value,'Existing\n\nText');
 field.value='';field.setSelectionRange(0,0);const paste=new w.Event('paste',{bubbles:true,cancelable:true});Object.defineProperty(paste,'clipboardData',{value:{getData:()=>'- **Revenue:** $500 (+12%)'}});field.dispatchEvent(paste);assert.equal(field.value,'Revenue: $500 (+12%)');assert.equal(paste.defaultPrevented,true);
 field.value='### Methods\n\n`SQL` analysis.';field.dispatchEvent(new w.Event('blur'));assert.equal(field.value,'Methods\n\nSQL analysis.');w.close();
});
test('AI normalisation and resumed section merges both enforce plain narrative text',()=>{
 const draft=internal.normalizeModel({suggestions:{description:'## Findings\n\n**Revenue** is $500.'},evidence:[],warnings:[]},1);
 assert.equal(draft.suggestions.description,'Findings\n\nRevenue is $500.');
 const merged=mergeDrafts([{suggestions:{description:'## Earlier\n\n**Saved** section.'},evidence:[],warnings:[]},{suggestions:{description:'## Later\n\nNew section.'},evidence:[],warnings:[]}],{description:30000});
 assert.equal(merged.suggestions.description,'Earlier\n\nSaved section.\n\nLater\n\nNew section.');
});
