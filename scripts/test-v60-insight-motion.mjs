import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('public/index.html', 'utf8');
const css = fs.readFileSync('public/insight-walkthrough.css', 'utf8');
const polish = css.slice(css.indexOf('/* V60'));
const compactLayout = css.slice(css.indexOf('/* V65'));
const heroLayout = css.slice(css.indexOf('/* V66'));
const previewLayout = css.slice(css.indexOf('/* V67'));
const pairedLayout = css.slice(css.indexOf('/* V68'));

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

test('Data to Insight uses a focused vertical flow with distinct stage widths and no extra outer layer', () => {
  assert.match(compactLayout, /\.insight-visual\s*\{\s*width:\s*min\(100%,\s*34rem\)/);
  assert.match(compactLayout, /max-width:\s*620px\s*!important/);
  assert.match(compactLayout, /max-width:\s*34rem/);
  assert.match(compactLayout, /grid-template-columns:\s*minmax\(0,\s*1\.08fr\)\s*minmax\(0,\s*\.92fr\)/);
  assert.match(compactLayout, /@media\s*\(min-width:\s*641px\)/);
  assert.match(compactLayout, /\.workflow-ux-inputs\s*\{\s*display:\s*contents/);
  assert.match(compactLayout, /\.workflow-ux-inputs\s*>\s*\.workflow-ux-card:first-child\s*\{[^}]*grid-row:\s*2;/s);
  assert.match(compactLayout, /\.workflow-ux-inputs\s*>\s*\.workflow-ux-card:first-child\s*\{[^}]*width:\s*74%/s);
  assert.match(compactLayout, /\.workflow-ux-inputs\s*>\s*\.workflow-ux-link\s*\{[^}]*grid-row:\s*3;/s);
  assert.match(compactLayout, /\.workflow-ux-inputs\s*>\s*\.workflow-ux-card:last-child\s*\{[^}]*grid-row:\s*4;/s);
  assert.match(compactLayout, /\.workflow-ux-inputs\s*>\s*\.workflow-ux-card:last-child\s*\{[^}]*width:\s*88%/s);
  assert.match(compactLayout, /\.workflow-ux-link--result\s*\{[^}]*grid-row:\s*5;/s);
  assert.match(compactLayout, /#heroInsightReport\s*\{[^}]*grid-row:\s*6;/s);
  assert.match(compactLayout, /#heroInsightWorkflow \.workflow-ux-card \[data-workflow-stage\]\s*\{[^}]*min-height:\s*34px/);
  assert.match(compactLayout, /#heroInsightWorkflow \.workflow-ux-star\s*\{\s*grid-template-rows:\s*auto 8px auto 8px auto/);
  assert.match(compactLayout, /#heroInsightWorkflow \.workflow-ux-preview\s*\{\s*max-height:\s*190px/);
  assert.match(compactLayout, /#home \.insight-visual\s*\{[^}]*background:\s*transparent\s*!important[^}]*backdrop-filter:\s*none\s*!important/s);
  assert.match(compactLayout, /#home #heroInsightWorkflow\s*\{\s*background:\s*none\s*!important;\s*border:\s*0\s*!important;\s*border-radius:\s*0\s*!important;\s*box-shadow:\s*none\s*!important;/);
  assert.match(compactLayout, /#heroInsightWorkflow::before,\s*#home #heroInsightWorkflow::after\s*\{\s*content:\s*none;\s*display:\s*none;/);
});

test('the full hero uses compact spacing and a more balanced headline-to-workflow grid', () => {
  assert.match(heroLayout, /#home\.hero\s*\{\s*padding-block:\s*34px 44px/);
  assert.match(heroLayout, /#home > \.container\.hero-grid\s*\{[^}]*min-height:\s*0\s*!important/);
  assert.match(heroLayout, /grid-template-columns:\s*minmax\(0,\s*1\.08fr\)\s*minmax\(0,\s*\.92fr\)/);
  assert.match(heroLayout, /hero-intro h1\s*\{[^}]*font-size:\s*clamp\(2\.7rem,\s*4\.25vw,\s*4\.25rem\)/s);
  assert.match(heroLayout, /hero-actions\s*\{\s*margin-top:\s*18px/);
});

test('dashboard preview expands to the output-card width and preserves a responsive frame', () => {
  assert.match(previewLayout, /#heroInsightReport \.workflow-ux-frame\s*\{[^}]*width:\s*100%;[^}]*max-width:\s*none/s);
  assert.match(previewLayout, /#heroInsightPreview\s*\{[^}]*width:\s*100%;[^}]*aspect-ratio:\s*16 \/ 9/s);
  assert.match(previewLayout, /#heroInsightPreview img\s*\{[^}]*width:\s*100% !important;[^}]*object-fit:\s*cover/s);
  assert.match(previewLayout, /max-height:\s*none/);
});

test('raw data and semantic model sit side by side above the full-width insight stage', () => {
  assert.match(pairedLayout, /grid-template-columns:\s*minmax\(0,\s*\.9fr\)\s*clamp\(18px,\s*3vw,\s*26px\)\s*minmax\(0,\s*1\.1fr\)/);
  assert.match(pairedLayout, /workflow-ux-card:first-child\s*\{[^}]*grid-column:\s*1;[^}]*grid-row:\s*2;/s);
  assert.match(pairedLayout, /workflow-ux-inputs\s*>\s*\.workflow-ux-link\s*\{[^}]*grid-column:\s*2;[^}]*grid-row:\s*2;[^}]*height:\s*2px/s);
  assert.match(pairedLayout, /workflow-ux-card:last-child\s*\{[^}]*grid-column:\s*3;[^}]*grid-row:\s*2;/s);
  assert.match(pairedLayout, /workflow-ux-link--result\s*\{[^}]*grid-column:\s*2;[^}]*grid-row:\s*3;/s);
  assert.match(pairedLayout, /#heroInsightReport\s*\{[^}]*grid-column:\s*1 \/ -1;[^}]*grid-row:\s*4;/s);
});
