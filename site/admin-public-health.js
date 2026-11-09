/* Verify public REST visibility using the publishable key, NOT the owner's JWT.
   This checks the database data a visitor can read, not the deployed browser DOM. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const node = byId('publicSyncAudit');
  if (!node) return;
  const button = byId('publicSyncCheck');
  const summary = byId('publicSyncStatus');
  const rowsNode = byId('publicSyncResults');
  const cfg = window.PORTFOLIO_CONFIG;
  let running = false, timer = 0;
  const checks = [
    ['profile','Profile, About, headings, homepage & skills'],
    ['projects','Published projects & case studies'],
    ['videos','Published YouTube videos'],
    ['reviews','Approved visitor reviews']
  ];
  const fingerprint = (row, fields) => fields.map(k => JSON.stringify(row?.[k] ?? null)).join('|');
  const comparable = row => Object.keys(row||{}).sort().map(key=>JSON.stringify([key,row[key]??null])).join('|');
  const equalPublishedRecords=(ownRows,visibleRows,fields=null)=>{
    const expected=[...(ownRows||[])].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
    const actual=[...(visibleRows||[])].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
    return expected.length===actual.length && expected.every((row,i)=>String(row.id)===String(actual[i].id) && (fields ? fingerprint(row,fields)===fingerprint(actual[i],fields) : comparable(row)===comparable(actual[i])));
  };
  const profileFields = ['id','updated_at','name','professional_title','location','short_bio','email','phone','linkedin_url','github_url','cv_url','profile_image_path','experience_text','experience_start_date','certification','education','industries','skills','skill_descriptions','skill_metadata','about_title','about_intro','about_bio','about_services','about_value','about_sections','site_copy','homepage_stats','youtube_channel_url','active_palette'];
  function setSummary(message, isError=false) { summary.textContent=message;summary.dataset.error=String(isError); }
  function paint(results) {
    rowsNode.replaceChildren();
    for (const [key,label] of checks) {
      const item=document.createElement('li');item.className='publish-health-line';
      const name=document.createElement('span');name.textContent=label;
      const badge=document.createElement('strong');badge.dataset.status=results[key]?.ok?'ok':'error';
      badge.textContent=results[key]?.ok?'Public data matches':'Needs attention';
      const detail=document.createElement('small');detail.textContent=results[key]?.message||'Could not verify';
      item.append(name,badge,detail);rowsNode.append(item);
    }
  }
  async function publicData(path) {
    const url = new URL(`rest/v1/${path}`, `${cfg.url.replace(/\/$/,'')}/`);
    const response=await fetch(url,{headers:{apikey:cfg.key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(8000)});
    if (!response.ok) throw new Error(`Public API ${response.status} on ${url.pathname.split('/').pop()}`);
    const result=await response.json();
    if (!Array.isArray(result)) throw Error('Unexpected public data response');
    return result;
  }
  async function check() {
    if (running || !cfg?.url || !cfg?.key || !window.supabaseClient) return;
    running=true;button.disabled=true;setSummary('Checking owner records against public visitor access…');
    const results={};
    try {
      const client=window.supabaseClient;
      const {data:user,error:authError}=await client.auth.getUser();
      if (authError || user?.user?.email?.toLowerCase() !== cfg.ownerEmail?.toLowerCase()) throw Error('Sign in as the site owner before running the publishing audit.');
      // Owner read and anonymous REST read are intentionally separate.
      const [ownerProfile, ownerProjects, ownerVideos, ownerReviews, visitorsProfile, visitorsProjects, visitorsVideos, visitorsReviews] = await Promise.allSettled([
        client.from('portfolio_profile').select('*').eq('id','main').single(),
        client.from('portfolio_projects').select('*'),
        client.from('portfolio_videos').select('*'),
        client.from('project_reviews').select('id,status,project_id,reviewer_name,rating,title,body,created_at'),
        publicData('portfolio_profile?id=eq.main&select=*'),
        publicData('portfolio_projects?is_published=eq.true&select=*'),
        publicData('portfolio_videos?is_published=eq.true&select=*'),
        publicData('project_public_reviews?select=id,project_id,reviewer_name,rating,title,body,created_at')
      ]);
      function own(p) { if(p.status!=='fulfilled'||p.value?.error) throw p.reason||p.value?.error||Error('Owner data unavailable'); return p.value.data; }
      function publicRows(p) {if(p.status!=='fulfilled') throw p.reason;return p.value;}
      try {
        const a=own(ownerProfile), b=publicRows(visitorsProfile)[0];
        if (!b || fingerprint(a,profileFields)!==fingerprint(b,profileFields)) throw Error('Owner edits differ from the public profile record.');
        results.profile={ok:true,message:'The latest profile, content and theme fields are readable publicly.'};
      } catch(e) {results.profile={ok:false,message:e.message};}
      try {
        const a=own(ownerProjects).filter(p=>p.is_published),b=publicRows(visitorsProjects);
        if (!equalPublishedRecords(a,b)) throw Error('Public projects do not match the latest saved published content.');
        results.projects={ok:true,message:`${b.length} published projects and their content match the owner records.`};
      } catch(e) {results.projects={ok:false,message:e.message};}
      try {
        const a=own(ownerVideos).filter(v=>v.is_published),b=publicRows(visitorsVideos);
        if (!equalPublishedRecords(a,b)) throw Error('Public videos do not match the latest saved published content.');
        results.videos={ok:true,message:`${b.length} published videos and their content match the owner records.`};
      } catch(e) {results.videos={ok:false,message:e.message};}
      try {
        const projectIds=new Set((own(ownerProjects)||[]).filter(p=>p.is_published).map(p=>String(p.id)));
        const expected=own(ownerReviews).filter(r=>r.status==='approved'&&projectIds.has(String(r.project_id)));
        const actual=publicRows(visitorsReviews);
        if (!equalPublishedRecords(expected,actual,['id','project_id','reviewer_name','rating','title','body','created_at'])) throw Error('Public reviews differ from the latest approved content.');
        results.reviews={ok:true,message:`${actual.length} approved reviews visible across published projects.`};
      } catch(e) {results.reviews={ok:false,message:e.message};}
      paint(results);
      const passed=Object.values(results).filter(r=>r.ok).length;
      const time=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
      setSummary(`${passed}/4 public database feeds verified at ${time}. ${passed===4?'Content is visible via the public API.':'Review the failed feeds below.'}`,passed!==4);
    } catch(e) {setSummary(e.message||'Could not verify the publishing feeds.',true);}
    finally {running=false;button.disabled=false;}
  }
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!document.hidden && !byId('adminPanel')?.classList.contains('hidden')) void check();},950);};
  button?.addEventListener('click',check);
  window.addEventListener('portfolio-admin-session-ready',schedule);
  window.addEventListener('portfolio-content-published',schedule);
  // No read-only cross-tab events can publish or change data by themselves.
  window.PortfolioPublicAudit=Object.freeze({check});
})();
