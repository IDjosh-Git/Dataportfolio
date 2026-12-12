import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const pages=['index','profile','projects','certifications','contact'];
for(const page of pages){
 test(`${page} certificate viewer locks and restores background scroll`,()=>{
  const source=readFileSync(join('public',`${page}.html`),'utf8');
  const fn=source.slice(source.indexOf('function openCertificateViewer(src,name)'),source.indexOf('function renderCertifications(profile)'));
  assert.match(fn,/const scrollY=window\.scrollY/);
  assert.match(fn,/htmlStyle\.overflow='hidden'/);
  assert.match(fn,/bodyStyle\.position='fixed'/);
  assert.match(fn,/Object\.assign\(bodyStyle,savedBody\)/);
  assert.match(fn,/window\.scrollTo\(0,scrollY\)/);
  assert.match(fn,/previous\?\.focus\?\.\(\{preventScroll:true\}\)/);
  assert.match(fn,/if\(dismissed\)return/);
 });
}
