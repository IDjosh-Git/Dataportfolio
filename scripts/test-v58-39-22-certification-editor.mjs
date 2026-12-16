import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('public/owner.html','utf8');
const js=fs.readFileSync('public/owner-certifications.js','utf8');
const loaderCss=fs.readFileSync('public/unified-glass-loader.css','utf8');
test('Save button follows editor and precedes saved certificate list',()=>{
 const form=html.slice(html.indexOf('<form id="v50CertificationsForm"'),html.indexOf('</form>',html.indexOf('<form id="v50CertificationsForm"')));
 assert.ok(form.indexOf('id="v50CertificationRows"')<form.indexOf('id="v50SaveCertifications"'));
 assert.ok(form.indexOf('id="v50SaveCertifications"')<form.indexOf('id="v5829SavedCerts"'));
});
test('unsaved form is restored and profile refresh does not erase dirty draft',()=>{
 assert.match(js,/sessionStorage\.setItem\(draftKey/);
 assert.match(js,/if\(!dirty&&!restoreDraft\(\)\)resetDraft\(\)/);
 assert.match(js,/window\.addEventListener\('pagehide'/);
 assert.match(js,/form\.addEventListener\('input',storeDraft\)/);
});
test('read requests may retry but write requests are not blindly replayed',()=>{
 assert.match(js,/retryRead=false/);
 assert.match(js,/Reading saved certificates',\{retryRead:true\}/);
 assert.match(js,/Saving certificate'\)/);
});
test('shared loader retains reduced motion and responsive design',()=>{
 assert.match(html,/data-unified-loader/);
 assert.match(html,/class="site-load-indicator studio-startup"/);
 assert.match(loaderCss,/@media\(max-width:480px\)/);
 assert.match(loaderCss,/@media\(prefers-reduced-motion:reduce\)/);
});
