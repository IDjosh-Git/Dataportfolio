import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('public/owner.html','utf8');
const bundle=fs.readFileSync('scripts/bundle-styles.mjs','utf8');
const css=fs.readFileSync('styles/shared/portfolio-v58-30-toolbar.css','utf8');
const palette=fs.readFileSync('public/owner-palette.js','utf8');
const mode=fs.readFileSync('public/admin-mode-v55.js','utf8');
test('four original header controls and action bindings remain available',()=>{
  for(const id of ['adminModeIcon','adminAppearanceSlot','logoutBtn']) assert.ok(html.includes(`id="${id}"`));
  assert.match(html,/data-public-preview/);
  assert.match(html,/admin-top-actions admin-toolbar-v5830/);
  assert.match(html,/data-palette-toggle/);
});
test('Theme Studio retains original palette picker and modal logic',()=>{
  assert.match(html,/data-palette-current/);
  assert.match(html,/id="ownerPaletteMenu"/);
  assert.match(palette,/function open\(/);
  assert.match(palette,/function close\(/);
  assert.match(mode,/portfolio-admin-appearance-v55/);
});
test('compact toolbar CSS follows V58.29 and is scoped to private admin',()=>{
  assert.ok(bundle.indexOf('portfolio-v58-30-toolbar.css')>bundle.indexOf('portfolio-v58-29-forms.css'));
  assert.match(css,/\.admin-toolbar-v5830/);
  assert.match(css,/@media\(max-width:540px\)/);
  assert.match(css,/:focus-visible/);
});
