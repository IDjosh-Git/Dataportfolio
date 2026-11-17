import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('styles/shared/portfolio-v58-6-theme-controls.css','utf8');
test('detached mobile palette portal receives both semantic admin palettes',()=>{
 assert.match(css,/body\.owner-body #studioAppearancePortal \{/);
 assert.match(css,/data-admin-mode="dark"\] body\.owner-body #studioAppearancePortal \{/);
 for(const token of ['--ad-bg','--ad-surface','--ad-ink','--ad-copy','--ad-muted','--ad-line','--ad-accent']) assert.ok(css.split(token+':').length>=3,token);
});
