import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('styles/modules/responsive-layout-final.css','utf8');
const publicCss = fs.readFileSync('public/portfolio-home.css','utf8');
const siteCss = fs.readFileSync('site/portfolio-home.css','utf8');

test('V20 profile portrait is compact on desktop, tablet and phone', () => {
  assert.match(source,/height:clamp\(195px,21vw,270px\) !important/);
  assert.match(source,/\.profile-card \.photo \{height:235px !important;\}/);
  assert.match(source,/\.profile-card \.photo \{height:195px !important;border-radius:15px !important;\}/);
  assert.match(source,/\.profile-card \.profile-meta \{padding:11px 6px 5px !important;gap:10px !important;\}/);
});
test('compact home profile CSS is bundled to both deployed copies', () => {
  assert.ok(publicCss.includes('height:clamp(195px,21vw,270px) !important'));
  assert.ok(publicCss.includes('height:195px !important;border-radius:15px !important'));
  assert.equal(publicCss,siteCss);
});
