import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
for(const file of ['scripts/check-style-manifest.mjs','scripts/bundle-styles.mjs','scripts/check-style-manifest.mjs']){
 const result=spawnSync(process.execPath,[file],{stdio:'inherit'});
 if(result.status!==0){console.error(`Generated asset repair stopped at ${file}`);process.exit(result.status||1);}
}
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/auto-recovery.json',JSON.stringify({status:'passed',repairs:['Regenerated CSS from maintained manifest']},null,2)+'\n');
console.log('Deterministic CSS regeneration completed.');
