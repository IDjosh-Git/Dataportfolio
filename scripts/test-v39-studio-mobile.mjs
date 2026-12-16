import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const owner=readFileSync('public/owner.html','utf8');
const css=readFileSync('styles/pages/owner.css','utf8');
const nav=readFileSync('public/admin-navigation-2026.js','utf8');
const palette=readFileSync('public/owner-palette.js','utf8');

test('mobile Studio keeps an accessible sections drawer with dedicated close controls',()=>{
 assert.match(owner,/id="adminMobileNavToggle"[^>]*aria-expanded="false"[^>]*aria-controls="adminNavigationRail"/);
 assert.match(owner,/id="adminMobileNavBackdrop" hidden/);
 assert.match(owner,/id="adminMobileNavClose" aria-label="Close sections"/);
 assert.match(nav,/admin-drawer-open/);
 assert.match(nav,/setOpen\(false\)/);
 assert.match(nav,/e\.key==='Escape'/);
 assert.match(nav,/setOpen\(false\);\s*\}\)\)\);/);
});

test('theme choices become a screen-safe mobile sheet with backdrop and dismiss',()=>{
 assert.match(owner,/data-palette-backdrop hidden/);
 assert.match(palette,/admin-palette-open/);
 assert.match(palette,/backdrop\?\.addEventListener\('click'/);
 assert.match(css,/body\.owner-body #adminPanel \.palette-menu:not\(\[hidden\]\)/);
 assert.match(css,/position:fixed!important;/);
 assert.match(css,/background:var\(--admin-field\)!important;/);
});

test('fast mobile scrolling removes fixed owner backgrounds and costly backdrop blur',()=>{
 assert.match(owner,/class="owner-admin-page"/);
 assert.match(css,/html\.owner-admin-page \{scroll-behavior:auto!important;/);
 assert.match(css,/background-attachment:scroll!important;/);
 assert.match(css,/backdrop-filter:none!important;/);
});

test('mobile cards compact without hiding labels, descriptions, or values',()=>{
 assert.match(css,/\.studio-kpi-grid \{\s*display:grid!important;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important;/);
 assert.match(css,/\.studio-kpi \.metric-label \{\s*grid-column:1!important;grid-row:2!important;/);
 assert.match(css,/\.studio-kpi \.metric-value \{\s*grid-column:1!important;grid-row:3!important;/);
 assert.match(css,/overflow-wrap:break-word!important;/);
 assert.match(css,/max-width:100%!important;/);
});

test('background data messages stay inline and do not cause delayed mobile popups',()=>{
 assert.match(owner,/const actionable = \/\\b\(saved\|published\|deleted\|failed\|unavailable\|could not\|error\)\\b\/i/);
 assert.match(owner,/if \(actionable && \(isError \|\| !onSmallScreen\)\)/);
 assert.match(owner,/else toast\.hidden=true/);
 assert.match(owner,/id="adminMessage"/);
});

// The Studio must not load public gallery/chat/contact styles that have no
// matching DOM on this page. Keep its required palette/contrast foundation.
test('build includes only page-relevant shared design layers',()=>{
 const manifest=JSON.parse(readFileSync('styles/manifest.json','utf8'));
 assert.deepEqual(manifest.bundle_layers['portfolio-owner.css'],['portfolio-v24-premium-system.css','portfolio-v40-studio-system.css','portfolio-v42-branding.css','portfolio-v45-calm-surfaces.css','portfolio-v47-responsive-experience.css','portfolio-v48-project-impact.css','portfolio-v49-ai-studio.css','portfolio-v55-theme-studio.css','portfolio-v58-6-theme-controls.css','portfolio-v58-8-premium-dropdowns.css','admin-theme-studio-current.css','portfolio-v50-2-typography.css','portfolio-v58-40-4-premium-theme-selector.css','portfolio-v58-40-5-premium-admin-shell.css','portfolio-v58-40-6-premium-components.css','portfolio-v58-40-7-9-admin-experience.css']);
 assert.equal(manifest.bundle_layers['portfolio-home.css'].length,8);
 const studio=readFileSync('public/portfolio-owner.css','utf8');
 assert.equal((studio.match(/--ad-kpi-blue:#2674c7/g)||[]).length,1);
 assert.ok(studio.indexOf('.studio-kpi::before') < studio.indexOf('--ad-kpi-blue:#2674c7')); 
 const homepage=readFileSync('public/portfolio-home.css','utf8');
 assert.doesNotMatch(studio,/main #projects \.project-toolbar/);
 assert.match(homepage,/main #projects \.project-toolbar/);
});
