/** Production delivery: remove only exactly repeated, unconditional top-level CSS rules.
 * Maintained CSS and its historical parity checks run before this delivery pass.
 * Never discard @media, @supports, @layer, @keyframes or ambiguous selectors.
 */
import fs from 'node:fs';
import path from 'node:path';
import {topLevelCss} from './optimize-theme-styles.mjs';
export function dedupeDeliveryCss(source){
  const seen=new Set();
  return topLevelCss(source).reverse().filter(rule=>{
    if(!rule.header||rule.header.startsWith('@'))return true;
    const key=rule.source.trim();
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  }).reverse().map(rule=>rule.source).join('');
}
if(process.argv[1] && path.basename(process.argv[1])==='optimize-delivery.mjs'){
  for(const name of ['portfolio-home.css','portfolio-case.css','portfolio-questions.css']){
    const file=path.join('public',name);
    const source=fs.readFileSync(file,'utf8');
    const optimized=dedupeDeliveryCss(source);
    fs.writeFileSync(file,optimized);
    console.log(name+': '+Buffer.byteLength(source)+' → '+Buffer.byteLength(optimized)+' bytes (exact duplicate rules only)');
  }
}
