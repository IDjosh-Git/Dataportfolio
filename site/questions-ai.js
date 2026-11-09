/* Ask an additional question without changing the existing curated Q&A browser. */
(() => {
 'use strict';
 const form=document.getElementById('qaAIForm');
 if(!form || !window.PortfolioAI)return;
 const input=document.getElementById('qaAIQuestion');
 const submit=document.getElementById('qaAISubmit');
 const status=document.getElementById('qaAIStatus');
 const output=document.getElementById('qaAIAnswer');
 const retry=document.getElementById('qaAIRetry');
 let pending=false,lastQuestion='';
 function show(text,kind){ status.textContent=text;status.dataset.state=kind||''; }
 function setLoading(value){pending=value;submit.disabled=value;input.disabled=value;retry.disabled=value;form.setAttribute('aria-busy',String(value));}
 async function ask(question){
  if(pending)return;
  const q=String(question||'').trim();
  if(!q){show('Enter a question before sending.','error');input.focus();return;}
  if(q.length>800){show('Keep your question within 800 characters.','error');input.focus();return;}
  lastQuestion=q;setLoading(true);retry.hidden=true;output.hidden=false;
  output.textContent='Thinking through your question…';show('Generating a live answer…','loading');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),31000);
  try{
   const result=await window.PortfolioAI.ask(q,[],controller.signal);
   window.PortfolioAIFormatting.render(output,result.answer);
   show(result.portfolioUpdated?'Live answer · Grounded in published portfolio data':'Live answer · Public profile unavailable; verify personal details on the public portfolio','success');
  }catch(err){
   output.textContent='I couldn’t get a live AI answer to that question. The curated answers above remain available. You can also explore Projects or Contact to confirm a detail.';
   show(err?.message||'The free AI service is unavailable.','error');
   if(!['not_configured','empty_question','too_long','free_tier_unavailable','free_quota_exhausted','rate_limited'].includes(err?.code))retry.hidden=false;
  }finally{clearTimeout(timer);setLoading(false);}
 }
 form.addEventListener('submit',e=>{e.preventDefault();ask(input.value);});
 retry.addEventListener('click',()=>ask(lastQuestion));
 window.PortfolioAI.status().then(x=>{
  show(x?.aiEnabled?'Free AI is configured for follow-up questions.':'Browse the library; free AI will be available when configured.',x?.aiEnabled?'success':'');
 }).catch(()=>show('You can browse the library even when the AI service is unavailable.',''));
})();
