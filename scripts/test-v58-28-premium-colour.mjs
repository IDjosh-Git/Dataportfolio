import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync('styles/shared/portfolio-v58-28-premium-colour-quality.css','utf8');
const output=fs.readFileSync('public/portfolio-owner.css','utf8');
const bundler=fs.readFileSync('scripts/bundle-styles.mjs','utf8');
test('premium colour layer is admin-only and appended after the semantic contract',()=>{
  assert.match(source,/html\.owner-admin-page/);
  assert.doesNotMatch(source,/html\[data-palette/);
  assert.ok(bundler.indexOf('portfolio-v58-28-premium-colour-quality.css')>bundler.indexOf('portfolio-v58-5-admin-colour-system.css'));
  assert.equal(output.split('--ad-quality-shadow:0 10px 30px').length-1,1);
});
test('both modes have legible semantic surfaces and rail stays dark',()=>{
  for(const token of ['--ad-bg','--ad-surface','--ad-ink','--ad-copy','--ad-accent','--ad-on-accent']) assert.ok(source.split(token+':').length>=3,token);
  assert.match(source,/data-admin-mode="dark"/);
  assert.match(source,/\.admin-navigation-rail\s*\{/);
  assert.match(source,/background:#111827!important/);
  assert.match(source,/background:#5548cc!important/);
});
test('fields and navigation have visible focus and reduced-motion fallback',()=>{
  assert.match(source,/:focus-visible/);
  assert.match(source,/prefers-reduced-motion:reduce/);
  assert.match(source,/admin-rail-collapse/);
});
