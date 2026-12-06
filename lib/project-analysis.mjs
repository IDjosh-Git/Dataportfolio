import narrativeFormat from '../public/project-narrative-format.js';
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
// Visual-first grounding: a dashboard PDF is evidence even when it has no
// selectable text. Distinguish visual observations from independently verified
// facts; never discard the entire narrative because OCR cannot quote it.
export function groundDraft(draft,chunk){
 draft.warnings.push(...(chunk.warnings||[]));
 const source=canonical(chunk.text||'');
 const reviewed=canonical(chunk.reviewedText||'');
 const visual=Boolean(chunk.data);
 const highRisk=new Set(['role','impact','client_name','client_role','client_company','client_quote','project_date','project_url']);
 const visualSafe=new Set(['title','category','summary','description','tools','problem','objectives','data_sources','approach','solution','evidence','limitations','learnings']);
 draft.evidence=draft.evidence.filter(e=>e.excerpt?.trim()&&e.status!=='not_found').map(e=>{
  const quote=canonical(e.excerpt);
  const matched=Boolean(quote&&(source.includes(quote)||reviewed.includes(quote)));
  return {...e,status:matched?'supported':'inferred'};
 });
 for(const field of Object.keys(draft.suggestions)){
  if(!draft.suggestions[field])continue;
  const entries=draft.evidence.filter(e=>e.field===field);
  if(highRisk.has(field)&&!entries.some(e=>e.status==='supported')){
   draft.suggestions[field]='';
   draft.warnings.push(`${field}: requires independently documented evidence; visual interpretation alone is insufficient.`);
   continue;
  }
  if(!visual&&!entries.some(e=>e.status==='supported')){
   draft.suggestions[field]='';
   draft.warnings.push(`${field}: source text does not support this suggestion; add documented context.`);
   continue;
  }
  if(!entries.length){
   if(!visual||!visualSafe.has(field)){draft.suggestions[field]='';continue;}
   // The model may describe a visible dashboard even if it cannot reliably
   // transcribe an exact quotation. Mark the suggestion as inferred.
   draft.evidence.push({field,source_index:1,location:chunk.location||'Visual document',excerpt:'Visual interpretation of uploaded dashboard; verify in original',status:'inferred'});
  }
  const verified=draft.evidence.filter(e=>e.field===field&&e.status==='supported').map(e=>e.excerpt).join(' ')+' '+(chunk.reviewedText||'');
  if(unsupportedNumbers(draft.suggestions[field],verified).length){
   const cleaned=removeUnverifiedNumberClaims(draft.suggestions[field],verified);
   draft.suggestions[field]=cleaned.text;
   draft.warnings.push(`${field}: ${cleaned.removed} passage(s) containing unverified numerical claims withheld. Other narrative retained for review.`);
  }
  if(field==='client_quote'&&draft.suggestions[field]&&!source.includes(canonical(draft.suggestions[field])))draft.suggestions[field]='';
 }
 draft.evidence=draft.evidence.filter(e=>draft.suggestions[e.field]);
 if(visual)draft.warnings.push('Visual-first analysis: dashboard descriptions and inferred objectives are suggestions, not independently verified business facts. Review each against the original.');
 return draft;
}
export function mergeDrafts(drafts,fields){
 const suggestions={},evidence=[],warnings=[];
 const single=new Set(['title','category','project_date','project_url','client_name','client_role','client_company','client_quote']);
 for(const field of Object.keys(fields)){
  const values=[...new Set(drafts.map(d=>d.suggestions[field]).filter(Boolean))];
  if(single.has(field)&&values.length>1){suggestions[field]='';warnings.push(`Conflicting ${field.replaceAll('_',' ')} values were found. Choose the correct value manually.`);}
  else {const joined=values.join(field==='tools'?', ':'\n\n');suggestions[field]=(field==='description'?narrativeFormat.toPlainText(joined):joined).slice(0,fields[field]);}
  if(values.join('\n\n').length>fields[field])warnings.push(`${field}: combined suggestion exceeds the field limit; review original sources for omitted detail.`);
  if(suggestions[field])for(const d of drafts)for(const e of d.evidence)if(e.field===field&&!evidence.some(x=>JSON.stringify(x)===JSON.stringify(e)))evidence.push(e);
 }
 for(const d of drafts)warnings.push(...d.warnings);
 return {suggestions,evidence,warnings:[...new Set(warnings)]};
}
