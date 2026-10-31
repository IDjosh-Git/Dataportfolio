/* Owner-only editing for the public homepage quick statistics. No new auth system. */
(() => {
  'use strict';
  const form = document.getElementById('homepageStatsForm');
  if (!form) return;
  const button = document.getElementById('saveHomepageStats');
  const status = document.getElementById('homepageStatsStatus');
  const defaults = [
    {label:'Published projects',value:'12'},
    {label:'Experience since',value:'2025'},
    {label:'Industry categories',value:'8'}
  ];
  const valid = (str,max) => typeof str === 'string' && str.trim().length > 0 && str.trim().length <= max && !/[\u0000-\u001f\u007f]/u.test(str);
  const normalize = rows => Array.isArray(rows) && rows.length===3 && rows.every(row=>row && valid(row.label,64) && valid(row.value,24)) ? rows : defaults;
  let busy = false;
  let ownerReady = false;
  function tell(message, error=false) { status.textContent=message; status.dataset.error=String(error); }
  function display(rows) {
    normalize(rows).forEach((entry,i)=>{
      form.elements.namedItem(`value${i}`).value=entry.value;
      form.elements.namedItem(`label${i}`).value=entry.label;
    });
  }
  function snapshot() {
    const entries = Array.from({length:3},(_,i)=>({
      label: form.elements.namedItem(`label${i}`).value.trim().replace(/\s+/gu,' '),
      value: form.elements.namedItem(`value${i}`).value.trim().replace(/\s+/gu,' ')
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
      const {data,error} = await timed(client.from('portfolio_profile').select('homepage_stats').eq('id','main').single(),9000,'Loading homepage statistics');
      if (error || !data) throw error || new Error('Homepage settings could not be loaded.');
      display(data.homepage_stats);
      ownerReady = true;
      tell('Saved site-wide values loaded. Edit labels or values, then save to publish.');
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
    tell('Publishing the new homepage statistics…');
    try {
      const client=await getOwnerClient();
      const timed=window.AdminWorkspace?.withTimeout || ((request)=>request);
      const {data,error}=await timed(client.from('portfolio_profile')
        .update({homepage_stats:entries}).eq('id','main').select('homepage_stats').single(),10000,'Saving homepage statistics');
      if (error || !data || JSON.stringify(data.homepage_stats)!==JSON.stringify(entries))
        throw error || new Error('Could not verify the saved statistics.');
      display(data.homepage_stats);
      window.AdminUnsaved?.markSaved(form);
      tell('Homepage statistics published for all visitors. Refresh the public page to view the update.');
    } catch(error) {tell(error.message || 'Save failed; your last published values remain unchanged.',true);}
    finally {busy=false;button.disabled=!ownerReady;}
  });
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
