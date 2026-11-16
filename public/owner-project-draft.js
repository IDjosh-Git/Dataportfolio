/* Portfolio Studio V49 — private, owner-reviewed AI project drafting. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const keys=['title','category','summary','description','tools','project_date','problem','objectives','role','data_sources','approach','solution','impact','evidence','limitations','learnings','project_url','client_name','client_role','client_company','client_quote'];
 const ids={title:'projectTitle',category:'projectCategory',summary:'projectSummary',description:'projectDescription',tools:'projectTools',project_date:'projectDate',project_url:'projectUrl',client_name:'projectClientName',client_role:'projectClientRole',client_company:'projectClientCompany',client_quote:'projectClientQuote'};
 const labels={title:'Project title',category:'Category',summary:'Short summary',description:'Detailed description',tools:'Tools used',project_date:'Project month',problem:'Business problem',objectives:'Objectives',role:'Your contribution',data_sources:'Data and provenance',approach:'Approach',solution:'Solution',impact:'Results and impact',evidence:'Supporting evidence',limitations:'Limitations',learnings:'Key learnings',project_url:'Project link',client_name:'Client name',client_role:'Client role',client_company:'Client company',client_quote:'Client testimonial (verbatim only)'};
 const groups=[['overview','Project Overview',['title','category','summary','project_date','description','problem','objectives']],['execution','Execution',['tools','role','data_sources','approach','solution']],['results','Results & Impact',['impact','evidence','limitations','learnings']],['media','Media & Links',['project_url']],['feedback','Client Feedback',['client_name','client_role','client_company','client_quote']]];
 let latest=null,busy=false,controller=null,run=0,reviewedText=null;
 const rejected=new Set();
 const cache=new Map();
 const mimeByExt={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",csv:"text/csv",txt:"text/plain",md:"text/markdown"};
 const fileMime=f=>mimeByExt[f.name.split(".").pop().toLowerCase()]||f.type;
 const PRIVATE_BUCKET='portfolio-ai-private';
 const MAX_REMOTE_FILE_BYTES=15_000_000;
 const MAX_REMOTE_COMBINED_BYTES=40_000_000;
 const status=(value,kind='info')=>{const el=$('aiDraftStatus');if(el){el.textContent=value;el.dataset.state=kind;}};
 const inputFor=key=>$(ids[key]||`caseField_${key}`);
 const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
 const readAsBase64=async file=>{
  const bytes=new Uint8Array(await file.arrayBuffer());let string='';const chunk=16384;
  for(let pos=0;pos<bytes.length;pos+=chunk)string+=String.fromCharCode(...bytes.subarray(pos,pos+chunk));
  return btoa(string);
 };
 async function optimizeImage(file){
  if(file.size<=380_000||!file.type.startsWith('image/'))return file;
  try{
   const bmp=await createImageBitmap(file);const scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
   const canvas=document.createElement('canvas');canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);
   const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.84));
   if(blob&&blob.size<file.size)return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'});
  }catch{}
  return file;
 }
 async function prepareFiles(chosen){
  if(!chosen.length||chosen.length>4)throw new Error('Select 1–4 PDFs or screenshots.');
  if(chosen.some(f=>!Object.values(mimeByExt).includes(fileMime(f))))throw new Error('Use PDF, DOCX, XLSX, CSV, TXT, Markdown, PNG, JPEG or WebP. Convert legacy DOC/XLS first.');
  chosen=chosen.map(f=>new File([f],f.name,{type:fileMime(f)}));
  const prepared=await Promise.all(chosen.map(optimizeImage));
  if(prepared.some(f=>f.size>MAX_REMOTE_FILE_BYTES)||prepared.reduce((a,f)=>a+f.size,0)>MAX_REMOTE_COMBINED_BYTES)throw new Error('AI supports files up to 15 MB each and 40 MB combined after optional image optimisation.');
  if(prepared.every(f=>f.size<=2_600_000)&&prepared.reduce((a,f)=>a+f.size,0)<=2_650_000){
   return {files:await Promise.all(prepared.map(async f=>({name:f.name,mime:f.type,base64:await readAsBase64(f)}))),paths:[]};
  }
  // Large documents go directly from browser to a PRIVATE owner-scoped Supabase bucket.
  // The serverless analysis request contains short paths, not base64 file bodies.
  const session=await window.supabaseClient.auth.getSession();
  const userId=session.data?.session?.user?.id;
  if(!userId)throw new Error('Sign in to Portfolio Studio before uploading private source files.');
  const storage=window.supabaseClient.storage.from(PRIVATE_BUCKET);
  const paths=[];const storageFiles=[];
  try {
   for(let i=0;i<prepared.length;i++){
    const file=prepared[i];
    const basename=file.name.replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9_.-]/g,'_').slice(0,50)||'source';
    const ext=Object.keys(mimeByExt).find(ext=>mimeByExt[ext]===file.type);
    const path=`${userId}/${crypto.randomUUID()}/${basename}.${ext}`;
    status(`Uploading source ${i+1} of ${prepared.length} to private storage…`);
    const {error}=await storage.upload(path,file,{contentType:file.type,upsert:false,cacheControl:'0'});
    if(error)throw new Error(`Private upload failed: ${error.message}. Run the V49.1 Supabase Storage migration first.`);
    paths.push(path);
    storageFiles.push({path,mime:file.type,name:file.name});
   }
   return {storageFiles,paths};
  }catch(error){if(paths.length)await storage.remove(paths).catch(()=>{});throw error;}
 }
 async function clearPrivateUploads(paths){
  if(!paths?.length)return;
  try{const {error}=await window.supabaseClient.storage.from(PRIVATE_BUCKET).remove(paths);if(error)return 'Temporary source cleanup did not complete. Remove the remaining files from the private portfolio-ai-private bucket.';}
  catch{return 'Temporary source cleanup could not be completed. Check the private portfolio-ai-private bucket.';}
 }
 function markReviewedInput(target){target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));}
 function useField(field,replace=false){
  if(busy)return;
  if(!latest?.suggestions||!keys.includes(field))return;
  const target=inputFor(field);if(!target)return;
  const value=latest.suggestions[field]||'';if(!value)return;
  rejected.delete(field);
  if(target.value.trim()&&target.value.trim()!==value&&!replace){
   status(`${labels[field]} already contains manual content; choose Use suggestion and confirm replacement if you want to overwrite it.`,'warn');return;
  }
  if(target.value.trim()&&target.value.trim()!==value&&replace&&!confirm(`Replace your existing ${labels[field].toLowerCase()} with the AI suggestion?`))return;
  target.value=value;
  if(field==='impact'){$('caseField_impact_verified').checked=false;markReviewedInput($('caseField_impact_verified'));}
  for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
  if($('projectPublished')?.checked){$('projectPublished').checked=false;markReviewedInput($('projectPublished'));status('Suggestion applied. Publication was switched to Draft. Reconfirm publication only after checking every claim.','warn');}
  else status(`${labels[field]} added to the editable form. Review before saving.`,'success');
  markReviewedInput(target);
  // An accepted suggestion is no longer pending review. Keep other cards intact.
  delete latest.suggestions[field];
  for(const data of cache.values())for(const item of [data,...Object.values(data._sections||{})]){delete item.suggestions[field];item.evidence=(item.evidence||[]).filter(e=>e.field!==field);}
  latest.evidence=(latest.evidence||[]).filter(x=>x.field!==field);
  showSuggestions();
  inputFor(field)?.focus();
 }
 function showSuggestions(){
  const list=$('aiDraftSuggestions');list.replaceChildren();
  const suggestions=latest?.suggestions||{};
  let available=0;
  for(const [groupKey,groupLabel,fields] of groups){
   const pending=fields.filter(field=>String(suggestions[field]||'').trim());if(!pending.length)continue;
   const group=el('details','ai-draft-group');group.open=true;group.dataset.section=groupKey;
   group.append(el('summary','',`${groupLabel} · ${pending.length} pending`));list.append(group);
  for(const field of pending){
   const value=String(suggestions[field]||'').trim();if(!value)continue;available++;
   const citations=(latest.evidence||[]).filter(x=>x.field===field);
   const item=el('article','ai-draft-field');const top=el('div','ai-draft-field-top');
   top.append(el('strong','',labels[field]));const actions=el('div','ai-draft-field-actions');
   const use=el('button','btn btn-secondary','Use suggestion');use.type='button';use.addEventListener('click',()=>useField(field,true));actions.append(use);
   const reject=el('button','btn btn-secondary','Reject');reject.type='button';reject.addEventListener('click',()=>{rejected.add(field);delete latest.suggestions[field];showSuggestions();status(`${labels[field]} suggestion rejected. Your form remains unchanged.`,'info');});actions.append(reject);
   const regen=el('button','ai-draft-regenerate','Regenerate');regen.type='button';regen.title=`Regenerate only ${labels[field]}`;regen.addEventListener('click',()=>analyze(field));actions.append(regen);
   top.append(actions);item.append(top);
   const editor=el('textarea','ai-draft-suggestion-editor');editor.value=value;editor.rows=['description','solution','approach','impact','problem'].includes(field)?8:4;editor.setAttribute('aria-label',`Edit AI suggestion for ${labels[field]}`);
   editor.addEventListener('input',()=>{latest.suggestions[field]=editor.value;});
   item.append(editor);
   if(citations.length){const sources=el('details','ai-draft-field-sources');sources.append(el('summary','','Source evidence'));for(const c of citations){
    const statusName=c.status==='supported'?'Source indicated':c.status==='inferred'?'Inferred—verify':'Not found';
    const src=latest.sources?.find(s=>s.index===c.source_index)?.name||`Source ${c.source_index}`;
    sources.append(el('p','',`${statusName} · ${src}${c.location?' · '+c.location:''}${c.excerpt?' — “'+c.excerpt+'”':''}`));
   }item.append(sources);}else item.append(el('p','ai-draft-no-source','No specific source reference provided. Check the original file.'));
   group.append(item);
  }
  }
  $('aiDraftReviewHeading').textContent=`Review suggestions · ${available} pending`;
  $('aiDraftApplyEmpty').disabled=!available||busy;
  if(!available)list.append(el('p','muted-note','No pending suggestions. Accepted suggestions are in the editable form. Fields without source support need your input.'));
  if(latest){
   const missing=keys.filter(field=>!String(suggestions[field]||'').trim()&&!String(inputFor(field)?.value||'').trim());
   if(missing.length){const details=el('details','ai-draft-group');details.append(el('summary','',`Needs your input · ${missing.length} fields`));
    details.append(el('p','muted-note','AI did not find sufficient verified evidence for these fields. You can enter them manually or regenerate one field. No facts will be invented.'));
    for(const field of missing){const row=el('div','ai-draft-field');row.append(el('strong','',labels[field]));row.append(el('span','muted-note',rejected.has(field)?' · Suggestion rejected':' · Not supported by uploaded evidence'));
     const regen=el('button','ai-draft-regenerate','Try AI again');regen.type='button';regen.disabled=busy;regen.addEventListener('click',()=>{rejected.delete(field);analyze(field);});row.append(regen);details.append(row);}
    list.append(details);
   }
  }
  if(latest&&!['summary','description','solution'].every(f=>String(inputFor(f)?.value||latest.suggestions?.[f]||'').trim())){const missing=['summary','description','solution'].filter(f=>!String(inputFor(f)?.value||latest.suggestions?.[f]||'').trim());const note=el('p','ai-draft-no-source',`Narrative still missing: ${missing.map(f=>labels[f]).join(', ')}. Use Regenerate narrative below to request each missing field.`);list.append(note);const retry=el('button','btn btn-secondary','Regenerate missing narrative');retry.type='button';retry.disabled=busy;retry.addEventListener('click',()=>regenerateNarrative());list.append(retry);}
  const warnings=$('aiDraftWarnings');warnings.replaceChildren();for(const warning of latest.warnings||[])warnings.append(el('li','',warning));
  warnings.hidden=!warnings.children.length;
  $('aiDraftReview').hidden=false;
 }
 function combine(results){
  const suggestions={},evidence=[],warnings=[];
  const single=['title','category','project_date','project_url','client_name','client_role','client_company','client_quote'];
  for(const key of keys){
   const values=[...new Set(results.map(d=>d.suggestions?.[key]).filter(Boolean))];
   if(single.includes(key)&&values.length>1){suggestions[key]='';warnings.push(`Conflicting ${labels[key]} values found; choose manually.`);}
   else {const limit=inputFor(key)?.maxLength||30000;const joined=values.join(key==='tools'?', ':'\n\n');suggestions[key]=joined.slice(0,limit>0?limit:30000);if(joined.length>suggestions[key].length)warnings.push(`${labels[key]} exceeds its field limit; review the source for omitted detail.`);}
  }
  for(const data of results){evidence.push(...(data.evidence||[]).filter(e=>suggestions[e.field]));warnings.push(...(data.warnings||[]));}
  return {suggestions,evidence,warnings:[...new Set(warnings)],sources:results.flatMap(d=>d.sources||[])};
 }
 async function preview(){
  if(busy)return;
  if(!$('aiDraftConsent').checked){status('Confirm Gemini processing consent first.','error');return;}
  const chosen=Array.from($('aiDraftFiles').files||[]);
  if(chosen.length!==1){status('For source verification, select one file at a time.','warn');return;}
  busy=true;const button=$('aiDraftAnalyze');button.disabled=true;
  let paths=[];
  try{
   status('Extracting text for your review…');
   const input=await prepareFiles(chosen);paths=input.paths;
   const session=await window.supabaseClient.auth.getSession();const token=session.data?.session?.access_token;
   if(!token)throw Error('Sign in again.');
   const response=await fetch('/api/project-draft',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({...('files' in input?{files:input.files}:{storageFiles:input.storageFiles}),mode:'preview'}),cache:'no-store'});
   const result=await response.json().catch(()=>null);
   if(!response.ok||!result?.ok)throw Error(result?.error||'Source extraction failed.');
   $('aiDraftExtraction').hidden=false;
   $('aiDraftExtractionText').value=result.preview.text;
   $('aiDraftExtractionLabel').textContent=`${chosen[0].name} — ${result.preview.location}`;
   $('aiDraftExtractionConfirmed').checked=false;
   const warnings=$('aiDraftExtractionWarnings');warnings.replaceChildren();
   for(const warning of result.preview.warnings||[])warnings.append(el('li','',warning));
   if(result.preview.moreSections)warnings.append(el('li','','Only the first section is previewed. Check later sections in the generated evidence citations.'));
   status('Review and correct the extracted text, then confirm to generate suggestions.');
  }catch(error){status(error.message,'error');}
  finally{const cleanup=await clearPrivateUploads(paths);if(cleanup)status(cleanup,'warn');busy=false;button.disabled=false;}
 }
 async function analyze(onlyField=''){
  if(busy)return;
  if(!$('aiDraftConsent').checked){status('Confirm that these files can be shared with the Gemini API before analysing.','error');return;}
  const chosen=Array.from($('aiDraftFiles')?.files||[]);
  if(!chosen.length||chosen.length>4){status('Select 1–4 documents or images.','error');return;}
  if(chosen.reduce((sum,f)=>sum+f.size,0)>MAX_REMOTE_COMBINED_BYTES){status('Select at most 40 MB combined.','error');return;}
  busy=true;const thisRun=++run;controller=new AbortController();const signal=controller.signal;
  const button=$('aiDraftAnalyze'),previous=button.textContent;const generateButton=$('aiDraftGenerate');button.disabled=true;generateButton.disabled=true;generateButton.textContent='Generating suggestions…';button.textContent='Analysing files…';
  const context=$('aiDraftContext').value.slice(0,600),results=[],failures=[];
  try{
   for(const [index,file] of chosen.entries()){
    if(signal.aborted||run!==thisRun)break;
    const key=`${index}|${file.name}|${file.size}|${file.lastModified}|${onlyField}|${context}`;const cached=cache.get(key);
    if(cached&&!onlyField&&!cached.partial){results.push(cached);continue;}
    let paths=[];
    try{
     status(`Analysing file ${index+1} of ${chosen.length}: ${file.name}. Completed suggestions remain available.`);
     const input=await prepareFiles([file]);paths=input.paths;
     if(signal.aborted||run!==thisRun)break;
     const session=await window.supabaseClient.auth.getSession(),token=session.data?.session?.access_token;
     if(!token)throw Error('Sign in to Portfolio Studio again.');
     let chunkOffset=0,data;
     const sections=onlyField?{}:{...(cached?._sections||{})};
     do{
      if(sections[chunkOffset]&&!sections[chunkOffset].partial&&sections[chunkOffset].fileResults?.[0]?.status==='success'){chunkOffset=sections[chunkOffset].nextChunk;continue;}
      status(`Analysing ${file.name}, section ${chunkOffset+1}. Completed suggestions remain available.`);
      const response=await fetch('/api/project-draft',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({...('files' in input?{files:input.files}:{storageFiles:input.storageFiles}),onlyField,context,reviewedText:reviewedText||'',incremental:true,chunkOffset}),signal,cache:'no-store'});
      const section=await response.json().catch(()=>null);
      if(!response.ok||!section?.ok)throw Error(section?.error||`Analysis request failed (${response.status}). Retry this file.`);
      if(run!==thisRun||signal.aborted)break;
      if(section.fileResults?.[0]?.status!=='success')throw Error(section.fileResults?.[0]?.error||'This section was incomplete. Retry analysis.');
      section.sources=[{index:index+1,name:file.name}];section.evidence=(section.evidence||[]).map(e=>({...e,source_index:index+1}));
      sections[chunkOffset]=section;
      data={...combine(Object.values(sections)),partial:section.nextChunk!==null||Object.values(sections).some(p=>p.partial),_sections:sections};cache.set(key,data);
      const available=combine([...results,data]);
      if(!onlyField){latest=available;showSuggestions();}
      chunkOffset=section.nextChunk;
     }while(Number.isInteger(chunkOffset)&&chunkOffset>0);
     if(run!==thisRun||signal.aborted)break;

     data=data||cache.get(key);if(!data)throw Error('No verified sections were completed for this file. Retry analysis.');cache.set(key,data);results.push(data);
     if(data.partial)failures.push(file.name+' was only partly processed; see warnings.');
    }catch(error){if(signal.aborted)break;failures.push(`${file.name}: ${error.message}`);if(cache.get(key)||cached)results.push(cache.get(key)||cached);}
    finally{const cleanupError=await clearPrivateUploads(paths);if(cleanupError)failures.push(cleanupError);}
    if(run!==thisRun)break;
    if(results.length){
     const combined=combine(results);
     if(onlyField&&latest){if(combined.suggestions[onlyField]){latest.suggestions[onlyField]=combined.suggestions[onlyField];latest.evidence=(latest.evidence||[]).filter(e=>e.field!==onlyField).concat(combined.evidence);latest.sources=combined.sources;}latest.warnings=combined.warnings;}
     else latest=combined;
     showSuggestions();
    }
   }
   if(run===thisRun){
    if(latest){latest.sources=chosen.map((f,i)=>({index:i+1,name:f.name}));latest.warnings=[...new Set([...(latest.warnings||[]),...failures])];showSuggestions();}
    status(signal.aborted?'Analysis cancelled. Completed suggestions are retained.':failures.length?`Completed with issues. ${failures.join(' ')} Retry analysis to retry incomplete files; successful files are retained.`:onlyField?'Suggestion regenerated. Review before applying.':'Suggestions ready. Review source evidence before applying. Successful files are retained for retries.',failures.length?'warn':'success');
   }
  }catch(error){if(run===thisRun)status(error.message,'error');}
  finally{busy=false;button.disabled=false;button.textContent=previous;generateButton.disabled=false;generateButton.textContent='Generate suggestions from reviewed evidence';controller=null;$('aiDraftApplyEmpty').disabled=!keys.some(key=>String(latest?.suggestions?.[key]||'').trim());}
 }

 async function regenerateNarrative(){
  if(busy)return;
  for(const field of ['summary','description','solution']){
   if(String(inputFor(field)?.value||latest?.suggestions?.[field]||'').trim())continue;
   await analyze(field);
  }
  if(!['summary','description','solution'].some(f=>String(inputFor(f)?.value||latest?.suggestions?.[f]||'').trim()))status('The source did not support narrative suggestions. Review the extracted text or add documented project context.','warn');
 }

 function reset(){rejected.clear();reviewedText=null;$('aiDraftExtraction').hidden=true;$('aiDraftExtractionConfirmed').checked=false;run++;if(controller)controller.abort();cache.clear();latest=null;$('aiDraftReview').hidden=true;$('aiDraftSuggestions').replaceChildren();$('aiDraftWarnings').replaceChildren();$('aiDraftFiles').value='';$('aiDraftContext').value='';$('aiDraftConsent').checked=false;status('Select files to begin. Large files are held temporarily in private storage and deleted after analysis.');}
 document.addEventListener('DOMContentLoaded',()=>{
  if(!$('aiDraftAnalyze'))return;
  $('aiDraftAnalyze').addEventListener('click',preview);
  $('aiDraftGenerate').addEventListener('click',()=>{
   if(!$('aiDraftExtractionConfirmed').checked){status('Verify and confirm the extracted text before generating suggestions.','warn');return;}
   reviewedText=$('aiDraftExtractionText').value.slice(0,3400);
   rejected.clear();
   analyze();
  });
  $('aiDraftApplyEmpty').addEventListener('click',()=>{
   if(!latest)return;
   let applied=0;
   for(const key of keys)if(!inputFor(key)?.value.trim()&&latest.suggestions[key]){useField(key);applied++;}
   status(applied?`Added ${applied} empty fields. Verify the project details before saving as a draft.`:'No empty fields with AI suggestions were available.',applied?'success':'warn');
  });
  $('aiDraftClear').addEventListener('click',reset);
  $('projectForm').addEventListener('reset',()=>queueMicrotask(()=>{reset();}));
  window.addEventListener('portfolio-project-editor-reset',reset);
  $('aiDraftFiles').addEventListener('change',()=>{reviewedText=null;$('aiDraftExtraction').hidden=true;$('aiDraftExtractionConfirmed').checked=false;run++;if(controller)controller.abort();cache.clear();latest=null;$('aiDraftReview').hidden=true;const items=Array.from($('aiDraftFiles').files||[]);status(items.length?`${items.length} file(s) selected. Files stay on your device until you request analysis.`:'Select documents to begin.');});
  $('projectPublished').addEventListener('change',()=>{
   if(!$('projectPublished').checked||!latest)return;
   const pending=keys.filter(key=>String(latest.suggestions?.[key]||'').trim());
   if(pending.length){$('projectPublished').checked=false;markReviewedInput($('projectPublished'));status(`Review or reject ${pending.length} pending AI suggestions before publishing. Save as draft until review is complete.`,'warn');return;}
   if(!confirm('Have you reviewed every project field and checked all claims against the source documents?')){$('projectPublished').checked=false;markReviewedInput($('projectPublished'));return;}
   status('Publication confirmed by the owner. Verify the preview before saving.','success');
  });
 });
 window.PortfolioProjectDraft=Object.freeze({getLatest:()=>latest});
})();
