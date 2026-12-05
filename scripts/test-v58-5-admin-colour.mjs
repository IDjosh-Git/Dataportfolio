import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const layer='portfolio-v58-5-admin-colour-system.css';
const css=fs.readFileSync('styles/shared/'+layer,'utf8');
test('admin colour contract belongs only to owner bundle and preserves typography before the premium admin overrides',()=>{
  for(const [name,layers] of Object.entries(manifest.bundle_layers)){
    assert.equal(layers.includes(layer),false,`${name}: contract must be appended once after structural skin`);
  }
  assert.deepEqual(manifest.bundle_layers['portfolio-owner.css'].slice(-5),['portfolio-v50-2-typography.css','portfolio-v58-40-4-premium-theme-selector.css','portfolio-v58-40-5-premium-admin-shell.css','portfolio-v58-40-6-premium-components.css','portfolio-v58-40-7-9-admin-experience.css']);
  const bundle=fs.readFileSync('public/portfolio-owner.css','utf8');
  assert.equal((bundle.match(/--ad-kpi-blue:#2674c7/g)||[]).length,1);
  const kpiBeforeRules=[...bundle.matchAll(/\.studio-kpi::before\{([^}]*)\}/g)].map(([,rule])=>rule);
  assert.ok(kpiBeforeRules.every(rule=>/\bcontent\s*:\s*none\b/.test(rule)),'KPI cards use typography and labels, not colored side stripes');
});
test('admin light and dark modes use one semantic token family',()=>{
  for(const key of ['--ad-bg','--ad-surface','--ad-ink','--ad-copy','--ad-muted','--ad-line','--ad-accent','--ad-sidebar'])
    assert.ok(css.split(key+':').length>=3, key);
  assert.match(css,/data-admin-mode="dark"/);
  assert.match(css,/data-admin-mode="light"/);
  assert.doesNotMatch(css,/html\[data-palette/);
});
test('admin semantic rules cover navigation, cards, fields, tables and focus',()=>{
  for(const selector of ['.admin-navigation-rail','.studio-kpi','.admin-top','input:not','.btn-primary','th','td',':focus-visible'])
    assert.ok(css.includes(selector),selector);
});
