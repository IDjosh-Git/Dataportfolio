import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(p,'utf8');
const manifest = JSON.parse(read('styles/manifest.json')).bundles;
const html = read('public/index.html');
const css = read('styles/modules/homepage-portrait-2026.css');

test('hero uses a single portrait component with no hidden duplicate metadata',()=>{
  const hero=html.split('<section class="hero" id="home">')[1]?.split('</section>')[0];
  assert(hero,'homepage hero section missing');
  assert.match(hero, /class="profile-card profile-card-v4"/);
  for(const marker of ['publicProfileImage','publicProfilePlaceholder','profileLocationPill','data-profile-name','data-profile-title','profile-about-link']) assert(hero.includes(marker),`missing ${marker}`);
  for(const obsolete of ['profile-highlights audited-profile-duplicate','profile-card-footer summary-float','profile-card-v3','avatar-ring','portrait-ribbon','hero-visual-label','hero-strengths','coreSkillTags']) assert(!hero.includes(obsolete),`old profile markup ${obsolete}`);
});
test('uploaded portraits are never cropped or artificially cache-busted',()=>{
  assert.match(css,/#publicProfileImage\s*\{[\s\S]*?object-fit:contain!important/);
  assert.match(css,/#publicProfileImage\[hidden\]/);
  assert.match(html,/img\.hidden = false/);
  assert.match(html,/placeholder\.hidden = true/);
  assert.match(html,/img\.hidden = true/);
  assert.match(html,/placeholder\.hidden = false/);
  assert(!html.includes('publicStorageUrl(profile.profile_image_path) + "?v=" + Date.now()'));
});
test('homepage responds to all palettes without reintroducing fixed-card paints',()=>{
  for(const name of ['--site-bg','--site-panel','--site-accent','--site-on-accent','--site-muted']) assert(css.includes(`var(${name})`),`missing theme token ${name}`);
  assert.match(css,/html\[data-theme\]\[data-palette\] body:not\(\.owner-body\) main #home/);
  for(const breakpoint of ['max-width:1050px','max-width:760px','max-width:480px','max-width:350px']) assert(css.includes(breakpoint),`missing ${breakpoint}`);
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(css,/\.profile-about-link:focus-visible/);
});
test('legacy profile-only layers retired, deployment mirrors match',()=>{
  const retired = ['profile-card-modern.css','profile-size.css','profile-card-unified.css','hero-profile-director-2026.css'];
  for(const name of retired){
    assert(!fs.existsSync('styles/modules/'+name),`stale file ${name}`);
    assert(!manifest['portfolio-home.css'].includes(name),`stale bundle ${name}`);
  }
  assert(manifest['portfolio-home.css'].includes('homepage-portrait-2026.css'));
  assert.deepEqual(manifest['portfolio-home.css'].filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).slice(-8,-1),['skills-studio-2026.css','portfolio-premium-foundation-2026.css','portfolio-premium-public-2026.css','portfolio-profile-footer-v8.css','portfolio-navigation-viewport-v9.css','homepage-kinetic-v11.css','portfolio-premium-v12.css']);
  assert.equal(read('site/index.html'),html);
  assert.equal(read('site/portfolio-home.css'),read('public/portfolio-home.css'));
});

