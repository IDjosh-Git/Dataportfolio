import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const names=["orange","blue","mint","galactic","monochrome","teal","midnight-navy","slate-professional","oxford-burgundy","graphite-gold","steel-blue","deep-forest","electric-indigo","azure-intelligence","digital-violet","arctic-cyan","ocean-analytics","carbon-lime","champagne-bronze","copper-edition","terracotta","sage-minimal","rosewood","sandstone","ruby-ink","saffron","cobalt-ink","olive-stone","coral-reef","lavender-haze"];
test('public theme bootstrap accepts 30 approved palettes and migrates legacy saved values',()=>{
 const js=fs.readFileSync('public/site-palette-bootstrap.js','utf8');
 assert.match(js,/const valid = new Set\(registry.map/);
 assert.match(js,/normalize\(palette\)/);
 for(const name of names) assert.ok(js.includes('"key":"'+name+'"'));
});
test('no retired palette CSS selectors remain in shipped styles',()=>{
 const obsolete=/\[data-palette\s*=\s*["']?(?:wine|solara|agency|alpine|midnight)["']?\]/i;
 for(const name of ['portfolio-owner.css','portfolio-questions.css','portfolio-reset.css','portfolio-home.css','portfolio-case.css','premium-five-themes.css']){
  assert.doesNotMatch(fs.readFileSync(`public/${name}`,'utf8'),obsolete,name);
 }
});
test('admin theme picker contains exactly the 30 approved palettes',()=>{
 const html=fs.readFileSync('public/owner.html','utf8');
 const dropdown=html.match(/<select id="studioThemeSelect"[\s\S]*?<\/select>/)[0];
 const choices=[...dropdown.matchAll(/<option value="([\w-]+)">/g)].map(m=>m[1]);
 assert.deepEqual(choices,names);
});
