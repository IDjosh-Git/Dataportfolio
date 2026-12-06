import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const get = file => readFileSync(file,'utf8');
const html=get('public/owner.html');
const palette=get('public/owner-palette.js');
const ui=get('public/studio-v40.js');
const unsaved=get('public/admin-experience.js');
const css=get('styles/shared/portfolio-v40-studio-system.css');

test('one public-site navigation action per authentication state',()=>{
  assert.doesNotMatch(html,/class="owner-back"/);
  assert.equal((html.match(/data-public-preview/g)||[]).length,2); // one element + in-page controller lookup
  assert.equal((html.match(/<a[^>]*data-public-preview[^>]*>/g)||[]).length,1);
  assert.match(html,/View Site/);
  assert.doesNotMatch(html,/Open public homepage|View homepage|View public website ↗|Preview weekly spotlight/);
  assert.doesNotMatch(html,/id="studioClearCache"|id="studioSettingsTheme"/);
  assert.match(html,/View public portfolio/); // login-only, hidden after authentication
});
test('theme panel offers six palettes and two intentional public default-mode controls',()=>{
  assert.equal((html.match(/data-palette-choice=/g)||[]).length,6);
  assert.equal((html.match(/data-site-mode-choice=/g)||[]).length,2);
  assert.equal((html.match(/data-preview-mode-choice=/g)||[]).length,2);
  assert.match(html,/data-site-mode-choice="light"/);
  assert.match(html,/data-site-mode-choice="dark"/);
  assert.match(html,/class="admin-default-modes" role="group"/);
  assert.match(html,/id="ownerPaletteMenu"[^>]*role="dialog"/);
  assert.match(html,/class="studio-palette-choice-grid" role="radiogroup"/);
  assert.match(html,/id="studioAppearanceClose"/);
  assert.match(html,/Preview either mode here/);
  assert.match(html,/id="studioApplyTheme"/);
  assert.match(palette,/data-site-mode-choice/);
  assert.match(palette,/studioAppearanceClose/);
  assert.match(css,/position:fixed!important;inset:auto 0 0 0!important;/);
});
test('mobile save dock mirrors existing save buttons without data writes',()=>{
  assert.match(html,/id="studioSaveDock"/);
  assert.match(ui,/form\.requestSubmit\(original\)/);
  assert.match(ui,/form\.dataset\.unsaved === 'true'/);
  assert.match(ui,/studio-dock-covered/);
  for (const name of ['profileForm','homepageEditorForm','homepageStatsForm','studioServicesForm','projectForm','ownerVideoForm']) assert.match(ui,new RegExp(name));
  assert.match(unsaved,/portfolio-admin-dirty-change/);
  assert.match(unsaved,/markSaved\(form\)/);
  assert.doesNotMatch(ui,/supabase|\.from\(/);
});
test('long auxiliary content collapses without losing any editor fields',()=>{
  assert.match(html,/class="studio-optional-fold about-detailed-fold"/);
  assert.match(html,/class="studio-optional-fold full-width project-testimonial-fold"/);
  assert.match(html,/\.project-testimonial-fold"\)\.open = Boolean/);
  assert.match(html,/validationMessage\) \{ document\.querySelector\("\.project-testimonial-fold"\)\.open = true/);
});
test('Studio design module is scoped to owner page and dedicated bundle',()=>{
  const manifest=JSON.parse(get('styles/manifest.json'));
  assert.ok(manifest.bundle_layers['portfolio-owner.css'].includes('portfolio-v40-studio-system.css')); 
  for(const [name,layers] of Object.entries(manifest.bundle_layers)) if(name!=='portfolio-owner.css')assert.ok(!layers.includes('portfolio-v40-studio-system.css'));
  assert.match(css,/html\.owner-admin-page\[data-palette\]/);
  assert.match(css,/prefers-reduced-motion/);
  assert.ok(existsSync('public/portfolio-owner.css'));
});
