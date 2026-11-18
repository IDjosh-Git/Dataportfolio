import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('styles/shared/admin-canonical-design.css','utf8');
const html=fs.readFileSync('public/owner.html','utf8');
test('premium foundation is scoped and preserves dark-mode tokens',()=>{
 assert.match(css,/V58\.39\.18 — premium responsive admin foundation/);
 assert.match(css,/#adminPanel\.admin-redesign/);
 assert.match(css,/var\(--ad-surface\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
test('responsive admin keeps real navigation and editor controls',()=>{
 assert.match(css,/max-width:767px/);
 assert.match(css,/max-width:380px/);
 assert.match(css,/\.v523-editor-nav/);
 assert.match(html,/id="adminMobileNavToggle"/);
 assert.match(html,/id="ownerPaletteMenu"/);
});
