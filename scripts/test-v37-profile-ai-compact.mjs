import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
const src=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
const css=readFileSync(new URL('../styles/shared/portfolio-v36-ai-panel.css',import.meta.url),'utf8');
test('public profile-card supporting fact uses an admin-controlled mode and safe text rendering',()=>{
 const s=src('index.html');
 assert.match(s,/copy\['homepage\.profileSupportingMode'\]/);
 assert.match(s,/copy\['homepage\.profileSupportingFact'\]/);
 assert.match(s,/mode === 'hidden'/);
 assert.match(s,/mode === 'custom'/);
 assert.match(s,/supportingFact\.textContent/);
});
test('profile card editor offers automatic, custom and hidden and preserves save scope',()=>{
 const h=src('owner.html'), e=src('owner-homepage-editor.js');
 for(const mode of ['auto','custom','hidden'])assert.match(h,new RegExp('<option value="'+mode+'"'));
 assert.match(h,/homeProfileFactPreview/);
 assert.match(e,/profileSupportingMode/);
 assert.match(e,/profileSupportingFact/);
 assert.match(e,/site_copy:merged/);
 assert.match(e,/lastProfile=\{\.\.\.lastProfile,\.\.\.data\}/);
 assert.match(e,/obj\['homepage\.profileSupportingMode'\]==='custom'&&!obj\['homepage\.profileSupportingFact'\]/);
});
test('owner tabs use concise descriptions without duplicative native hover tooltips',()=>{
 const h=src('owner.html');
 const nav=h.match(/<div[^>]*id="adminTabList"[\s\S]*?<\/div>/)?.[0] ?? h.match(/<nav[^>]*id="adminTabList"[\s\S]*?<\/nav>/)?.[0];
 assert.ok(nav);
 assert.doesNotMatch(nav, /<button[^>]*\btitle=/);
 assert.match(nav,/aria-description=/);
});
test('floating and inline AI retain auto-growing text entry with side-by-side send actions',()=>{
 const h=src('index.html'),js=src('portfolio-chat.js');
 assert.match(h,/id="aiInput"[^>]*rows="1"/);
 assert.match(h,/id="aiInlineInput"[^>]*rows="1"/);
 assert.match(js,/function autoSizeQuestion\(field\)/);
 assert.match(js,/field\.scrollHeight/);
 assert.match(js,/installAutoSizing\(input\)/);
 assert.match(js,/installAutoSizing\(inlineInput\)/);
 assert.match(css,/\.ai-window \.ai-compose \{[\s\S]*?grid-template-columns: minmax\(0, 9fr\) minmax\(44px, 1fr\)/);
 assert.match(css,/#ai \.ai-inline-composer-row \{[\s\S]*?grid-template-columns: minmax\(0, 9fr\) minmax\(44px, 1fr\)/);
});
