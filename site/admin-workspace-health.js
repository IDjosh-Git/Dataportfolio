/* Neutral deployment and session diagnostics. No private data or secrets are sent. */
(()=>{'use strict';
  const $=id=>document.getElementById(id);
  const withTimeout=(promise,ms=9000,operation='Request')=>Promise.race([
    Promise.resolve(promise),new Promise((_,reject)=>setTimeout(()=>reject(new Error(`${operation} timed out. Check the connection and retry.`)),ms))
  ]);
  window.AdminWorkspace={withTimeout};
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
