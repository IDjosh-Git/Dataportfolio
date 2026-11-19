import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('public/projects.html','utf8');
const site=fs.readFileSync('site/projects.html','utf8');
const css=fs.readFileSync('styles/shared/portfolio-v32-gallery-refinement.css','utf8');
const published=fs.readFileSync('public/portfolio-home.css','utf8');
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));

test('V31 functionality is kept while the quoted disclaimer is removed',()=>{
  assert.doesNotMatch(html,/Figures and dates in project summaries describe the published portfolio datasets/);
  assert.doesNotMatch(site,/Figures and dates in project summaries describe the published portfolio datasets/);
  assert.match(html,/const publishedById = new Map\(\)/);
  assert.match(html,/function loadPublishedProjects\(\)/);
});
test('discovery controls preserve accessible filters and searchable input',()=>{
  assert.match(html,/class="project-toolbar-controls"/);
  assert.match(html,/id="projectCategoryLabel"/);
  assert.match(html,/role="group" aria-labelledby="projectCategoryLabel"/);
  assert.match(html,/id="projectSearch"/);
  assert.match(html,/id="projectSearchClear"[^>]*hidden/);
  assert.match(html,/projectSearch\.dispatchEvent\(new Event\("input", \{ bubbles: true \}\)\)/);
  assert.match(html,/button\.setAttribute\("aria-pressed", String\(button\.classList\.contains\("active"\)\)\)/);
});
test('all selected themes inherit the compact three-column image-first gallery',()=>{
  assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/);
  assert.match(css,/#projects #publicProjectsGrid > article\.project:first-child/);
  assert.match(css,/grid-column:auto!important/);
  assert.match(css,/grid-area:1\/1\/2\/2!important/);
  assert.match(css,/grid-area:2\/1\/3\/2!important/);
  assert.match(css,/@media \(max-width:1120px\)/);
  assert.match(css,/@media \(max-width:680px\)/);
  assert.match(css,/@media \(prefers-reduced-motion:reduce\)/);
  assert.match(css,/article\.project:focus-within/);
});
test('final CSS layers use theme-aware contrasting ink and surfaces',()=>{
  assert.deepEqual(manifest.bundle_layers['portfolio-home.css'].slice(0,2),['portfolio-v24-premium-system.css','portfolio-v32-gallery-refinement.css']);
  assert.ok(manifest.bundle_layers['portfolio-home.css'].includes('portfolio-v33-profile-contact.css'));
  assert.ok(published.includes('grid-template-columns:repeat(3,minmax(0,1fr))!important'));
  // Delivery CSS is compacted, so verify cascade order at its source of truth.
  assert.ok(manifest.bundle_layers['portfolio-home.css'].indexOf('portfolio-v32-gallery-refinement.css') > manifest.bundle_layers['portfolio-home.css'].indexOf('portfolio-v24-premium-system.css'));
  assert.match(css,/background:var\(--site-ink\)!important;background-image:none!important/);
  assert.match(css,/color:var\(--site-panel\)!important;-webkit-text-fill-color:var\(--site-panel\)!important/);
});
