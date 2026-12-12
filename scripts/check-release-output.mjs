/** Dependency-free final deployable output check, run after the build. */
import fs from 'node:fs';
import path from 'node:path';
const errors = [];
const root = path.resolve('public');
const requireFile = (file, description) => {
  const resolved = path.resolve(root, file);
  if (!resolved.startsWith(root + path.sep) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile() || fs.statSync(resolved).size === 0) {
    errors.push(`${description}: ${file}`);
  }
};
for (const page of ['index.html','profile.html','projects.html','certifications.html','contact.html']) requireFile(page, 'Public page missing or empty');
for (const css of ['portfolio-home.css','portfolio-owner.css','portfolio-case.css','portfolio-questions.css','portfolio-reset.css']) requireFile(css, 'Generated CSS missing or empty');
for (const pdf of ['vendor/pdf.mjs','vendor/pdf.worker.mjs']) requireFile(pdf, 'PDF vendor missing or empty');
const vercel = JSON.parse(fs.readFileSync('vercel.json','utf8'));
if (vercel.outputDirectory !== 'public') errors.push('Vercel outputDirectory must be public');
if (errors.length) {
  console.error('Release output validation failed:\n' + errors.map(x=>' - '+x).join('\n'));
  process.exitCode = 1;
} else console.log('Release output passed: 5 pages, 5 CSS bundles, 2 PDF vendor assets and Vercel output configuration.');
