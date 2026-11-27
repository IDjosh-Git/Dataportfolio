import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css = fs.readFileSync('styles/shared/admin-canonical-design.css', 'utf8');
const html = fs.readFileSync('public/owner.html', 'utf8');
test('project wrapper surfaces are transparent while section and AI markup remain', () => {
  assert.match(css, /#panel-project\.tab-page\s*\{\s*background:\s*transparent\s*!important/);
  assert.match(css, /#panel-project\s*>\s*#projectForm\.owner-form\s*\{\s*background:\s*transparent\s*!important/);
  assert.match(html, /id="projectForm"/);
  assert.match(html, /class="ai-draft-box full-width"/);
  assert.match(html, /id="aiDraftAnalyze"/);
  assert.match(html, /id="projectSection_overview"/);
  assert.match(html, /id="projectSection_publishing"/);
});
