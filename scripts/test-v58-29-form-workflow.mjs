import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const cert=fs.readFileSync('public/owner-certifications.js','utf8');
const skill=fs.readFileSync('public/owner-skills.js','utf8');
const html=fs.readFileSync('public/owner.html','utf8');
test('existing certification and skills form IDs are preserved',()=>{
 for(const id of ['v50CertificationsForm','v50CertificationRows','skillsEditorForm','skillEditorRows'])assert.ok(html.includes(`id="${id}"`));
});
test('both forms render saved records and reset only after verified persistence',()=>{
 for(const source of [cert,skill]){
  assert.match(source,/renderSaved\(\)/);
  assert.match(source,/resetDraft\(\)/);
  assert.match(source,/await persist\(next|await persist\(entries/);
 }
});
test('edits update existing entries and deletes require confirmation',()=>{
 assert.match(cert,/entries\[editingIndex\]=draft\[0\]/);
 assert.match(skill,/next\[index\]=entry/);
 assert.match(cert,/window\.confirm/);
 assert.match(skill,/window\.confirm/);
});
test('projects form remains untouched',()=>{
 assert.match(html,/id="panel-project"/);
});
test('saved rows use the admin theme surface and text tokens in both modes',()=>{
 const css=fs.readFileSync('public/portfolio-owner.css','utf8');
 assert.match(css, /html\.owner-admin-page\[data-admin-mode=["']dark["']\][^{]+\{[^}]*--ad-surface:#[\da-f]+/i);
 assert.match(css, /#adminPanel#adminPanel\.admin-redesign \.v5829-saved-item\{background:var\(--ad-surface\)!important;[^}]*color:var\(--ad-ink\)!important/);
});
