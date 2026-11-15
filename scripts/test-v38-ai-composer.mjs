import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
const html=readFileSync('public/index.html','utf8');
const js=readFileSync('public/portfolio-chat.js','utf8');
const css=readFileSync('styles/shared/portfolio-v36-ai-panel.css','utf8');
test('AI greeting is brief and reused after clearing history',()=>{
 assert.match(js,/WELCOME_NOTE='Welcome! Ask about projects, skills, or how to get in touch\.'/);
 assert.equal((js.match(/bubble\(WELCOME_NOTE,'bot'\)/g)||[]).length,2);
 assert.doesNotMatch(js,/Welcome! Ask me about the portfolio owner’s work, projects/);
});
test('floating panel has no suggested-question strip or autocomplete',()=>{
 assert.doesNotMatch(html,/id="aiSuggestionRow"|id="aiChatAutocomplete"/);
 assert.doesNotMatch(js,/attachAutocomplete\(input|quickQuestions|aiSuggestionRow/);
 assert.match(html,/id="aiInlineAutocomplete"/);
});
test('both send controls share a row with text entry and use 9:1 tracks with accessible touch minimum',()=>{
 assert.match(html,/class="ai-inline-composer-row">[\s\S]*?id="aiInlineInput"[\s\S]*?id="aiInlineSend"/);
 assert.match(html,/id="aiInlineSend" aria-label="Send question"/);
 assert.match(css,/\.ai-window \.ai-compose \{[\s\S]*?grid-template-columns: minmax\(0, 9fr\) minmax\(44px, 1fr\)/);
 assert.match(css,/#ai \.ai-inline-composer-row \{[\s\S]*?grid-template-columns: minmax\(0, 9fr\) minmax\(44px, 1fr\)/);
 assert.match(css,/\.ai-window \.ai-compose \.ai-send \{[\s\S]*?height: 100% !important/);
 assert.match(css,/\.ai-inline-composer-row \.ai-inline-send \{[\s\S]*?height: 100% !important/);
 assert.match(js,/installAutoSizing\(input\)/);
 assert.match(js,/installAutoSizing\(inlineInput\)/);
});
