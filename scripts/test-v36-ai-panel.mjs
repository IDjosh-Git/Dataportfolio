import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('public/index.html','utf8');
const js=fs.readFileSync('public/portfolio-chat.js','utf8');
const css=fs.readFileSync('styles/shared/portfolio-v36-ai-panel.css','utf8');
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));

test('AI assistant has an accessible green/grey availability dot instead of a free-AI label',()=>{
  assert.match(html,/class="ai-availability" id="aiMode" data-state="checking" role="status"/);
  assert.doesNotMatch(js,/mode\.textContent\s*=\s*['"]Free AI assistant/);
  assert.match(js,/setAvailability\('active'/);
  assert.match(js,/setAvailability\('inactive'/);
  assert.match(css,/\.ai-availability\[data-state="active"\]/);
});
test('V36 ends the shared CSS stack and makes the message log the only vertically scrolling chat region',()=>{
  assert.ok(manifest.bundle_layers['portfolio-home.css'].includes('portfolio-v36-ai-panel.css')); 
  assert.match(css,/\.ai-window \.ai-stream\s*\{[\s\S]*?overflow-y: auto/);
  assert.match(css,/\.ai-window-head,[\s\S]*?\.ai-compose,[\s\S]*?flex: 0 0 auto/);
  assert.match(css,/@media \(max-width: 760px\)/);
  assert.match(css,/height: var\(--ai-visible-height, 100dvh\) !important/);
  assert.match(css,/border-radius: 0 !important/);
  assert.match(css,/border: 0 !important/);
});
test('AI composer tracks keyboard-visible viewport and restores background scroll after close',()=>{
  assert.match(js,/window\.visualViewport\?\.addEventListener\('resize',syncVisibleViewport\)/);
  assert.match(js,/window\.visualViewport\?\.addEventListener\('scroll',syncVisibleViewport\)/);
  assert.match(js,/viewport\?\.height\|\|window\.innerHeight/);
  assert.match(js,/panel\.style\.setProperty\('--ai-visible-height'/);
  assert.match(js,/window\.scrollTo\(\{top:savedScrollY,behavior:'instant'\}\)/);
  assert.match(js,/\(smallScreen\(\)\?panel:input\)\.focus/);
});
test('assistant mounts portfolio starter questions at runtime',()=>{
  assert.match(html,/id="aiStream" role="log"><\/div>/);
  assert.doesNotMatch(html,/id="aiSuggestionRow"/);
  assert.match(js,/promptButtons\(starters,'Starter questions'\)/);
  assert.match(js,/\.ai-starter-questions'\)\?\.remove\(\)/);
});
test('desktop and mobile dialogs keep keyboard focus within their controls',()=>{
  assert.match(js,/e.key==='Tab'/);
  assert.match(js,/document.activeElement===last/);
  assert.match(js,/panel.setAttribute\('aria-modal','true'\)/);
});
