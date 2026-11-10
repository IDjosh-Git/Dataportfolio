import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(path, 'utf8');
const html = read('public/index.html');
const css = read('styles/modules/homepage-kinetic-v11.css');
const js = read('public/home-kinetic.js');
const manifest = JSON.parse(read('styles/manifest.json'));
test('kinetic homepage is scoped to the existing public hero only', () => {
  const hero = html.split('<section class="hero" id="home">')[1]?.split('</section>')[0];
  assert(hero);
  for(const name of ['home-kinetic-scene','home-scene-grid','home-scene-orb','home-card-aura','profile-live-sheen','profile-live-spark']) assert(hero.includes(name), name);
  assert.equal((html.match(/class="home-kinetic-scene"/g)||[]).length,1);
  assert.equal((html.match(/class="profile-card profile-card-v4"/g)||[]).length,1);
  assert.equal(manifest.bundles['portfolio-home.css'].filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).at(-3),'homepage-kinetic-v11.css');
});
test('animation controls are functional, accessible, and respect user preferences', () => {
  assert.match(html,/data-home-motion-toggle aria-label="Pause homepage animations" aria-pressed="false"/);
  assert.match(html,/src="home-kinetic\.js(?:\?v=[a-f0-9]+)?" defer/);
  for(const marker of ['sessionStorage','aria-pressed','addEventListener(\'click\'','prefers-reduced-motion','pointermove','IntersectionObserver','visibilitychange','requestAnimationFrame']) assert(js.includes(marker),marker);
  for(const marker of ['.home-motion-paused','.home-motion-background','.home-motion-offscreen','prefers-reduced-motion:reduce','max-width:480px','max-width:800px']) assert(css.includes(marker),marker);
  assert.match(css,/animation-play-state:paused!important/);
});
test('subtle motion uses palette tokens and never obscures real content', () => {
  for(const marker of ['var(--site-accent)','var(--site-accent-2)','var(--site-hero','z-index:0','pointer-events:none']) assert(css.includes(marker),marker);
  assert.match(css,/\.hero-grid\s*\{\s*position:relative;z-index:1;/);
  assert(!js.includes('innerHTML'));
});

