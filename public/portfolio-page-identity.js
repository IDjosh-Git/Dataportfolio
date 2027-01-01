/* Standalone pages must read the current public profile, never an embedded owner name or role. */
(() => {
  'use strict';
  const url='https://hotysnqorkqbiconjskl.supabase.co';
  const key='sb_publishable_T_xSbZxYjmx-EA5ItbQ1VA_GhlURXmP';
  let inFlight=null;
  let publishedName='';
  async function refresh(){
    if(inFlight)return inFlight;
    inFlight=(async()=>{
      const response=await fetch(url+'/rest/v1/portfolio_profile?id=eq.main&select=name,professional_title,site_copy',
        {headers:{apikey:key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw Error('Published profile could not load: HTTP '+response.status);
      const rows=await response.json(),profile=rows?.[0];
      if(!profile)throw Error('Published profile is unavailable');
      const name=typeof profile.name==='string'?profile.name.trim():'';
      publishedName=name;
      window.PortfolioBranding?.apply(profile);
      const title=typeof profile.professional_title==='string'?profile.professional_title.trim():'';
      const initials=(name.split(/\s+/).filter(Boolean).map(s=>s[0]).slice(0,2).join('').toUpperCase()||'P');
      for(const [selector,value] of [['[data-public-name]',name],['[data-public-title]',title],['[data-public-initials]',initials]])
        document.querySelectorAll(selector).forEach(element=>{element.textContent=value;});
      for(const [selector,key] of [['[data-site-copy="branding.tagline"]','branding.tagline'],['[data-site-copy="branding.navButton"]','branding.navButton']]){const value=profile.site_copy?.[key];document.querySelectorAll(selector).forEach(element=>{element.textContent=typeof value==='string'&&value.trim()?value.trim():key==='branding.tagline'?'Data Analysis Portfolio':"Let's Talk";});}
      if(document.body?.classList.contains('qa-page'))document.title='Questions & Answers | '+(name||'Portfolio');
      if(document.getElementById('caseTitle')?.textContent && document.getElementById('caseTitle').textContent!=='Loading project…')document.title=document.getElementById('caseTitle').textContent+' | Case study · '+(name||'Portfolio');
      return profile;
    })();
    try{return await inFlight;}catch(err){console.warn('Standalone profile unavailable',err);return null;}finally{inFlight=null;}
  }
  window.PortfolioPageIdentity=Object.freeze({refresh,currentName:()=>publishedName});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>void refresh(),{once:true});else void refresh();
  window.addEventListener('portfolio-content-published',()=>void refresh());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});
})();
