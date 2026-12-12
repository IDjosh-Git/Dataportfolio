/** Dependency-free release guard for the Vercel static output and public page shell. */
import fs from 'node:fs';
import path from 'node:path';

const read = file => fs.readFileSync(file, 'utf8');
const pkg = JSON.parse(read('package.json'));
const vercel = JSON.parse(read('vercel.json'));
const lock = JSON.parse(read('package-lock.json'));
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
check(pkg.engines?.node === '24.x', 'package.json must require Node.js 24.x');
check(lock.packages?.['']?.name === pkg.name, 'package-lock root name differs from package.json');
for (const [name, version] of Object.entries({...pkg.dependencies, ...pkg.devDependencies})) {
  check(lock.packages?.['']?.dependencies?.[name] === version || lock.packages?.['']?.devDependencies?.[name] === version,
    `Lockfile root dependency mismatch: ${name}`);
}
check(vercel.outputDirectory === 'public', 'Vercel must serve the public directory');
check(vercel.framework === null, 'Vercel framework preset should remain Other');
check(!fs.existsSync('public/node_modules'), 'Do not ship node_modules in public');
const pages = ['index.html', 'profile.html', 'projects.html', 'certifications.html', 'contact.html'];
const paths = ['/', '/profile.html', '/projects.html', '/certifications.html', '/contact.html'];
for (const page of pages) {
  const file = path.join('public', page);
  if (!fs.existsSync(file)) { errors.push(`Missing public page: ${page}`); continue; }
  const html = read(file);
  check(/<meta\b[^>]*\bname=["']viewport["']/i.test(html), `${page}: missing viewport metadata`);
  check(/portfolio-v58-pages\.js/.test(html), `${page}: missing shared navigation controller`);
  for (const target of paths) {
    check(html.includes(`href="${target}"`) || html.includes(`href='${target}'`), `${page}: missing public navigation link ${target}`);
  }
  check(!/<script[^>]+src=["'][^"']*\/site\//i.test(html), `${page}: references generated site mirror`);
}
if (errors.length) {
  console.error(`Production readiness failed (${errors.length}):\n${errors.map(e=>` - ${e}`).join('\n')}`);
  process.exitCode = 1;
} else console.log(`Production readiness passed: Node engine, lockfile, Vercel config, ${pages.length} public pages and shared navigation.`);
