import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const publicHtml=fs.readFileSync('public/index.html','utf8');
const adminHtml=fs.readFileSync('public/owner.html','utf8');
const editor=fs.readFileSync('public/owner-homepage-editor.js','utf8');
const aboutCss=fs.readFileSync('styles/modules/public-pages-refined-2026.css','utf8');
const keys=['profileName','profileLocation','profileEyebrow','profileLink','profileFallback','profileWatermark'];
test('homepage card has editable custom labels but only one canonical professional title',()=>{
  for(const key of keys){
    assert.ok(adminHtml.includes(`name="homepage.${key}"`),`missing admin input ${key}`);
    assert.ok(editor.includes(`'homepage.${key}'`),`missing save key ${key}`);
    assert.ok(publicHtml.includes(`'homepage.${key}'`),`missing public renderer ${key}`);
  }
  assert.ok(!adminHtml.includes('name="homepage.profileTitle"'));
  assert.ok(adminHtml.includes('id="professionalTitle"'));
  assert.ok(adminHtml.includes('id="homeGoToProfilePhoto"'));
  assert.ok(editor.includes("getElementById('tab-profile')?.click()"));
});
test('homepage card custom values override only that card, while shared profile data remains intact',()=>{
  assert.match(publicHtml,/homeProfileName: \['homepage\.profileName', name\]/);
  assert.match(publicHtml,/homeProfileTitle: \[null, title\]/);
  assert.match(publicHtml,/profileLocationPill: \['homepage\.profileLocation', location \? 'Based in ' \+ location : ''\]/);
  assert.match(publicHtml,/typeof value === 'string' && value\.trim\(\) \? value\.trim\(\) : fallback/);
  assert.match(publicHtml,/setText\('\[data-profile-name\]', name\)/);
  assert.match(publicHtml,/setText\('\[data-profile-title\]', title\)/);
});
test('saving optional values safely merges current site copy, supports clearing overrides, and checks concurrency',()=>{
  assert.match(editor,/\.\.\.profileKeys/);
  assert.match(editor,/profileKeys\.includes\(key\)/);
  assert.match(editor,/const merged=\{\.\.\.live\}/);
  assert.match(editor,/eq\('updated_at',fresh\.updated_at\)/);
  assert.match(editor,/markSaved\(form\)/);
});
test('About Me portrait has no inner padding, fills its media card and respects cover cropping',()=>{
  assert.match(aboutCss,/main #about \.about-portrait-image\{[^}]*object-fit:cover!important;object-position:center 22%!important;padding:0!important/);
  assert.match(publicHtml,/id="aboutPortraitImage"/);
  assert.equal(fs.readFileSync('site/index.html','utf8'),publicHtml);
  assert.equal(fs.readFileSync('site/portfolio-home.css','utf8'),fs.readFileSync('public/portfolio-home.css','utf8'));
});

test('profile eyebrow text is not styled as the decorative dot or collapsed over the name',()=>{
  const css=fs.readFileSync('styles/modules/homepage-portrait-2026.css','utf8');
  assert.match(css,/\.profile-overline > span\[aria-hidden="true"\]\s*\{/);
  assert.doesNotMatch(css,/\.profile-overline span\s*\{/);
  assert.match(css,/#homeProfileEyebrow\s*\{[^}]*width:auto;[^}]*overflow-wrap:break-word/);
  assert.match(publicHtml,/class="profile-overline"><span aria-hidden="true"><\/span> <span id="homeProfileEyebrow">/);
});
