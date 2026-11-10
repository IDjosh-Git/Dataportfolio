import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css = fs.readFileSync('styles/modules/contact-clarity-v23.css','utf8');
const manifest = JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const html = fs.readFileSync('site/index.html','utf8');
test('contact clarity module loads after previous themes', () => {
  const modules = manifest.bundles['portfolio-home.css'];
  assert.ok(modules.indexOf('contact-clarity-v23.css') > modules.indexOf('monochrome-v19.css'));
  assert.equal(modules.at(-1),'premium-cards-contact-v26.css');
});
test('direct contact card uses palette-backed surface without overlay', () => {
  assert.match(css,/\.contact-email-card\s*\{[\s\S]*?background-image:\s*none\s*!important/);
  assert.match(css,/\.contact-email-address\s*\{[\s\S]*?background:\s*transparent\s*!important/);
});
test('direct contact has accessible card and prominent icons', () => {
  assert.match(html,/aria-label="Open your email app to contact the portfolio owner"/);
  assert.match(html,/class="contact-email-icon"[\s\S]*?#social-mail/);
  assert.match(html,/class="contact-email-action-icon"[\s\S]*?#social-external/);
});
test('inputs and text area use stronger borders and focus state', () => {
  assert.match(css,/\.contact-form :is\(input:not\(\[type="hidden"\]\), textarea\)[\s\S]*?border:\s*1\.5px/);
  assert.match(css,/\.contact-form :is\(input, textarea\):focus-visible/);
});

