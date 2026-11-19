import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('public/experience-years.js','utf8');
const sandbox={module:{exports:{}},setInterval:()=>0,globalThis:{}};
vm.runInNewContext(source,sandbox);
const exp=sandbox.module.exports;
const html=fs.readFileSync('public/contact.html','utf8');
const css=fs.readFileSync('styles/shared/portfolio-v33-profile-contact.css','utf8');
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
test('homepage and profile use one factual duration with distinct running editorial labels',()=>{
  const today=new Date('2026-11-13T13:00:00.000Z');
  assert.equal(exp.display('2025-09-30','2025 till date',today).value,'1 year');
  assert.equal(exp.runningDisplay('2025-09-30','2025 till date',today).value,'1 year+');
  assert.equal(exp.professionalDisplay('2025-09-30','2025 till date',today).value,'Over 1 year');
  assert.match(exp.professionalDisplay('2025-09-30','',today).detail,/September 2025.*ongoing/);
});
test('anniversary boundary never overclaims and remains uniquely formatted',()=>{
  const day=new Date('2026-10-31T10:00:00.000Z');
  assert.equal(exp.runningDisplay('2025-10-31','',day).value,'1 year');
  assert.equal(exp.professionalDisplay('2025-10-31','',day).value,'1 full year');
  assert.equal(exp.professionalDisplay('2025-11-01','',day).value,'Less than 1 year');
  assert.equal(exp.professionalDisplay('','2025 till date',day).value,'Since 2025');
  assert.equal(exp.professionalDisplay('2027-01-01','',day).value,'Start date pending');
});
test('the contact form retains delivery contract and uses one concise contact layout',()=>{
  for(const id of ['contactForm','contactName','contactEmail','contactSubject','contactMessage','contactCaptcha','contactSubmit','contactStatus'])assert.match(html,new RegExp(`id="${id}"`));
  assert.match(html,/class="contact-form__intro"/);
  assert.match(html,/class="v47-contact-layout"/);
  assert.doesNotMatch(html,/class="contact-brief-guide"/);
  assert.match(html,/class="v47-contact-options"/);
});
test('every theme inherits a transparent borderless contact wrapper and accessible inputs',()=>{
  assert.ok(manifest.bundle_layers['portfolio-home.css'].includes('portfolio-v33-profile-contact.css'));
  assert.match(css,/#contact \.contact-panel \{[\s\S]*?background:none!important;[\s\S]*?border:0!important;[\s\S]*?box-shadow:none!important;/);
  assert.match(css,/#contact #contactForm \{[\s\S]*?border:0!important;/);
  assert.match(css,/#contact #contactForm :is\(input,textarea\):focus-visible/);
  assert.match(css,/background:var\(--site-accent\)!important;/);
  assert.match(css,/color:var\(--site-on-accent\)!important;/);
  assert.match(css,/@media\(max-width:620px\)/);
});
