import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('public/index.html', 'utf8');
const css = fs.readFileSync('public/insight-walkthrough.css', 'utf8');
const polish = css.slice(css.indexOf('/* V60'));
const compactLayout = css.slice(css.indexOf('/* V61'));

test('the Data to Insight visual retains its same three compact interactive stages', () => {
  assert.equal((html.match(/data-workflow-stage/g) || []).length, 3);
  assert.match(html, /class="workflow-ux-inputs"/);
  assert.match(html, /class="workflow-ux-card workflow-ux-card--result"/);
  assert.match(polish, /content: "01"/);
  assert.match(polish, /content: "02"/);
  assert.match(polish, /content: "03"/);
  assert.doesNotMatch(polish, /\.workflow-ux-card\s*\{[^}]*min-height:\s*\d{3,}px/);
});

test('premium polish adds restrained ambient, hover, connector, and outcome treatments', () => {
  assert.match(polish, /insight-signal-breathe/);
  assert.match(polish, /\.workflow-ux-link\.is-travelling::after/);
  assert.match(polish, /\.workflow-ux-preview:hover img/);
  assert.match(polish, /\.workflow-ux-case:hover/);
  assert.match(polish, /\.workflow-ux-outcome\s*\{/);
  assert.match(html, /View case study ↗/);
  assert.match(polish, /\.workflow-ux-case::after\s*\{\s*content:\s*none/);
});

test('new motion and hover effects retain keyboard focus and reduced-motion support', () => {
  assert.match(polish, /\.workflow-ux-case:focus-visible/);
  assert.match(polish, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(polish, /\.workflow-ux-card,\.workflow-ux-preview img,\.workflow-ux-case\)\s*\{\s*transition:\s*none/);
});

test('desktop Data to Insight is wider, arranged as one flow row, and drops the extra outer layer', () => {
  assert.match(compactLayout, /\.insight-visual\s*\{\s*width:\s*min\(100%,\s*44rem\)/);
  assert.match(compactLayout, /@media\s*\(min-width:\s*1200px\)/);
  assert.match(compactLayout, /grid-template-columns:\s*minmax\(0,\s*\.84fr\)\s*minmax\(0,\s*1\.16fr\)/);
  assert.match(compactLayout, /\.workflow-ux-inputs\s*\{\s*display:\s*contents/);
  assert.match(compactLayout, /\.workflow-ux-link--result\s*\{[^}]*grid-column:\s*4;[^}]*grid-row:\s*2;/s);
  assert.match(compactLayout, /#heroInsightReport\s*\{[^}]*grid-column:\s*5;[^}]*grid-row:\s*2;/s);
  assert.match(compactLayout, /#home \.hero-right\s*\{[^}]*max-width:\s*720px\s*!important/s);
  assert.match(compactLayout, /#home \.insight-visual\s*\{[^}]*background:\s*transparent\s*!important[^}]*backdrop-filter:\s*none\s*!important/s);
  assert.match(compactLayout, /#home #heroInsightWorkflow\s*\{\s*background:\s*none\s*!important;\s*border:\s*0\s*!important;\s*border-radius:\s*0\s*!important;\s*box-shadow:\s*none\s*!important;/);
  assert.match(compactLayout, /#heroInsightWorkflow::before,\s*#home #heroInsightWorkflow::after\s*\{\s*content:\s*none;\s*display:\s*none;/);
});
