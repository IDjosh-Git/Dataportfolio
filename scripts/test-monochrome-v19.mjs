import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const css=read('styles/modules/monochrome-v19.css');
const manifest=JSON.parse(read('styles/manifest.json')).bundles;
const palette='monochrome';
const expectedLight=['#FFFFFF','#FAFAFA','#F5F5F5','#E5E5E5','#D4D4D4','#A3A3A3','#737373','#525252','#404040','#262626','#171717','#0A0A0A'];
const expectedDark=['#000000','#0A0A0A','#171717','#262626','#373737','#525252','#8A8A8A','#A3A3A3','#D4D4D4','#E5E5E5','#F5F5F5','#FAFAFA'];
test('reference colours, separate dark/light tokens and AA/AAA-friendly semantic pairs',()=>{
  for(const hex of [...expectedLight,...expectedDark]) assert(css.includes(hex),`missing ${hex}`);
  assert.match(css,/html\[data-palette="monochrome"\]\[data-theme="light"\]/);
  for(const key of ['--site-bg','--site-panel','--site-ink','--site-copy','--site-accent','--admin-bg','--admin-surface','--admin-ink','--admin-primary']) assert(css.includes(key));
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(css,/\.site-load-indicator/);
});
test('theme is available without removing previous eight choices',()=>{
  const html=read('public/owner.html');
  for(const name of ['wine','blue','orange','solara','agency','mint','galactic','alpine','monochrome']) assert(html.includes(`data-palette-choice="${name}"`));
  const owner=read('public/owner-palette.js');
  for(const script of [owner,read('public/site-palette-bootstrap.js'),read('public/ui-enhancements.js'),read('public/theme-personalities.js')]) assert(script.includes('monochrome'));
  assert(owner.includes('.update({active_palette: palette})'));
  assert(!owner.includes("localStorage.setItem"));
  assert(read('public/reset-password.html').includes('monochrome'));
  assert(existsSync('public/assets/portfolio-mark-monochrome.svg'));
});
test('new override is last on every route, compiled and mirrored',()=>{
  for(const [filename,parts] of Object.entries(manifest)){
    assert.equal(parts.at(filename==='portfolio-home.css'?-4:-1),'monochrome-v19.css',`${filename}: V19 must precede later home-only refinements`);
    assert(parts.indexOf('reference-palettes-v18.css')<parts.indexOf('monochrome-v19.css'));
    const bundled=read(`public/${filename}`);
    assert(bundled.includes('/* --- monochrome-v19.css --- */'),`${filename} lacks V19 CSS`);
    assert.equal(bundled,read(`site/${filename}`),`${filename} mirror differs`);
  }
  for(const page of ['index.html','owner.html','questions.html','case-study.html','reset-password.html']){
    assert(read(`public/${page}`).includes('site-palette-bootstrap.js'));
    assert.equal(read(`public/${page}`),read(`site/${page}`));
  }
  assert.match(read('portfolio-monochrome-theme-v19.sql'),/galactic.*alpine.*monochrome/s);
});

