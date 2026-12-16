import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('styles/shared/admin-theme-studio-current.css','utf8');
const html=fs.readFileSync('public/owner.html','utf8');
test('Theme Studio retains both appearance choices and footer guidance',()=>{
  assert.match(html,/data-site-mode-choice="light"/);
  assert.match(html,/data-site-mode-choice="dark"/);
  assert.match(html,/class="studio-appearance-help"/);
  assert.match(css,/V58\.39\.16/);
  assert.match(css,/\.studio-appearance-help\{display:block!important/);
  assert.match(css,/width:100%!important;max-width:none!important/);
  assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
});
