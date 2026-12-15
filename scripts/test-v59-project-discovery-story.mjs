import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=file=>fs.readFileSync(file,'utf8');
const projects=read('public/projects.html');
const homeCss=read('styles/pages/home.css');
const casePage=read('public/case-study.html');
const caseRender=read('public/case-study.js');
const caseCss=read('styles/pages/case.css');

test('Mobile project discovery keeps search, filters, sorting and reset intact while improving touch layout',()=>{
  for(const id of ['projectSearch','projectSearchClear','projectSort','projectResetInline','projectResultCount','publicProjectsGrid'])assert.match(projects,new RegExp(`id="${id}"`));
  assert.match(projects,/data-filter="dashboard"/);
  assert.match(projects,/data-filter="analysis"/);
  assert.match(projects,/data-filter="report"/);
  assert.match(projects,/addEventListener\("input"/);
  assert.match(projects,/addEventListener\('change'/);
  assert.match(homeCss,/@media\(max-width:620px\)/);
  assert.match(homeCss,/scroll-snap-type:x proximity/);
  assert.match(homeCss,/min-height:42px/);
  assert.match(homeCss,/font-size:16px!important/);
});

test('Case-story roadmap follows only published sections and preserves the full section navigation',()=>{
  for(const id of ['caseOverview','caseProblem','caseApproach','caseSolution','caseImpact'])assert.match(casePage,new RegExp(`id="${id}"`));
  assert.match(casePage,/aria-label="Project story progression"/);
  assert.equal((casePage.match(/data-case-story-step/g)||[]).length,5);
  assert.match(caseRender,/querySelectorAll\('\[data-case-story-step\]'\)/);
  assert.match(caseRender,/link\.hidden=!section\|\|section\.hidden/);
  assert.match(casePage,/id="caseSectionNav"/);
  assert.match(caseCss,/\.case-story-arc/);
  assert.match(caseCss,/@media\(max-width:600px\)/);
  assert.match(caseCss,/scroll-snap-type:x proximity/);
});
