import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../styles/shared/admin-canonical-design.css',import.meta.url),'utf8');
const js=readFileSync(new URL('../public/owner-certifications.js',import.meta.url),'utf8');
test('mobile certification visibility options have a single-column layout and noncollapsing labels',()=>{
  assert.match(css,/V58\.39\.24/);
  assert.match(css,/\.v50-cert-flags\s*\{\s*display:grid; grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css,/\.v50-cert-check span\s*\{\s*flex:1 1 auto; min-width:0/);
  assert.match(css,/\.v50-cert-check input\[type="checkbox"\]/);
  assert.match(js,/option\('Visible on public portfolio'/);
  assert.match(js,/option\('Featured'/);
});
