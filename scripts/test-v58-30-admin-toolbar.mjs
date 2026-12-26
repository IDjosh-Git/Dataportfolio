import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('public/owner.html','utf8');
const canonical=fs.readFileSync('styles/shared/admin-canonical-design.css','utf8');
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const css=fs.readFileSync('styles/shared/portfolio-v58-30-toolbar.css','utf8');
const palette=fs.readFileSync('public/owner-palette.js','utf8');
const mode=fs.readFileSync('public/admin-mode-v55.js','utf8');
test('four original header controls and action bindings remain available',()=>{
  for(const id of ['adminModeIcon','adminAppearanceSlot','logoutBtn']) assert.ok(html.includes(`id="${id}"`));
  assert.match(html,/data-public-preview/);
  assert.match(html,/admin-top-actions admin-toolbar-v5830/);
  assert.match(html,/data-palette-toggle/);
  for(const name of ['admin-toolbar-icon--sun','admin-toolbar-icon--moon']) assert.ok(html.includes(name),name);
  for(const name of ['admin-toolbar-icon','admin-view-site','admin-sign-out']) assert.ok(html.includes(name),name);
  assert.match(html,/class="palette-toggle-label sr-only">Website Appearance/);
  assert.match(html,/aria-label="View public site"/);
  assert.match(html,/aria-label="Sign out of Portfolio Studio"/);
  assert.match(mode,/button\.dataset\.mode = mode/);
});
test('theme toggle updates the icon state and accessible label',()=>{
  const attributes={};
  const listeners={};
  const button={
    dataset:{},
    addEventListener:(name,listener)=>{listeners[name]=listener;},
    setAttribute:(name,value)=>{attributes[name]=value;},
  };
  const document={documentElement:{dataset:{}},getElementById:()=>button};
  const values=new Map();
  const localStorage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
  vm.runInNewContext(mode,{document,localStorage});
  assert.equal(button.dataset.mode,'dark');
  assert.equal(attributes['aria-label'],'Switch admin to light mode');
  listeners.click();
  assert.equal(button.dataset.mode,'light');
  assert.equal(document.documentElement.dataset.adminMode,'light');
  assert.equal(attributes['aria-label'],'Switch admin to dark mode');
});
test('Theme Studio retains original palette picker and modal logic',()=>{
  assert.match(html,/data-palette-current/);
  assert.match(html,/id="ownerPaletteMenu"/);
  assert.match(palette,/function open\(/);
  assert.match(palette,/function close\(/);
  assert.match(mode,/portfolio-admin-appearance-v55/);
});
test('compact toolbar CSS follows V58.29 and is scoped to private admin',()=>{
  const formsMarker='/* --- portfolio-v58-29-forms.css --- */';
  const toolbarMarker='/* --- portfolio-v58-30-toolbar.css --- */';
  const formsIndex=canonical.indexOf(formsMarker);
  const toolbarIndex=canonical.indexOf(toolbarMarker);
  assert.ok(formsIndex>=0&&toolbarIndex>formsIndex,'Toolbar rules follow V58.29 forms in canonical CSS');assert.ok(manifest.bundle_layers['portfolio-owner.css'].includes('admin-theme-studio-current.css'));
  assert.match(css,/\.admin-toolbar-v5830/);
  assert.match(css,/@media\(max-width:540px\)/);
  assert.match(css,/:focus-visible/);
});
test('four toolbar actions use a fixed aligned icon-button layout at all widths',()=>{
  assert.match(canonical,/\.admin-toolbar-v5830 :is\(\.admin-mode-icon,\.palette-toggle,\.admin-view-site,\.admin-sign-out\)\s*\{[^}]*flex:0 0 44px!important/s);
  assert.match(canonical,/\.admin-top-actions\.admin-toolbar-v5830\s*\{/);
  assert.match(canonical,/\.admin-toolbar-v5830 \.admin-view-site\s*\{[^}]*background:var\(--ad-accent\)!important/s);
  assert.match(canonical,/\.admin-mode-icon\[data-mode="dark"\].*\.admin-toolbar-icon--sun/s);
});
