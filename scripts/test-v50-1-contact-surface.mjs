import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('public/contact.html','utf8');
const source = fs.readFileSync('styles/shared/portfolio-v47-responsive-experience.css','utf8');

test('contact introduction is no longer wrapped in the old gradient CTA card', () => {
  assert.match(html, /<div class="v47-contact-intro reveal">/);
  assert.doesNotMatch(html, /class="cta-card v47-contact-intro/);
  assert.match(source, /#contact \.v47-contact-intro \{[^}]*background:transparent!important/);
  assert.match(source, /#contact\.v47-contact-section \{[^}]*background:transparent!important/);
});

test('contact heading and description have deliberate, responsive line spacing', () => {
  assert.match(source, /#contact \.v47-contact-intro h2 \{[^}]*line-height:1\.16!important/);
  assert.match(source, /#contact \.v47-contact-intro>p \{[^}]*line-height:1\.63!important/);
  assert.match(source, /font-size:clamp\(1\.95rem,8\.4vw,2\.4rem\)!important;line-height:1\.15!important/);
});

test('original contact methods and message form remain in place', () => {
  for (const id of ['contactHeading','contactForm','contactName','contactEmail','contactMessage','contactSubmit','copyPortfolioEmail']) {
    assert.match(html,new RegExp(`id="${id}"`));
  }
  for (const method of ['email','whatsapp','linkedin']) {
    assert.match(html,new RegExp(`data-profile-link="${method}"`));
  }
});
