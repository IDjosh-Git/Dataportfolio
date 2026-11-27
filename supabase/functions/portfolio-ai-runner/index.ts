/* One leased document section per invocation. No user access tokens are persisted. */
const api=Deno.env.get('SUPABASE_URL')!;
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const headers={'apikey':service,'authorization':'Bearer '+service,'content-type':'application/json'};
async function db(path:string,init:RequestInit={}){
 const r=await fetch(api+'/rest/v1/'+path,{...init,headers:{...headers,...init.headers},signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('Job database request failed ('+r.status+')');
 return r.status===204?null:await r.json();
}
function equal(a:string,b:string){if(!a||!b||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;}
function sourcePath(path:string,owner:string){return typeof path==='string'&&path.startsWith(owner+'/')&&!path.includes('..')&&new RegExp('^'+owner+'/[a-fA-F0-9-]{36}/[a-zA-Z0-9_.-]{1,90}$').test(path);}
async function cleanup(){
 const rows=await db('portfolio_ai_jobs?select=id,owner_id,input,status,expires_at&or=(status.eq.cancelled,expires_at.lt.'+encodeURIComponent(new Date().toISOString())+')&limit=5');
 for(const job of rows||[]){
  const prefixes=(job.input?.sources||[]).map((s:{path:string})=>s.path).filter((p:string)=>sourcePath(p,job.owner_id));
  if(prefixes.length){const r=await fetch(api+'/storage/v1/object/portfolio-ai-private',{method:'DELETE',headers,body:JSON.stringify({prefixes}),signal:AbortSignal.timeout(10000)});if(!r.ok)continue;}
  await db('portfolio_ai_jobs?id=eq.'+job.id,{method:'DELETE'});
 }
}
Deno.serve(async request=>{
 if(request.method!=='POST')return new Response('Method not allowed',{status:405});
 let job:any=null;
 try{
  const config=await db('rpc/portfolio_worker_configuration',{method:'POST',body:'{}'});
  if(!config?.secret||!equal(request.headers.get('x-portfolio-worker')||'',config.secret))return new Response('Unauthorized',{status:401});
  if(!config.enabled)return Response.json({ok:true,disabled:true});
  await cleanup();
  const jobs=await db('rpc/portfolio_claim_ai_job',{method:'POST',body:'{}'});job=jobs?.[0];if(!job)return Response.json({ok:true,idle:true});
  const input=structuredClone(job.input);const index=job.state?.fileIndex||0;const source=input.sources[index];
  if(!sourcePath(source?.path,job.owner_id))throw Error('Invalid source path');
  const path=source.path.split('/').map(encodeURIComponent).join('/');
  const signed=await fetch(api+'/storage/v1/object/sign/portfolio-ai-private/'+path,{method:'POST',headers,body:JSON.stringify({expiresIn:180}),signal:AbortSignal.timeout(10000)});
  if(!signed.ok)throw Error('Private source is unavailable');const data=await signed.json();
  const signedPath=data.signedURL||data.signedUrl;if(typeof signedPath!=='string')throw Error('Private source could not be signed');
  source.signedUrl=signedPath.startsWith('/object/')?api+'/storage/v1'+signedPath:new URL(signedPath,api).href;
  const target=new URL(config.url);if(target.protocol!=='https:'||!target.hostname.endsWith('.vercel.app')||target.pathname!=='/api/project-worker')throw Error('Invalid worker callback');
  const callbackHeaders:Record<string,string>={'content-type':'application/json','x-portfolio-worker':config.secret};
  if(config.preview_bypass)callbackHeaders['x-vercel-protection-bypass']=config.preview_bypass;
  // Preview share links exchange for a cookie before POST; never follow a POST redirect.
  if(target.searchParams.has('_vercel_share')){
   const access=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(10000)});
   const cookies=access.headers.getSetCookie().map(value=>value.split(';')[0]);
   if(!cookies.length)throw Error('Protected preview access expired; renew the worker callback.');
   callbackHeaders.cookie=cookies.join('; ');target.searchParams.delete('_vercel_share');
  }
  const response=await fetch(target,{method:'POST',redirect:'error',headers:callbackHeaders,body:JSON.stringify({id:job.id,owner_id:job.owner_id,input,state:job.state}),signal:AbortSignal.timeout(60000)});
  const result=await response.json();
  if(!response.ok||!result.ok){const error:any=new Error(result.error||'Analysis service unavailable');error.retryable=result.retryable!==false;throw error;}
  const patch={state:result.state,status:result.done?'completed':'queued',attempts:0,lease_token:null,lease_until:null,error:null,updated_at:new Date().toISOString(),next_attempt:new Date().toISOString()};
  await db('portfolio_ai_jobs?id=eq.'+job.id+'&status=eq.running&lease_token=eq.'+job.lease_token,{method:'PATCH',body:JSON.stringify(patch)});
  return Response.json({ok:true,jobId:job.id,done:result.done});
 }catch(error:any){
  if(job){const retry=error.retryable!==false&&job.attempts<5;const patch={status:retry?'queued':'failed',error:String(error.message||'Worker failure').slice(0,1000),lease_token:null,lease_until:null,updated_at:new Date().toISOString(),next_attempt:new Date(Date.now()+Math.min(900,30*2**job.attempts)*1000).toISOString()};try{await db('portfolio_ai_jobs?id=eq.'+job.id+'&status=eq.running&lease_token=eq.'+job.lease_token,{method:'PATCH',body:JSON.stringify(patch)});}catch{}}
  console.error('portfolio-ai-runner failed',{jobId:job?.id||null,message:String(error.message||'Worker failure')});
  return Response.json({ok:false,error:'Background processing did not complete this attempt.'},{status:503});
 }
});
