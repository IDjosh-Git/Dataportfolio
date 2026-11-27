import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('styles/shared/admin-theme-studio-current.css','utf8');
const html=fs.readFileSync('public/owner.html','utf8');
test('Theme Studio is 760px wide with an 80dvh height cap and internal overflow',()=>{
 assert.match(css,/width:min\(760px,calc\(100vw - 48px\)\)/);
 assert.match(css,/max-height:min\(80dvh,720px\)/);
 assert.match(css,/overflow-y:auto!important;overflow-x:hidden!important/);
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
});
test('Projects intermediate canvas is transparent without removing section backgrounds',()=>{
 assert.match(css,/#panel-project\.tab-page/);
 assert.match(css,/#panel-project #projectForm\.owner-form/);
 assert.match(fs.readFileSync("public/admin-redesign.js","utf8"),/const body=make\('div','ad-page-body'\)/);
 assert.match(css,/#panel-project \.ad-page-body/);
 assert.match(css,/background:transparent!important;background-image:none!important/);
 assert.match(html,/class="project-editor-section full-width/);
 assert.match(html,/id="aiDraftAnalyze"/);
 assert.match(html,/id="studioApplyTheme"/);
});
