import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=(file)=>fs.readFileSync(file,'utf8');
test('V46 keeps the current Vercel output target and prevents duplicate mirror uploads',()=>{
  const config=JSON.parse(read('vercel.json'));
  assert.equal(config.outputDirectory,'public');
  const ignore=read('.vercelignore');
  assert.match(ignore,/^site\//m);
  assert.match(ignore,/^docs\//m);
  assert.match(ignore,/^node_modules\//m);
});
test('archived SQL migrations remain local-only, with a deployable migration contract',()=>{
  assert.equal(fs.readdirSync('.').filter(name=>name.endsWith('.sql')).length,0);
  // Vercel removes .sql files via .vercelignore even if the docs/migrations
  // directory itself remains in the build checkout. Never require a fixed
  // number of archival SQL documents from a deployment workspace.
  const archivePath='docs/migrations';
  const sqlDocs=fs.existsSync(archivePath)
    ? fs.readdirSync(archivePath).filter(name=>name.endsWith('.sql'))
    : [];
  if (process.env.VERCEL !== '1' && sqlDocs.length > 0) {
    assert(sqlDocs.length >= 14, 'The complete local source should retain historical migrations');
  }
  // The actual production-relevant V48 schema contract is shipped as JS
  // and verified even when every archival .sql file has been excluded.
  assert.match(read('lib/v48-migration.mjs'),/ADD COLUMN IF NOT EXISTS case_study jsonb/);
  assert.match(read('.vercelignore'),/^docs\/|^\*\.sql$/m);
});
test('source documentation does not duplicate SITE_ORIGIN instructions',()=>{
  assert.equal(read('.env.example').split(/\n/).filter(line=>/^SITE_ORIGIN=/.test(line)).length,1);
});
test('mobile scroll avoids theme parallax and case study updates are animation-frame scheduled',()=>{
  assert.match(read('public/theme-personalities.js'),/reduce\.matches\|\|!fine\.matches\|\|parallaxFrame/);
  assert.match(read('public/case-study.js'),/requestAnimationFrame\(updateProgress\)/);
  assert.match(read('public/case-study.js'),/addEventListener\('scroll',scheduleProgress,\{passive:true\}\)/);
});
test('delivery CSS is consolidated and contains shared accessibility fallbacks',()=>{
  for(const file of ['portfolio-home.css','portfolio-owner.css','portfolio-case.css','portfolio-questions.css','portfolio-reset.css']){
    const css=read('public/'+file);
    assert(css.includes(':focus-visible'));
    assert(css.includes('prefers-reduced-motion:reduce'));
    assert(!css.includes(';}')); // trailing declaration semicolons removed by the delivery bundler
  }
});
