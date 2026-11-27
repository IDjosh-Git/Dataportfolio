import test from 'node:test';
import assert from 'node:assert/strict';
import {handleProjectWorker,validateWorkerSource} from '../lib/project-worker.mjs';
const owner='06657d27-e92c-4cca-bb32-488d8271dcfe',base='https://hotysnqorkqbiconjskl.supabase.co',secret='test-only-worker-secret-123456789012345678901234';
const path=owner+'/11111111-1111-4111-8111-111111111111/evidence.txt';
const source={path,size:8,mime:'text/plain',name:'evidence.txt',signedUrl:base+'/storage/v1/object/sign/portfolio-ai-private/'+path+'?token=test'};
Object.assign(process.env,{PORTFOLIO_WORKER_SECRET:secret,STUDIO_OWNER_USER_ID:owner,SUPABASE_URL:base});
const request=(body,key=secret)=>new Request('https://portfolio.vercel.app/api/project-worker',{method:'POST',headers:{'x-portfolio-worker':key},body:JSON.stringify(body)});
const body=(state={})=>({owner_id:owner,input:{sources:[source]},state});
test('worker rejects unauthenticated requests before analysis',async()=>{
 let called=false;const response=await handleProjectWorker(request(body(),'bad'),{analyze:()=>{called=true}});assert.equal(response.status,401);assert.equal(called,false);
});
test('signed sources cannot escape the private owner bucket or Supabase origin',()=>{
 assert.equal(validateWorkerSource(source,owner,base).origin,base);
 for(const change of [{signedUrl:'https://evil.example/file?token=x'},{path:path.replace(owner,'other')},{size:15000001},{signedUrl:source.signedUrl.replace('/sign/','/public/')}])assert.throws(()=>validateWorkerSource({...source,...change},owner,base));
});
test('worker downloads a bounded source and checkpoints one successful section',async()=>{
 const response=await handleProjectWorker(request(body()),{fetcher:async()=>new Response('evidence'),analyze:async(req,id,load)=>{
  assert.equal(id,owner);const input=await req.json();assert.equal(input.chunkOffset,0);assert.equal(input.incremental,true);assert.equal((await load())[0].data,Buffer.from('evidence').toString('base64'));
  return Response.json({ok:true,nextChunk:1,fileResults:[{status:'success'}],suggestions:{summary:'First'},evidence:[],warnings:[]});
 }});const result=await response.json();assert.equal(result.ok,true);assert.equal(result.done,false);assert.equal(result.state.chunkOffset,1);assert.equal(result.state.steps,1);
});
test('worker resumes the saved cursor and merges prior results on completion',async()=>{
 const state={fileIndex:0,chunkOffset:1,steps:1,draft:{suggestions:{summary:'First'},evidence:[],warnings:[]}};
 const response=await handleProjectWorker(request(body(state)),{analyze:async req=>{assert.equal((await req.json()).chunkOffset,1);return Response.json({ok:true,nextChunk:null,fileResults:[{status:'success'}],suggestions:{summary:'Second'},evidence:[],warnings:[]});}});
 const result=await response.json();assert.equal(result.done,true);assert.equal(result.state.steps,2);assert.match(result.state.draft.suggestions.summary,/First\n\nSecond/);
});
test('failed sections do not advance progress and permanent provider errors stay permanent',async()=>{
 const response=await handleProjectWorker(request(body()),{analyze:async()=>Response.json({ok:false,error:'Provider unavailable',retryable:false},{status:422})});const result=await response.json();assert.equal(result.retryable,false);assert.equal(result.state,undefined);
});
test('worker refuses loops and file type or size mismatches',async()=>{
 const loop=await handleProjectWorker(request(body()),{analyze:async()=>Response.json({ok:true,nextChunk:0,fileResults:[{status:'success'}]})});assert.equal(loop.status,422);assert.equal((await loop.json()).retryable,false);
 const mismatch=await handleProjectWorker(request(body()),{fetcher:async()=>new Response('short'),analyze:async(req,id,load)=>{await load();}});assert.equal(mismatch.status,422);assert.equal((await mismatch.json()).retryable,false);
});
