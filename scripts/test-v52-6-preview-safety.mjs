import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const preview=readFileSync(new URL('../public/admin-exact-preview.js',import.meta.url),'utf8');
const publicPage=readFileSync(new URL('../public/case-study.js',import.meta.url),'utf8');
test('preview remains owner initiated and unpublished',()=>{assert.match(preview,/openExactProjectPreview/);assert.match(preview,/is_published:false/);assert.match(publicPage,/event\.origin!==location\.origin/);assert.match(publicPage,/event\.source!==window\.opener/);});
test('preview is not indexable and uses existing public renderer',()=>{assert.match(publicPage,/noindex,nofollow,noarchive/);assert.match(publicPage,/showDetails\(project,\[project\]\)/);});
test('unsaved image preview is limited to supported image types and upload size',()=>{assert.match(preview,/allowedImageTypes\.has\(cover\.type\)/);assert.match(preview,/cover\.size<=5\*1024\*1024/);assert.match(publicPage,/data:image/);});
