import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(file)=>readFileSync(file,'utf8');
const html=read('public/index.html');
const css=read('styles/modules/about-detail-cards-2026.css');
const old=read('styles/modules/about-editor.css');
const manifest=JSON.parse(read('styles/manifest.json')).bundles['portfolio-home.css'];
test('all nine About Me topics are generated from the existing CMS field',()=>{
 const labels=['journey','expertise','industries','approach','impact','certifications','learning','teaching','collaboration'];
 for(const key of labels) assert.match(html,new RegExp(`\\b${key}:`));
 assert.match(html,/profile\.about_sections/);
 assert.match(html,/document\.createElement\('details'\)/);
 assert.match(html,/document\.createElement\('summary'\)/);
 assert.match(html,/card\.dataset\.aboutKey = key/);
 assert.match(html,/paragraph\.textContent = details\[key\]/);
});
test('each disclosure uses one independently expandable native details control',()=>{
 assert.match(html,/card\.append\(summary, content\)/);
 assert.match(html,/card\.addEventListener\('toggle'/);
 assert.match(html,/hint\.textContent = card\.open \? 'Close details' : 'Explore this topic'/);
 assert.match(html,/headingBox\.append\(heading, hint\)/);
 assert.match(html,/summary\.append\(num, headingBox, action\)/);
 assert.match(css,/break-inside:avoid/);
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/\.about-detail-column/);
 assert.match(html,/function layoutPublicAboutCards\(\)/);
 assert.match(html,/container\.replaceChildren\(\.\.\.stacks\)/);
 assert.doesNotMatch(css,/grid-template-rows:/);
});
test('About cards have one maintained style module after general public design',()=>{
 assert.equal(manifest.filter(x=>x==='about-detail-cards-2026.css').length,1);
 assert(manifest.indexOf('about-detail-cards-2026.css')>manifest.indexOf('public-pages-refined-2026.css'));
 assert(!old.includes('.about-details-grid'));
 assert(!old.includes('.about-detail-card'));
 assert(read('public/portfolio-home.css').includes('/* --- about-detail-cards-2026.css --- */'));
});
test('disclosure has visible keyboard focus, mobile treatment and reduced motion',()=>{
 assert.match(css,/summary:focus-visible/);
 assert.match(css,/@media\(max-width:610px\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/\[open\] \.about-detail-action svg/);
 assert.match(css,/var\(--site-(?:ink|copy|accent)\)/);
});
