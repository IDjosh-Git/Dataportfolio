import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const home = fs.readFileSync('public/index.html', 'utf8');
const manifest = JSON.parse(fs.readFileSync('styles/manifest.json', 'utf8'));
const heroCss = fs.readFileSync('styles/pages/home.css', 'utf8');

test('homepage restores the editable eyebrow with its schema-supported site-copy key', () => {
  assert.match(home, /class="hero-intro-kicker"><span class="eyebrow" data-site-copy="hero\.label">ANALYTICS PORTFOLIO<\/span><\/div>/);
  assert.equal((home.match(/data-site-copy="hero\.label"/g) || []).length, 1);
});

test('hero redesign is home-only while shared typography remains the final layer', () => {
  assert.equal(manifest.bundle_layers['portfolio-home.css'].at(-1), 'portfolio-v50-2-typography.css');
  assert.equal(manifest.bundle_layers['portfolio-home.css'].length, 8);
  assert.doesNotMatch(fs.readFileSync('styles/pages/case.css', 'utf8'), /V59: clear, responsive home hero composition/);
  assert.match(heroCss, /--site-accent/);
  assert.match(heroCss, /@media \(max-width: 980px\)/);
  assert.match(heroCss, /@media \(max-width: 600px\)/);
  assert.match(heroCss, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(home, /id="heroInsightWorkflow"/);
  assert.match(home, /id="heroBio"/);
});
