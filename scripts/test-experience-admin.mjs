import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=path.resolve('.');
const source=fs.readFileSync(path.join(root,'public/experience-years.js'),'utf8');
const sandbox={module:{exports:{}},setInterval:()=>0,globalThis:{}};vm.runInNewContext(source,sandbox);
const calc=sandbox.module.exports;
test('year-only historical source does not fabricate completed years',()=>{
 assert.equal(calc.display('', '2025 till date',new Date('2026-10-31')).value,'Since 2025');
 assert.equal(calc.display('', '',new Date('2026-10-31')).value,'Start date not set');
});
test('anniversary requires completed calendar years',()=>{
 assert.equal(calc.completeYears('2025-11-01',new Date('2026-10-31T15:30:00Z')),0);
 assert.equal(calc.completeYears('2025-10-31',new Date('2026-10-31T15:30:00Z')),1);
 assert.equal(calc.display('2025-11-01','2025 till date',new Date('2026-10-31T15:30:00Z')).value,'Less than 1 year');
 assert.equal(calc.display('2025-10-31','2025 till date',new Date('2026-10-31T15:30:00Z')).value,'1 year');
 assert.equal(calc.display('2020-08-14','2020 till date',new Date('2026-10-31T15:30:00Z')).value,'6 years');
});
test('leap-day anniversary uses March 1 in non-leap years',()=>{
 assert.equal(calc.completeYears('2024-02-29',new Date('2025-02-28T15:00:00Z')),0);
 assert.equal(calc.completeYears('2024-02-29',new Date('2025-03-01T15:00:00Z')),1);
 assert.equal(calc.completeYears('2024-02-29',new Date('2028-02-29T00:00:00Z')),4);
});
test('invalid, future, missing and impossible dates are not rounded upward',()=>{
 assert.equal(calc.completeYears('2025-02-30',new Date('2026-10-31')),null);
 assert.equal(calc.completeYears('2026-11-01',new Date('2026-10-31')),-1);
 assert.equal(calc.display('2026-11-01','2025',new Date('2026-10-31')).value,'Start date pending');
 assert.equal(calc.completeYears('2025',new Date('2026-10-31')),null);
});
test('public and admin bind to exact owner-managed date with no local browser override',()=>{
 const pub=fs.readFileSync(path.join(root,'public/profile.html'),'utf8');
 const owner=fs.readFileSync(path.join(root,'public/owner.html'),'utf8');
 assert.match(pub,/window\.PortfolioExperience\?\.render\(profile\)/);
 assert.match(pub,/id="profileExperience"/);
 assert.match(owner,/id="experienceStartDate" type="date"/);
 assert.match(owner,/experience_start_date:\s*\$\("experienceStartDate"\)/);
 assert.match(owner,/\$\("experienceStartDate"\)\.value = data\.experience_start_date/);
 assert.doesNotMatch(pub,/function experienceDuration\(/);
});
test('server health response never exposes keys or non-essential private status',async()=>{
 const {default:handler}=await import('../api/workspace-health.mjs');
 let payload=null,statusCode=0;const req={method:'GET'};
 const res={setHeader(){return this},status(code){statusCode=code;return this},json(data){payload=data;return this}};
 handler(req,res);
 assert.equal(statusCode,200);assert.deepEqual(payload,{status:'reachable'});
 assert.doesNotMatch(JSON.stringify(payload),/key|email|token|env/i);
});
test('admin forms keep unsaved states until verified save, no fake deployment status',()=>{
 const owner=fs.readFileSync(path.join(root,'public/owner.html'),'utf8');
 const dirty=fs.readFileSync(path.join(root,'public/admin-experience.js'),'utf8');
 const status=fs.readFileSync(path.join(root,'public/admin-workspace-health.js'),'utf8');
 assert.match(dirty,/const dirtyForms = new Set/);
 assert.match(dirty,/critical = new Set/);
 assert.match(owner,/AdminUnsaved\?\.markSaved/);
 assert.doesNotMatch(owner,/Deployment: not connected/);
 assert.match(status,/Server route unverified/);
 assert.match(status,/portfolio-admin-load-error/);
});
