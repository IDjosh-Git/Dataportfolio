/** Opt-in live availability monitor. Only sends GET; no credentials or mutations. */
import fs from 'node:fs';
const target=process.env.PORTFOLIO_HEALTH_URL;
if(!target){console.log('No PORTFOLIO_HEALTH_URL configured; monitoring skipped.');process.exit(0);}
let url;
try{url=new URL(target);if(url.protocol!=='https:')throw Error('HTTPS required');}
catch{console.error('PORTFOLIO_HEALTH_URL must be a valid HTTPS URL');process.exit(1);}
const attempts=3;let ok=false;const failures=[];
for(let i=0;i<attempts;i++){
 try{
  const response=await fetch(url,{method:'GET',signal:AbortSignal.timeout(12000),redirect:'follow',headers:{'User-Agent':'Portfolio-Health-Check/1.0'}});
  if(!response.ok)throw Error(`HTTP ${response.status}`);
  const body=await response.text();
  if(!/<html|<!doctype/i.test(body))throw Error('Expected an HTML page');
  ok=true;break;
 }catch(error){failures.push(String(error.message));}
}
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/deployed-health.json',JSON.stringify({target:url.origin,status:ok?'healthy':'unhealthy',attempts:ok?failures.length+1:attempts,errors:failures},null,2)+'\n');
if(!ok){console.error('Deployed site failed health check:',failures.join('; '));process.exit(1);}
console.log('Deployed site is reachable and returns HTML.');
