/** Validate the static output that Vercel serves, without external dependencies. */
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('public');
const htmlPages = fs.readdirSync(root).filter(name => name.endsWith('.html'));
const failures = [];
let references = 0;
for (const page of htmlPages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  const tags = html.match(/<(?:script|link)\\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const match = tag.match(/\\b(?:src|href)\\s*=\\s*(["'])(.*?)\\1/i);
    if (!match) continue;
    const raw = match[2];
    if (/^(?:https?:|\\/\\/|data:|mailto:|#)/i.test(raw)) continue;
    const asset = raw.split(/[?#]/, 1)[0];
    if (!/\\.(?:css|js|mjs)$/i.test(asset)) continue;

    // Vercel serves this Speed Insights endpoint as a platform route, not a
    // file in the static output directory.
    if (asset === '/_vercel/speed-insights/script.js') continue;

    references++;
    const resolved = path.resolve(root, asset.replace(/^\\//, ''));
    if (!resolved.startsWith(root + path.sep) || !fs.existsSync(resolved)) {
      failures.push(`${page}: missing or unsafe asset ${raw}`);
    }
  }
}
for (const name of ['portfolio-home.css','portfolio-owner.css','portfolio-case.css','portfolio-questions.css','portfolio-reset.css']) {
  if (!fs.existsSync(path.join(root,name))) failures.push(`Missing generated stylesheet ${name}`);
}
if (failures.length) {
  console.error(`Static asset validation failed (${failures.length}):\\n${failures.join('\\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Static asset validation passed: ${htmlPages.length} HTML pages, ${references} local JS/CSS references.`);
}
