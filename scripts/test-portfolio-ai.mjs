import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handleChat } from '../lib/portfolio-chat.mjs';
import vercelHandler from '../api/portfolio-chat.mjs';

const original = globalThis.fetch;
const previous = process.env.GROQ_API_KEY;
const oldPaidKey = process.env.OPENAI_API_KEY;
const post = (message, options={}) => new Request('https://idjoshportfolio.vercel.app/api/portfolio-chat', {
 method:'POST', headers:{'content-type':'application/json','x-forwarded-for':options.ip||'198.51.100.10',...(options.headers||{})},
 body:options.raw||JSON.stringify({message,history:options.history||[]})
});
const json = async r => ({status:r.status,data:await r.json()});
const prof = {name:'Idowu Joshua',professional_title:'Data Analyst and Power BI Developer',skills:['Power BI'],about_services:['Dashboard design'],email:'published@example.com',certification:''};
const project = {id:'12345678-1234-1234-1234-123456789abc',cover_path:'covers/sales.webp',title:'Verified Sales Dashboard',summary:'YTD sales analysis',category:'dashboard',tools:['Power BI','DAX']};
const records = {profiles:0,projects:0,groq:0,paidCalls:0,payload:null};
function stubAI(answer='The public project is Verified Sales Dashboard.') {
 records.profiles=records.projects=records.groq=records.paidCalls=0;records.payload=null;
 globalThis.fetch=async (url,opts={})=>{
  if(String(url).includes('portfolio_profile')){records.profiles++;return Response.json([prof]);}
  if(String(url).includes('portfolio_projects')){records.projects++;return Response.json([project]);}
  if(String(url).includes('api.openai.com')) { records.paidCalls++; throw Error('Paid provider must never be called'); }
  if(String(url).includes('api.groq.com')){
   records.groq++;records.payload=JSON.parse(opts.body);
   assert.equal(opts.headers.authorization,'Bearer MOCK_TEST_KEY');
   return Response.json({choices:[{message:{role:'assistant',content:answer}}]});
  }
  throw Error('Unexpected URL: '+url);
 };
}

test('GET announces configuration without revealing credentials',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';
 const response=await json(await vercelHandler.fetch(new Request('https://idjoshportfolio.vercel.app/api/portfolio-chat')));
 assert.equal(response.status,200);assert.equal(response.data.aiEnabled,true);
 assert.ok(!JSON.stringify(response.data).includes('MOCK_TEST_KEY'));
});
test('existing server endpoint forwards grounded, stateless question and no sensitive headers',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 const response=await json(await handleChat(post('Which project demonstrates sales?',{ip:'198.51.100.21'})));
 assert.equal(response.status,200);assert.equal(response.data.mode,'ai');assert.equal(response.data.portfolioUpdated,true);
 assert.match(response.data.answer,/Verified Sales Dashboard/);
 assert.equal(response.data.projects[0].id,project.id);
 assert.match(response.data.projects[0].thumbnail,/\/covers\/sales\.webp$/);
 assert.match(records.payload.messages[0].content,/Verified Sales Dashboard/);
 assert.match(records.payload.messages[0].content,/Power BI/);
 assert.ok(!records.payload.messages[0].content.includes('MY_PRIVATE_KEY'));
 assert.equal(records.payload.model,'openai/gpt-oss-20b');
 assert.equal(records.payload.max_completion_tokens,700);
 assert.equal(records.payload.reasoning_effort,'low');
 assert.equal(records.payload.include_reasoning,false);
 assert.equal(records.payload.messages[0].role,'system');
 assert.equal(records.payload.messages.at(-1).content,'Which project demonstrates sales?');
 assert.equal(records.groq,1);
});
test('unsupported personal claims are instructed to use only verified public facts',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI("I can't verify that detail from the published portfolio. Please contact Idowu.");
 const r=await json(await handleChat(post('Has he won ten international awards?',{ip:'198.51.100.22'})));
 assert.equal(r.status,200);assert.match(r.data.answer,/can't verify/);
 assert.match(records.payload.messages[0].content,/Never present suggested techniques/);
});
test('missing key disables AI with safe fallback response',async()=>{
 delete process.env.GROQ_API_KEY;
 const r=await json(await handleChat(post('Is live AI available?',{ip:'198.51.100.23'})));
 assert.equal(r.status,503);assert.equal(r.data.code,'not_configured');
});
test('blank and overlong questions are rejected before provider call',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 let r=await json(await handleChat(post(' ',{ip:'198.51.100.24'})));assert.equal(r.data.code,'empty_question');
 r=await json(await handleChat(post('x'.repeat(801),{ip:'198.51.100.25'})));assert.equal(r.data.code,'too_long');
 assert.equal(records.groq,0);
});
test('enforces body size and content type, including no Content-Length',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 let r=await json(await handleChat(post('x'.repeat(13_000),{ip:'198.51.100.26'})));
 assert.equal(r.status,413);
 r=await json(await handleChat(new Request('https://idjoshportfolio.vercel.app/api/portfolio-chat',{method:'POST',body:'hello'})));
 assert.equal(r.status,415);
 assert.equal(records.groq,0);
});
test('origin protection rejects cross-site browser requests',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 const r=await json(await handleChat(post('Explain DAX',{ip:'198.51.100.27',headers:{origin:'https://attacker.example'}})));
 assert.equal(r.status,403);assert.equal(records.groq,0);
});
test('provider outage and provider throttling produce recoverable errors',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 const previousFetch=globalThis.fetch;
 globalThis.fetch=async(url,opts)=> String(url).includes('api.groq.com')?new Response('unavailable',{status:502}):previousFetch(url,opts);
 let r=await json(await handleChat(post('Help me understand Power BI',{ip:'198.51.100.28'})));
 assert.equal(r.status,502);assert.equal(r.data.code,'provider_unavailable');
 globalThis.fetch=async(url,opts)=> String(url).includes('api.groq.com')?new Response('busy',{status:429}):previousFetch(url,opts);
 r=await json(await handleChat(post('Help me understand Power BI',{ip:'198.51.100.29'})));
 assert.equal(r.status,429);assert.equal(r.data.code,'free_quota_exhausted');
 assert.match(r.data.error,/free AI usage limit/i);
});
test('provider AbortError yields explicit timeout response',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 const previousFetch=globalThis.fetch;
 globalThis.fetch=async(url,opts)=> {
  if(String(url).includes('api.groq.com'))throw Object.assign(new Error('aborted'),{name:'AbortError'});
  return previousFetch(url,opts);
 };
 const r=await json(await handleChat(post('Tell me about analytics',{ip:'198.51.100.30'})));
 assert.equal(r.status,504);assert.equal(r.data.code,'timeout');
});
test('provider context outage is transparent and keeps site useful',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI('I cannot verify the latest project list; open Projects.');
 const previousFetch=globalThis.fetch;
 globalThis.fetch=async(url,opts)=> String(url).includes('supabase.co')?new Response('offline',{status:503}):previousFetch(url,opts);
 const r=await json(await handleChat(post('What projects are published?',{ip:'198.51.100.31'})));
 assert.equal(r.status,200);assert.equal(r.data.portfolioUpdated,false);
 assert.match(records.payload.messages[0].content,/temporarily unavailable/);
});
test('per-instance requests are throttled with Retry-After; IP is not sent to provider',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 let response;
 for(let i=0;i<21;i++)response=await handleChat(post('Help with data modelling',{ip:'198.51.100.32'}));
 assert.equal(response.status,429);assert.ok(Number(response.headers.get('retry-after'))>0);
 assert.ok(!JSON.stringify(records.payload).includes('198.51.100.32'));
});
test('public browser assets do not embed server secrets',()=>{
 for(const filename of ['portfolio-chat.js','portfolio-ai-api.js','portfolio-qa.js']){
  const content=readFileSync(new URL('../public/'+filename,import.meta.url),'utf8');
  assert.ok(!content.includes('MOCK_TEST_KEY'));
  assert.ok(!/process\.env\.(?:OPENAI_API_KEY|OPENAI_MODEL|GROQ_API_KEY)/.test(content));
 }
});

test('a legacy paid OpenAI key never enables or triggers a paid fallback',async()=>{
 delete process.env.GROQ_API_KEY;
 process.env.OPENAI_API_KEY='PAID_KEY_MUST_NOT_BE_USED';
 stubAI();
 const status=await json(await handleChat(new Request('https://idjoshportfolio.vercel.app/api/portfolio-chat')));
 assert.equal(status.data.aiEnabled,false);
 const result=await json(await handleChat(post('What does Idowu do?',{ip:'198.51.100.70'})));
 assert.equal(result.status,503);assert.equal(result.data.code,'not_configured');
 assert.equal(records.groq,0);assert.equal(records.paidCalls,0);
});
test('only the documented free model is used even if GROQ_MODEL is set to paid',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY'; process.env.GROQ_MODEL='paid-model-override'; stubAI();
 const result=await json(await handleChat(post('Which projects are published?',{ip:'198.51.100.71'})));
 assert.equal(result.status,200);assert.equal(records.payload.model,'openai/gpt-oss-20b');
 delete process.env.GROQ_MODEL;
});
test('provider unavailable for free-tier account is explicit, no paid fallback',async()=>{
 process.env.GROQ_API_KEY='MOCK_TEST_KEY';stubAI();
 const old=globalThis.fetch;
 globalThis.fetch=async(url,opts)=>String(url).includes('api.groq.com')?new Response('access denied',{status:403}):old(url,opts);
 const result=await json(await handleChat(post('Can you explain your dashboards?',{ip:'198.51.100.72'})));
 assert.equal(result.status,503);assert.equal(result.data.code,'free_tier_unavailable');
 assert.match(result.data.error,/will not switch to a paid API/);
});
test.after(()=>{globalThis.fetch=original; if(previous===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=previous; if(oldPaidKey===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=oldPaidKey;});
