/**
 * Builds the five maintained, page-specific CSS bundles in declaration order.
 * The original 2026 theme modules live under styles/modules instead of being
 * deployed as dozens of blocking CSS requests on public pages.
 */
import fs from 'node:fs';
import path from 'node:path';
const styleConfig = JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const manifest = styleConfig.bundles;
const finalLayer = styleConfig.shared_final_layer;
let total = 0;
for(const [bundle, modules] of Object.entries(manifest)) {
  const combined = [];
  // Keep later declarations in original order. Eliminate exact prior copies
  // only when their selector, declarations and media scope match and there
  // is no different same-selector block between them.
  for(const name of modules) {
    const filename = path.join('styles','modules',name);
    if(!fs.existsSync(filename)) throw Error(`Missing style module ${filename}`);
    const css = fs.readFileSync(filename,'utf8');
    combined.push(`/* --- ${name} --- */\n${css}\n`);
  }
  if (finalLayer) {
    const finalFile = path.join('styles', 'modules', finalLayer);
    if (!fs.existsSync(finalFile)) throw Error(`Missing final design layer ${finalFile}`);
    combined.push(`/* --- shared final layer: ${finalLayer} --- */\n${fs.readFileSync(finalFile, 'utf8')}\n`);
  }
  combined.push(`\n/* Browser-wide shared accessibility invariants */\n[hidden]{display:none!important}\n:focus-visible{outline:3px solid var(--site-accent,#2953b8);outline-offset:3px}\n@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}\n`);
  const output=path.join('public',bundle);
  fs.writeFileSync(output,combined.join('\n'));
  total+=fs.statSync(output).size;
  console.log(`${bundle}: ${modules.length} source modules → ${(fs.statSync(output).size/1024).toFixed(1)} KiB`);
}
console.log(`Bundled CSS total ${(total/1024).toFixed(1)} KiB`);
