import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const names=['orange','blue','mint','galactic','monochrome'];
test('public theme bootstrap accepts five approved palettes and migrates legacy saved values',()=>{
 const js=fs.readFileSync('public/site-palette-bootstrap.js','utf8');
 assert.match(js,/const valid = new Set\(\['orange','blue','mint','galactic','monochrome'\]\)/);
 assert.match(js,/normalize\(palette\)/);
 for(const name of names) assert.match(js,new RegExp(`${name}:\\{dark:`));
});
test('no retired palette CSS selectors remain in shipped styles',()=>{
 const obsolete=/\[data-palette\s*=\s*["']?(?:wine|solara|agency|alpine|midnight)["']?\]/i;
 for(const name of ['portfolio-owner.css','portfolio-questions.css','portfolio-reset.css','portfolio-home.css','portfolio-case.css','premium-five-themes.css']){
  assert.doesNotMatch(fs.readFileSync(`public/${name}`,'utf8'),obsolete,name);
 }
});
test('admin appearance exposes one custom colour picker without presets',()=>{
 const html=fs.readFileSync('public/owner.html','utf8');
 const choices=[...html.matchAll(/data-palette-choice="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(choices,[]);
 assert.match(html,/<input[^>]*type="color"[^>]*id="studioBrandColor"/);
});
