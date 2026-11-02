import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(p,'utf8');
const gallery = read('styles/modules/portfolio-modern-final-2026.css');
const footer = read('styles/modules/public-pages-refined-2026.css');
const html = read('public/index.html');
const manifest = JSON.parse(read('styles/manifest.json')).bundles['portfolio-home.css'];
test('project media fills its cover and does not inherit the legacy 24px inset',()=>{
  const block=gallery.match(/main #publicProjectsGrid \.project-cover\{([^}]*)\}/s)?.[1];
  assert.ok(block,'canonical project cover exists');
  assert.match(block,/padding:0!important/,'cover has no internal padding');
  assert.match(gallery,/main #publicProjectsGrid \.project-cover img\{[^}]*display:block/s);
  assert.match(gallery,/main #publicProjectsGrid \.project-cover strong\{[^}]*padding:clamp\(14px,1\.8vw,22px\)!important/s);
});
test('footer contains its own gradient and has no tinted text overlay',()=>{
  assert.match(footer,/footer\.public-footer\{[^}]*radial-gradient[\s\S]*linear-gradient/s);
  assert.match(footer,/footer\.public-footer::before\{content:none!important\}/);
  assert.match(footer,/footer\.public-footer :is\(\.footer,\.footer-brand,\.footer-links,\.footer-bottom\)\{[^}]*background:transparent!important/s);
  assert.match(html,/<footer class="public-footer"/);
  assert.match(html,/class="admin-login footer-admin-card"/);
});
test('footer and media rules remain in their original maintained bundles',()=>{
  assert.ok(manifest.indexOf('portfolio-modern-final-2026.css')>=0);
  assert.ok(manifest.indexOf('public-pages-refined-2026.css')>manifest.indexOf('portfolio-modern-final-2026.css'));
});
