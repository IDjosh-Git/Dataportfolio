import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('styles/shared/admin-canonical-design.css','utf8');
const theme=fs.readFileSync('styles/shared/admin-theme-studio-current.css','utf8');
const html=fs.readFileSync('public/owner.html','utf8');
test('content management polishing targets real certification and skill editors',()=>{
 assert.match(css,/V58\.39\.19/);
 for(const token of ['.v50-cert-manager','.skills-editor-form','.v5829-saved-list','.v50-cert-manager-actions']) assert.ok(css.includes(token));
 for(const id of ['v50CertificationsForm','skillsEditorForm','v5829SavedCerts','v5829SavedSkills']) assert.ok(html.includes(`id="${id}"`));
});
test('theme studio has viewport safe scrolling and accessible focus',()=>{
 assert.match(theme,/max-height:calc\(100dvh - 24px\)/);
 assert.match(theme,/focus-visible/);
 assert.match(theme,/prefers-reduced-motion:reduce/);
});
