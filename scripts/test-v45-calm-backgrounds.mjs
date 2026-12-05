import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(path,'utf8');
const manifest=JSON.parse(read('styles/manifest.json'));
const css=read('styles/shared/portfolio-v45-calm-surfaces.css');

test('V45 calm palette-aware background and soft borders load on every route',()=>{
  for(const [page,layers] of Object.entries(manifest.bundle_layers)) {
    assert.ok(layers.includes('portfolio-v45-calm-surfaces.css'),`V45 layer retained for ${page}`);
    assert.ok(layers.includes('portfolio-v47-responsive-experience.css'),`V47 responsive layer retained for ${page}`);
    assert.equal(layers.filter(layer=>layer==='portfolio-v50-2-typography.css').length,1,`Shared typography must appear exactly once for ${page}`);
    if(page!=='portfolio-owner.css') assert.equal(layers.at(-1),'portfolio-v50-2-typography.css',`Shared typography must be final for ${page}`);
    assert.ok(layers.includes(page==='portfolio-owner.css' ? 'portfolio-v49-ai-studio.css' : page==='portfolio-case.css' ? 'portfolio-v48-project-impact.css' : 'portfolio-v47-responsive-experience.css'),`Previous styling remains active for ${page}`);
    assert.ok(read(`public/${page}`).includes('--v45-soft-rule') || page==='portfolio-owner.css',page);
  }
  assert.match(css,/--v45-soft-rule:/);
  assert.match(css,/--v45-studio-rule:/);
  assert.match(css,/var\(--site-bg\)/);
  assert.match(css,/var\(--admin-bg\)/);
  assert.doesNotMatch(css,/#[0-9a-f]{3,8}\b/i,'no hard-coded selected-theme colours');
});

test('V45 retires the fixed ambient blur and keeps the homepage hero static',()=>{
  const source=read('styles/pages/home.css');
  const markup=read('public/index.html');
  assert.doesNotMatch(source,/@keyframes portfolio-ambient-drift/);
  assert.doesNotMatch(source,/\.top-bg \{position: fixed !important;/);
  assert.match(css,/\.home-kinetic-scene/);
  assert.match(css,/\.bg-grid/);
  assert.match(css,/footer\.public-footer::after/);
  assert.doesNotMatch(markup,/data-home-motion-toggle|class="home-kinetic-scene"/);
});

test('V45 retains clear functional input borders, keyboard focus and original project hover system',()=>{
  assert.match(css,/border-color:var\(--site-line-strong\) !important;/);
  assert.match(css,/var\(--admin-line\) !important/);
  assert.match(css,/:focus-within/);
  assert.match(css,/focus-visible/);
  assert.ok(manifest.bundle_layers['portfolio-home.css'].includes('portfolio-v32-gallery-refinement.css'));
  assert.match(read('public/portfolio-home.css'),/--v45-card-shadow/);
});

test('V45 keeps same-tab footer admin and single floating assistant',()=>{
  const markup=read('public/index.html');
  assert.match(markup,/class="footer-admin-access" href="owner.html" target="_self"/);
  assert.match(markup,/id="footerAiDock"/);
  assert.equal((markup.match(/id="aiLauncher"/g)||[]).length,1);
});
