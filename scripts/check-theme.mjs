import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const read = (base, name) => readFileSync(join(root, base, name), 'utf8');
const palette = read('public', 'site-palette.css');
const admin = read('public', 'owner-palette.css');
const final = read('public', 'theme-unified-final.css');
const ais = read('public', 'portfolio-assistant-modern.css');
const casePage = read('public','case-study.html');
assert(casePage.includes('case-study.js') && !casePage.includes('data-palette-picker'), 'case-study page should have no public theme control');
assert(read('public','index.html').includes('solara-featured.js'), 'featured runway script missing');
assert(read('public','index.html').includes('case-study.html?id='), 'missing direct case-study routes');
// The Solara light-only typography layer must load after the general Solara style
// and cannot accidentally target the other three palettes or dark mode.
const lightTypo = read('public','solara-light-typography.css');
assert(lightTypo.includes('html[data-theme="light"][data-palette="solara"]'), 'Solara light typography is not mode-scoped');
assert(!/html\[data-palette="(?:wine|blue|orange)"\]/.test(lightTypo), 'Solara typography touches another palette');
assert(read('public','index.html').lastIndexOf('solara-light-typography.css') > read('public','index.html').lastIndexOf('solara-polish.css'), 'Solara light overrides must load after Solara base');

for (const [label, css] of [['site',palette],['owner',admin]]) {
  for (const mode of ['light', 'dark']) for (const color of ['wine', 'blue', 'orange', 'solara', 'agency']) {
    const marker = `data-palette="${color}"`;
    assert(css.includes(marker), `${label} CSS missing ${color}`);
    if (mode === 'light') assert(css.includes(`data-theme="light"][${marker}]`), `${label} CSS missing light ${color}`);
  }
}
for (const page of ['index.html', 'owner.html', 'reset-password.html']) {
  const html = read('public', page);
  const style = [...html.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)].map(x=>x[0]);
  assert(style.length>1, `${page} has no stylesheet chain`);
  const unifiedIndex = style.findIndex(tag => tag.includes('theme-unified-final.css'));
  assert(unifiedIndex >= 0, `${page}: unified theme CSS is missing`);
  const allowedFinalLayers = new Set(['portfolio-2026-refresh.css', 'spotlight-creative.css', 'editorial-restructure.css', 'theme-three-palette.css', 'admin-workspace-premium.css', 'solara-theme.css', 'solara-featured.css', 'about-editorial-showcase.css', 'portfolio-sections-premium.css', 'navigation-premium-final.css', 'solara-exact-layout.css', 'solara-polish.css', 'solara-light-typography.css', 'services-premium.css', 'solara-experience-2026.css', 'profile-card-unified.css','theme-consistency-fix.css','solara-contrast-final.css','design-system-release.css','portfolio-quality-pass.css','compact-metric-cards.css','admin-studio-saas.css','visual-direction-2026.css','hero-profile-director-2026.css','project-cinematic-motion.css','youtube-cinema.css','static-theme-backgrounds.css','solara-orange-final.css','admin-theme-harmonized.css','agency-theme.css','homepage-editorial-2026.css','owner-homepage-stats.css','cards-system-2026.css','portfolio-audit-2026.css','profile-experience-2026.css','admin-reliability-2026.css','owner-homepage-editor.css']);
  const laterLayers = style.slice(unifiedIndex + 1).map(tag => tag.match(/href=["']([^"']+)["']/i)?.[1]?.split('?')[0]);
  assert(laterLayers.every(layer => allowedFinalLayers.has(layer)), `${page}: unexpected CSS appears after unified theme`);
  for (const match of html.matchAll(/<link[^>]+href=["']([^"']+)["']/gi)) {
    const href = match[1].split('?')[0];
    if (/^(https?:|data:|\/\/)/.test(href)) continue;
    assert(existsSync(join(root,'public',href)), `${page}: missing asset ${href}`);
  }
  assert(!html.includes('idowu-portfolio-palette'), `${page}: palette must not be browser-local`);
  assert(html.includes('site-palette-bootstrap.js'), `${page}: site-wide palette bootstrap missing`);
  assert(html.includes('site-palette-pending'), `${page}: first paint must wait for palette`);
  assert(html.includes('orange') && html.includes('solara') && html.includes('agency'), `${page}: five palettes missing`);
  assert.equal(html,read('site',page), `${page}: Netlify and Vercel copies disagree`);
}
for (const filename of ['theme-unified-final.css','portfolio-assistant-modern.css','selected-work-fullbleed.css','professional-contact-modern.css']) {
  assert.equal(read('public',filename),read('site',filename), `${filename}: deployment copies out of sync`);
}
for(const term of ['#ai #aiInlineInput','featured-project-cover::after','professional-contact-icon','body.owner-body','reset-card']) {
  assert(final.includes(term), `unified theme missing ${term}`);
}
for (const hardcoded of ['#f7f9ff','#5766c7','#293956','#e4eaff','#e1e6f3']) {
  assert(!ais.includes(hardcoded), `AI section contains legacy lavender style ${hardcoded}`);
}
// Cross-route visual-system invariants: all entry points get the final shared layer.
const sharedQuality = read('public','portfolio-quality-pass.css');
for (const page of ['index.html','owner.html','reset-password.html','case-study.html']) {
  const content = read('public',page);
  assert(content.includes('portfolio-quality-pass.css'), `${page} missing shared quality layer`);
  assert.equal(content,read('site',page), `${page} not mirrored to site/`);
}
assert(sharedQuality.includes('prefers-reduced-motion:reduce'), 'Missing global reduced-motion support');
assert(sharedQuality.includes(':focus-visible'), 'Missing visible keyboard focus');
assert(read('public','case-study.html').includes('prefers-color-scheme: light'), 'Case study must respect OS mode on first load');
// YouTube showcase must share the public palette/mode contract; regression guard
// against the prior deliberately forced OLED-black/light-mode failure.
const cinemaCss=read('public','youtube-cinema.css');
assert(cinemaCss.includes('--cx-bg:var(--site-bg'), 'YouTube background must inherit site palette');
assert(cinemaCss.includes('--cx-white:var(--site-ink'), 'YouTube text must inherit site palette');
assert(cinemaCss.includes('--cx-red:var(--site-accent'), 'YouTube controls must use palette accents');
assert(!cinemaCss.includes('background:#0a0a0c!important'), 'Do not lock YouTube background to black');
assert(cinemaCss.includes('html[data-theme="light"][data-palette="solara"]'), 'Missing Solara light gallery treatment');
assert(cinemaCss.includes('html[data-theme="dark"][data-palette="solara"]'), 'Missing Solara dark gallery treatment');
assert(cinemaCss.includes('#cinemaDialog.cinema-dialog'), 'Theme tokens must also reach the video modal');
assert.equal(cinemaCss,read('site','youtube-cinema.css'), 'YouTube stylesheet is out of sync');
// Fifth palette must be a first-class, isolated option on every route.
const agencyStyles = read('public','agency-theme.css');
for (const page of ['index.html','owner.html','reset-password.html','case-study.html']) {
  const html = read('public',page);
  assert(html.includes('agency-theme.css'), `${page}: Agency Prism stylesheet missing`);
  assert(html.includes('portfolio-mark-') || page === 'reset-password.html', `${page}: portfolio mark missing`);
  assert(html.includes('agency'), `${page}: persisted fifth palette missing`);
  assert(html.includes('site-palette-bootstrap.js'), `${page}: must load the shared palette`);
}
assert(read('public','owner.html').includes('data-palette-choice="agency"'), 'Owner selector missing fifth option');
assert(read('public','owner-palette.js').includes("'agency'"), 'Palette controller missing Agency Prism');
assert(!read('public','owner-palette.js').includes('localStorage'), 'Owner palette must save to Supabase only');
assert(read('public','owner-palette.js').includes(".update({ active_palette: palette })"), 'Owner selector must update shared profile');
assert(read('public','site-palette-bootstrap.js').includes("cache: 'no-store'"), 'Shared palette must be freshly loaded');
assert(read('public','ui-enhancements.js').includes('agency:'), 'Mode controller missing Agency Prism');
assert(agencyStyles.includes('html[data-palette="agency"]'), 'Fifth palette CSS is not scoped');
assert(!/html\[data-palette="(?:wine|blue|orange|solara)"\]/.test(agencyStyles), 'Fifth theme must not override existing palettes');
assert(existsSync(join(root,'public','assets','portfolio-mark-agency.svg')), 'Agency mark missing');
for(const filename of ['agency-theme.css','assets/portfolio-mark-agency.svg','owner-palette.js','ui-enhancements.js']) {
  assert.equal(read('public',filename),read('site',filename), `${filename}: deployment copies out of sync`);
}
console.log('Theme checks passed: 10 palette/mode combinations, 3 entry pages, mirrored deployments, component coverage and legacy AI colour cleanup.');

// Regression: dashboard must load the final admin theme layer after earlier styles.
// Asset fingerprints are intentionally rewritten by version-static-assets.mjs,
// so never require a hard-coded ?v= value here.
const ownerSourceSolaraAdmin = read('public', 'owner.html');
const ownerStylesSolaraAdmin = [...ownerSourceSolaraAdmin.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)]
  .map(match => match[0].match(/href=["']([^"']+)["']/i)?.[1]?.split('?')[0]);
const adminThemeIndex = ownerStylesSolaraAdmin.lastIndexOf('admin-theme-harmonized.css');
assert(adminThemeIndex >= 0, 'Owner dashboard is missing the Solara admin stylesheet');
assert.equal(adminThemeIndex, ownerStylesSolaraAdmin.length - 4,
  'The shared admin stylesheet must load before the fifth palette and stats editor layers');
assert.equal(ownerStylesSolaraAdmin.at(-3), 'agency-theme.css',
  'The fifth theme must remain before the scoped stats editor layer');
assert.equal(ownerStylesSolaraAdmin.at(-2), 'owner-homepage-editor.css', 'Homepage editor must follow the theme layer');
assert.equal(ownerStylesSolaraAdmin.at(-1), 'owner-homepage-stats.css',
  'The owner stats editor stylesheet must be final');
assert(existsSync(join(root, 'public', 'admin-theme-harmonized.css')),
  'The Solara admin stylesheet asset is missing');
assert.equal(ownerSourceSolaraAdmin, read('site', 'owner.html'),
  'The dashboard and deployed site copies must match');

// Homepage editorial update and editable statistics must stay in the existing architecture.
const home2026=read('public','index.html');
const owner2026=read('public','owner.html');
assert(home2026.includes('homepage-editorial-2026.css'),'Homepage redesign stylesheet missing');
assert(home2026.includes('homepage-stats.js'),'Public stats script missing');
assert(owner2026.includes('owner-homepage-stats.js'),'Admin stats editor missing');
assert(owner2026.includes('id="homepageStatsForm"'),'Admin stats form missing');
assert((home2026.match(/data-home-stat-value=/g)||[]).length===3,'Three homepage stats required');
assert(!read('public','theme-personalities.js').includes('4 design modes'),'Outdated theme-count badge was not removed');
for(const file of ['homepage-editorial-2026.css','homepage-stats.js','owner-homepage-stats.js','owner-homepage-stats.css'])
 assert.equal(read('public',file),read('site',file),file+' not mirrored');

// Site-wide card system and Q&A route regression guards.
const qaRoute = read('public','questions.html');
assert(qaRoute.includes('site-palette-bootstrap.js') && qaRoute.includes('site-palette-pending'), 'Q&A must use shared palette and prevent initial flash');
assert(qaRoute.includes('portfolio-qa.js') && qaRoute.includes('questions-page.css'), 'Q&A scripts and styles are missing');
assert(qaRoute.includes('data-theme-switch'), 'Q&A light/dark toggle is missing');
assert(read('public','index.html').includes('href="questions.html"'), 'Homepage does not link to Q&A');
assert(read('public','portfolio-chat.js').includes('PortfolioQA?.matchAnswer'), 'Assistant must use curated Q&A answers');
assert((read('public','portfolio-qa.js').match(/category/g)||[]).length>=60, 'Existing question library shrank');
assert(read('public','cards-system-2026.css').includes('--portfolio-card-border'), 'Semantic border token missing');
for(const file of ['cards-system-2026.css','portfolio-audit-2026.css','portfolio-qa.js','questions-page.css','questions.html'])
 assert.equal(read('public',file),read('site',file),file+' not mirrored');
console.log('Card/Q&A checks passed: 60 curated questions, shared themes, route asset integrity, and assistant integration.');
