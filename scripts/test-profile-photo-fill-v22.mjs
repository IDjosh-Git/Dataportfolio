import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('styles/modules/homepage-photo-fill-v22.css','utf8');
const html = fs.readFileSync('public/index.html','utf8');
const manifest = JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const deployedPublic = fs.readFileSync('public/portfolio-home.css','utf8');
const deployedSite = fs.readFileSync('site/portfolio-home.css','utf8');

test('V22 uses the real homepage portrait media and image', () => {
  assert.match(html,/class="profile-card profile-card-v4"/);
  assert.match(html,/class="profile-portrait-media"/);
  assert.match(html,/id="publicProfileImage"/);
  assert.match(source,/\.profile-card\.profile-card-v4 \.profile-portrait-media/);
  assert.match(source,/\.profile-card\.profile-card-v4 #publicProfileImage/);
});

test('published photo covers the entire bounded portrait media without V21 insets', () => {
  assert.match(source,/height: clamp\(285px, 29vw, 370px\) !important/);
  assert.match(source,/position: absolute !important/);
  assert.match(source,/inset: 0 !important/);
  assert.match(source,/width: 100% !important/);
  assert.match(source,/height: 100% !important/);
  assert.match(source,/object-fit: cover !important/);
  assert.match(source,/object-position: center 30% !important/);
  assert.doesNotMatch(source,/object-fit: contain|inset: 53px|inset: 46px/);
});

test('mobile keeps V20 compact height; hidden fallback image stays hidden', () => {
  assert.match(source,/@media \(max-width: 760px\)/);
  assert.match(source,/height: clamp\(280px, 76vw, 330px\) !important/);
  assert.match(source,/#publicProfileImage\[hidden\]/);
  assert.match(source,/display: none !important/);
});

test('V22 is the last homepage module and identical in both deployable bundles', () => {
  assert.equal(manifest.bundles['portfolio-home.css'].at(-3),'homepage-photo-fill-v22.css');
  assert.equal(manifest.bundles['portfolio-home.css'].includes('homepage-photo-contain-v21.css'),false);
  assert.match(deployedPublic,/\/\* --- homepage-photo-fill-v22\.css --- \*\//);
  assert.ok(deployedPublic.includes('object-fit: cover !important'));
  assert.equal(deployedPublic,deployedSite);
});

