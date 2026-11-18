/* V50: Credentials manager, stored as an owner-managed JSON array in portfolio_profile.site_copy. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const form = $('v50CertificationsForm');
  if (!form) return;
  const rows = $('v50CertificationRows');
  const status = $('v50CertificationStatus');
  const save = $('v50SaveCertifications');
  let active = false;
  let savedEntries = [];
  let editingIndex = -1;
  const draftKey='portfolio.owner.certificationDraft.v1';
  let dirty=false;
  function snapshot(){
    const row=rows.firstElementChild;if(!row)return null;
    const value=cls=>row.querySelector('.'+cls)?.value||'';
    return {editingIndex,entry:{name:value('v50-cert-name'),issuer:value('v50-cert-issuer'),category:value('v50-cert-category'),issue_date:value('v50-cert-issue'),expires:value('v50-cert-expiry'),url:value('v50-cert-url'),badge_path:row.dataset.badgePath||'',visible:row.querySelector('.v50-cert-visible')?.checked!==false,featured:!!row.querySelector('.v50-cert-featured')?.checked}};
  }
  function storeDraft(){dirty=true;try{sessionStorage.setItem(draftKey,JSON.stringify(snapshot()));}catch(_){}}
  function clearDraft(){dirty=false;try{sessionStorage.removeItem(draftKey);}catch(_){}}
  function restoreDraft(){
    try{const raw=sessionStorage.getItem(draftKey);if(!raw)return false;
      const draft=JSON.parse(raw);if(!draft?.entry)return false;
      editingIndex=Number.isInteger(draft.editingIndex)?draft.editingIndex:-1;
      rows.replaceChildren();add(draft.entry);save.textContent=editingIndex>=0?'Update certification':'Save certification';dirty=true;
      message('Your unfinished certificate has been restored. Choose the badge image again if you selected one.');return true;
    }catch(_){return false;}
  }
  form.addEventListener('input',storeDraft);
  form.addEventListener('change',storeDraft);
  window.addEventListener('pagehide',()=>{if(dirty)storeDraft();});
  function readableError(error){
    const raw=String(error?.message||error||'');
    if(/failed to fetch|networkerror|network request failed|load failed/i.test(raw))return 'Connection interrupted while saving. Your certificate details are still here. Check your connection and retry; if the save may have completed, refresh the saved list first to avoid duplicates.';
    return raw||'Could not save certification. Your entries are still here.';
  }
  async function networkStep(task,label,{retryRead=false}={}){
    for(let attempt=0;attempt<(retryRead?2:1);attempt++){
      try{
        const result=await task();
        if(result?.error && /failed to fetch|networkerror|network request failed|load failed/i.test(String(result.error.message||'')))throw result.error;
        return result;
      }catch(error){
        if(attempt===0&&retryRead&&/failed to fetch|networkerror|network request failed|load failed/i.test(String(error?.message||error))){await new Promise(resolve=>setTimeout(resolve,650));continue;}
        throw new Error(`${label}: ${readableError(error)}`);
      }
    }
  }

  const savedList = $('v5829SavedCerts');
  function message(text,error=false){status.textContent=text;status.dataset.error=String(error);}
  function field(label,cls,type='text',value='',max=160){
    const container=document.createElement('label');container.className='v50-cert-field';
    const caption=document.createElement('span');caption.textContent=label;
    const input=document.createElement('input');input.className=cls;input.type=type;
    if(type==='text'||type==='url')input.maxLength=max;
    input.value=value||'';
    container.append(caption,input);return container;
  }
  function option(label,value,checked=false){
    const container=document.createElement('label');container.className='v50-cert-check';
    const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.className=value;checkbox.checked=checked;
    const text=document.createElement('span');text.textContent=label;container.append(checkbox,text);return container;
  }
  function refresh(){
    [...rows.children].forEach((row,i,array)=>{
      row.querySelector('.v50-cert-number').textContent=String(i+1).padStart(2,'0');
      row.querySelector('.v50-cert-up').disabled=i===0;
      row.querySelector('.v50-cert-down').disabled=i===array.length-1;
    });
  }
  function action(label,cls,handler){
    const b=document.createElement('button');b.type='button';b.className='btn btn-secondary '+cls;b.textContent=label;b.addEventListener('click',handler);return b;
  }
  function add(entry={}){
    const row=document.createElement('fieldset');row.className='v50-cert-editor-row';row.dataset.badgePath=entry.badge_path||'';
    const legend=document.createElement('legend');legend.textContent='Credential';
    const heading=document.createElement('div');heading.className='v50-cert-editor-head';
    const number=document.createElement('strong');number.className='v50-cert-number';
    const controls=document.createElement('div');controls.className='v50-cert-row-actions';
    controls.append(
      action('↑','v50-cert-up',()=>{if(row.previousElementSibling){rows.insertBefore(row,row.previousElementSibling);refresh();storeDraft();}}),
      action('↓','v50-cert-down',()=>{if(row.nextElementSibling){rows.insertBefore(row.nextElementSibling,row);refresh();storeDraft();}}),
      action('Remove','v50-cert-remove',()=>{row.remove();refresh();storeDraft();message('Credential removed from the editor. Save to publish changes.');})
    );
    heading.append(number,controls);
    const grid=document.createElement('div');grid.className='v50-cert-fields';
    grid.append(
      field('Certification / credential name','v50-cert-name','text',entry.name,180),
      field('Issuing organisation','v50-cert-issuer','text',entry.issuer,120),
      field('Category (optional)','v50-cert-category','text',entry.category,80),
      field('Issue date','v50-cert-issue','month',entry.issue_date),
      field('Expiry date (optional)','v50-cert-expiry','month',entry.expires),
      field('Official verification URL (optional)','v50-cert-url','url',entry.url,500)
    );
    const badgeField=field('Credential badge image (optional, PNG/JPG/WebP, max 2 MB)','v50-cert-badge','file');
    badgeField.querySelector('input').accept='image/png,image/jpeg,image/webp';
    if(entry.badge_path){const current=document.createElement('small');current.textContent='Current badge saved. Upload a new one to replace it.';badgeField.append(current);}
    grid.append(badgeField);
    const flags=document.createElement('div');flags.className='v50-cert-flags';
    flags.append(option('Visible on public portfolio','v50-cert-visible',entry.visible!==false),option('Featured (prioritise among first three)','v50-cert-featured',entry.featured===true));
    row.append(legend,heading,grid,flags);rows.append(row);refresh();return row;
  }
  function renderSaved(){
    savedList.replaceChildren();
    $('v5829CertCount').textContent=`(${savedEntries.length})`;
    if(!savedEntries.length){const empty=document.createElement('p');empty.textContent='No certifications saved yet.';savedList.append(empty);return;}
    savedEntries.forEach((entry,index)=>{
      const item=document.createElement('div');item.className='v5829-saved-item';
      const details=document.createElement('div');details.className='v5829-saved-detail';
      const title=document.createElement('strong');title.textContent=entry.name;
      const subtitle=document.createElement('small');subtitle.textContent=[entry.issuer,entry.issue_date,entry.category].filter(Boolean).join(' · ');
      details.append(title,subtitle);
      const controls=document.createElement('div');controls.className='v5829-saved-actions';
      controls.append(action('Edit','v5829-edit',()=>{
        if(active)return;
        editingIndex=index;rows.replaceChildren();add(entry);storeDraft();
        save.textContent='Update certification';rows.querySelector('.v50-cert-name')?.focus();
        message('Editing saved certification. Save to update this entry.');
      }),action('Delete','v5829-delete',async()=>{
        if(active||!window.confirm('Delete this saved certification?'))return;
        const previous=savedEntries;const next=previous.filter((_,i)=>i!==index);
        active=true;save.disabled=true;
        try{await persist(next);savedEntries=next;editingIndex=-1;clearDraft();resetDraft();renderSaved();message('Certification deleted successfully.');}
        catch(error){message(readableError(error),true);}
        finally{active=false;save.disabled=false;}
      }));
      item.append(details,controls);savedList.append(item);
    });
  }
  function resetDraft(){editingIndex=-1;rows.replaceChildren();add();save.textContent='Save certification';}
  function load(profile){
    if(!profile||active)return;
    const data=profile.site_copy?.['profile.certifications'];
    savedEntries=Array.isArray(data)?data.filter(x=>x&&typeof x==='object').map(x=>({...x})):[];
    if(!dirty&&!restoreDraft())resetDraft();renderSaved();if(!dirty)message('Enter one certification and save. The form clears after a successful save.');
  }
  window.setOwnerCertificationsFromProfile=load;
  if(window.currentProfile)load(window.currentProfile);
  else if(!restoreDraft())resetDraft();
  async function persist(entries){
    const client=window.supabaseClient,expected=window.PORTFOLIO_CONFIG?.ownerEmail;
    if(!client||!expected)throw Error('Studio configuration unavailable.');
    const {data:auth,error:authError}=await networkStep(()=>client.auth.getUser(),'Authentication request',{retryRead:true});
    if(authError||!auth?.user||auth.user.email?.toLowerCase()!==expected.toLowerCase())throw Error('Sign in with the portfolio owner account.');
    const {data:fresh,error:fetchError}=await networkStep(()=>client.from('portfolio_profile').select('site_copy,updated_at').eq('id','main').single(),'Reading saved certificates',{retryRead:true});
    if(fetchError||!fresh)throw fetchError||Error('Cannot read current profile.');
    for(const item of entries){if(item._badgeFile){
      if(typeof window.uploadToBucket!=='function')throw Error('Media uploader unavailable.');
      item.badge_path=await networkStep(()=>window.uploadToBucket(item._badgeFile,'certifications'),'Badge upload');
    }delete item._badgeFile;}
    const copy=fresh.site_copy&&typeof fresh.site_copy==='object'&&!Array.isArray(fresh.site_copy)?{...fresh.site_copy}:{};
    // Refuse to overwrite changes made in another session.
    if(JSON.stringify(copy['profile.certifications']||[])!==JSON.stringify(savedEntries))throw Error('Certifications changed in another session. Reload before saving.');
    copy['profile.certifications']=entries;
    const {data,error}=await networkStep(()=>client.from('portfolio_profile').update({site_copy:copy,updated_at:new Date().toISOString()})
      .eq('id','main').eq('updated_at',fresh.updated_at).select('id,site_copy,updated_at').single(),'Saving certificate');
    if(error||!data)throw error||Error('Profile changed while saving. Reload and try again.');
    if(JSON.stringify(data.site_copy?.['profile.certifications'])!==JSON.stringify(entries))throw Error('Saved certifications could not be verified.');
    window.currentProfile={...(window.currentProfile||{}),site_copy:data.site_copy,updated_at:data.updated_at};
    window.AdminUnsaved?.markSaved(form);window.PortfolioPublishing?.notify('profile');
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(active)return;
    active=true;save.disabled=true;message('Verifying owner and saving certifications…');
    try{
      const draft=[];
      for(const row of rows.children){
        const read=cls=>row.querySelector('.'+cls).value.trim();
        const name=read('v50-cert-name'),issuer=read('v50-cert-issuer');
        if(!name||!issuer)throw Error('Certification name and issuing organisation are required.');
        const url=read('v50-cert-url');
        if(url){const parsed=new URL(url);if(!['https:','http:'].includes(parsed.protocol))throw Error('Verification links must use HTTPS or HTTP.');}
        const issued=read('v50-cert-issue'),expires=read('v50-cert-expiry');
        if(issued&&expires&&expires<issued)throw Error('Expiry cannot precede issue date.');
        const badgeFile=row.querySelector('.v50-cert-badge').files?.[0]||null;
        if(badgeFile&&(!['image/png','image/jpeg','image/webp'].includes(badgeFile.type)||badgeFile.size>2*1024*1024))throw Error('Badge must be PNG, JPG or WebP, max 2 MB.');
        draft.push({name,issuer,category:read('v50-cert-category'),issue_date:issued,expires,url,
          badge_path:row.dataset.badgePath||'',_badgeFile:badgeFile,
          featured:row.querySelector('.v50-cert-featured').checked,visible:row.querySelector('.v50-cert-visible').checked});
      }
      if(draft.length!==1)throw Error('Enter one certification at a time.');
      const entries=savedEntries.map(x=>({...x}));
      if(editingIndex>=0)entries[editingIndex]=draft[0];else entries.push(draft[0]);
      if(entries.length>100)throw Error('Maximum 100 certifications.');
      const unique=new Set();
      for(const item of entries){const key=(item.name+'|'+item.issuer).toLocaleLowerCase();if(unique.has(key))throw Error('This certification and issuer already exist.');unique.add(key);}
      await persist(entries);
      savedEntries=entries;clearDraft();resetDraft();renderSaved();
      message('Certification saved successfully. The form is ready for the next entry.');
    }catch(error){message(readableError(error),true);}
    finally{active=false;save.disabled=false;}
  });
})();
