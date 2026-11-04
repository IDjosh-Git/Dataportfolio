import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const owner=readFileSync('public/owner.html','utf8');
const homeCss=readFileSync('styles/modules/portfolio-navigation-viewport-v9.css','utf8');
const ownerCss=readFileSync('styles/modules/portfolio-premium-admin-2026.css','utf8');
const common=readFileSync('styles/modules/portfolio-premium-foundation-2026.css','utf8');
test('Website Theme has an accessible branded full-width header',()=>{
 assert.match(owner,/class="admin-appearance-symbol"/);
 assert.match(owner,/Published colours &amp; display mode/);
 assert.match(ownerCss,/#adminPanel \.admin-top\{/);
 assert.match(ownerCss,/min-height:158px!important/);
 assert.match(ownerCss,/admin-appearance-editor/);
 assert.match(ownerCss,/admin-default-modes\[data-mode="dark"\]/);
 assert.match(ownerCss,/@media\(max-width:600px\)/);
});
test('all palettes retain readable dark-mode headings and site controls',()=>{
 assert.match(common,/#profile \.industries h3/);
 assert.match(common,/#youtube #youtubeStatus/);
 assert.match(homeCss,/data-palette="solara"/);
 assert.match(homeCss,/#aiLauncher\.ai-launcher/);
});
