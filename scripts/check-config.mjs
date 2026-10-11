import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const publicDir = path.join(repoRoot, 'public');
const siteDir = path.join(repoRoot, 'site');

const fileList = (dir) => {
  if (!fs.existsSync(dir)) return [];
  const list = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) list.push(...fileList(full));
    else list.push(full);
  }
  return list;
};

const normalize = (file, root) => path.relative(root, file).replace(/\\/g, '/');

const publicFiles = new Set(fileList(publicDir).map((file) => normalize(file, publicDir)));
const siteFiles = new Set(fileList(siteDir).map((file) => normalize(file, siteDir)));
const missingFromSite = [...publicFiles].filter((f) => !siteFiles.has(f));
const staleInSite = [...siteFiles].filter((f) => !publicFiles.has(f));

if (missingFromSite.length || staleInSite.length) {
  if (missingFromSite.length) {
    console.error('Missing in site/ relative to public/:');
    for (const file of missingFromSite) console.error(` - ${file}`);
  }
  if (staleInSite.length) {
    console.error('Extra files in site/ not found in public/:');
    for (const file of staleInSite) console.error(` - ${file}`);
  }
  process.exit(1);
}

for (const file of [...publicFiles].sort()) {
  const publicPath = path.join(publicDir, file);
  const sitePath = path.join(siteDir, file);
  if (fs.existsSync(publicPath) && fs.existsSync(sitePath) && !fs.readFileSync(publicPath).equals(fs.readFileSync(sitePath))) {
    console.error(`Drift detected: public/${file} differs from site/${file}`);
    process.exit(1);
  }
}

console.log('public/ and site/ are synchronized.');

const checks = [
  { name: 'OPENAI_API_KEY', required: false },
  { name: 'RESEND_API_KEY', required: false },
  { name: 'CONTACT_TO_EMAIL', required: false },
  { name: 'CONTACT_FROM_EMAIL', required: false },
  { name: 'TURNSTILE_SITE_KEY', required: false },
  { name: 'TURNSTILE_SECRET_KEY', required: false },
  { name: 'SUPABASE_URL', required: false },
  { name: 'SUPABASE_ANON_KEY', required: false }
];

const env = process.env;
const warnings = [];

for (const check of checks) {
  if (!env[check.name]) {
    warnings.push(`${check.name} is not set; the related feature will fall back to the safe default path.`);
  }
}

if (env.TURNSTILE_SITE_KEY && !env.TURNSTILE_SECRET_KEY) {
  warnings.push('TURNSTILE_SITE_KEY is set without TURNSTILE_SECRET_KEY; the contact form will not complete verification.');
}

if (env.TURNSTILE_SECRET_KEY && !env.TURNSTILE_SITE_KEY) {
  warnings.push('TURNSTILE_SECRET_KEY is set without TURNSTILE_SITE_KEY; the contact form will not render the challenge.');
}

if (env.RESEND_API_KEY || env.CONTACT_TO_EMAIL || env.CONTACT_FROM_EMAIL) {
  const requiredContact = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'];
  const missing = requiredContact.filter((key) => !env[key]);
  if (missing.length) {
    warnings.push(`Contact form configuration is incomplete; missing: ${missing.join(', ')}`);
  }
}

if (warnings.length) {
  console.warn('\nDeployment notes:');
  for (const warning of warnings) console.warn(` - ${warning}`);
}

console.log('Configuration check complete.');
