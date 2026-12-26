import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
const report=JSON.parse(fs.readFileSync('reports/delivery-v71.json','utf8'));
assert.ok(report.sharedRuntimeFunctions.length>=15,'Shared runtime consolidation incomplete');
assert.ok(report.sharedRuntimeBytes>0);
assert.ok(Object.values(report.routes).filter(r=>r.runtimeBefore).every(r=>r.runtimeBytes<r.runtimeBefore),'Route runtime did not shrink');
for(const page of ['index','profile','projects','certifications','contact']){
 const html=fs.readFileSync('public/'+page+'.html','utf8');
 assert.ok(!html.includes('const SUPABASE_URL ='),page+' inline runtime still present');
 const scripts=[...html.matchAll(/src="(\/delivery\/[^"]+\.js)"/g)];
 assert.equal(scripts.length,2,page);
 for(const [,url] of scripts)new Script(fs.readFileSync('public'+url,'utf8'),{filename:url});
}
assert.ok(Object.values(report.routes).some(route=>Object.values(route).some(value=>value?.after<value?.before)),'No actual CSS size reduction');
console.log('V71 generated delivery integrity checks passed.');
