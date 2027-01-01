import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const html=read('public/case-study.html'),js=read('public/case-study.js'),css=read('public/editorial-public-system.css'),chat=read('public/portfolio-chat.js');
test('case study premium layout keeps all legacy public sections, review and admin controls',()=>{
 for(const id of ['caseTitle','caseSummary','caseFacts','caseProblem','caseApproach','caseSolution','caseImpact','caseEvidence','caseMediaGallery','caseNarrative','caseLearnings','caseTestimonial','casePromptSection','caseStack','visitorReviewForm','caseRelated','caseSectionSelect','caseReadingProgress','caseMediaDialog','caseViewerCanvas','caseHeroReport'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.match(js,/window\.PortfolioCaseStudyFields\.publicImpact\(fields\)/);
 assert.match(js,/link\.hidden=!section\|\|section\.hidden/);
 assert.match(js,/adminPreview\)\$\('visitorReviews'\)\.hidden=true/);
 assert.match(css,/data-editorial-route="case-study"/);
});
test('native viewer uses local lazy PDF.js, explicit public links and disposes document resources',()=>{
 assert.match(js,/dialog\.showModal\(\)/);
 assert.match(js,/import\('\.\/vendor\/pdf\.mjs'\)/);
 assert.match(js,/!adminPreview && label==='View report'/);
 assert.match(js,/pdfTask\.destroy\(\)/);
 assert.match(js,/renderTask\?\.cancel\(\)/);
 assert.match(js,/viewerOpener\.focus/);
 assert.match(chat,/get\('admin_preview'\)!=='1'/);
 assert.match(chat,/Current published case study:/);
});
