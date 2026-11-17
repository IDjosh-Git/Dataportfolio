import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const owner=fs.readFileSync('public/owner.html','utf8');
const client=fs.readFileSync('public/owner-project-draft.js','utf8');
const expected={overview:['projectTitle','projectCategory','projectSummary','projectDate','projectDescription','caseField_problem','caseField_objectives'],execution:['projectTools','caseField_role','caseField_data_sources','caseField_approach','caseField_solution'],results:['caseField_impact','caseField_impact_verified','caseField_evidence','caseField_limitations','caseField_learnings'],media:['projectCover','projectReport','currentFiles','removeCurrentCover','removeCurrentReport','projectUrl'],feedback:['projectClientName','projectClientRole','projectClientCompany','projectClientQuote','projectClientVerified'],publishing:['projectPublished','projectPreviewTitle','projectPreviewSummary','projectPreviewDescription','caseStructuredPreview','cancelEditBtn','projectSubmitBtn']};
test('V50.5 retains exactly one editor control in its logical section for create and edit',()=>{
 assert.equal((owner.match(/class="project-editor-section /g)||[]).length,6);
 for(const [key,ids] of Object.entries(expected)){
  const section=owner.split(`id="projectSection_${key}"`)[1].split('id="projectSection_')[0];
  for(const id of ids){assert.equal(owner.split(`id="${id}"`).length-1,1,id);assert.ok(section.includes(`id="${id}"`),`${key}: ${id}`);}
 }
 assert.match(owner,/id="projectDescription" rows="14" maxlength="30000"/);
 assert.match(owner,/id="projectSummary" rows="5" maxlength="5000"/);
 assert.match(owner,/const caseFields = window.PortfolioCaseStudyFields.fromProject\(project\)/);
 assert.match(owner,/case_study = structuredHasContent \? structured : null/);
});
test('V50.5 AI sections cover every existing suggestion exactly once without inventing publishing consent',()=>{
 const keys=vm.runInNewContext(client.match(/const keys=(\[[^;]+\]);/)[1]);
 const groups=vm.runInNewContext(client.match(/const groups=(\[[^;]+\]);/)[1]);
 const fields=groups.flatMap(g=>g[2]);
 assert.equal(new Set(fields).size,keys.length);
 assert.equal(JSON.stringify([...fields].sort()),JSON.stringify([...keys].sort()));
 assert.ok(!fields.includes('published'));assert.ok(!fields.includes('impact_verified'));
 assert.match(client,/delete latest.suggestions\[field\]/);
 assert.match(client,/latest.evidence=\(latest.evidence\|\|\[\]\).filter\(x=>x.field!==field\)/);
 assert.match(client,/parent.tagName==='DETAILS'\)parent.open=true/);
 assert.match(client,/inputFor\(field\)\?\.focus\(\)/);
});
test('V50.5 generated Netlify editor and AI controller match the maintained public source',()=>{
 for(const file of ['owner.html','owner-project-draft.js','portfolio-owner.css','release.json'])assert.equal(fs.readFileSync('site/'+file,'utf8'),fs.readFileSync('public/'+file,'utf8'),file);
 assert.equal(JSON.parse(fs.readFileSync('public/release.json')).release,'2026.11.17.v54-production-candidate');
});
