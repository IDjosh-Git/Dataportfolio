import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('styles/shared/portfolio-v58-38-style-consolidation.css','utf8');
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const html=fs.readFileSync('public/owner.html','utf8');
const redesign=fs.readFileSync('public/admin-redesign.js','utf8');
test('single visible hero: legacy headings hidden and current hero uses the page accent',()=>{assert.match(css,/ad-legacy-heading \{display:none!important/);assert.match(css,/\.ad-page-heading \.ad-kicker \{color:var\(--page-accent/);assert.doesNotMatch(css,/\.ad-page-heading::before/);assert.match(redesign,/make\('header','ad-page-heading'\)/);});
test('decorative backgrounds suppressed without replacing form markup',()=>{assert.match(css,/background-image:none!important/);assert.match(html,/id="projectForm"/);assert.match(html,/id="profileForm"/);});
test('consolidated admin stylesheet preserves historical colour and layout ordering',()=>{
  const layers=manifest.bundle_layers['portfolio-owner.css'];
  const legacyColour='portfolio-v58-34-colour-refinement.css';
  const legacyConsolidation='portfolio-v58-38-style-consolidation.css';
  const colourIndex=layers.indexOf(legacyColour);
  const consolidationIndex=layers.indexOf(legacyConsolidation);
  if (colourIndex !== -1 || consolidationIndex !== -1) {
    assert.ok(colourIndex !== -1 && consolidationIndex > colourIndex,
      'Historical layers must retain their original ordering');
    return;
  }
  const canonical=fs.readFileSync('styles/shared/admin-canonical-design.css','utf8');
  const studio=fs.readFileSync('styles/shared/admin-theme-studio-current.css','utf8');
  const originalColour=fs.readFileSync('styles/shared/portfolio-v58-34-colour-refinement.css','utf8');
  const originalConsolidation=fs.readFileSync('styles/shared/portfolio-v58-38-style-consolidation.css','utf8');
  assert.ok(canonical.includes(originalColour.trim()),'Canonical admin CSS must retain V58.34 colour rules');
  assert.ok(studio.includes(originalConsolidation.trim()),'Current Theme Studio CSS must retain V58.38 consolidation rules');
  assert.ok(layers.includes('admin-theme-studio-current.css'),'Current Theme Studio layer must be bundled');
  const bundler=fs.readFileSync('scripts/bundle-styles.mjs','utf8');
  assert.ok(bundler.includes('Canonical admin design (order preserved)'), 'Canonical CSS must be appended by bundler');
  assert.ok(bundler.indexOf('for (const name of pageLayers)')<bundler.indexOf('Canonical admin design (order preserved)'),
    'Canonical CSS must follow shared design layers');
});
