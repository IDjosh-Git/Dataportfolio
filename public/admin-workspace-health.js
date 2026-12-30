/* Neutral deployment and session diagnostics. No private data or secrets are sent. */
(()=>{'use strict';
  const $=id=>document.getElementById(id);
  const withTimeout=(promise,ms=9000,operation='Request')=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error(`${operation} timed out. Check the connection and retry.`)),ms);
    Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});
  });
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const networkIssue=e=>/failed to fetch|networkerror|fetch failed|timed out|aborterror|timeout|connection lost/i.test(String(e?.message||e||''));
  async function readOwnerProfile(client){
    if(!client?.from) return {data:null,error:new Error('Database client is unavailable. Reload the page and try again.')};
    let lastError=null;
    for(let attempt=0;attempt<3;attempt++){
      try{
        const result=await withTimeout(client.from('portfolio_profile').select('*').eq('id','main').maybeSingle(),9500,'Profile request');
        if(!result?.error && result?.data) return {data:result.data,error:null};
        lastError=result?.error || new Error('The main profile record was not returned.');
      }catch(e){lastError=e;}
      if(!networkIssue(lastError)||attempt===2)break;
      await sleep(350*(attempt+1));
    }
    return {data:null,error:lastError};
  }
  function explainProfileError(error){
    const message=String(error?.message||'Profile data was not returned.');
    const status=Number(error?.status||error?.code||0);
    if(networkIssue(error))return 'Unable to reach Supabase after retries. Check your internet access, DNS and browser privacy extensions; then select Retry loading.';
    if(status===401||status===403||/permission denied|row.level.security|unauthorized|jwt|not authorized/i.test(message))return 'Your session does not have permission to read the profile. Sign out and sign in again, then verify the portfolio_profile owner policies in Supabase.';
    if(status===404||status===406||/main profile record was not returned/i.test(message))return 'The portfolio_profile row with id "main" is missing or inaccessible. Confirm the record exists and the owner role has SELECT access.';
    return 'Profile request failed: '+message.slice(0,210);
  }
  window.AdminWorkspace={withTimeout,readOwnerProfile,explainProfileError};
  function status(id,txt,isError=false){const el=$(id);if(!el)return;el.textContent=txt;el.dataset.error=String(isError);}
  const unavailable=(id,reason='Unavailable')=>status(id,reason,true);
  function loadError(source){
    if(source==='profile')unavailable('overviewActiveSkills','Unavailable');
    if(source==='projects'){
      ['overviewAllProjects','overviewPublishedProjects','overviewDraftProjects'].forEach(id=>unavailable(id));
      if($('overviewRecentProjects'))$('overviewRecentProjects').textContent='Could not load the project library. Check your connection and use Refresh workspace to retry.';
    }
  }
  async function deployment(){
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),5000);
    try{
      const endpoint=new URL('api/workspace-health',document.baseURI);
      if(!/^https?:$/.test(endpoint.protocol))throw new Error('Preview is running locally');
      const response=await fetch(endpoint,{method:'GET',headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal});
      if(!response.ok)throw new Error('Server route not responding');
      const body=await response.json();
      if(body?.status!=='reachable')throw new Error('Unexpected diagnostic response');
      status('studioDeployStatus','Server route reachable');
      status('studioDeploySettingsStatus','Server route reachable');
      status('studioDeployDetails','This deployment responds to serverless requests. Publishing Supabase content updates the site data, but does not trigger a new Vercel build.');
    }catch(err){
      status('studioDeployStatus','Server route unverified',true);
      status('studioDeploySettingsStatus','Route check unavailable',true);
      status('studioDeployDetails','The server route could not be verified from this browser (offline, preview, or route not deployed). This does not confirm a hosting outage.',true);
    }finally{clearTimeout(timer);}
  }
  async function session(){
    const client=window.supabaseClient;
    if(!client?.auth?.getUser){status('studioConnection','Database client unavailable',true);status('studioApiIndicator','Not configured',true);return;}
    try{
      const {data,error}=await withTimeout(client.auth.getUser(),9000,'Session verification');
      if(error)throw error;
      const email=data?.user?.email?.toLowerCase();
      const owner=window.PORTFOLIO_CONFIG?.ownerEmail?.toLowerCase();
      if(owner&&email===owner){status('studioConnection','Owner session authenticated');status('studioApiIndicator','Owner verified');}
      else{status('studioConnection','Sign-in required');status('studioApiIndicator','Not signed in');}
    }catch(_){status('studioConnection','Session could not be verified',true);status('studioApiIndicator','Connection unavailable',true);}
  }
  function init(){
    const configured=!!(window.PORTFOLIO_CONFIG?.url&&window.PORTFOLIO_CONFIG?.key&&window.supabaseClient);
    status('studioApiDetails',configured?'Supabase client configured. Access is checked using your authenticated owner session.':'Backend settings are missing. Check the public Supabase configuration.');
    window.addEventListener('portfolio-admin-load-error',evt=>loadError(evt.detail?.source));
    window.addEventListener('portfolio-admin-session-ready',()=>void session());
    window.supabaseClient?.auth?.onAuthStateChange?.(()=>setTimeout(session,0));
    void Promise.allSettled([deployment(),session()]);
    if(location.origin==='https://idjoshportfolio.vercel.app'){let checking=false,last=0;const refresh=async()=>{if(checking||document.hidden||Date.now()-last<60000)return;checking=true;last=Date.now();try{await Promise.allSettled([deployment(),session()]);}finally{checking=false;}};window.addEventListener('focus',()=>void refresh());window.addEventListener('online',()=>void refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});setInterval(()=>void refresh(),120000);}
    setTimeout(()=>{
      ['overviewAllProjects','overviewActiveSkills','overviewPendingReviews'].forEach(id=>{
        const el=$(id);if(el&&/^(?:Loading|—)$/i.test(el.textContent.trim()))unavailable(id,'Unavailable');
      });
      if($('overviewRecentProjects')&&/loading|being loaded/i.test($('overviewRecentProjects').textContent)){
        $('overviewRecentProjects').textContent='Project activity is unavailable. Try Refresh workspace.';
      }
    },12500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
