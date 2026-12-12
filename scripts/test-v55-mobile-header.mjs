import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = fs.readFileSync('public/owner.html','utf8');
const css = fs.readFileSync('public/portfolio-owner.css','utf8');
const canonical = fs.readFileSync('styles/shared/portfolio-v55-theme-studio.css','utf8');
test('mobile Sections and existing header actions share the toolbar',()=>{
 const start=root.indexOf('<div class="admin-top-actions admin-toolbar-v5830">');
 const end=root.indexOf('id="adminMobileNavBackdrop"',start);
 assert.ok(start>=0 && end>start);
 const toolbar=root.slice(start,end);
 const items=['id="adminMobileNavToggle"','id="adminModeIcon"','class="admin-appearance-editor"','data-public-preview','id="logoutBtn"'];
 const positions=items.map(item=>toolbar.indexOf(item));
 assert.ok(positions.every((position,index)=>position>=0 && (index===0 || position>positions[index-1])));
 assert.doesNotMatch(toolbar,/admin-mobile-chevron/);
 assert.match(root,/\.admin-top-actions\.admin-toolbar-v5830\s*\{[^}]*flex-wrap:\s*nowrap\s*!important/);
 assert.match(root,/#adminMobileNavToggle\s*\{[^}]*min-height:\s*44px\s*!important/);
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
