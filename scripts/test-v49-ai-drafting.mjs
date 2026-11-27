import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {handleProjectDraft,internal} from '../lib/project-draft.mjs';
const client=fs.readFileSync('public/owner-project-draft.js','utf8');
const owner=fs.readFileSync('public/owner.html','utf8');
const api=fs.readFileSync('lib/project-draft.mjs','utf8');
const png=Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000b49444154789c636000020000050001a5f645400000000049454e44ae426082','hex');
const input={files:[{name:'test-dashboard.png',mime:'image/png',base64:png.toString('base64')}]};
const request=(data=input,token='token')=>new Request('https://portfolio.example/api/project-draft',{method:'POST',headers:{'content-type':'application/json','authorization':`Bearer ${token}`,'origin':'https://portfolio.example'},body:JSON.stringify(data)});
const envKeys=['SUPABASE_URL','SUPABASE_ANON_KEY','STUDIO_OWNER_EMAIL','STUDIO_OWNER_USER_ID','GEMINI_API_KEY'];
function env(){const prev=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));Object.assign(process.env,{SUPABASE_URL:'https://supabase.example',SUPABASE_ANON_KEY:'publishable-test',STUDIO_OWNER_EMAIL:'owner@example.com',GEMINI_API_KEY:'test-gemini'});delete process.env.STUDIO_OWNER_USER_ID;return()=>{for(const [key,value]of Object.entries(prev))if(value===undefined)delete process.env[key];else process.env[key]=value;};}
const user={id:'01-test-owner',email:'owner@example.com',email_confirmed_at:'2026-01-01T00:00:00Z'};
const aiResult={suggestions:{title:'Sample dashboard',category:'dashboard',summary:'A sample dashboard.',impact:'Helped reduce effort by 90%'},evidence:[{field:'title',source_index:1,location:'Screenshot',excerpt:'Sample dashboard',status:'supported'},{field:'category',source_index:1,location:'Screenshot',excerpt:'dashboard',status:'supported'},{field:'summary',source_index:1,location:'Dashboard screenshot',excerpt:'Sales revenue table',status:'supported'},{field:'impact',source_index:9,location:'not real',excerpt:'90%',status:'supported'}],warnings:[]};
const mockFetch=handler=>async(url,options)=>{if(String(url).includes('/auth/v1/user'))return new Response(JSON.stringify(handler?.user||user),{status:handler?.authStatus||200});if(String(url).includes('generativelanguage.googleapis.com'))return new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(handler?.gemini||aiResult)}]}}]}),{status:200});throw new Error('Unexpected external network call '+url);};
test('V49 Studio exposes one optional AI uploader and makes new projects private drafts by default',()=>{
 for(const key of ['aiDraftFiles','aiDraftAnalyze','aiDraftConsent','aiDraftReview','aiDraftApplyEmpty','aiDraftSuggestions'])assert.match(owner,new RegExp('id="'+key+'"'));
 assert.match(owner,/<input id="projectPublished" type="checkbox"\s*\/>/);
 assert.match(owner,/\$\("projectPublished"\)\.checked = false;/);
 assert.match(owner,/owner-project-draft\.js/);
 assert.match(client,/window\.supabaseClient\.auth\.getSession/);
 assert.match(client,/latest\.suggestions/);
 assert.match(client,/confirm\(`Replace your existing/);
 assert.match(client,/\$\('projectPublished'\)\.checked=false/);
 assert.match(client,/\$\('caseField_impact_verified'\)\.checked=false/);
 assert.doesNotMatch(client,/GEMINI_API_KEY|x-goog-api-key|api\.groq\.com/);
 assert.match(fs.readFileSync('styles/manifest.json','utf8'),/portfolio-v49-ai-studio\.css/);
});
test('V49 file validation rejects non-image/PDF, spoofed signatures, oversize inputs',()=>{
 assert.equal(internal.verifyFiles(input.files)[0].name,'Source 1: test-dashboard.png');
 assert.throws(()=>internal.verifyFiles([{name:'text.pdf',mime:'application/pdf',base64:png.toString('base64')}]),/content does not match/);
 assert.throws(()=>internal.verifyFiles([{name:'evil.html',mime:'text/html',base64:png.toString('base64')}]),/use PDF/);
 assert.throws(()=>internal.verifyFiles([]),/Select 1/);
 assert.throws(()=>internal.verifyFiles(Array.from({length:5},()=>input.files[0])),/Select 1/);
});
test('V49 output normalization removes unverifiable source positions and truncates unsupported values',()=>{
 const clean=internal.normalizeModel(aiResult,1);
 assert.equal(clean.suggestions.title,'Sample dashboard');
 assert.equal(clean.suggestions.impact,'Helped reduce effort by 90%');
 assert.equal(clean.evidence.length,3);
 assert.match(clean.warnings[0],/independent confirmation/);
 assert.equal(internal.normalizeModel(aiResult,1,'summary').suggestions.impact,'');
});
test('V49 API refuses anonymous requests, unconfirmed nonowners and missing Gemini keys',async()=>{
 const restore=env(),saved=globalThis.fetch;globalThis.fetch=mockFetch();
 try{
  const anonymous=await handleProjectDraft(request(input,''));assert.equal(anonymous.status,401);
  globalThis.fetch=mockFetch({user:{...user,email:'other@example.com'}});
  assert.equal((await handleProjectDraft(request())).status,403);
  globalThis.fetch=mockFetch();delete process.env.GEMINI_API_KEY;
  assert.equal((await handleProjectDraft(request())).status,503);
 }finally{restore();globalThis.fetch=saved;}
});
test('V49 authenticated report analysis calls Gemini only on server and returns evidence-labelled editable suggestions',async()=>{
 const restore=env(),saved=globalThis.fetch;let called=false;globalThis.fetch=async(url,opts)=>{if(String(url).includes('generativelanguage.googleapis.com')){called=true;const payload=JSON.parse(opts.body);assert.equal(payload.contents[0].parts[2].inlineData.mimeType,'image/png');assert.equal(opts.headers['x-goog-api-key'],'test-gemini');assert.ok(payload.generationConfig.responseJsonSchema);return new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(aiResult)}]}}]}),{status:200});}return new Response(JSON.stringify(user),{status:200});};
 try{const response=await handleProjectDraft(request());assert.equal(response.status,200);const data=await response.json();assert.equal(data.suggestions.title,'Sample dashboard');assert.equal(data.suggestions.category,'dashboard');assert.equal(data.sources[0].name,'test-dashboard.png');assert.equal(data.evidence.length,3);assert.equal('impact_verified' in data.suggestions,false);assert(called);}
 finally{restore();globalThis.fetch=saved;}
});
test('V49 files never reach public Supabase media and there is no API key in frontend',()=>{
 assert.doesNotMatch(api,/portfolio-media|storage\/v1\/object|\.insert\(|\.upsert\(/);
 assert.match(api,/MAX_BODY_BYTES/);
 assert.match(api,/SUPABASE_URL/);
 assert.match(api,/email_confirmed_at/);
 assert.match(api,/sameOrigin\(request\)/);
 assert.match(fs.readFileSync('lib/project-analysis.mjs','utf8'),/responseMimeType:'application\/json'/);
});
