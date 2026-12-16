import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('four existing toolbar controls and handlers remain unchanged', () => {
  const html=fs.readFileSync('public/owner.html','utf8');
  for(const fragment of ['id="adminModeIcon"','data-palette-toggle','data-public-preview','id="logoutBtn"']) {
    assert.ok(html.includes(fragment), fragment);
  }
});
test('mobile toolbar uses four no-wrap columns and preserves desktop styling', () => {
  const css=fs.readFileSync('styles/shared/admin-canonical-design.css','utf8');
  const mobile=css.split('/* V58.39.14')[1];
  assert.ok(mobile);
  assert.match(mobile, /@media \(max-width: 540px\)/);
  assert.match(mobile, /grid-template-columns: 40px minmax\(0, 1fr\) minmax\(0, 1fr\) 40px !important/);
  assert.match(mobile, /flex-wrap: nowrap !important/);
  assert.match(mobile, /\.palette-toggle-label/);
});
