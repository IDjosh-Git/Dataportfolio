import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/owner.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../public/owner-palette.js',import.meta.url),'utf8');
test('theme studio exposes staged actions',()=>{for(const id of ['studioApplyTheme','studioResetDraft','studioDraftStatus']) assert.ok(html.includes(`id="${id}"`));});
test('palette and mode selections stage instead of publishing',()=>{assert.match(js,/draftAccent = color\.value\.toUpperCase\(\)/);assert.match(js,/stageMode\(button\.dataset\.siteModeChoice\)/);assert.doesNotMatch(js,/void savePalette\(palette\)/);});
test('apply confirms remote palette and mode writes',()=>{assert.match(js,/async function applyDraft/);assert.match(js,/await persistMode\(nextMode, client, draftAccent\)/);assert.match(js,/data\?\.active_palette !== nextPalette/);});
test('preview has mobile controls and isolated mode',()=>{const css=readFileSync(new URL('../styles/shared/portfolio-v58-37-theme-studio.css',import.meta.url),'utf8');assert.match(css,/data-preview-mode/);assert.match(css,/@media\(max-width:520px\)/);});
