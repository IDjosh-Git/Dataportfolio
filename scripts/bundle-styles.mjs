/** Build the five maintained page stylesheets from styles/pages. */
import fs from 'node:fs';
import path from 'node:path';
const settings = JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));
const manifest = settings.bundles;
const layersByPage = settings.bundle_layers || {};

/** Whitespace/comment compaction for delivery only. Source CSS stays readable.
 *  This lexer preserves quoted strings, escape sequences and whitespace within
 *  CSS functions (such as calc) while removing indentation and obsolete notes.
 *  No external dependency is required when deploying from source.
 */
function compactCss(source) {
  const result = [];
  let pending = false;
  let quote = null;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      result.push(c);
      if (c === '\\' && i + 1 < source.length) result.push(source[++i]);
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      if (end < 0) throw new Error('Unclosed CSS comment during bundling');
      i = end + 1;
      continue;
    }
    if (c === '"' || c === "'") {
      if (pending && result.length && !/[{;,}]/.test(result.at(-1))) result.push(' ');
      pending = false;
      quote = c;
      result.push(c);
      continue;
    }
    if (/\s/.test(c)) { pending = true; continue; }
    const previous = result.at(-1) || '';
    if (pending && previous && !/[{;,}]/.test(previous) && !/[{;,}]/.test(c)) result.push(' ');
    pending = false;
    result.push(c);
  }
  if (quote) throw new Error('Unclosed CSS string during bundling');
  return result.join('').trim();
}


/** Remove terminators immediately before closing declaration blocks.
 *  CSS permits the final declaration to omit `;`; quoted strings and
 *  functions (including data URLs) are intentionally left untouched.
 */
function stripFinalSemicolons(source) {
  let result = '';
  let quote = null;
  let parens = 0;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      result += c;
      if (c === '\\' && i + 1 < source.length) result += source[++i];
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") { quote = c; result += c; continue; }
    if (c === '(') { parens++; result += c; continue; }
    if (c === ')') { parens = Math.max(0, parens - 1); result += c; continue; }
    if (c === ';' && !parens && source[i + 1] === '}') continue;
    result += c;
  }
  return result;
}

let total = 0;
for(const [bundle, modules] of Object.entries(manifest)) {
  const combined = [];
  // Keep the maintained source order. Only include layers relevant to this
  // page so unused home/gallery/chat styles are not shipped with the Studio.
  for(const name of modules) {
    const filename = path.join('styles','pages',name);
    if(!fs.existsSync(filename)) throw Error(`Missing style module ${filename}`);
    const css = fs.readFileSync(filename,'utf8');
    combined.push(`/* --- ${name} --- */\n${css}\n`);
  }
  const pageLayers = layersByPage[bundle];
  if (!Array.isArray(pageLayers)) throw Error(`No shared design-layer declaration for ${bundle}`);
  for (const name of pageLayers) {
    const filename = path.join('styles', 'shared', name);
    if (!fs.existsSync(filename)) throw Error(`Missing shared design layer ${filename}`);
    combined.push(`/* --- final design layer: ${name} --- */\n${fs.readFileSync(filename,'utf8')}\n`);
  }
  if (bundle === "portfolio-owner.css") {
    combined.push(`/* --- V55 structural admin skin --- */\n${fs.readFileSync("styles/shared/portfolio-v55-premium-admin.css", "utf8")}\n`);
    // The semantic colour contract MUST follow the legacy V55 skin. Older
    // highly specific !important declarations otherwise override dark mode.
    combined.push(`/* --- Final private admin colour contract --- */\n${fs.readFileSync("styles/shared/portfolio-v58-5-admin-colour-system.css", "utf8")}\n`);
  }
  combined.push(`\n/* Browser-wide shared accessibility invariants */\n[hidden]{display:none!important}\n:focus-visible{outline:3px solid var(--site-accent,#2953b8);outline-offset:3px}\n@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}\n`);
  const output=path.join('public',bundle);
  const plain = combined.join('\n');
  const compact = stripFinalSemicolons(compactCss(plain));
  fs.writeFileSync(output,compact);
  console.log(`  Reduced delivery CSS ${((1-compact.length/plain.length)*100).toFixed(1)}% without altering source formatting`);
  total+=fs.statSync(output).size;
  console.log(`${bundle}: ${modules.length} source modules → ${(fs.statSync(output).size/1024).toFixed(1)} KiB`);
}
console.log(`Bundled CSS total ${(total/1024).toFixed(1)} KiB`);
