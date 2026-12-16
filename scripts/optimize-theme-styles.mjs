import fs from 'node:fs';
import path from 'node:path';

// Read top-level rules without rewriting declarations or moving them in the cascade.
export function topLevelCss(source) {
  const rules = [];
  let start = 0;
  let depth = 0;
  let quote = '';
  let parens = 0;
  let header = '';
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === '\\') { i++; continue; }
    if (quote) { if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      if (end < 0) return [{ source }];
      i = end + 1;
      continue;
    }
    if (ch === '(') parens++;
    if (ch === ')') parens--;
    if (parens) continue;
    if (ch === '{') {
      if (depth === 0) header = source.slice(start, i).replace(/^(?:\s|\/\*[\s\S]*?\*\/)*/, '').trim();
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        rules.push({ source: source.slice(start, i + 1), header });
        start = i + 1;
      }
    } else if (ch === ';' && depth === 0) {
      rules.push({ source: source.slice(start, i + 1) });
      start = i + 1;
    }
  }
  if (depth || parens || quote) return [{ source }];
  if (start < source.length) rules.push({ source: source.slice(start) });
  return rules;
}

export function optimizeThemeCss(source, page) {
  const seen = new Set();
  const rules = topLevelCss(source).reverse().filter(rule => {
    if (!rule.header || rule.header.startsWith('@')) return true;
    const selectors = rule.header.split(',').map(selector => selector.trim());
    const excluded = selectors.every(selector => {
      const explicitPage = selector.match(/^html(?::root)?\[data-public-page="([\w-]+)"\]/)?.[1];
      if (explicitPage && explicitPage !== page) return true;
      return page === 'owner' ? /^html[^ ]* body:not\(\.owner-body\)/.test(selector)
        : /^html(?:\:[\w-]+)?\.owner-admin-page/.test(selector);
    });
    if (excluded) return false;
    const key = rule.source.replace(/^(?:\s|\/\*[\s\S]*?\*\/)*/, '').trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).reverse();
  return rules.map(rule => rule.source).join('');
}

export function buildThemeStyles(directory) {
  const shared = fs.readFileSync(path.join(directory, 'premium-five-themes.css'), 'utf8');
  const pages = { index: 'home', profile: 'profile', projects: 'projects', contact: 'contact', certifications: 'certifications', owner: 'owner' };
  for (const [name, page] of Object.entries(pages)) {
    const htmlPath = path.join(directory, name + '.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    const output = 'premium-five-themes-' + page + '.css';
    const css = optimizeThemeCss(shared, page);
    fs.writeFileSync(path.join(directory, output), css);
    fs.writeFileSync(htmlPath, html.replace(/premium-five-themes(?:-[\w-]+)?\.css(?=["'?])/g, output));
    console.log(output + ': ' + Buffer.byteLength(shared) + ' → ' + Buffer.byteLength(css) + ' bytes');
  }
}
