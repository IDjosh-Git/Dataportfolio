import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const css=readFileSync('styles/modules/site-palette.css','utf8');
const blocks=[...css.matchAll(/\/\* ---------- (DARK|LIGHT): ([^*]+)\*\/(.*?)(?=\/\* ----------|$)/gs)];
const luminance=(hex)=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;};
const ratio=(a,b)=>{const [low,high]=[luminance(a),luminance(b)].sort((a,b)=>a-b);return (high+.05)/(low+.05);};
let checked=0;
for(const [,mode,name,body] of blocks){
 const vars=Object.fromEntries([...body.matchAll(/(--site-[\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([,k,v])=>[k,v]));
 if(!vars['--site-bg'])continue;
 for(const color of ['--site-ink','--site-copy','--site-muted'])for(const surface of ['--site-bg','--site-panel']){
  const value=ratio(vars[color],vars[surface]);assert(value>=7,`${mode} ${name.trim()}: ${color} on ${surface} contrast ${value.toFixed(2)} < AAA 7:1`);checked++;
 }
 const onAccent=ratio(vars['--site-on-accent'],vars['--site-accent']);assert(onAccent>=7,`${mode} ${name.trim()}: accent button contrast ${onAccent.toFixed(2)} < AAA 7:1`);checked++;
}
assert.equal(checked,70,'Expected five palettes in two modes and seven contrast samples each');
console.log(`WCAG AAA token contrast: ${checked} foreground/background checks passed.`);
