import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const read = (base, name) => readFileSync(join(root, base, name), 'utf8');
const palette = read('public', 'site-palette.css');
const admin = read('public', 'owner-palette.css');
const final = read('public', 'theme-unified-final.css');
const ais = read('public', 'portfolio-assistant-modern.css');

for (const [label, css] of [['site',palette],['owner',admin]]) {
  for (const mode of ['light', 'dark']) for (const color of ['wine', 'blue']) {
    const marker = `data-palette="${color}"`;
    assert(css.includes(marker), `${label} CSS missing ${color}`);
    if (mode === 'light') assert(css.includes(`data-theme="light"][${marker}]`), `${label} CSS missing light ${color}`);
  }
}
for (const page of ['index.html', 'owner.html', 'reset-password.html']) {
  const html = read('public', page);
  const style = [...html.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)].map(x=>x[0]);
  assert(style.length>1, `${page} has no stylesheet chain`);
  assert(style.at(-1).includes('theme-unified-final.css'), `${page}: unified theme must be the last stylesheet`);
  for (const match of html.matchAll(/<link[^>]+href=["']([^"']+)["']/gi)) {
    const href = match[1].split('?')[0];
    if (/^(https?:|data:|\/\/)/.test(href)) continue;
    assert(existsSync(join(root,'public',href)), `${page}: missing asset ${href}`);
  }
  assert(html.includes('idowu-portfolio-palette'), `${page}: missing palette persistence`);
  assert.equal(html,read('site',page), `${page}: Netlify and Vercel copies disagree`);
}
for (const filename of ['theme-unified-final.css','portfolio-assistant-modern.css','selected-work-fullbleed.css','professional-contact-modern.css']) {
  assert.equal(read('public',filename),read('site',filename), `${filename}: deployment copies out of sync`);
}
for(const term of ['#ai #aiInlineInput','featured-project-cover::after','professional-contact-icon','body.owner-body','reset-card']) {
  assert(final.includes(term), `unified theme missing ${term}`);
}
for (const hardcoded of ['#f7f9ff','#5766c7','#293956','#e4eaff','#e1e6f3']) {
  assert(!ais.includes(hardcoded), `AI section contains legacy lavender style ${hardcoded}`);
}
console.log('Theme checks passed: 4 palette/mode combinations, 3 entry pages, mirrored deployments, component coverage and legacy AI colour cleanup.');
