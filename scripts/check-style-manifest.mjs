/** Validate the authoritative CSS dependency graph before bundling. */
import fs from 'node:fs';
import path from 'node:path';

const manifest = JSON.parse(fs.readFileSync('styles/manifest.json', 'utf8'));
const errors = [];
const expected = ['portfolio-case.css', 'portfolio-home.css', 'portfolio-owner.css', 'portfolio-questions.css', 'portfolio-reset.css'];
const actual = Object.keys(manifest.bundles ?? {});
for (const name of expected) if (!actual.includes(name)) errors.push(`Missing bundle: ${name}`);
for (const name of actual) if (!expected.includes(name)) errors.push(`Unexpected bundle: ${name}`);
for (const name of expected) {
  const modules = manifest.bundles?.[name];
  const layers = manifest.bundle_layers?.[name];
  for (const [type, values, dir] of [['page', modules, 'styles/pages'], ['shared', layers, 'styles/shared']]) {
    if (!Array.isArray(values) || !values.length) {
      errors.push(`${name}: missing ${type} layers`);
      continue;
    }
    const seen = new Set();
    for (const filename of values) {
      if (typeof filename !== 'string' || path.basename(filename) !== filename || !filename.endsWith('.css')) {
        errors.push(`${name}: invalid ${type} stylesheet ${String(filename)}`);
        continue;
      }
      if (seen.has(filename)) errors.push(`${name}: duplicate ${type} stylesheet ${filename}`);
      seen.add(filename);
      if (!fs.existsSync(path.join(dir, filename))) errors.push(`${name}: missing ${dir}/${filename}`);
    }
  }
}
// Admin-specific styling is appended once by bundle-styles.mjs, after all shared layers.
const ownerLayers = manifest.bundle_layers?.['portfolio-owner.css'] ?? [];
for (const filename of ['portfolio-v55-premium-admin.css', 'portfolio-v58-5-admin-colour-system.css']) {
  if (ownerLayers.includes(filename)) errors.push(`Admin-only layer ${filename} must not be duplicated in manifest`);
  if (!fs.existsSync(path.join('styles/shared', filename))) errors.push(`Missing admin-only layer ${filename}`);
}
if (errors.length) {
  console.error(`Stylesheet manifest validation failed:\n${errors.map(e => `- ${e}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Stylesheet manifest validated: ${expected.length} bundles, no missing or duplicated layers.`);
}
