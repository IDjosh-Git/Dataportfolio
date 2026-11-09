import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync('public/index.html','utf8');
const owner=fs.readFileSync('public/owner.html','utf8');
const editor=fs.readFileSync('public/owner-homepage-editor.js','utf8');
const chat=fs.readFileSync('lib/portfolio-chat.mjs','utf8');

function renderProfile(record) {
  const start=html.indexOf('function applyProfile(profile) {');
  const end=html.indexOf('let profileLoading=false',start);
  assert.ok(start>0 && end>start,'Find actual public profile renderer');
  const source=html.slice(start,end);
  const elements=new Map();
  const slots=new Map();
  const get=id=>{if(!elements.has(id))elements.set(id,{textContent:'',hidden:false});return elements.get(id);};
  const context={
    window:{PortfolioExperience:{render(){}},portfolioPublishedProjects:null},
    document:{getElementById:get,querySelector:()=>null,title:'',createElement:()=>({textContent:''})},
    setText:(selector,value)=>slots.set(selector,value),setLink:()=>{},
    renderDetailedAbout:()=>{},renderSkills:()=>{},renderIndustries:()=>{},
    publicStorageUrl:()=>'',renderFeaturedProject:()=>{},setFeaturedMode:()=>{}
  };
  vm.runInNewContext(`${source};globalThis.render = applyProfile;`,context,{timeout:1500});
  context.render(record);
  return {get,slots,context};
}

const exact='Data Analyst · Power BI Developer · Excel · SQL · AI';

test('admin-saved five-part title appears in every public title slot verbatim',()=>{
  const view=renderProfile({name:'A. Example',professional_title:exact,location:'Lagos',site_copy:{'homepage.profileTitle':'STALE TWO-PART TITLE'}});
  assert.equal(view.slots.get('[data-profile-title]'),exact);
  assert.equal(view.get('profileProfessionalTitle').textContent,exact);
  assert.equal(view.get('homeProfileTitle').textContent,exact);
  assert.equal(view.context.document.title,`A. Example | ${exact}`);
});

test('all pipe-delimited title segments are preserved, even for earlier saved records',()=>{
  const raw='Data Analyst | Power BI Developer | Excel expert | SQL | AI Integration';
  const view=renderProfile({name:'A. Example',professional_title:raw,site_copy:{}});
  assert.equal(view.get('homeProfileTitle').textContent,raw);
  assert.equal(view.slots.get('[data-profile-title]'),raw);
  assert.equal(view.get('profileProfessionalTitle').textContent,raw);
});

test('blank title does not resurrect a hardcoded role',()=>{
  const view=renderProfile({name:'A. Example',professional_title:'',site_copy:{'homepage.profileTitle':'Old role'}});
  assert.equal(view.get('homeProfileTitle').textContent,'');
  assert.equal(view.slots.get('[data-profile-title]'),'');
});

test('source never truncates a professional title and admin verifies the actual saved field',()=>{
  assert.doesNotMatch(html,/professional_title[^\n]*split\s*\(/);
  assert.doesNotMatch(html,/split\(["']\|["']\)\.slice\(0,\s*2\)/);
  assert.match(owner,/data\[0\]\.professional_title !== payload\.professional_title/);
  assert.match(owner,/\.select\("id,professional_title,experience_start_date,updated_at"\)/);
  assert.match(owner,/<input id="professionalTitle"/);
  assert.doesNotMatch(owner,/name="homepage\.profileTitle"/);
  assert.doesNotMatch(editor,/'homepage\.profileTitle'/);
  assert.match(editor,/homePreviewProfileTitle'\)\.textContent=lastProfile\?\.professional_title/);
});

test('anonymous profile fetching is cache-bypassed and live refresh is hooked up',()=>{
  assert.match(html,/portfolio_profile\?id=eq\.main&select=\*/);
  assert.match(html,/cache: 'no-store'/);
  assert.match(html,/window\.PortfolioPublicData = Object\.freeze/);
  assert.match(fs.readFileSync('public/portfolio-live-refresh.js','utf8'),/PortfolioPublicData\?\.refresh/);
});

test('assistant system instructions derive identity and title from public Supabase records',()=>{
  assert.match(chat,/The saved professional title is: \$\{context\.profile\?\.professional_title/);
  assert.doesNotMatch(chat,/const baseline = \{ name: 'Idowu/);
  assert.doesNotMatch(chat,/You are the public website AI guide for Idowu/);
});


test('public case studies, Q&A identity, and video branding never hardcode an owner',()=>{
  const identity=fs.readFileSync('public/portfolio-page-identity.js','utf8');
  const caseStudy=fs.readFileSync('public/case-study.js','utf8');
  const questions=fs.readFileSync('public/questions.html','utf8');
  const casePage=fs.readFileSync('public/case-study.html','utf8');
  assert.match(html, /data-profile-first-name/);
  assert.doesNotMatch(html, /LEARN WITH IDOWU/);
  assert.match(identity, /select=name,professional_title/);
  assert.match(identity, /cache:'no-store'/);
  assert.match(identity, /data-public-title/);
  assert.match(caseStudy, /PortfolioPageIdentity\?\.currentName/);
  assert.doesNotMatch(caseStudy, /Case study · Idowu Joshua/);
  for (const page of [questions,casePage]) {
    assert.match(page, /portfolio-page-identity\.js/);
    assert.match(page, /data-public-name/);
    assert.match(page, /data-public-initials/);
  }
});
