import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('all loader pages load the single shared glass stylesheet', () => {
 const pages=['index','projects','project','profile','certifications','owner'];
 for (const name of pages) {const file=`public/${name}.html`;if(!fs.existsSync(file))continue;const html=fs.readFileSync(file,'utf8');assert.match(html,/unified-glass-loader\.css/,file);}
});
test('glass loader removes spinning halo and respects reduced motion',()=>{const css=fs.readFileSync('public/unified-glass-loader.css','utf8');assert.match(css,/backdrop-filter:blur/);assert.match(css,/site-load-brand::before/);assert.match(css,/animation:none!important/);assert.match(css,/prefers-reduced-motion/);});
test('brand cache persists across tabs with safe fallback',()=>{const js=fs.readFileSync('public/portfolio-branding.js','utf8');assert.match(js,/localStorage\.setItem\(CACHE_KEY/);assert.match(js,/localStorage\.getItem\(CACHE_KEY/);assert.match(js,/img\.onerror = \(\) => \{ img\.hidden = true/);});
