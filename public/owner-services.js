/* Editable public What I Do cards; reuse the existing JSON column, preserve other editors. */
(() => { 'use strict';
  const form=document.getElementById('studioServicesForm');
  const status=document.getElementById('studioServicesStatus');
  const save=document.getElementById('studioServicesSave');
  if(!form||!status||!save)return;
  const fields=[...form.querySelectorAll('[name^="services."]')];
  const initialValues=new Map(fields.map(input=>[input.name,input.value]));
  let dirty=false,loaded=false;
  const tell=(text,error=false)=>{status.textContent=text;status.dataset.error=String(error);};
  const val=(name)=>form.elements.namedItem(name)?.value.trim()||'';
  const withTimeout=(query,name)=>window.AdminWorkspace.withTimeout(query,10000,name);
  const permitted=async()=>{
    const client=window.supabaseClient;
    if(!client)throw Error('Profile connection is not ready. Sign in again.');
    const {data,error}=await withTimeout(client.auth.getUser(),'Verifying owner');
    if(error)throw error;
    if(data?.user?.email?.toLowerCase()!==window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase())throw Error('Owner sign-in required.');
    return client;
  };
  const copy=(row)=>row?.site_copy&&typeof row.site_copy==='object'&&!Array.isArray(row.site_copy)?row.site_copy:{};
  async function load(){
    if(dirty||document.getElementById('adminPanel')?.classList.contains('hidden'))return;
    try{
      tell('Loading published service cards…');
      const client=await permitted();
      const {data,error}=await withTimeout(client.from('portfolio_profile').select('site_copy').eq('id','main').single(),'Loading services');
      if(error)throw error;
      const settings=copy(data);
      for(const input of fields){input.value=typeof settings[input.name]==='string' ? settings[input.name] : initialValues.get(input.name)||'';}
      dirty=false;loaded=true;tell('You are viewing the latest saved card descriptions.');
    }catch(e){tell('Service settings could not be loaded: '+e.message,true);}
  }
  form.addEventListener('input',()=>{dirty=true;tell('Unpublished changes · Save to update the public homepage.');});
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(save.disabled)return;
    save.disabled=true;save.setAttribute('aria-busy','true');tell('Publishing your service cards…');
    try{
      const client=await permitted();
      const {data:before,error:beforeError}=await withTimeout(client.from('portfolio_profile').select('site_copy,updated_at').eq('id','main').single(),'Checking saved services');
      if(beforeError)throw beforeError;
      const next={...copy(before)};
      for(let i=0;i<4;i++){
        for(const key of ['title','description','tags']){
          const value=val(`services.${i}.${key}`);
          if(key!=='tags'&&!value)throw Error('Every service needs a title and description.');
          if(value || key==='tags')next[`services.${i}.${key}`]=value;
          else delete next[`services.${i}.${key}`];
        }
      }
      const update=client.from('portfolio_profile').update({site_copy:next,updated_at:new Date().toISOString()}).eq('id','main');
      const result=before?.updated_at ? update.eq('updated_at',before.updated_at):update;
      const {data:saved,error}=await withTimeout(result.select('site_copy').single(),'Saving service cards');
      if(error)throw error;
      if(!saved?.site_copy||!Object.keys(next).filter(k=>k.startsWith('services.')).every(k=>saved.site_copy[k]===next[k]))throw Error('Service card changes were not confirmed. Another editor may have updated the profile; reload and try again.');
      dirty=false;window.AdminUnsaved?.markSaved(form);window.PortfolioPublishing?.notify('services');tell('Published successfully. The public What I Do cards are updated.');
    }catch(error){tell('Could not publish: '+(error.message||'Please retry.'),true);}
    finally{save.disabled=false;save.removeAttribute('aria-busy');}
  });
  document.getElementById('tab-services')?.addEventListener('click',()=>{if(!loaded&&!dirty)void load();});
  window.addEventListener('portfolio-admin-session-ready',()=>{if(document.getElementById('tab-services')?.getAttribute('aria-selected')==='true')void load();});
})();
