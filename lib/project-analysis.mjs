const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function providerError(status,body){
 const message=String(body?.error?.message||'');
 const permanentQuota=status===429&&/per.?day|daily|billing|credit|limit:\s*0|quota.*exhausted|free.?tier.*(exceeded|limit)/i.test(message);
 const invalidKey=status===401||/API_KEY_INVALID|API key not valid|invalid api key/i.test(message+' '+JSON.stringify(body?.error?.details||[]));
 const code=invalidKey?'api_key':status===403?'permission':status===404?'model':permanentQuota||status===402?'quota':status===429?'rate_limit':status===400?'format':status>=500?'provider_unavailable':'api_error';
 const messages={api_key:'Gemini API key is invalid or expired. Update the server key.',permission:'Gemini denied access. Check key restrictions, model permission and billing in AI Studio.',model:'Configured Gemini model is unavailable. Set GEMINI_MODEL to a model enabled for this API key.',quota:'Gemini free-tier quota is exhausted. Wait for the quota to reset or check your limits in Google AI Studio. No paid upgrade is required.',rate_limit:'Gemini is rate limited. Wait before retrying the failed file.',format:'Gemini rejected the document or request format. Re-export the source as PDF or text; check the configured model supports structured output.',provider_unavailable:'Gemini is temporarily unavailable. Retry the failed file later.',api_error:'Gemini request failed. Check server configuration.'};
 return Object.assign(Error(messages[code]),{code,httpStatus:status,providerMessage:message.slice(0,500),retryable:!permanentQuota&&(status===429||[500,502,503,504].includes(status)),fatal:['api_key','permission','model','quota'].includes(code)});
}
export async function callGemini(parts,schema,model,deadline,{fetcher=fetch,wait=sleep}={}){
 for(let attempt=0;attempt<3;attempt++){
  if(deadline-Date.now()<1000)throw Error('Analysis time budget reached. Retry the remaining document sections.');
  let error,delay;
  try{
   const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'x-goog-api-key':process.env.GEMINI_API_KEY,'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',responseJsonSchema:schema,temperature:0.2,maxOutputTokens:6000}}),signal:AbortSignal.timeout(Math.min(20000,Math.max(1,deadline-Date.now()))),cache:'no-store'});
   const data=await response.json().catch(()=>null);
   if(!response.ok){error=providerError(response.status,data);console.warn('[portfolio-ai] Gemini request failed',JSON.stringify({status:response.status,model,code:error.code,reason:error.providerMessage.replace(/AIza[\w-]+/g,'[REDACTED]')}));const detail=data?.error?.details?.find(d=>d.retryDelay)?.retryDelay;const retry=response.headers.get('retry-after');delay=retry?(/^\d+(\.\d+)?$/.test(retry)?Number(retry)*1000:Date.parse(retry)-Date.now()):detail?parseFloat(detail)*1000:undefined;}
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
const numericalTokens=text=>[...String(text).matchAll(/(?<![\w])(?:[$€£₦]\s*)?\d[\d,.]*(?:\s*%|\s*(?:million|billion|bn|k|m))?/gi)].map(m=>{
 const token=m[0].replace(/[,\s]/g,'').toLowerCase();
 const match=token.match(/^([$€£₦]?)(\d+(?:\.\d+)?)(million|billion|bn|m|k)?(%?)$/);
 if(!match)return token;
 const factor={k:1e3,m:1e6,million:1e6,bn:1e9,billion:1e9}[match[3]]||1;
 return match[1]+String(Number((Number(match[2])*factor).toPrecision(12)))+match[4];
});
export function unsupportedNumbers(value,evidence){
 const cited=new Set(numericalTokens(evidence));
 return [...String(value).matchAll(/(?<![\w])(?:[$€£₦]\s*)?\d[\d,.]*(?:\s*%|\s*(?:million|billion|bn|k|m))?/gi)].filter(m=>!cited.has(numericalTokens(m[0])[0])).map(m=>m[0].trim());
}
// Preserve supported prose instead of discarding a whole narrative when one
// uncited number appears. Remove only the sentence/bullet containing that number.
export function removeUnverifiedNumberClaims(value,verified){
 const unsupported=unsupportedNumbers(value,verified);
 if(!unsupported.length)return {text:value,removed:0};
 const pieces=String(value).split(/(?<=[.!?])\s+(?=[A-Z*])|\n(?=\s*[-*]\s)/);
 const retained=pieces.filter(piece=>!unsupportedNumbers(piece,verified).length);
 return {text:retained.join('\n\n').trim(),removed:pieces.length-retained.length};
}
export function groundDraft(draft,chunk){
 draft.warnings.push(...(chunk.warnings||[]));
 draft.warnings.push('A matching quotation confirms the excerpt occurs in the source; review every suggested claim against the original context.');
 const source=canonical(chunk.text||'');
 const visualOnly=Boolean(chunk.data&&!source);
 const reviewed=canonical(chunk.reviewedText||'');
 const evidenceSource=source||reviewed;
 draft.evidence=draft.evidence.filter(e=>e.status!=='not_found'&&e.excerpt.trim()).map(e=>{
  const matched=evidenceSource.includes(canonical(e.excerpt));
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
   const verified=evidence.filter(e=>e.status==='supported').map(e=>e.excerpt).join(' ')+' '+(visualOnly?chunk.reviewedText||'':'');
   if(unsupportedNumbers(draft.suggestions[field],verified).length){
    const cleaned=removeUnverifiedNumberClaims(draft.suggestions[field],verified);
    draft.suggestions[field]=cleaned.text;
    draft.warnings.push(`${field}: ${cleaned.removed} passage(s) containing unverified numerical claims were withheld; supported prose was retained. Review against the original source.`);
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
 if(visualOnly)draft.warnings.push('Image-only source: authorship, methodology, business impact and client claims require independent documentation. Dashboard observations are editable suggestions, not verified outcomes.');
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
