import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const page = fs.readFileSync('public/owner.html','utf8');
const style = fs.readFileSync('styles/pages/owner.css','utf8');
const manifest = JSON.parse(fs.readFileSync('styles/manifest.json','utf8'));

test('V50.3 retains the existing Supabase owner sign-in and same-tab public return',()=>{
  for(const id of ['authPanel','adminPanel','loginForm','loginEmail','loginPassword','ownerSignIn','requestPasswordReset','togglePassword','authMessage']) {
    assert.match(page,new RegExp('id="'+id+'"'),id);
  }
  assert.match(page,/supabaseClient\.auth\.signInWithPassword/);
  assert.match(page,/supabaseClient\.auth\.resetPasswordForEmail/);
  assert.match(page,/user\?\.email\?\.toLowerCase\(\) === cfg\.ownerEmail\.toLowerCase\(\)/);
  assert.match(page,/<a href="\/" target="_self">View public portfolio/);
});

test('V50.3 uses predictable form semantics and accessible password controls',()=>{
  assert.match(page,/id="loginForm"[^>]+aria-describedby="loginFormHelp"/);
  assert.match(page,/id="loginEmail"[^>]+autocomplete="username"[^>]+readonly/);
  assert.match(page,/id="loginPassword"[^>]+autocomplete="current-password"/);
  assert.match(page,/id="togglePassword"[^>]+aria-controls="loginPassword"[^>]+aria-pressed="false"[^>]+aria-label="Show password"/);
  assert.match(page,/setAttribute\("aria-label", showing \? "Hide password" : "Show password"\)/);
  assert.match(page,/id="authMessage"[^>]+role="status"[^>]+aria-live="polite"/);
  assert.match(page,/ownerEmailField\.value = cfg\.ownerEmail \|\| ""/);
});

test('V50.3 gives meaningful feedback and resets invalid-password state',()=>{
  assert.match(page,/The password was not accepted\. Check it and try again, or use Forgot password\./);
  assert.match(page,/setAttribute\("aria-invalid", "true"\)/);
  assert.match(page,/removeAttribute\("aria-invalid"\)/);
  assert.match(page,/loginForm\"\)\.setAttribute\("aria-busy", "true"\)/);
  assert.match(page,/btn\.removeAttribute\('aria-busy'\)/);
});

test('V50.3 retains the split layout on desktop and readable mobile controls',()=>{
  assert.match(style,/V50\.3 — Owner sign-in alignment/);
  assert.match(style,/#authPanel #loginForm :is\(#loginEmail,#loginPassword\)\s*\{[^}]*font-size: 16px !important/s);
  assert.match(style,/@media \(max-width: 700px\)\s*\{[\s\S]*?#authPanel\.auth-panel/);
  assert.match(style,/#authPanel :is\(#loginPassword,#ownerSignIn,#togglePassword,#requestPasswordReset,\.owner-login-note a\):focus-visible/);
  assert.deepEqual(manifest.bundle_layers['portfolio-owner.css'].slice(-5),['portfolio-v50-2-typography.css','portfolio-v58-40-4-premium-theme-selector.css','portfolio-v58-40-5-premium-admin-shell.css','portfolio-v58-40-6-premium-components.css','portfolio-v58-40-7-9-admin-experience.css']);
});

test('V50.3 keeps the unauthenticated admin panel hidden across theme overrides',()=>{
  assert.match(style,/html\[data-palette\]\[data-theme\] body\.owner-body #adminPanel\.admin-panel\.hidden\s*\{\s*display: none !important;\s*visibility: hidden !important;/);
  assert.match(page,/id="adminPanel" class="owner-panel admin-panel hidden"/);
  assert.match(page,/\$\("authPanel"\)\.classList\.add\("hidden"\)/);
  assert.match(page,/\$\("adminPanel"\)\.classList\.remove\("hidden"\)/);
});

test('V50.3 does not alter the published site, contact, or AI project routes',()=>{
  const contact=fs.readFileSync('public/contact.html','utf8');
  const certifications=fs.readFileSync('public/certifications.html','utf8');
  assert.match(contact,/id="contactForm"/);
  assert.match(certifications,/id="v50Credentials"/);
  assert.match(page,/owner-project-draft\.js/);
  assert.ok(fs.existsSync('api/project-draft.mjs'));
});
