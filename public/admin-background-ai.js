/* Durable jobs run on the server. This page only creates, observes and applies them. */
(()=>{'use strict';
 const init=()=>{
  const generate=document.getElementById('aiDraftGenerate');if(!generate||document.getElementById('aiBackgroundStart'))return;
  const $=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
  const box=make('section');box.className='ai-background-jobs';box.setAttribute('aria-label','Background AI processing');
  const title=make('h4','Keep processing after you leave'),description=make('p','Process verified sources on the server. You can close this page and return to the saved result. Private sources expire after 24 hours.');
  const status=make('p','No background job loaded.');status.id='aiBackgroundStatus';status.setAttribute('role','status');
  const actions=make('div');actions.className='form-actions';
  const start=make('button','Process in background'),load=make('button','Load saved background job'),apply=make('button','Add results to editable draft'),retry=make('button','Retry failed job'),cancel=make('button','Cancel and remove private sources');
  start.id='aiBackgroundStart';for(const button of [start,load,apply,retry,cancel]){button.type='button';button.className='btn btn-secondary';actions.append(button);}apply.hidden=retry.hidden=cancel.hidden=true;
  box.append(title,description,status,actions);document.getElementById('aiDraftAnalyze').parentElement.after(box);
  let current=null,timer=0,generation=0,working=false,appliedJob=null;
  const editor=()=>String($('editingProjectId')?.value||'new');
  const say=message=>{status.textContent=message;};
  async function user(){const client=window.supabaseClient;if(!client)throw Error('Sign in to use background processing.');const {data,error}=await client.auth.getUser();if(error||!data?.user?.id)throw Error('Sign in to use background processing.');return {client,id:data.user.id};}
  function paint(){
   const job=current;apply.hidden=job?.status!=='completed';apply.disabled=job?.id===appliedJob;retry.hidden=job?.status!=='failed';cancel.hidden=!job||job.status==='cancelled';
   if(!job)return say('No background job loaded for this project.');
   const steps=job.state?.steps||0;
   if(job.status==='completed')say(`Analysis complete: ${steps} processed section(s). Add results to your editable draft, then review before publishing.`);
   else if(job.status==='failed')say('Background analysis stopped: '+(job.error||'Retry the job or check the AI connection.'));
   else if(job.status==='cancelled')say('Job cancelled. Private sources will be removed by the server cleanup.');
   else say(`${job.status==='queued'?'Queued — the server checks for work every minute':'Processing on the server'} · ${steps} section(s) completed. You can safely close this page.`);
  }
  function schedule(){clearTimeout(timer);if(current&&['queued','running'].includes(current.status))timer=setTimeout(()=>void refresh(false),4000);}
  async function refresh(latest=true){const run=generation,key=editor();try{const {client,id}=await user();let query=client.from('portfolio_ai_jobs').select('id,status,state,error,editor_key,expires_at').eq('owner_id',id).eq('editor_key',key);query=current&&!latest?query.eq('id',current.id):query.order('created_at',{ascending:false}).limit(1);const {data,error}=await query;if(error)throw Error('Background jobs are unavailable. Check the server setup or connection.');if(run!==generation||key!==editor())return;current=data?.[0]||null;paint();schedule();}catch(error){if(run===generation)say(error.message);}}
  start.addEventListener('click',async()=>{
   if(working)return;
   if(!$('aiDraftConsent')?.checked||!$('aiDraftExtractionConfirmed')?.checked||!$('aiDraftKeepProgress')?.checked)return say('Confirm the extracted evidence, Gemini consent and private cloud source retention first.');
   if(!await (window.PortfolioConfirm||window.confirm)('Queue these sources for server-side Gemini processing? Files and progress are retained privately for up to 24 hours. Nothing will be published.'))return;
   working=true;start.disabled=true;const run=generation,key=editor();let uploaded;
   try{const {client,id}=await user();say('Uploading private background sources…');uploaded=await window.PortfolioProjectDraft.prepareBackground();if(run!==generation||key!==editor())throw Error('Editor changed before queuing. No job was started.');
    const input={sources:uploaded.storageFiles,context:$('aiDraftContext').value.slice(0,4000),reviewedText:$('aiDraftExtractionText').value.slice(0,12000),consent:true};
    const {data,error}=await client.from('portfolio_ai_jobs').insert({owner_id:id,editor_key:key,input}).select('id,status,state,error,editor_key,expires_at').single();if(error)throw Error(error.message||'Could not queue analysis.');
    uploaded=null;if(run!==generation)return;current=data;paint();schedule();
   }catch(error){if(uploaded?.paths?.length)await window.PortfolioProjectDraft.cleanupBackground(uploaded.paths);if(run===generation)say(error.message);}
   finally{working=false;start.disabled=false;}
  });
  load.addEventListener('click',()=>void refresh(true));
  apply.addEventListener('click',async()=>{if(current?.status!=='completed'||current.editor_key!==editor()||current.id===appliedJob)return;try{window.PortfolioProjectDraft.importBackground(current.state?.draft);appliedJob=current.id;apply.disabled=true;await window.PortfolioProjectRecovery?.flush();say('Results added to editable fields. Manual content was preserved. Review all claims and save the project explicitly.');}catch(error){say(error.message);}});
  async function control(value){if(!current||working)return;if(value==='cancelled'&&!await (window.PortfolioConfirm||window.confirm)('Cancel this job and remove its private source files? Your project and edited form will remain.'))return;working=true;try{const {client,id}=await user();const {data,error}=await client.from('portfolio_ai_jobs').update({status:value}).eq('id',current.id).eq('owner_id',id).select('id,status,state,error,editor_key,expires_at').single();if(error)throw Error(error.message);current=data;paint();schedule();}catch(error){say(error.message);}finally{working=false;}}
  retry.addEventListener('click',()=>void control('queued'));cancel.addEventListener('click',()=>void control('cancelled'));
  window.addEventListener('portfolio-project-editor-reset',()=>{generation++;current=null;clearTimeout(timer);queueMicrotask(()=>{paint();});});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&current)void refresh(false);});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
