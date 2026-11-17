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

const vendorDir=path.join(targetDir,'vendor');fs.mkdirSync(vendorDir,{recursive:true});for(const name of ['pdf.mjs','pdf.worker.mjs']){const source=path.join(repoRoot,'node_modules','pdfjs-dist','build',name);if(!fs.existsSync(source))throw new Error('PDF gallery requires installed pdfjs-dist: npm ci before build');fs.copyFileSync(source,path.join(vendorDir,name));}
