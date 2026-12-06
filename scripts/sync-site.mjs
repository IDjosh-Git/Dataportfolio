import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const sourceDir = path.join(repoRoot, 'public');
const targetDir = path.join(repoRoot, 'site');

if (!fs.existsSync(sourceDir)) {
  throw new Error(`Source directory not found: ${sourceDir}`);
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.cpSync(sourceDir, targetDir, { recursive: true });
console.log(`Synced ${path.relative(repoRoot, sourceDir)} to ${path.relative(repoRoot, targetDir)}.`);

// Prefer the installed vendor package, but retain the already bundled PDF runtime
// for source-only builds where npm dependencies are unavailable.
const vendorDir = path.join(targetDir, 'vendor');
fs.mkdirSync(vendorDir, { recursive: true });
for (const name of ['pdf.mjs', 'pdf.worker.mjs']) {
  const installed = path.join(repoRoot, 'node_modules', 'pdfjs-dist', 'build', name);
  const bundled = path.join(sourceDir, 'vendor', name);
  const source = fs.existsSync(installed) ? installed : bundled;
  if (!fs.existsSync(source)) throw new Error(`Missing PDF gallery runtime: ${name}. Run npm ci.`);
  fs.copyFileSync(source, path.join(vendorDir, name));
}
