/* Owner-vs-anonymous database visibility check. This never publishes or mutates content. */
(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const node=byId('publicSyncAudit');if(!node)return;
  const button=byId('publicSyncCheck'),summary=byId('publicSyncStatus'),rowsNode=byId('publicSyncResults');
  const cfg=window.PORTFOLIO_CONFIG;
  let running=false,timer=0;
  const checks=[
    ['profile','Profile, homepage, About & skills','profile','Public profile details or the homepage introduction may be outdated or hidden.'],
    ['projects','Published projects & case studies','manage','Visitors may not see a recently published project or case study.'],
    ['videos','Published YouTube videos','youtube','The public video gallery may be incomplete.'],
    ['reviews','Approved visitor reviews','reviews','Approved reviews may not appear on case studies.']
  ];
  const fingerprint=(row,fields)=>fields.map(k=>JSON.stringify(row?.[k]??null)).join('|');
  const comparable=row=>Object.keys(row||{}).sort().map(key=>JSON.stringify([key,row[key]??null])).join('|');
  const equalPublishedRecords=(ownerRows,visibleRows,fields=null)=>{
    const a=[...(ownerRows||[])].sort((x,y)=>String(x.id).localeCompare(String(y.id)));
    const b=[...(visibleRows||[])].sort((x,y)=>String(x.id).localeCompare(String(y.id)));
    return a.length===b.length&&a.every((row,i)=>String(row.id)===String(b[i].id)
      &&(fields?fingerprint(row,fields)===fingerprint(b[i],fields):comparable(row)===comparable(b[i])));
  };
  const profileFields=['id','updated_at','name','professional_title','location','short_bio','email','phone','linkedin_url','github_url','cv_url','profile_image_path','experience_text','experience_start_date','certification','education','industries','skills','skill_descriptions','skill_metadata','about_title','about_intro','about_bio','about_services','about_value','about_sections','site_copy','homepage_stats','youtube_channel_url','active_palette'];
  function setSummary(message,error=false){summary.textContent=message;summary.dataset.error=String(error);}
  function explainFailure(error,affected){
    const raw=String(error?.message||error||'Unknown validation error');
    let action='Open the relevant editor, check that the content is published, then run this audit again.';
    if(/(?:401|403|permission|policy|unauthori|forbidden|row.level|jwt)/i.test(raw))action='Public visitor access may be blocked by the database read policy. Check read permissions in Site Settings / Supabase, then recheck.';
    else if(/(?:fetch|network|timed out|abort|offline)/i.test(raw))action='The public data service could not be reached. Check connectivity and try again.';
    else if(/(?:mismatch|differ|do not match|record)/i.test(raw))action='Saved owner content differs from the public feed. Confirm publish status and anonymous read permissions, then recheck.';
    return {ok:false,message:`${affected} ${action}`,technical:raw};
  }
  function paint(results){
    rowsNode.replaceChildren();
    for(const [key,label,target,affected] of checks){
      const result=results[key]||explainFailure(Error('No result'),affected);
      const item=document.createElement('li');item.className='publish-health-line';
      const name=document.createElement('span');name.textContent=label;
      const badge=document.createElement('strong');badge.dataset.status=result.ok?'ok':'error';badge.textContent=result.ok?'Visible publicly':'Needs attention';
      const description=document.createElement('small');description.textContent=result.message;
      item.append(name,badge,description);
      if(!result.ok){
        const actions=document.createElement('div');actions.className='public-sync-actions';
        const open=document.createElement('button');open.type='button';open.textContent='Open related editor';
        open.addEventListener('click',()=>byId('tab-'+target)?.click());
        const retry=document.createElement('button');retry.type='button';retry.textContent='Recheck feeds';retry.addEventListener('click',()=>void check());
        actions.append(open,retry);item.append(actions);
        if(result.technical){
          const details=document.createElement('details');details.className='public-sync-technical';
          const summary=document.createElement('summary');summary.textContent='Technical details';
          const code=document.createElement('code');code.textContent=result.technical;
          details.append(summary,code);item.append(details);
        }
      }
      rowsNode.append(item);
    }
  }
  async function publicData(path){
    const url=new URL(`rest/v1/${path}`,`${cfg.url.replace(/\/$/,'')}/`);
    const response=await fetch(url,{headers:{apikey:cfg.key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(8500)});
    if(!response.ok)throw Error(`Public API ${response.status} on ${url.pathname.split('/').pop()}`);
    const result=await response.json();if(!Array.isArray(result))throw Error('Unexpected public data response');return result;
  }
  async function check(){
    if(running)return;
    if(!cfg?.url||!cfg?.key||!window.supabaseClient){setSummary('Public feed check is unavailable because the data connection is not configured. Check Site Settings; no content was changed.',true);return;}
    running=true;button.disabled=true;button.setAttribute('aria-busy','true');setSummary('Checking saved records against the public visitor feeds…');
    const results={};
    try{
      const client=window.supabaseClient;
      const {data:user,error:authError}=await client.auth.getUser();
      if(authError||user?.user?.email?.toLowerCase()!==cfg.ownerEmail?.toLowerCase()){
        setSummary('Owner session needs attention: sign in again to compare your saved content. This does not indicate a public visibility failure.',true);
        rowsNode.replaceChildren();return;
      }
      const [ownerProfile,ownerProjects,ownerVideos,ownerReviews,visitorsProfile,visitorsProjects,visitorsVideos,visitorsReviews]=await Promise.allSettled([
        client.from('portfolio_profile').select('*').eq('id','main').single(),
        client.from('portfolio_projects').select('*'),
        client.from('portfolio_videos').select('*'),
        client.from('project_reviews').select('id,status,project_id,reviewer_name,rating,title,body,created_at'),
        publicData('portfolio_profile?id=eq.main&select=*'),
        publicData('portfolio_projects?is_published=eq.true&select=*'),
        publicData('portfolio_videos?is_published=eq.true&select=*'),
        publicData('project_public_reviews?select=id,project_id,reviewer_name,rating,title,body,created_at')
      ]);
      function own(p){if(p.status!=='fulfilled'||p.value?.error)throw p.reason||p.value?.error||Error('Owner data unavailable');return p.value.data;}
      function publicRows(p){if(p.status!=='fulfilled')throw p.reason;return p.value;}
      try{
        const a=own(ownerProfile),b=publicRows(visitorsProfile)[0];
        if(!b||fingerprint(a,profileFields)!==fingerprint(b,profileFields))throw Error('Owner profile differs from public profile response.');
        results.profile={ok:true,message:'Public visitors can read the latest saved profile, homepage and site settings.'};
      }catch(e){results.profile=explainFailure(e,checks[0][3]);}
      try{
        const a=own(ownerProjects).filter(p=>p.is_published),b=publicRows(visitorsProjects);
        if(!equalPublishedRecords(a,b))throw Error('Public projects do not match saved published projects.');
        results.projects={ok:true,message:`${b.length} published project records match the owner view.`};
      }catch(e){results.projects=explainFailure(e,checks[1][3]);}
      try{
        const a=own(ownerVideos).filter(v=>v.is_published),b=publicRows(visitorsVideos);
        if(!equalPublishedRecords(a,b))throw Error('Public videos do not match saved published videos.');
        results.videos={ok:true,message:`${b.length} published videos match the owner view.`};
      }catch(e){results.videos=explainFailure(e,checks[2][3]);}
      try{
        const projectIds=new Set(own(ownerProjects).filter(p=>p.is_published).map(p=>String(p.id)));
        const expected=own(ownerReviews).filter(r=>r.status==='approved'&&projectIds.has(String(r.project_id)));
        const actual=publicRows(visitorsReviews);
        if(!equalPublishedRecords(expected,actual,['id','project_id','reviewer_name','rating','title','body','created_at']))throw Error('Public reviews differ from approved reviews.');
        results.reviews={ok:true,message:`${actual.length} approved reviews are visible across published projects.`};
      }catch(e){results.reviews=explainFailure(e,checks[3][3]);}
      paint(results);
      const passed=Object.values(results).filter(r=>r.ok).length;
      const time=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
      setSummary(passed===4
        ? `All four public data feeds match saved records (checked ${time}). This does not verify which website version is deployed.`
        : `${passed} of 4 feeds match at ${time}. Some published content may be missing or stale for visitors. See the affected sections and next steps below.`,passed!==4);
    }catch(e){setSummary('Could not complete the check. Your published content is unchanged. Retry after checking your connection and owner session.',true);}
    finally{running=false;button.disabled=false;button.removeAttribute('aria-busy');}
  }
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!document.hidden&&!byId('adminPanel')?.classList.contains('hidden'))void check();},950);};
  button?.addEventListener('click',check);
  window.addEventListener('portfolio-admin-session-ready',schedule);
  window.addEventListener('portfolio-content-published',schedule);
  window.PortfolioPublicAudit=Object.freeze({check});
})();
