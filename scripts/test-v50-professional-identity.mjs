import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const read=name=>fs.readFileSync(name,'utf8');

test('V50 defaults Spotlight to a stable published project, with optional manual and weekly choices',()=>{
  const {resolve}=require('../public/portfolio-feature-selection.js');
  const work=[{id:'one',title:'First',is_published:true},{id:'two',title:'Second',is_published:true},{id:'draft',title:'Unpublished',is_published:false}];
  const date=new Date('2026-11-16T00:00:00Z');
  assert.equal(resolve(work,{},date).project.id,'one');
  assert.equal(resolve(work,{'homepage.featuredProjectId':'two'},date).project.id,'two');
  assert.equal(resolve(work,{'homepage.featuredProjectId':'__weekly__'},date).mode,'weekly');
  assert.notEqual(resolve(work,{'homepage.featuredProjectId':'draft'},date).project.id,'draft');
});
test('V50 Spotlight uses confirmed project outcomes only, with a publisher visibility control',()=>{
  const page=read('public/index.html');
  const owner=read('public/owner.html');
  assert.match(page,/id="featuredProjectImpact"[^>]*hidden/);
  assert.match(page,/id="featuredProjectImpactText"/);
  assert.match(page,/PortfolioCaseStudyFields\?\.publicImpact/);
  assert.match(read('public/portfolio-case-study-fields.js'),/impact_verified/);
  assert.match(page,/homepage\.featuredVisible/);
  assert.doesNotMatch(page,/id="spotlightCountdown"/);
  assert.match(owner,/name="homepage\.featuredVisible"/);
  assert.match(owner,/value="__weekly__"/);
});
test('V50 credential manager supports owner-controlled records, ordering and verified links',()=>{
  const page=read('public/index.html');
  const owner=read('public/owner.html');
  const script=read('public/owner-certifications.js');
  for(const id of ['v50CertificationsForm','v50CertificationRows','v50SaveCertifications'])assert(owner.includes(`id="${id}"`));
  assert.match(script,/site_copy/);
  assert.match(script,/portfolio_profile/);
  assert.match(script,/auth\.getUser\(\)/);
  assert.match(script,/updated_at/);
  assert.match(owner,/id="v5829SavedCerts"/);
  assert.match(script,/v50-cert-up/);
  assert.match(script,/v50-cert-down/);
  assert.match(script,/v50-cert-featured/);
  assert.match(script,/v50-cert-visible/);
  assert.match(page,/index<3\?primary:extra/);
  assert.match(page,/link\.target='_blank'/);
});
test('V50 technical toolkit and capability groups are distinct, owner editable, and link to existing project search',()=>{
  const page=read('public/profile.html');
  const projects=read('public/projects.html');
  const owner=read('public/owner-skills.js');
  for(const id of ['publicTechnicalTools','publicCapabilities'])assert(page.includes(`id="${id}"`));
  assert.match(page,/meta\.kind === 'capability'/);
  assert.match(page,/meta\.visible===false/);
  assert.match(page,/project_keyword/);
  assert.match(page,/location\.assign\('\/projects\.html\?' \+ new URLSearchParams\(\{q:keyword\}\)\)/);
  assert.match(projects,/new URLSearchParams\(location\.search\)\.get\("q"\)/);
  assert.match(owner,/project_keyword/);
  assert.match(owner,/capability/);
});
test('V50 featured tutorial fills the stage without relying on removed side-queue',()=>{
  const css=read('styles/shared/portfolio-v47-responsive-experience.css');
  assert.match(css,/main #youtube \.cinema-stage__layout \{[^}]*width:100%;max-width:100%/);
  const home=read('styles/pages/home.css');
  assert.match(home,/V50 tutorial: full-width featured player/);
  assert.match(home,/#youtube \.cinema-feature__button\{[^}]*aspect-ratio:16\/9/);
});
test('V50 keeps existing Gemini Studio AI routes and new project draft security intact',()=>{
  const owner=read('public/owner.html');
  const api=read('lib/project-draft.mjs');
  assert.match(owner,/owner-project-draft\.js/);
  assert.match(api,/GEMINI_API_KEY/);
  assert.match(api,/STUDIO_OWNER_EMAIL/);
  assert.match(owner,/owner-certifications\.js/);
});
test('V50 About Me remains editorial and editable within the existing Studio, without duplicating a page',()=>{
  const profile=read('public/profile.html');
  const owner=read('public/owner.html');
  assert.match(profile,/id="aboutBioPreview"/);
  assert.match(profile,/aria-controls="aboutBioDialog"/);
  assert.match(profile,/<dialog id="aboutBioDialog"/);
  assert.match(profile,/id="aboutApproachHighlight"/);
  assert.match(owner,/owner-about\.js/);
  assert.match(owner,/id="panel-about"/);
});
