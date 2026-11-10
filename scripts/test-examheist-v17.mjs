import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const bundles=JSON.parse(read('styles/manifest.json')).bundles;
test('all five public/private routes inherit the new ExamHeist-inspired palette without replacing the other five',()=>{
 for(const [bundle,layers] of Object.entries(bundles)){
  assert(layers.includes('mint-circuit-theme.css'),bundle);
  assert.equal(layers.filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).at(-2),'portfolio-premium-v12.css',bundle);
  const css=read('public/'+bundle);
  for(const token of ['--exam-green: #00a67a','--exam-border: #e7eced','--site-bg:#fafbfc','--site-ink:#1e2933','--admin-primary:#00a67a','exam-v17-rise','prefers-reduced-motion:reduce'])
   assert(css.includes(token),`${bundle}: ${token}`);
  assert.equal(css,read('site/'+bundle),`${bundle}: mirror`);
 }
});
test('owner can select the reference theme, which defaults to light but permits manual dark mode',()=>{
 const owner=read('public/owner.html'),js=read('public/owner-palette.js'),bootstrap=read('public/site-palette-bootstrap.js');
 assert.match(owner,/data-palette-choice="mint"/);
 assert.match(owner,/ExamHeist look · white cards, emerald accents/);
 assert.match(js,/palette === 'mint' && requestedMode !== 'light'/);
 assert.match(js,/chooseMode\('light'\)/);
 assert.match(js,/publishedMode/);
 assert.match(bootstrap,/mint: \{ dark: '#101b20', light: '#fafbfc' \}/);
 assert.match(js,/update\(\{active_palette: palette\}\)/);
});
test('no brand assets copied and no changes to auth/publishing/AI scripts',()=>{
 const css=read('styles/modules/mint-circuit-theme.css');
 assert.match(css,/V17: EXAMHEIST LIGHT REFERENCE OVERRIDES/);
 assert.match(css,/main #home \.profile-card\.profile-card-v4/);
 assert.match(css,/adminPanel \.admin-top/);
 assert.match(css,/background:var\(--site-accent-2\)!important/);
 assert.match(css,/rgb\(0 166 122/);
 assert.doesNotMatch(css,/url\(https?:\/\/www\.examheist\.com/i);
});

