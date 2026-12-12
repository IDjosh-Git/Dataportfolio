import test from 'node:test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {handleProjectDraft,internal} from '../lib/project-draft.mjs';
import {V48_PROJECT_CASE_STUDY_MIGRATION} from '../lib/v48-migration.mjs';
import {V49_PRIVATE_AI_STORAGE_MIGRATION} from '../lib/v49-storage-migration.mjs';

const ownerId='123e4567-e89b-12d3-a456-426614174000';
const fileId='123e4567-e89b-12d3-a456-426614174001';
const path=`${ownerId}/${fileId}/sample.pdf`;
const remote={storageFiles:[{name:'sample.pdf',mime:'application/pdf',path}]};
const origin='https://portfolio.example';
const request=(data=remote,ownerToken='token')=>new Request(origin+'/api/project-draft',{method:'POST',headers:{'content-type':'application/json','origin':origin,'authorization':`Bearer ${ownerToken}`},body:JSON.stringify(data)});
const result={suggestions:{title:'Dashboard report',category:'report'},evidence:[{field:'title',source_index:1,location:'Page 1',excerpt:'Dashboard report',status:'supported'}],warnings:[]};
const prevKeys=['SUPABASE_URL','SUPABASE_ANON_KEY','STUDIO_OWNER_EMAIL','STUDIO_OWNER_USER_ID','GEMINI_API_KEY'];
function env(){const backup=Object.fromEntries(prevKeys.map(k=>[k,process.env[k]]));Object.assign(process.env,{SUPABASE_URL:'https://project.supabase.co',SUPABASE_ANON_KEY:'public-key',STUDIO_OWNER_USER_ID:ownerId,STUDIO_OWNER_EMAIL:'owner@example.com',GEMINI_API_KEY:'mock-key'});return()=>{for(const [key,val] of Object.entries(backup))if(val==null)delete process.env[key];else process.env[key]=val;};}
const authUser={id:ownerId,email:'owner@example.com',email_confirmed_at:'2026-11-01T09:00:00Z'};

test('V49.1 migration contract is available to build without the optional docs directory',()=>{
 assert.match(V48_PROJECT_CASE_STUDY_MIGRATION,/ADD COLUMN IF NOT EXISTS case_study jsonb/);
 const migration=V49_PRIVATE_AI_STORAGE_MIGRATION;
 const optionalDoc='docs/migrations/portfolio-v49-private-ai-inputs.sql';
 if(fs.existsSync(optionalDoc))assert.equal(fs.readFileSync(optionalDoc,'utf8'),migration);
 assert.match(migration,/portfolio-ai-private/);
 assert.match(migration,/public=false/);
 assert.match(migration,/owner_id=.*auth.uid\(\)/);
 assert.doesNotMatch(migration,/DROP TABLE|DROP COLUMN|TRUNCATE/);
});
test('V49.1 rejects forged storage paths and caps remote file sizes',()=>{
 assert(internal.remotePathOK(path,ownerId));
 for(const bad of ['../../portfolio-media/private.pdf',`${ownerId}/${fileId}/../../other.pdf`,`${ownerId}/${fileId}/bad.html`,`not-my-id/${fileId}/sample.pdf`, `${ownerId}/${fileId}/no-extension`])assert.equal(internal.remotePathOK(bad,ownerId),false);
 assert.equal(internal.MAX_REMOTE_FILE_BYTES,15_000_000);
 assert.equal(internal.MAX_REMOTE_COMBINED_BYTES,40_000_000);
});
test('V49.1 downloads private bytes for extraction before sending Gemini, checks actual Supabase metadata, and deletes temp files',async()=>{
 const restore=env(),original=globalThis.fetch,seen=[];
 const pdf=await PDFDocument.create();const page=pdf.addPage();page.drawText('Dashboard report',{font:await pdf.embedFont(StandardFonts.Helvetica)});const bytes=Buffer.from(await pdf.save());
 globalThis.fetch=async(url,opts={})=>{
  const u=String(url);seen.push({url:u,method:opts.method||'GET'});
  if(u.endsWith('/auth/v1/user'))return Response.json(authUser);
  if(u.includes('/object/info/authenticated/'))return Response.json({metadata:{size:bytes.length,mimetype:'application/pdf'}});
  if(u.includes('/object/authenticated/portfolio-ai-private/'))return new Response(bytes);
  if(u.includes('/object/portfolio-ai-private/'))return new Response(null,{status:204});
  if(u.includes('generativelanguage.googleapis.com')){
   const payload=JSON.parse(opts.body);
   const part=payload.contents[0].parts.find(p=>p.inlineData);
   assert.equal(part.inlineData.mimeType,'application/pdf');
   assert(!opts.body.includes('fileUri'));
   assert(payload.contents[0].parts.some(p=>p.text?.includes('Dashboard report')));
   return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
  }
  throw Error('Unexpected request '+u);
 };
 try{
  const response=await handleProjectDraft(request());
  assert.equal(response.status,200,await response.clone().text());
  const body=await response.json();
  assert.equal(body.suggestions.title,'Dashboard report');
  assert.equal(body.sources[0].name,'sample.pdf');
  assert(!JSON.stringify(body).includes('fake-signed-token'));
  assert(seen.some(x=>x.method==='DELETE'));
 }finally{restore();globalThis.fetch=original;}
});
test('V49.1 refuses large files beyond limit before calling Gemini',async()=>{
 const restore=env(),original=globalThis.fetch;let geminiCount=0;
 globalThis.fetch=async(url)=>{
  const u=String(url);
  if(u.endsWith('/auth/v1/user'))return Response.json(authUser);
  if(u.includes('/object/info/authenticated/'))return Response.json({metadata:{size:16_000_000,mimetype:'application/pdf'}});
  if(u.includes('generativelanguage.googleapis.com'))geminiCount++;
  throw Error('Unexpected request '+u);
 };
 try{const r=await handleProjectDraft(request());assert.equal(r.status,422);assert.equal(geminiCount,0);assert.match((await r.json()).error,/15 MB/);}finally{restore();globalThis.fetch=original;}
});
test('V49.1 client transfers large files using private storage, never via oversized Vercel JSON body',()=>{
 const client=fs.readFileSync('public/owner-project-draft.js','utf8');
 assert.match(client,/storage\.upload\(path,file/);
 assert.match(client,/const path=`\$\{userId\}\/\$\{crypto\.randomUUID\(\)\}/);
 assert.match(client,/storageFiles/);
 assert.match(client,/clearPrivateUploads\(paths\)/);
 assert.match(client,/2_650_000/);
 assert.match(client,/15_000_000/);
});
