import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync('styles/shared/portfolio-v58-31-dark-canvas.css','utf8');
const output=fs.readFileSync('public/portfolio-owner.css','utf8');
test('dark mode paints root, body, owner shell and visible workspace',()=>{
  for(const target of ['html.owner-admin-page[data-admin-mode="dark"] {','body.owner-body {','body.owner-body > .owner-shell {','#adminPanel#adminPanel.admin-redesign:not(.hidden) {']) assert.ok(source.includes(target),target);
  assert.match(source,/background-color: #0f172a !important/);
  assert.ok(output.includes('html.owner-admin-page[data-admin-mode="dark"]{background-color: #0f172a !important'));
});
test('light mode restores the full page canvas without touching public pages',()=>{
  assert.match(source,/data-admin-mode="light"/);
  assert.match(source,/#f6f8fc/);
  assert.doesNotMatch(source,/html\[data-palette/);
});
