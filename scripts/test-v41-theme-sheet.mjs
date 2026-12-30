import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const js=fs.readFileSync('public/owner-palette.js','utf8');
const css=fs.readFileSync('styles/shared/portfolio-v40-studio-system.css','utf8');
const publicThemeStyles=fs.readFileSync('public/premium-five-themes.css','utf8');
const ownerStyles=fs.readFileSync('styles/pages/owner.css','utf8');
const html=fs.readFileSync('public/owner.html','utf8');

test('V41 mobile appearance overlay is mounted at root and restores original DOM after closing',()=>{
  assert.match(js, /sheetHost\.id = 'studioAppearancePortal'/);
  assert.match(js, /document\.body\.append\(sheetHost\)/);
  assert.match(js, /sheetHost\.append\(backdrop, menu\)/);
  assert.match(js, /picker\.append\(backdrop, menu\)/);
  assert.match(js, /sheetHost\.remove\(\)/);
  assert.match(html, /id="ownerPaletteMenu"/);
});

test('V41 overlay stacks above Studio and stays inside the mobile visual viewport',()=>{
  assert.match(css, /#studioAppearancePortal\s*\{[^}]*z-index:4000!important/s);
  assert.match(css, /max-height:calc\(var\(--studio-visible-height,100dvh\) - 8px\)!important/);
  assert.match(css, /bottom:var\(--studio-sheet-bottom-offset,0px\)!important/);
  assert.match(js, /window\.visualViewport\?\.addEventListener\('resize', updateMobileViewport\)/);
  assert.match(js, /classList\.toggle\('admin-palette-open', mobile\)/);
  assert.match(publicThemeStyles, /html\.owner-admin-page:has\(body\.owner-body\.admin-palette-open\)\s*\{\s*overflow: hidden;/);
  assert.doesNotMatch(js, /document\.body\.style|window\.scrollTo/);
});

test('V41 mobile sheet has a reachable close control and scrollable palette/mode content',()=>{
  assert.match(css, /#studioAppearancePortal \.palette-menu:not\(\[hidden\]\)/);
  assert.match(css, /overflow-y:auto!important/);
  assert.match(css, /\.studio-appearance-close[^{}]*\{[^}]*min-width:44px!important/s);
  assert.match(js, /document\.addEventListener\('keydown', e => \{/);
  assert.match(js, /!menu\.contains\(e\.target\)/);
  assert.match(html, /id="studioAppearanceClose"/);
});

test('theme portal preserves 30 palettes and the published default-mode controls',()=>{
  assert.match(ownerStyles, /:is\(#adminPanel,#studioAppearancePortal\) \.admin-default-modes \.admin-mode-icon/);
  assert.equal((html.match(/<select id="studioThemeSelect"[\s\S]*?<\/select>/)[0].match(/<option /g)||[]).length,30);
  assert.equal((html.match(/data-site-mode-choice=/g)||[]).length,3);
  assert.ok(js.includes("document.querySelectorAll('[data-site-mode-choice]')"));
});
