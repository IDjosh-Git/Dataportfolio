/* Shared same-origin client for the server-side portfolio AI endpoint. No secrets here. */
(() => {
 'use strict';
 const endpoint='/api/portfolio-chat';
 async function ask(message,history=[],signal) {
  const question=String(message||'').trim();
  if (!question) throw Object.assign(new Error('Enter a question before sending.'),{code:'empty_question'});
  if(question.length>800) throw Object.assign(new Error('Keep your question within 800 characters.'),{code:'too_long'});
  let response;
  try {
   response=await fetch(endpoint,{
    method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
    body:JSON.stringify({
      message:question,history:history.slice(-6),
      projectId:location.pathname.endsWith('/case-study.html')?new URLSearchParams(location.search).get('id'):null
    }),signal
   });
  } catch(err) {
   if(signal?.aborted) throw Object.assign(new Error('The answer timed out. Please retry.'),{code:'timeout'});
   throw Object.assign(new Error('The AI service could not be reached. Please retry.'),{code:'network_error'});
  }
  const data=await response.json().catch(()=>null);
  if(!response.ok || !data?.answer?.trim()) throw Object.assign(
    new Error(data?.error||'The AI service could not answer. Please retry.'),
    {code:data?.code||'provider_unavailable',status:response.status}
  );
  return data;
 }
 async function status() {
  const response=await fetch(endpoint,{cache:'no-store'});
  if(!response.ok)throw new Error('Status unavailable');
  return response.json();
 }
 window.PortfolioAI=Object.freeze({ask,status});
})();
