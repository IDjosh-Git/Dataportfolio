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
  assert.equal(manifest.shared_final_layers.at(-1),'portfolio-v36-ai-panel.css');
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
test('suggestions scroll with messages, not as a separate fixed footer strip',()=>{
  assert.match(html,/id="aiStream" role="log">\s*<div aria-label="Sample questions" class="ai-chiprow" id="aiSuggestionRow"/);
  assert.match(js,/if\(suggestionRow\)stream\.appendChild\(suggestionRow\)/);
});
test('mobile full-screen dialog keeps keyboard focus within its controls',()=>{
  assert.match(js,/e.key==='Tab'&&smallScreen\(\)/);
  assert.match(js,/document.activeElement===last/);
  assert.match(js,/panel.setAttribute\('aria-modal',String\(smallScreen\(\)\)\)/);
});
