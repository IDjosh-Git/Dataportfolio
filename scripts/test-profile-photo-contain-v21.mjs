import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('styles/modules/homepage-photo-contain-v21.css','utf8');
const html = fs.readFileSync('public/index.html','utf8');
const manifest = JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const live = fs.readFileSync('public/portfolio-home.css','utf8');
const site = fs.readFileSync('site/portfolio-home.css','utf8');

test('V21 targets the real V4 homepage portrait container and image', () => {
  assert.match(html,/class="profile-card profile-card-v4"/);
  assert.match(html,/class="profile-portrait-media"/);
  assert.match(html,/id="publicProfileImage"/);
  assert.match(source,/\.profile-card\.profile-card-v4 \.profile-portrait-media/);
  assert.match(source,/\.profile-card\.profile-card-v4 #publicProfileImage/);
});

test('photo is bounded within the portrait, not able to enlarge its grid track', () => {
  assert.match(source,/height:clamp\(285px,29vw,370px\)!important/);
  assert.match(source,/aspect-ratio:auto!important/);
  assert.match(source,/position:absolute!important/);
  assert.match(source,/inset:53px 16px 32px!important/);
  assert.match(source,/object-fit:contain!important/);
  assert.match(source,/object-position:center center!important/);
  assert.match(source,/max-height:calc\(100% - 85px\)!important/);
});

test('mobile photo has visible above and below spacing and image fallback stays hidden', () => {
  assert.match(source,/@media\(max-width:760px\)/);
  assert.match(source,/inset:46px 13px 27px!important/);
  assert.match(source,/#publicProfileImage\[hidden\]/);
  assert.match(source,/display:none!important/);
});

test('V21 is last in home CSS and the deployable copies are identical', () => {
  assert.equal(manifest.bundles['portfolio-home.css'].at(-1),'homepage-photo-contain-v21.css');
  assert.ok(live.includes('/* --- homepage-photo-contain-v21.css --- */'));
  assert.ok(live.includes('inset:53px 16px 32px!important'));
  assert.equal(live,site);
});
