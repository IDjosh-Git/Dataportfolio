import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(f,'utf8');
const manifest=JSON.parse(read('styles/manifest.json')).bundles;
const modern=read('styles/modules/portfolio-modern-final-2026.css');
const home=read('public/index.html');
const casePage=read('public/case-study.html');
const caseCode=read('public/case-study.js');

test('one canonical finishing layer, obsolete case / navigation skins retired',()=>{
 for(const name of ['portfolio-home.css','portfolio-case.css']) {
  assert.equal(manifest[name].filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).at(-2), 'portfolio-premium-v12.css');
  assert(read('public/'+name).includes('/* --- portfolio-modern-final-2026.css --- */'));
  assert.equal(read('public/'+name),read('site/'+name));
 }
 for(const name of ['nav-polish.css','case-navigation-premium.css','solara-case-contrast.css','project-cards-polish.css']) {
  assert(!fs.existsSync('styles/modules/'+name));
  for(const bundle of Object.values(manifest)) assert(!bundle.includes(name));
 }
 assert(manifest['portfolio-home.css'].includes('hero-palette-bridge.css'));
});
test('gallery cover and actions are accessible, theme-derived, and responsive',()=>{
 assert.match(home,/id="publicProjectsGrid"/);
 assert.match(home,/function setProjectDetails\(/);
 assert.match(home,/function polishProjectFooter\(/);
 assert.match(home,/link\.href = href/);
 assert.match(home,/action-icon/);
 assert.match(modern,/#publicProjectsGrid \.project-actions\{[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(modern,/#publicProjectsGrid \.project-actions>\.project-btn\.solara-case-link\{[\s\S]*?grid-column:1 \/ -1/);
 assert.match(modern,/#publicProjectsGrid \.project-cover img\{[\s\S]*?object-fit:cover/);
 assert.match(modern,/max-width:720px/);
 assert.match(modern,/max-width:430px/);
 assert.match(modern,/--modern-hairline:color-mix/);
 assert.match(modern,/:focus-visible/);
});
test('case study uses all content sections, accessible links, and actual cover when published',()=>{
 assert.match(casePage, /03 — IMPLEMENTATION/);
 assert.match(casePage, /04 — DELIVERY/);
 for(const id of ['caseHeroMedia','caseTitle','caseSummary','caseFactsList','caseNarrative','caseStack','caseRelatedList']) assert(casePage.includes(`id="${id}"`));
 assert.match(caseCode,/image\.loading='eager'/);
 assert.match(caseCode,/image\.fetchPriority='high'/);
 assert.match(caseCode,/image\.onerror=/);
 assert.match(caseCode,/hrefExternal\(/);
 assert.match(modern,/\.case-hero-shade\{/);
 assert.match(modern,/\.case-content-grid\{/);
 assert.match(modern,/\.case-related-list a\{/);
});
test('new visual rules are isolated from the owner and support every palette, mode, and reduced motion',()=>{
 assert.match(modern,/html\[data-palette\] body:not\(\.owner-body\)/);
 assert.match(modern,/html\[data-theme="light"\]\[data-palette\]/);
 assert.match(modern,/prefers-reduced-motion:reduce/);
 assert.match(modern,/var\(--site-accent\)/);
 assert.match(modern,/var\(--site-on-accent\)/);
 for(const page of ['index.html','owner.html','case-study.html','questions.html','reset-password.html']) assert.equal(read('public/'+page),read('site/'+page));
});

