import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('styles/shared/portfolio-v58-6-theme-controls.css','utf8');
const palette=fs.readFileSync('styles/shared/portfolio-v58-5-admin-colour-system.css','utf8');
test('detached mobile portal shares one semantic palette with the admin panel',()=>{
 assert.match(palette,/:is\(#adminPanel#adminPanel\.admin-redesign,#studioAppearancePortal\)/);
 assert.match(palette,/data-admin-mode="dark"/);
 assert.match(css,/body\.owner-body #studioAppearancePortal \{/);
 assert.match(css,/data-admin-mode="dark"\] body\.owner-body #studioAppearancePortal \{/);
 for(const token of ['--ad-bg','--ad-surface','--ad-ink','--ad-copy','--ad-muted','--ad-line','--ad-accent']) assert.ok(palette.split(token+':').length>=3,token);
 assert.doesNotMatch(css,/--ad-bg\s*:/,'no duplicated palette in controls');
});
