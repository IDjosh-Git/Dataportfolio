import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const dir = path.join(root, 'public', 'vendor');
fs.mkdirSync(dir, {recursive:true});
for (const name of ['pdf.mjs', 'pdf.worker.mjs']) {
  const installed = path.join(root, 'node_modules', 'pdfjs-dist', 'build', name);
  const bundled = path.join(dir, name);
  if (fs.existsSync(installed)) fs.copyFileSync(installed, bundled);
  else if (!fs.existsSync(bundled)) throw new Error(`Missing ${name}; run npm ci`);
}
