// Dedicated maintenance gateway. The provisioning step substitutes only a SHA-256
// fingerprint; the actual random credential is stored in Vercel and Supabase Vault.
const EXPECTED = "__BROKER_SHA256__";
const OWNER='06657d27-e92c-4cca-bb32-488d8271dcfe';
const BASE=Deno.env.get('SUPABASE_URL')!, ROLE=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const OWNER_TABLES=new Set(['portfolio_storage_connections','portfolio_storage_assets','portfolio_cdn_state','portfolio_storage_maintenance']);
const EXPORT_TABLES=new Set(['portfolio_profile','portfolio_projects','portfolio_videos']);
const ASSET=/^[A-Za-z0-9_./-]{1,240}$/;
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const headers={apikey:ROLE,Authorization:'Bearer '+ROLE,'Content-Type':'application/json'};
const pathOK=(name:unknown)=>typeof name==='string'&&ASSET.test(name)&&!name.split('/').some(x=>!x||x==='.'||x==='..');
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
function equal(a:string,b:string){let diff=a.length^b.length;for(let i=0;i<b.length;i++)diff|=(a.charCodeAt(i)||0)^b.charCodeAt(i);return diff===0;}
async function inventory(){return fetch(BASE+'/rest/v1/rpc/portfolio_storage_inventory',{method:'POST',headers,body:'{}'});}
Deno.serve(async req=>{
 try{
  if(req.method!=='POST'||!BASE||!ROLE)return json({error:'Unavailable'},403);
  const secret=req.headers.get('x-dataportfolio-maintenance-key')||'';
  if(!/^[a-f0-9]{64}$/.test(secret)||!equal(await digest(secret),EXPECTED))return json({error:'Unauthorized'},401);
  const raw=await req.text();if(raw.length>1024*1024)return json({error:'Request too large'},413);
  const p=JSON.parse(raw);
  if(p.action==='inventory')return await inventory();
  if(p.action==='download'){
   if(!['portfolio-media','portfolio-ai-private'].includes(p.bucket)||!pathOK(p.name))return json({error:'Invalid source'},400);
   const list=await inventory();if(!list.ok)return json({error:'Inventory unavailable'},502);
   const objects=await list.json();
   const item=Array.isArray(objects)&&objects.find((x:any)=>x.bucket_id===p.bucket&&x.name===p.name&&x.version===p.version);
   if(!item||!Number.isSafeInteger(Number(item.bytes))||Number(item.bytes)<1||Number(item.bytes)>50*1024*1024)return json({error:'Source not in owner inventory'},403);
   return await fetch(BASE+'/storage/v1/object/authenticated/'+p.bucket+'/'+p.name.split('/').map(encodeURIComponent).join('/'),{headers,redirect:'error'});
  }
  if(p.action!=='db'||!OWNER_TABLES.has(p.table)&&!EXPORT_TABLES.has(p.table))return json({error:'Operation outside scope'},403);
  const method=p.method||'GET';const params=new URLSearchParams();const input=p.params||{};
  const allowed=new Set(['select','limit','offset','order','user_id','asset_key','provider','verified','on_conflict','lease_id','lease_until','or','pending_manifest','id','is_published','updated_at']);
  for(const [k,v] of Object.entries(input)){if(!allowed.has(k)||typeof v!=='string'||v.length>1000)return json({error:'Invalid filter'},400);params.set(k,v);}
  const own=OWNER_TABLES.has(p.table);
  if(own){
   if(input.user_id&&input.user_id!=='eq.'+OWNER)return json({error:'Wrong owner'},403);
   if(method==='GET'||method==='PATCH')params.set('user_id','eq.'+OWNER);
   if(!['GET','POST','PATCH'].includes(method))return json({error:'Write not allowed'},403);
   if(method==='POST'&&p.body?.user_id!==OWNER)return json({error:'Wrong owner'},403);
   if(method==='PATCH'&&(!p.body||Object.hasOwn(p.body,'user_id')))return json({error:'Wrong owner'},403);
  }else if(method!=='GET'){
   const cols=p.table==='portfolio_projects'?['cover_path','report_path','media_gallery','updated_at']:p.table==='portfolio_profile'?['profile_image_path','site_copy','updated_at']:[];
   if(method!=='PATCH'||!cols.length||!p.body||!Object.keys(p.body).every(k=>cols.includes(k))||!input.updated_at||!input.id||(p.table==='portfolio_projects'&&(input.is_published!=='eq.true'||!/^eq\.[a-f0-9-]{36}$/i.test(input.id)))||(p.table==='portfolio_profile'&&input.id!=='eq.main'))return json({error:'Write not allowed'},403);
  }
  const prefer=['return=representation','resolution=merge-duplicates,return=representation','resolution=ignore-duplicates,return=representation'].includes(p.prefer)?p.prefer:'return=representation';
  return await fetch(BASE+'/rest/v1/'+p.table+'?'+params.toString(),{method,headers:{...headers,Prefer:prefer},body:method==='GET'?undefined:JSON.stringify(p.body),redirect:'error'});
 }catch{return json({error:'Maintenance request failed safely'},502);}
});
