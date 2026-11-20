import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync('styles/shared/portfolio-v58-28-premium-colour-quality.css','utf8');
const output=fs.readFileSync('public/portfolio-owner.css','utf8');
const canonical=fs.readFileSync('styles/shared/admin-canonical-design.css','utf8');
const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
test('premium colour layer is admin-only and appended after the semantic contract',()=>{
  assert.match(source,/html\.owner-admin-page/);
  assert.doesNotMatch(source,/html\[data-palette/);
  assert.ok(canonical.indexOf(source.trim())>canonical.indexOf(fs.readFileSync('styles/shared/portfolio-v58-5-admin-colour-system.css','utf8').trim()),'Premium colour rules follow the semantic colour contract');assert.ok(manifest.bundle_layers['portfolio-owner.css'].includes('admin-theme-studio-current.css'));
  assert.equal(output.split('--ad-quality-shadow:0 10px 30px').length-1,1);
});
test('both modes have legible semantic surfaces and rail stays dark',()=>{
  for(const token of ['--ad-bg','--ad-surface','--ad-ink','--ad-copy','--ad-accent','--ad-on-accent']) assert.ok(source.split(token+':').length>=3,token);
  assert.match(source,/data-admin-mode="dark"/);
  assert.match(source,/\.admin-navigation-rail\s*\{/);
  assert.match(source,/background:var\(--ad-sidebar\)!important/);
  assert.match(source,/background:var\(--ad-accent\)!important/);
});
test('fields and navigation have visible focus and reduced-motion fallback',()=>{
  assert.match(source,/:focus-visible/);
  assert.match(source,/prefers-reduced-motion:reduce/);
  assert.match(source,/admin-rail-collapse/);
});
test('light and dark text/action pairs meet WCAG AA contrast',()=>{
  const light=source.match(/html\.owner-admin-page body\.owner-body :is\(#adminPanel#adminPanel\.admin-redesign,#studioAppearancePortal\) \{([^}]*)\}/s)?.[1];
  const dark=source.match(/html\.owner-admin-page\[data-admin-mode="dark"\] body\.owner-body :is\(#adminPanel#adminPanel\.admin-redesign,#studioAppearancePortal\) \{([^}]*)\}/s)?.[1];
  assert.ok(light&&dark,'both palette token blocks exist');
  const token=(block,name)=>block.match(new RegExp(`--ad-${name}:([^;]+)`))?.[1];
  const luminance=hex=>{
    const rgb=hex.match(/[0-9a-f]{2}/gi).map(value=>parseInt(value,16)/255);
    const linear=rgb.map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
    return .2126*linear[0]+.7152*linear[1]+.0722*linear[2];
  };
  const contrast=(a,b)=>{const values=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (values[0]+.05)/(values[1]+.05);};
  for(const [mode,block] of [['light',light],['dark',dark]]){
    for(const [foreground,background] of [
      [token(block,'ink'),token(block,'surface')],
      [token(block,'copy'),token(block,'surface')],
      [token(block,'muted'),token(block,'surface')],
      [token(block,'on-accent'),token(block,'accent')],
      [token(block,'sidebar-text'),token(block,'sidebar')],
      [token(block,'sidebar-muted'),token(block,'sidebar')]
    ]) assert.ok(contrast(foreground,background)>=4.5,`${mode} contrast ${foreground} on ${background}`);
  }
});
