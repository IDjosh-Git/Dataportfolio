import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
test('existing sidebar and search controls are retained',()=>{const html=read('public/owner.html');for(const id of ['adminSectionSearch','adminNavigationRail','adminTabList','adminSearchEmpty'])assert.match(html,new RegExp(`id="${id}"`));});
test('compact search expands original sidebar and focuses existing input',()=>{const js=read('public/admin-v52-unified.js');assert.match(js,/searchButton\.addEventListener\('click'/);assert.match(js,/setCollapsed\(false\)/);assert.match(js,/search\?\.focus/);assert.match(js,/portfolio-admin-compact-sidebar/);});
test('keyboard shortcuts and empty search state are present',()=>{const js=read('public/admin-experience.js');assert.match(js,/e\.key\.toLowerCase\(\)==='k'/);assert.match(js,/portfolio-admin-search-focus/);assert.match(js,/adminSearchEmpty/);});
test('sidebar CSS is admin-scoped and reduced-motion safe',()=>{const css=read('styles/shared/portfolio-v58-32-sidebar-navigation.css');assert.match(css,/html\.owner-admin-page body\.owner-body/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/max-width:1000px/);});
