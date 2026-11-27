/** Diagnose test-runtime requirements without weakening or skipping tests. */
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const issues = [];
const major = Number(process.versions.node.split('.')[0]);
if (major !== 24) issues.push(`Node ${process.version} is active; project requires 24.x`);
for (const dependency of ['jsdom', 'pdf-lib', 'pdfjs-dist']) {
  try { require.resolve(dependency); }
  catch { issues.push(`Missing ${dependency}: run npm ci with network access`); }
}
if (issues.length) {
  console.error(`Build environment is not ready:\n${issues.map(x => ` - ${x}`).join('\n')}`);
  process.exitCode = 1;
} else console.log(`Build environment ready: Node ${process.version}; required test packages resolved.`);
