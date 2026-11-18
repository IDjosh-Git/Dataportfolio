import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const owner=readFileSync('public/owner.html','utf8');
const editor=readFileSync('public/admin-v52-unified.js','utf8');
test('Admin navigation persists validated URL and session section without bypassing tab selection',()=>{
 assert.match(owner,/const adminSections = new Set/);
 assert.match(owner,/url.searchParams.set\('studio',tabName\)/);
 assert.match(owner,/window.addEventListener\('popstate'/);
 assert.match(owner,/portfolio-admin-session-ready/);
 assert.match(owner,/switchAdminTab\(section, \{history:'none'\}\)/);
 assert.match(owner,/AdminUnsaved\?\.confirmTabChange/);
});
test('Project editor retains its step across reload without changing form structure',()=>{
 assert.match(owner,/portfolio-studio-project-step/);
 assert.match(owner,/adminRestoreProjectStep/);
 assert.match(editor,/sessionStorage.getItem\('portfolio-studio-project-step'\)/);
 assert.match(editor,/go\(saved\)/);
});
