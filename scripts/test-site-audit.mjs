import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve('public');
const read = name => fs.readFileSync(path.join(dir,name),'utf8');
const home = read('index.html');
const casePage = read('case-study.html');
const caseCode = read('case-study.js');
const contact = read('contact.js');
const ui = read('ui-enhancements.js');

test('primary story, destinations and services use valid sections',()=>{
  const hero=home.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0]||'';
  assert.match(hero,/data-site-copy="hero.label"/);
  assert.doesNotMatch(hero,/IDOWU JOSHUA · DATA ANALYST/);
  assert.match(hero,/View Projects/);
  assert.match(hero,/Contact Me/);
  assert.ok(home.indexOf('id="projects"') < home.indexOf('id="what-i-do"'), 'Selected projects should appear before service repetition');
  for(const anchor of ['home','projects','what-i-do','about','capabilities','youtube','contact','ai']) assert.match(home,new RegExp(`id="${anchor}"`));
  assert.doesNotMatch(hero,/Available • Nigeria/);
});

test('project loading, unavailable state and search recovery remain present',()=>{
  assert.match(home,/id="projectDataNotice"/);
  assert.match(home,/id="retryProjectLoad"/);
  assert.match(home,/AbortSignal\.timeout\(8500\)/);
  for(const id of ['publicProjectsGrid','projectSearch','projectEmpty','clearProjectSearch','projectResetInline']) assert.match(home,new RegExp(`id="${id}"`));
  assert.match(home,/function filterProjects\(/);
  assert.match(home,/document\.getElementById\("retryProjectLoad"\)/);
});

test('visitor submissions and moderation are restored without unverified testimonial claims',()=>{
  assert.match(casePage,/id="caseTestimonial" hidden/);
  assert.match(casePage,/id="visitorReviews" aria-labelledby="visitorReviewsHeading"/);
  assert.match(casePage,/src="visitor-reviews\.js/);
  assert.match(caseCode,/review\?\.verified === true/);
  assert.match(caseCode,/\['Data \/ source'/);
  assert.match(caseCode,/independently verified/);
});

test('external project links use safe protocols and review/source caveats exist',()=>{
  assert.match(caseCode,/hrefExternal/);
  assert.match(caseCode,/noopener noreferrer/);
  assert.match(home,/Project summaries describe|Figures and dates in project summaries/);
  assert.match(caseCode,/clarify\(/);
});

test('first-screen intro and contact loading cannot indefinitely block the visitor',()=>{
  assert.doesNotMatch(home,/id="portfolio-intro"/);
  assert.match(home,/class="site-load-indicator"/);
  assert.match(read('portfolio-motion.js'),/DOMContentLoaded/);
  assert.match(contact,/AbortSignal\.timeout\(7000\)/);
  assert.match(contact,/AbortSignal\.timeout\(12000\)/);
  assert.match(contact,/openEmailApp\(/);
});

test('public metadata and static assets are present',()=>{
  for(const route of ['index.html','questions.html','case-study.html']) assert.match(read(route),/rel="canonical"/);
  for(const name of ['assets/portfolio-social-card.png','sitemap.xml','robots.txt','portfolio-home.css']) assert.ok(fs.existsSync(path.join(dir,name)),`Missing ${name}`);
  assert.match(home,/property="og:image"/);
  assert.match(read('robots.txt'),/sitemap\.xml/);
});

test('theme, assistant, case-study and contact controls remain connected',()=>{
  assert.match(home,/data-theme-switch/);
  assert.match(ui,/idowu-portfolio-theme/);
  assert.match(home,/portfolio-chat\.js/);
  assert.match(home,/contact\.js/);
  assert.match(casePage,/case-study\.js/);
  assert.match(home,/navigation-premium-final\.js/);
});
