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
      action('↑','v50-cert-up',()=>{if(row.previousElementSibling){rows.insertBefore(row,row.previousElementSibling);refresh();}}),
      action('↓','v50-cert-down',()=>{if(row.nextElementSibling){rows.insertBefore(row.nextElementSibling,row);refresh();}}),
      action('Remove','v50-cert-remove',()=>{row.remove();refresh();message('Credential removed from the editor. Save to publish changes.');})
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
  function load(profile){
    if(!profile||active)return;
    const data=profile.site_copy?.['profile.certifications'];
    rows.replaceChildren();
    if(Array.isArray(data)) data.filter(x=>x&&typeof x==='object').forEach(add);
    // The legacy single-text certification field is retired. Only managed entries are editable.
    message(rows.children.length?'Edit credentials and save to publish.':'No credentials yet. Choose Add certification.');
  }
  window.setOwnerCertificationsFromProfile=load;
  if(window.currentProfile)load(window.currentProfile);
  $('v50AddCertification')?.addEventListener('click',()=>{
    const row=add();row.querySelector('.v50-cert-name')?.focus();message('New certification added to the editor. Save to publish.');
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(active)return;
    active=true;save.disabled=true;message('Verifying owner and saving certifications…');
    try{
      const entries=[];const unique=new Set();
      for(const row of rows.children){
        const read=cls=>row.querySelector('.'+cls).value.trim();
        const name=read('v50-cert-name'),issuer=read('v50-cert-issuer');
        if(!name||!issuer)throw Error('Every certification needs a name and issuing organisation. Remove blank rows.');
        const identity=(name+'|'+issuer).toLocaleLowerCase();
        if(unique.has(identity))throw Error('This certification and issuing organisation are listed more than once.');
        unique.add(identity);
        const url=read('v50-cert-url');
        if(url){const parsed=new URL(url);if(!['https:','http:'].includes(parsed.protocol))throw Error('Verification links must use HTTPS or HTTP.');}
        const issued=read('v50-cert-issue'),expires=read('v50-cert-expiry');
        if(issued&&expires&&expires<issued)throw Error('An expiry date cannot be before the issue date.');
        const badgeFile=row.querySelector('.v50-cert-badge').files?.[0]||null;
        if(badgeFile && (!['image/png','image/jpeg','image/webp'].includes(badgeFile.type)||badgeFile.size>2*1024*1024))
          throw Error('Certificate badges must be PNG, JPG or WebP images smaller than 2 MB.');
        entries.push({name,issuer,category:read('v50-cert-category'),issue_date:issued,expires,url,
          badge_path:row.dataset.badgePath||'', _badgeFile:badgeFile,
          featured:row.querySelector('.v50-cert-featured').checked,visible:row.querySelector('.v50-cert-visible').checked});
      }
      if(entries.length>100)throw Error('Please keep the public credentials list to 100 entries.');
      const client=window.supabaseClient,expected=window.PORTFOLIO_CONFIG?.ownerEmail;
      if(!client||!expected)throw Error('Studio configuration unavailable.');
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError||!auth?.user||auth.user.email?.toLowerCase()!==expected.toLowerCase())throw Error('Sign in with the portfolio owner account.');
      const {data:fresh,error:fetchError}=await client.from('portfolio_profile').select('site_copy,updated_at').eq('id','main').single();
      if(fetchError||!fresh)throw fetchError||Error('Cannot read current profile.');
      // Upload only explicitly selected owner-approved badge images.
      for(const item of entries){
        if(item._badgeFile){
          if(typeof window.uploadToBucket!=='function')throw Error('Media uploader not available. Refresh Studio and try again.');
          item.badge_path=await window.uploadToBucket(item._badgeFile,'certifications');
        }
        delete item._badgeFile;
      }
      const copy=fresh.site_copy&&typeof fresh.site_copy==='object'&&!Array.isArray(fresh.site_copy)?{...fresh.site_copy}:{};
      copy['profile.certifications']=entries;
      const {data,error}=await client.from('portfolio_profile')
        .update({site_copy:copy,updated_at:new Date().toISOString()}).eq('id','main').eq('updated_at',fresh.updated_at)
        .select('id,site_copy,updated_at').single();
      if(error||!data)throw error||Error('Profile changed while saving. Reload and try again.');
      if(JSON.stringify(data.site_copy?.['profile.certifications'])!==JSON.stringify(entries))throw Error('Saved certifications could not be verified.');
      window.currentProfile={...(window.currentProfile||{}),site_copy:data.site_copy,updated_at:data.updated_at};
      window.AdminUnsaved?.markSaved(form);window.PortfolioPublishing?.notify('profile');
      rows.replaceChildren();entries.forEach(add);
      message(`Saved ${entries.length} ${entries.length===1?'certification':'certifications'}. Changes will appear on the public portfolio when it reloads.`);
    }catch(error){message(error?.message||'Could not save certifications.',true);}
    finally{active=false;save.disabled=false;}
  });
})();
