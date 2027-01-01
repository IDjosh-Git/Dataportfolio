import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
const html=readFileSync('public/index.html','utf8');
const js=readFileSync('public/portfolio-chat.js','utf8');
const css=readFileSync('styles/shared/portfolio-v36-ai-panel.css','utf8');
test('AI greeting is brief and reused after clearing history',()=>{
 assert.match(js,/WELCOME_NOTE='Welcome! Ask about projects, skills, or how to get in touch\.'/);
 assert.match(js,/function welcome\(\)\{[\s\S]*?description\.textContent=WELCOME_NOTE/);
 assert.equal((js.match(/\bwelcome\(\);/g)||[]).length,2);
 assert.doesNotMatch(js,/Welcome! Ask me about the portfolio owner’s work, projects/);
});
test('single floating panel contains no secondary composer or autocomplete',()=>{
 assert.doesNotMatch(html,/id="aiSuggestionRow"|id="aiChatAutocomplete"|id="aiInlineAutocomplete"|id="aiInlineForm"/);
 assert.doesNotMatch(js,/attachAutocomplete\(input|quickQuestions|aiSuggestionRow/);
 assert.match(html,/id="aiLauncher"/);
 assert.match(html,/id="aiOpenSection"/);
});
test('floating composer uses accessible 9:1 layout and auto-grow behavior',()=>{
 assert.match(html,/id="aiInput"[^>]*rows="1"/);
 assert.match(html,/id="aiSend" type="submit"/);
 assert.match(css,/\.ai-window \.ai-compose \{[\s\S]*?grid-template-columns: minmax\(0, 9fr\) minmax\(44px, 1fr\)/);
 assert.match(css,/\.ai-window \.ai-compose \.ai-send \{[\s\S]*?height: 100% !important/);
 assert.match(js,/installAutoSizing\(input\)/);
});
