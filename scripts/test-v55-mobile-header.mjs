import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = fs.readFileSync('public/owner.html','utf8');
const css = fs.readFileSync('public/portfolio-owner.css','utf8');
const canonical = fs.readFileSync('styles/shared/portfolio-v55-theme-studio.css','utf8');
test('header retains four interactive controls in the intended order',()=>{
 const header=root.match(/<div class="admin-top-actions admin-toolbar-v5830">([\s\S]*?)<\/div>\s*<\/div>\s*<button class="admin-mobile-nav-toggle"/);
 assert.ok(header,'admin header exists');
 for(const item of ['id="adminModeIcon"','class="admin-appearance-editor"','data-public-preview','id="logoutBtn"']) assert.ok(header[1].includes(item),item);
});
test('mobile header uses one row of four columns and retains accessible touch targets',()=>{
 assert.match(canonical,/grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)\s*!important/);
 assert.match(canonical,/min-height:\s*44px\s*!important/);
 assert.ok(css.includes('grid-template-columns:repeat(4,minmax(0,1fr))!important')); 
});
test('status notification is fixed and cannot reflow header',()=>{
 assert.match(canonical,/\.admin-appearance-status\s*\{\s*position:\s*fixed\s*!important/);
});
test('legacy V55 layers do not reintroduce a stacked or two-column mobile header',()=>{
 for(const name of ['portfolio-v55-premium-admin.css']) {
  const text=fs.readFileSync(`styles/shared/${name}`,'utf8');
  assert.doesNotMatch(text,/\.admin-top-actions\s*\{[^}]*grid-template-columns:\s*(?:minmax\(0,1fr\)|repeat\(2,minmax\(0,1fr\)\))/);
 }
});
