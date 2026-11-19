import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = 'styles/shared/portfolio-v50-2-typography.css';
const css = fs.readFileSync(root,'utf8');
const manifest = JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));

const pages = ['index.html','owner.html','case-study.html','questions.html','reset-password.html'];
test('V50.2 loads one shared typography contract with explicit owner overrides',()=>{
  for (const [page,layers] of Object.entries(manifest.bundle_layers)) {
    if(page!=='portfolio-owner.css') assert.equal(layers.at(-1),'portfolio-v50-2-typography.css',page);
    else assert.ok(layers.indexOf('portfolio-v50-2-typography.css') < layers.indexOf('portfolio-v58-40-4-premium-theme-selector.css'),'Owner typography precedes newer premium admin overrides');
    assert.equal(layers.filter(layer=>layer==='portfolio-v50-2-typography.css').length,1,page);
    assert.match(fs.readFileSync(`public/${page}`,'utf8'),/--type-display:/,page);
  }
});
test('V50.2 HTML loads only Inter and Space Grotesk from Google Fonts',()=>{
  for (const page of pages) {
    const html=fs.readFileSync(`public/${page}`,'utf8');
    assert.match(html,/family=Inter:wght@/);
    assert.match(html,/family=Space\+Grotesk:wght@/);
    assert.doesNotMatch(html,/family=(?:Raleway|DM\+Sans|Plus\+Jakarta\+Sans)/);
  }
});
test('V50.2 preserves palette colours and consolidates typography into shared design tokens',()=>{
  for (const token of ['--type-body:','--type-display:','--type-hero:','--type-section:','--type-contact:','--type-reading:']) assert.ok(css.includes(token),token);
  assert.match(css,/font-family: var\(--type-display\) !important/);
  assert.match(css,/font-family: var\(--type-body\) !important/);
  assert.doesNotMatch(css,/background(?:-color)?:/,'typography layer must not repaint surfaces');
  assert.doesNotMatch(css,/#[a-f\d]{3,8}\b/i,'no hardcoded theme colours');
});
test('V50.2 normalizes the previously oversized About, YouTube and Services headings',()=>{
  for(const id of ['#portfolioOfferHeading','#publicAboutTitle','#youtubeHeading','#contactHeading']) assert.ok(css.includes(id),id);
  assert.match(css,/--type-section: clamp\(1\.875rem, 3\.25vw, 3rem\)/);
  assert.match(css,/--type-contact: clamp\(2rem, 3\.6vw, 3\.25rem\)/);
  assert.match(css,/--type-body-leading: 1\.6/);
});
test('V50.2 Studio fields remain 16px on phones and retained project features are untouched',()=>{
  assert.match(css,/font-size: 16px !important/);
  assert.match(css,/body\.owner-body #adminPanel/);
  assert.match(fs.readFileSync('public/owner.html','utf8'),/id="aiDraftTitle"/);
  assert.match(fs.readFileSync('public/contact.html','utf8'),/id="contactForm"/);
  assert.match(fs.readFileSync('public/certifications.html','utf8'),/id="v50Credentials"/);
});
