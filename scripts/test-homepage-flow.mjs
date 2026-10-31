import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('public/portfolio-feature-selection.js','utf8');
const context={module:{exports:{}},globalThis:{}};
vm.runInNewContext(source,context);
const selection=context.module.exports;
const projects=[
 {id:'existing-a',title:'Project Alpha',is_published:true},
 {id:'existing-b',title:'Project Beta',is_published:true},
 {id:'draft',title:'Project Draft',is_published:false}
];
const pub=readFileSync('public/index.html','utf8');
const owner=readFileSync('public/owner.html','utf8');
const editor=readFileSync('public/owner-homepage-editor.js','utf8');
test('pinned published project is selected consistently',()=>{
 const result=selection.resolve(projects,{'homepage.featuredProjectId':'existing-b'},new Date('2026-10-31T12:00:00Z'));
 assert.equal(result.mode,'manual');assert.equal(result.project.id,'existing-b');
});
test('unpublished or deleted pinned project reports accurate status without inventing records',()=>{
 const draft=selection.resolve(projects,{'homepage.featuredProjectId':'draft'});
 const missing=selection.resolve(projects,{'homepage.featuredProjectId':'no-such-project'});
 assert.equal(draft.status,'unpublished');assert.equal(missing.status,'missing');
 assert.ok(projects.some(p=>p.id===draft.project?.id&&p.is_published));
 assert.ok(projects.some(p=>p.id===missing.project?.id&&p.is_published));
});
test('weekly rotation remains deterministic, ignores drafts, and matches public/admin shared rule',()=>{
 const dt=new Date('2026-10-31T12:00:00Z');
 const a=selection.resolve(projects,{},dt),b=selection.resolve(projects,{},dt);
 assert.equal(a.project.id,b.project.id);assert.equal(a.mode,'weekly');assert.notEqual(a.project.id,'draft');
 assert.match(pub,/PortfolioFeatureSelection\?\.resolve/);
 assert.match(editor,/PortfolioFeatureSelection\?\.resolve/);
});
test('public profile fetch is uncached and experience reads saved exact date',()=>{
 assert.match(pub,/cache: 'no-store'/);
 assert.match(pub,/window\.PortfolioExperience\?\.render\(profile\)/);
 assert.match(owner,/experience_start_date:\s*\$\("experienceStartDate"\)\.value \|\| null/);
 assert.match(owner,/\(data\[0\]\.experience_start_date\|\|null\)/);
});
test('homepage editing checks owner auth and merges fresh site_copy with optimistic concurrency',()=>{
 assert.match(editor,/client\.auth\.getUser\(\)/);
 assert.match(editor,/site_copy:merged/);
 assert.match(editor,/eq\('updated_at',fresh\.updated_at\)/);
 assert.match(editor,/markSaved\(form\)/);
 assert.match(owner,/id="panel-homepage"/);
 assert.match(owner,/name="hero\.title"/);
 assert.match(owner,/id="homepageStatsForm"/);
});
test('overview shows published selection, not fabricated case study view counts',()=>{
 assert.match(owner,/id="overviewCaseStudyStatus"/);
 assert.match(owner,/View counts are not tracked/);
 assert.doesNotMatch(owner,/Case study views<\/span><strong class="metric-value"/);
});
