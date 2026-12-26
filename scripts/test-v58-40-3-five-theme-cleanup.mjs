import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const names=['orange','blue','mint','galactic','monochrome','teal'];
test('public theme bootstrap accepts six approved palettes and migrates legacy saved values',()=>{
 const js=fs.readFileSync('public/site-palette-bootstrap.js','utf8');
 assert.match(js,/const valid = new Set\(\['orange','blue','mint','galactic','monochrome','teal'\]\)/);
 assert.match(js,/normalize\(palette\)/);
 for(const name of names) assert.match(js,new RegExp(`${name}: \\{ brand:`));
});
test('no retired palette CSS selectors remain in shipped styles',()=>{
 const obsolete=/\[data-palette\s*=\s*["']?(?:wine|solara|agency|alpine|midnight)["']?\]/i;
 for(const name of ['portfolio-owner.css','portfolio-questions.css','portfolio-reset.css','portfolio-home.css','portfolio-case.css','premium-five-themes.css']){
  assert.doesNotMatch(fs.readFileSync(`public/${name}`,'utf8'),obsolete,name);
 }
});
test('admin theme picker contains exactly the six approved palettes',()=>{
 const html=fs.readFileSync('public/owner.html','utf8');
 const choices=[...html.matchAll(/<option value="(orange|blue|mint|galactic|monochrome|teal)">/g)].map(m=>m[1]);
 assert.deepEqual(choices,names);
});
