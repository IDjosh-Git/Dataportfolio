import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const get=name=>readFileSync(name,'utf8');
const index=get('public/index.html'),owner=get('public/owner.html'),ownerEditor=get('public/owner-homepage-editor.js'),
 ownerStats=get('public/owner-homepage-stats.js'),unsaved=get('public/admin-experience.js'),audit=get('public/admin-public-health.js');
const helperContext={module:{exports:{}},globalThis:{}};
vm.runInNewContext(get('public/hero-introduction.js'),helperContext);
const hero=helperContext.module.exports;

test('hero copy resolves incomplete overrides without mutating stored content',()=>{
  const bio='I create decision-ready Power BI models and reports. My work spans DAX, Power Query, and reporting automation.';
  assert.equal(hero.resolve('My work spans.',bio),bio);
  assert.equal(hero.resolve('My work spans',bio),bio);
  assert.equal(hero.resolve('I build clear reports.',bio),'I build clear reports.');
  assert.equal(hero.isIncomplete('My work spans.'),true);
  assert.match(get('public/site-headings.js'),/PortfolioHeroIntro\.resolve\('',profile\.short_bio\)/);
  assert.match(index,/id="heroBio"/);
});

test('project published summaries and links are preserved; action labels standardized',()=>{
  assert.match(index,/The published summary is author-controlled/);
  assert.match(index,/return String\(text \|\| ''\)/);
  assert.match(index,/createActionButton\("View report ↗"/);
  assert.match(index,/createActionButton\("Open live project ↗"/);
  assert.match(index,/['"]View case study['"]/);
  assert.match(index,/const INITIAL_PROJECTS = 6/);
});

test('profile card teaching detail only renders when confirmed by saved bio',()=>{
  assert.match(index,/homeProfileSupportingFact/);
  assert.match(index,/Zen Analytics Hub/i);
  assert.match(index,/co\[- \]lead\|facilitator\|instructor/);
  assert.match(index,/portrait\.alt = `Portrait of \$\{name\}`/);
});

test('admin intro editor explains empty override and previews computed published introduction',()=>{
  assert.match(owner,/id="homeIntroEffective"/);
  assert.match(owner,/This is an optional override, not a missing field/);
  assert.match(ownerEditor,/PortfolioHeroIntro\?\.resolve\(override,lastProfile\?\.short_bio\)/);
  assert.match(owner,/<script src="hero-introduction\.js[^"]*" defer><\/script>/);
  assert.doesNotMatch(ownerEditor,/short_bio\?\.slice\(0,180\)/);
  assert.match(ownerEditor,/not published until you save the homepage/);
});

test('homepage and stats saves retain separate scope and dirty status',()=>{
  assert.match(owner,/Save homepage<\/strong> publishes the hero, profile card and featured project/);
  assert.match(owner,/Save Quick stats separately/);
  assert.match(owner,/Save homepage stats<\/strong> publishes only the editable quick-stat/);
  assert.match(owner,/id="homeDirtyBadge"/);
  assert.match(owner,/id="statsDirtyBadge"/);
  assert.match(ownerEditor,/window\.AdminUnsaved\?\.markSaved\(form\)/);
  assert.match(ownerStats,/window\.AdminUnsaved\?\.markSaved\(form\)/);
  assert.match(unsaved,/homepageEditorForm/);
  assert.match(unsaved,/confirmTabChange/);
  assert.match(owner,/!window\.AdminUnsaved\.confirmTabChange\(\)/);
  assert.match(owner,/Signing out will discard these drafts/);
});

test('critical form dirty tracking is cleared only after confirmed owner save',()=>{
  for(const file of ['owner-about.js','owner-headings.js','owner-skills.js','owner-youtube.js']){
    assert.match(get(`public/${file}`),/AdminUnsaved\?\.markSaved\(/,file);
  }
  assert.match(unsaved,/beforeunload/);
});

test('audit distinguishes session problems from public permission problems',()=>{
  assert.match(audit,/Owner session needs attention/);
  assert.match(audit,/Public visitor access may be blocked/);
  assert.match(audit,/Technical details/);
  assert.match(audit,/Open related editor/);
  assert.match(audit,/This never publishes or mutates content/);
});

test('responsive Studio navigation keeps section search outside scrollable list',()=>{
  assert.match(owner,/admin-nav-scroll/);
  assert.match(owner,/id="adminSectionSearch"/);
  assert.match(get('styles/pages/owner.css'),/\.admin-nav-scroll\{[\s\S]*?overflow-y:auto/);
  assert.match(get('styles/pages/owner.css'),/@media\(max-width:850px\)/);
  assert.match(get('styles/pages/home.css'),/main #home #heroBio\{height:auto!important/);
});
