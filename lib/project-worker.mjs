import {timingSafeEqual} from 'node:crypto';
import {runBackgroundSection,internal} from './project-draft.mjs';
import {readArchivedAiSource} from './storage-orchestration.mjs';
import {mergeDrafts} from './project-analysis.mjs';
const json=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
function validSecret(supplied,expected){if(!expected||expected.length<40||typeof supplied!=='string')return false;const a=Buffer.from(supplied),b=Buffer.from(expected);return a.length===b.length&&timingSafeEqual(a,b);}
export function validateWorkerSource(source,userId,baseUrl){
 if(!internal.remotePathOK(source?.path,userId))throw Error('Invalid private source path.');
 const url=new URL(source.signedUrl),base=new URL(baseUrl);
 const expected='/storage/v1/object/sign/portfolio-ai-private/'+source.path.split('/').map(encodeURIComponent).join('/');
 if(url.origin!==base.origin||url.pathname!==expected||url.username||url.password||!url.searchParams.get('token'))throw Error('Invalid private source download.');
 if(!Number.isInteger(source.size)||source.size<1||source.size>15_000_000)throw Error('Invalid private source size.');
 return url;
}
async function loadSource(source,userId,fetcher){
 const url=validateWorkerSource(source,userId,process.env.SUPABASE_URL);
 const archived=await readArchivedAiSource(userId,source.path,source.size,{fetcher}).catch(()=>null);
 if(archived&&archived.bytes.length===source.size&&archived.mime===source.mime&&internal.signatureOK(archived.bytes,source.mime)){
  return [{name:source.name,mime:source.mime,data:archived.bytes.toString('base64'),path:source.path}];
 }
 const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(12000),cache:'no-store'});
 if(!response.ok)throw Error('Private source download failed; upload the source again.');
 const declared=Number(response.headers.get('content-length')||0);if(declared>15_000_000)throw Error('Source exceeds size limit.');
 const reader=response.body.getReader(),chunks=[];let size=0;
 try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>15_000_000){await reader.cancel();throw Error('Source exceeds size limit.');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
 const bytes=Buffer.concat(chunks);if(size!==source.size||!internal.signatureOK(bytes,source.mime))throw Error('Source type or size did not match the queued file.');
 return [{name:source.name,mime:source.mime,data:bytes.toString('base64'),path:source.path}];
}
export async function handleProjectWorker(request,{fetcher=fetch,analyze=runBackgroundSection}={}){
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 if(!validSecret(request.headers.get('x-portfolio-worker'),process.env.PORTFOLIO_WORKER_SECRET))return json({error:'Unauthorized'},401);
 const text=await request.text();if(text.length>400000)return json({error:'Worker request too large'},413);
 let body;try{body=JSON.parse(text);}catch{return json({error:'Invalid job'},400);}
 const {owner_id:owner,input,state={}}=body||{};
 if(owner!==process.env.STUDIO_OWNER_USER_ID||!Array.isArray(input?.sources)||!input.sources.length||input.sources.length>4)return json({error:'Invalid owner or sources'},403);
 const fileIndex=state.fileIndex??0,chunkOffset=state.chunkOffset??0;
 if(!Number.isInteger(fileIndex)||fileIndex<0||fileIndex>=input.sources.length||!Number.isInteger(chunkOffset)||chunkOffset<0||chunkOffset>128||(state.steps||0)>=128)return json({error:'Invalid or exhausted job cursor',retryable:false},422);
 const source=input.sources[fileIndex];
 try{
  validateWorkerSource(source,owner,process.env.SUPABASE_URL);
  const internalRequest=new Request(new URL('/api/project-draft',request.url),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({storageFiles:[source],incremental:true,chunkOffset,context:String(input.context||'').slice(0,4000),reviewedText:String(input.reviewedText||'').slice(0,12000)})});
  const response=await analyze(internalRequest,owner,()=>loadSource(source,owner,fetcher));
  const data=await response.json();if(!response.ok||!data.ok)return json({error:data.error||'Analysis failed',retryable:data.retryable!==false,providerCode:data.providerCode},response.status);
  if(data.fileResults?.[0]?.status!=='success')return json({error:'Section did not complete',retryable:true},422);
  const next=data.nextChunk;
  if(next!==null&&(!Number.isInteger(next)||next<=chunkOffset||next>128))return json({error:'Invalid section continuation',retryable:false},422);
  const section={suggestions:data.suggestions||{},evidence:(data.evidence||[]).map(e=>({...e,source_index:fileIndex+1})),warnings:data.warnings||[]};
  const draft=mergeDrafts([state.draft||{suggestions:{},evidence:[],warnings:[]},section],internal.FIELDS);
  draft.evidence=draft.evidence.slice(-120);draft.warnings=draft.warnings.slice(-50);
  draft.sources=input.sources.map((s,i)=>({index:i+1,name:String(s.name||'Source').slice(0,90)}));
  const nextIndex=next===null?fileIndex+1:fileIndex;
  const nextState={fileIndex:nextIndex,chunkOffset:next===null?0:next,steps:(state.steps||0)+1,draft};
  return json({ok:true,done:nextIndex>=input.sources.length,state:nextState});
 }catch(error){return json({error:String(error.message||'Worker failed').slice(0,1000),retryable:!/Invalid|size|type|exceeds/.test(error.message)},422);}
}
