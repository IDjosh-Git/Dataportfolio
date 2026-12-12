import test from 'node:test';
import assert from 'node:assert/strict';
import { optimizeThemeCss } from './optimize-theme-styles.mjs';

test('theme CSS excludes unrelated top-level rules and preserves shared cascade order', () => {
  const source = [
    '.card { color: red }',
    'html[data-public-page="profile"] .card { color: blue }',
    'html.owner-admin-page .card { color: green }',
    'html[data-public-page="profile"] .card, .shared { color: black }',
    '.other { color: rebeccapurple }',
    '.card { color: red }',
    '@media (width > 200px) { .card { content: "a}b;c" } }',
  ].join('\n');
  const home = optimizeThemeCss(source, 'home');
  assert.doesNotMatch(home, /color: blue|color: green/);
  assert.match(home, /profile.*\.shared/);
  assert.equal(home.match(/color: red/g).length, 1);
  assert.ok(home.indexOf('rebeccapurple') < home.indexOf('color: red'));
  assert.match(home, /"a}b;c"/);
  assert.match(optimizeThemeCss(source, 'profile'), /color: blue/);
  assert.match(optimizeThemeCss(source, 'owner'), /color: green/);
});
