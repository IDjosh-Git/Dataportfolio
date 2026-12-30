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
  function deploymentStatus(label,detail,isError=false){
    status('studioDeployStatus',label,isError);
    status('studioDeploySettingsStatus',label,isError);
    status('studioDeployDetails',detail,isError);
  }
  async function deployment(){
    if(!/^https?:$/.test(location.protocol)){
      deploymentStatus('Route check unavailable','Open the hosted Portfolio Studio to check the deployment.');
      return;
    }
    const endpoint=new URL('/api/workspace-health',location.origin);
    let detail='This browser could not reach the deployment check. It will retry automatically.';
    for(let attempt=0;attempt<2;attempt++){
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),8500);
      try{
        const response=await fetch(endpoint,{method:'GET',headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal});
        if(response.ok){
          const body=await response.json().catch(()=>null);
          if(body?.status==='reachable'){
            deploymentStatus('Server route reachable','This deployment responds to server requests. Publishing portfolio content updates Supabase without starting a Vercel build.');
            return;
          }
          detail='This version of Studio returned an unexpected response to the deployment check.';
          break;
        }
        if(response.status===404){
          detail='The deployment check route is missing from this version of Studio (HTTP 404).';
          break;
        }
        if(response.status===401||response.status===403){
          detail='This browser does not have access to check this deployment (HTTP '+response.status+').';
          break;
        }
        detail='The deployment check returned HTTP '+response.status+'. The browser will check again automatically.';
        if(response.status<500&&response.status!==429)break;
      }catch{
        if(navigator.onLine===false){
          detail='This browser is offline. The deployment check will retry when you reconnect.';
          break;
        }
      }finally{clearTimeout(timer);}
      if(attempt===0)await sleep(400);
    }
    deploymentStatus('Server route unverified',detail,true);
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
    let checking=false,last=0;
    const refresh=async(force=false)=>{
      if(checking||(!force&&(document.hidden||Date.now()-last<60000)))return;
      checking=true;
      last=Date.now();
      try{await Promise.allSettled([deployment(),session()]);}finally{checking=false;}
    };
    void refresh(true);
    if(/^https?:$/.test(location.protocol)){
      window.addEventListener('focus',()=>void refresh());
      window.addEventListener('online',()=>void refresh(true));
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});
      setInterval(()=>void refresh(),120000);
    }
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
