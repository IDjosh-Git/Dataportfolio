const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function providerError(status,body){
 const message=String(body?.error?.message||'');
 const permanentQuota=status===429&&/per.?day|daily|billing|credit|limit:\s*0|quota.*exhausted/i.test(message);
 const invalidKey=status===401||/API_KEY_INVALID|API key not valid|invalid api key/i.test(message+' '+JSON.stringify(body?.error?.details||[]));
 const code=invalidKey?'api_key':status===403?'permission':status===404?'model':permanentQuota||status===402?'quota':status===429?'rate_limit':status===400?'format':status>=500?'provider_unavailable':'api_error';
 const messages={api_key:'Gemini API key is invalid or expired. Update the server key.',permission:'Gemini denied access. Check key restrictions, model permission and billing in AI Studio.',model:'Configured Gemini model is unavailable. Set GEMINI_MODEL to a model enabled for this API key.',quota:'Gemini quota or credits are exhausted. Check billing and daily limits in AI Studio.',rate_limit:'Gemini is rate limited. Wait before retrying the failed file.',format:'Gemini rejected the document or request format. Re-export the source as PDF or text; check the configured model supports structured output.',provider_unavailable:'Gemini is temporarily unavailable. Retry the failed file later.',api_error:'Gemini request failed. Check server configuration.'};
 return Object.assign(Error(messages[code]),{code,retryable:!permanentQuota&&(status===429||[500,502,503,504].includes(status)),fatal:['api_key','permission','model','quota'].includes(code)});
}
export async function callGemini(parts,schema,model,deadline,{fetcher=fetch,wait=sleep}={}){
 for(let attempt=0;attempt<3;attempt++){
  if(deadline-Date.now()<1000)throw Error('Analysis time budget reached. Retry the remaining document sections.');
  let error,delay;
  try{
   const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'x-goog-api-key':process.env.GEMINI_API_KEY,'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',responseJsonSchema:schema,temperature:0.2,maxOutputTokens:6000}}),signal:AbortSignal.timeout(Math.min(20000,Math.max(1,deadline-Date.now()))),cache:'no-store'});
   const data=await response.json().catch(()=>null);
   if(!response.ok){error=providerError(response.status,data);const detail=data?.error?.details?.find(d=>d.retryDelay)?.retryDelay;const retry=response.headers.get('retry-after');delay=retry?(/^\d+(\.\d+)?$/.test(retry)?Number(retry)*1000:Date.parse(retry)-Date.now()):detail?parseFloat(detail)*1000:undefined;}
   else{
    const candidate=data?.candidates?.[0];
    if(data?.promptFeedback?.blockReason||candidate?.finishReason&&candidate.finishReason!=='STOP')throw Object.assign(Error(candidate?.finishReason==='MAX_TOKENS'?'Gemini output was truncated. Retry this section with a shorter response.':'Gemini blocked or could not complete this section. Review the source content.'),{retryable:false});
    const text=candidate?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('')||'';
    try{return JSON.parse(text);}catch{throw Object.assign(Error('Gemini returned malformed structured output. Retry this section.'),{retryable:false});}
   }
  }catch(caught){error=caught.retryable!==undefined?caught:Object.assign(Error(caught.name==='TimeoutError'?'Gemini request timed out. Retry this section.':'Gemini network request failed. Retry this section.'),{retryable:true});}
  if(!error.retryable||attempt===2)throw error;
  delay=Math.max(1000,Number.isFinite(delay)?delay:(1000*2**attempt+Math.random()*250));
  // Never sleep past the request deadline or retry before a long Retry-After.
  if(delay>15000||Date.now()+delay+1000>=deadline)throw error;
  await wait(delay);
 }
}
const canonical=text=>String(text).normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase();
const numericalTokens=text=>[...String(text).matchAll(/(?<![\w])(?:[$€£₦]\s*)?\d[\d,.]*(?:\s*%|\s*(?:k|m|bn|million|billion))?/gi)].map(m=>canonical(m[0]).replace(/[,\s]/g,''));
export function unsupportedNumbers(value,evidence){
 const cited=new Set(numericalTokens(evidence));
 return numericalTokens(value).filter(n=>!cited.has(n));
}
export function groundDraft(draft,chunk){
 draft.warnings.push(...(chunk.warnings||[]));
 draft.warnings.push('A matching quotation confirms the excerpt occurs in the source; review every suggested claim against the original context.');
 const source=canonical(chunk.text||'');
 const visualOnly=Boolean(chunk.data&&!source);
 draft.evidence=draft.evidence.filter(e=>e.status!=='not_found'&&e.excerpt.trim()).map(e=>{
  const matched=source.includes(canonical(e.excerpt));
  return {...e,status:matched?'supported':'inferred'};
 });
 for(const field of Object.keys(draft.suggestions)){
  const evidence=draft.evidence.filter(e=>e.field===field);
  if(!evidence.length){draft.suggestions[field]='';continue;}
  // Text quotations must actually occur in the extracted source. Visual-only
  // content is explicitly marked inferred and cannot create high-risk claims.
  if(!evidence.some(e=>e.status==='supported')&&(!chunk.data||['role','impact','client_name','client_role','client_company','client_quote','project_date','project_url'].includes(field)))draft.suggestions[field]='';
  // A screenshot cannot independently establish workflow, authorship or business results.
  if(visualOnly&&['problem','objectives','role','data_sources','approach','impact','client_name','client_role','client_company','client_quote','project_date','project_url','learnings'].includes(field))draft.suggestions[field]='';
  // All numerical assertions require a matching cited number, not only impact figures.
  // Visual citations are unverified OCR; do not publish numeric assertions from them.
  if(draft.suggestions[field] && ['summary','description','problem','objectives','solution','impact','role','learnings','evidence'].includes(field)){
   const verified=evidence.filter(e=>e.status==='supported').map(e=>e.excerpt).join(' ');
   if(unsupportedNumbers(draft.suggestions[field],verified).length){
    draft.suggestions[field]='';
    draft.warnings.push(`${field}: numerical claims could not be verified against exact source quotations and were withheld.`);
   }
  }
  if(['role','impact'].includes(field)){
   const quotes=canonical(evidence.filter(e=>e.status==='supported').map(e=>e.excerpt).join(' '));
   const numbers=draft.suggestions[field].match(/\d+(?:[.,]\d+)*(?:\s*%)?/g)||[];
   if(numbers.some(n=>!quotes.includes(canonical(n)))){draft.suggestions[field]='';draft.warnings.push(`${field}: an outcome number was absent from its cited evidence and was removed.`);}
  }
  if(field==='client_quote'&&draft.suggestions[field]&&!source.includes(canonical(draft.suggestions[field])))draft.suggestions[field]='';
 }
 draft.evidence=draft.evidence.filter(e=>draft.suggestions[e.field]);
 if(chunk.data)draft.warnings.push('Visual content and OCR are model interpretations. Verify against the original before using them.');
 if(visualOnly)draft.warnings.push('Image-only source: workflow, business impact, objectives and client claims were withheld because the screenshot alone cannot verify them.');
 return draft;
}
export function mergeDrafts(drafts,fields){
 const suggestions={},evidence=[],warnings=[];
 const single=new Set(['title','category','project_date','project_url','client_name','client_role','client_company','client_quote']);
 for(const field of Object.keys(fields)){
  const values=[...new Set(drafts.map(d=>d.suggestions[field]).filter(Boolean))];
  if(single.has(field)&&values.length>1){suggestions[field]='';warnings.push(`Conflicting ${field.replaceAll('_',' ')} values were found. Choose the correct value manually.`);}
  else suggestions[field]=values.join(field==='tools'?', ':'\n\n').slice(0,fields[field]);
  if(values.join('\n\n').length>fields[field])warnings.push(`${field}: combined suggestion exceeds the field limit; review original sources for omitted detail.`);
  if(suggestions[field])for(const d of drafts)for(const e of d.evidence)if(e.field===field&&!evidence.some(x=>JSON.stringify(x)===JSON.stringify(e)))evidence.push(e);
 }
 for(const d of drafts)warnings.push(...d.warnings);
 return {suggestions,evidence,warnings:[...new Set(warnings)]};
}
