import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import { buildThemeStyles } from './optimize-theme-styles.mjs';
for(const file of ['scripts/check-style-manifest.mjs','scripts/bundle-styles.mjs']){
 const result=spawnSync(process.execPath,[file],{stdio:'inherit'});
 if(result.status!==0){console.error(`Generated asset repair stopped at ${file}`);process.exit(result.status||1);}
}
buildThemeStyles('public');
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/auto-recovery.json',JSON.stringify({status:'passed',repairs:['Regenerated CSS from maintained manifest', 'Generated route-specific theme styles']},null,2)+'\n');
console.log('Deterministic CSS regeneration completed.');
