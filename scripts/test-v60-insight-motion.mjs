import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const home = fs.readFileSync('public/index.html','utf8');
const css = fs.readFileSync('public/public-navigation-layout.css','utf8');
test('editorial hero removes the interactive workflow and its runtime dependencies',()=>{
  assert.doesNotMatch(home,/id="heroInsightWorkflow"|data-workflow-stage|renderFeaturedInsight|insight-walkthrough\.js|insight-walkthrough\.css/);
  assert.match(home,/id="heroWorkspaceImage"/);
  assert.match(home,/id="heroBio"/);
  assert.match(home,/aria-label="Portfolio quick statistics"/);
  assert.match(css,/grid-template-columns:minmax\(0,1fr\)!important/);
  assert.match(css,/#heroWorkspaceImage \{ object-position:right center!important; animation:none!important/);
});
test('featured gallery and selected projects remain fed by published data',()=>{
  assert.match(home,/renderFeaturedGallery\(card, project, title, paths\)/);
  assert.match(home,/renderHomeHighlights\(projects, spotlight\.project\?\.id\)/);
  assert.match(home,/project\.is_published === true/);
  assert.match(home,/\.slice\(0, 3\)/);
  assert.match(home,/id="homeSelectedGrid"/);
  assert.match(home,/id="home-credentials"/);
  assert.match(home,/id="aiLauncher"/);
  assert.match(home,/id="aiOpenSection"/);
});
