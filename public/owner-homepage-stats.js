/* Owner-only editing for the public homepage quick statistics. No new auth system. */
(() => {
  'use strict';
  const form = document.getElementById('homepageStatsForm');
  if (!form) return;
  const button = document.getElementById('saveHomepageStats');
  const status = document.getElementById('homepageStatsStatus');
  const badge=document.getElementById('statsDirtyBadge');
  let savedSnapshot='';
  function uiDirty(){
    const dirty=ownerReady && JSON.stringify([...form.querySelectorAll('input:not([readonly])')].map(input=>input.value))!==savedSnapshot;
    if(badge){badge.textContent=busy?'Saving stats…':dirty?'Unsaved stats changes':'Quick stats are up to date';badge.dataset.state=busy?'saving':dirty?'dirty':'saved';}
    return dirty;
  }
  const defaults = [
    {label:'Published projects',value:'12'},
    {label:'Experience since',value:'2025'},
    {label:'Industry categories',value:'8'}
  ];
  const valid = (str,max) => typeof str === 'string' && str.trim().length > 0 && str.trim().length <= max && !/[\u0000-\u001f\u007f]/u.test(str);
  const normalize = rows => Array.isArray(rows) && rows.length===3 && rows.every(row=>row && valid(row.label,64) && valid(row.value,24)) ? rows : defaults;
  let busy = false;
  let ownerReady = false;
  // Preserve the legacy stored stat-2 value for compatibility, but never use it
  // to display experience; the single source of truth is experience_start_date.
  let storedSecondValue = defaults[1].value;
  let savedStartDate = null;
  let savedPublishedProjects = null;
  let savedExperienceText = '2025 till date';
  const secondValueInput = form.elements.namedItem('value1');
  const projectValueInputs = [form.elements.namedItem('value0'), form.elements.namedItem('value2')];
  projectValueInputs.forEach(input => { input.readOnly = true; input.setAttribute('aria-readonly','true'); });
  function projectCounts(rows) {
    if (!Array.isArray(rows)) return null;
    const projects = rows.filter(row => row && row.is_published === true);
    const categories = new Set(projects.map(row => String(row.category || '').trim().toLocaleLowerCase()).filter(Boolean));
    return [String(projects.length), String(categories.size)];
  }
  function updateProjectCounts(rows = savedPublishedProjects) {
    const counts = projectCounts(rows);
    if (!counts) return;
    projectValueInputs[0].value = counts[0]; projectValueInputs[1].value = counts[1];
    const hint = document.getElementById('homepageProjectStatsHelp');
    if (hint) hint.textContent = `Automatically calculated from ${counts[0]} published projects and ${counts[1]} distinct categories.`;
  }
  async function refreshProjectCounts() {
    try {
      const client = await getOwnerClient();
      const timed=window.AdminWorkspace?.withTimeout || ((request)=>request);
      const {data,error}=await timed(client.from('portfolio_projects').select('category,is_published').eq('is_published',true),9000,'Loading published project statistics');
      if(error) throw error;
      savedPublishedProjects=Array.isArray(data)?data:[]; updateProjectCounts();
    } catch (_) { /* Keep the last verified counts while projects are unavailable. */ }
  }
  secondValueInput.readOnly = true;
  secondValueInput.setAttribute('aria-readonly','true');
  function updateCalculatedExperience(startDate = savedStartDate) {
    const result = window.PortfolioExperience?.runningDisplay(startDate, savedExperienceText)
      || {value:'Since 2025',detail:'Exact experience start date is unavailable.'};
    secondValueInput.value = result.value;
    secondValueInput.title = result.detail;
    const hint = document.getElementById('homepageStatExperienceHelp');
    if (hint) hint.textContent = `Automatically calculated from the exact start date in Public Profile. ${result.detail}`;
  }
  function tell(message, error=false) { status.textContent=message; status.dataset.error=String(error); }
  function display(rows, profile, projects = savedPublishedProjects) {
    const entries=normalize(rows);
    storedSecondValue=entries[1].value;
    savedPublishedProjects=Array.isArray(projects)?projects:savedPublishedProjects;
    if(profile){
      savedStartDate=profile.experience_start_date || null;
      savedExperienceText=profile.experience_text || '2025 till date';
    }
    entries.forEach((entry,i)=>{
      if(i!==1)form.elements.namedItem(`value${i}`).value=entry.value;
      form.elements.namedItem(`label${i}`).value=entry.label;
    });
    updateCalculatedExperience();
    updateProjectCounts();
    savedSnapshot=JSON.stringify([...form.querySelectorAll('input:not([readonly])')].map(input=>input.value));uiDirty();
  }
  function snapshot() {
    const entries = Array.from({length:3},(_,i)=>({
      label: form.elements.namedItem(`label${i}`).value.trim().replace(/\s+/gu,' '),
      value: (i===1 ? storedSecondValue : form.elements.namedItem(`value${i}`).value).trim().replace(/\s+/gu,' ')
    }));
    for (let i=0;i<entries.length;i++) {
      if(!valid(entries[i].value,24)) throw new Error(`Statistic ${i+1}: value must be 1–24 printable characters.`);
      if(!valid(entries[i].label,64)) throw new Error(`Statistic ${i+1}: label must be 1–64 printable characters.`);
    }
    return entries;
  }
  async function getOwnerClient() {
    const client = window.supabaseClient;
    const config = window.PORTFOLIO_CONFIG;
    if (!client || !config) throw new Error('Portfolio database connection is unavailable.');
    const timed=window.AdminWorkspace?.withTimeout || ((request)=>request);
    const { data:{ user }={}, error } = await timed(client.auth.getUser(),9000,'Owner verification');
    if (error || !user || user.email?.toLowerCase() !== config.ownerEmail?.toLowerCase())
      throw new Error('Sign in as the portfolio owner to manage homepage statistics.');
    return client;
  }
  async function refresh() {
    if (busy) return;
    busy = true;
    ownerReady = false;
    button.disabled = true;
    tell('Loading shared homepage statistics…');
    try {
      const client = await getOwnerClient();
      const timed=window.AdminWorkspace?.withTimeout || ((request)=>request);
      const [profileResult, projectsResult] = await Promise.all([
        timed(client.from('portfolio_profile').select('homepage_stats,experience_start_date,experience_text').eq('id','main').single(),9000,'Loading homepage statistics'),
        timed(client.from('portfolio_projects').select('category,is_published').eq('is_published',true),9000,'Loading published project statistics')
      ]);
      const {data,error}=profileResult;
      if (error || !data) throw error || new Error('Homepage settings could not be loaded.');
      if (!projectsResult.error) savedPublishedProjects=Array.isArray(projectsResult.data)?projectsResult.data:[];
      display(data.homepage_stats, data, savedPublishedProjects);
      ownerReady = true;
      tell('Published quick stats loaded. Saving here publishes these labels and values immediately; the experience start date is saved in Public Profile.');uiDirty();
    } catch (error) {
      tell(`${error.message || 'Could not load statistics.'} Existing form values were preserved; no changes have been published.`,true);
    } finally { busy=false; button.disabled=!ownerReady; }
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy || !ownerReady) return;
    let entries;
    try { entries=snapshot(); }
    catch (error) {tell(error.message,true);return;}
    busy=true;button.disabled=true;
    tell('Publishing quick stats…');uiDirty();
    try {
      const client=await getOwnerClient();
      const timed=window.AdminWorkspace?.withTimeout || ((request)=>request);
      const {data,error}=await timed(client.from('portfolio_profile')
        .update({homepage_stats:entries}).eq('id','main').select('homepage_stats,experience_start_date,experience_text').single(),10000,'Saving homepage statistics');
      if (error || !data || JSON.stringify(data.homepage_stats)!==JSON.stringify(entries))
        throw error || new Error('Could not verify the saved statistics.');
      display(data.homepage_stats, data, savedPublishedProjects);
      window.AdminUnsaved?.markSaved(form);
      window.PortfolioPublishing?.notify('stats');
      tell('Homepage statistics saved. Experience is automatically calculated from your saved Public Profile start date.');
    } catch(error) {tell(error.message || 'Save failed; your last published values remain unchanged.',true);}
    finally {busy=false;button.disabled=!ownerReady;}
  });
  form.addEventListener('input',uiDirty);form.addEventListener('change',uiDirty);
  // Reflect an edited profile date immediately as a read-only preview; the date
  // itself is published only when the owner saves the Public Profile form.
  document.getElementById('experienceStartDate')?.addEventListener('input', event => {
    updateCalculatedExperience(event.target.value || null);
  });
  window.addEventListener('portfolio-admin-profile-loaded', event => {
    if(!event.detail)return;
    savedStartDate=event.detail.experience_start_date||null;
    updateCalculatedExperience();
  });
  const rerender = () => { updateCalculatedExperience(); if(!document.hidden && !busy) void refreshProjectCounts(); };
  window.addEventListener('focus', rerender);
  document.addEventListener('visibilitychange', () => {if(!document.hidden)rerender();});
  window.setInterval(rerender, 60*60*1000);
  window.addEventListener('portfolio-content-published', event => { if(event.detail?.kind==='projects') void refreshProjectCounts(); });
  // Initial owner screen may be hidden during authentication. Reads require owner auth.
  const ready = () => void refresh();
  window.addEventListener('portfolio-admin-session-ready',ready);
  window.supabaseClient?.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_IN') window.setTimeout(ready, 0);
    if (event === 'SIGNED_OUT') { ownerReady=false; button.disabled=true; tell('Sign in as the owner to edit homepage statistics.'); }
  });
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden && !busy && !ownerReady) void refresh(); });
  window.setTimeout(ready,0);
})();
