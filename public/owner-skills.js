/* Skills editor: manages the ordered public list of skill names. */
(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const form = byId('skillsEditorForm');
  if (!form) return;
  const list = byId('skillEditorRows');
  const addButton = byId('addSkillRow');
  const saveButton = byId('saveSkillsButton');
  const status = byId('skillsSaveStatus');
  const taxonomy = window.PortfolioSkills;
  if (!taxonomy) { console.error('Skills taxonomy failed to load.'); return; }
  function announce(message, error = false) {
    status.hidden = false;
    status.textContent = message;
    status.dataset.error = String(error);
  }

  function makeButton(text, label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'skill-row-action';
    button.textContent = text;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', action);
    return button;
  }

  function updateCategory(row) {
    const category = row.querySelector('.skill-category').value || taxonomy.infer(row.querySelector('.skill-name').value);
    const badge = row.querySelector('.skill-category-preview');
    row.dataset.skillTone = taxonomy.info(category).tone;
    badge.textContent = category;
    badge.title = 'Public category: ' + category;
    row.querySelector('.skill-description')?.setAttribute('aria-label', 'Professional application for ' + (row.querySelector('.skill-name').value.trim() || 'new skill'));
  }
  function updateSummary() {
    const rows = [...list.querySelectorAll('.skill-editor-row')];
    byId('skillsCount').textContent = String(rows.length);
    byId('skillsCategoryCount').textContent = String(new Set(rows.map(row => row.querySelector('.skill-category').value || taxonomy.infer(row.querySelector('.skill-name').value))).size);
  }
  function refreshPositions() {
    [...list.children].forEach((row, index, rows) => {
      row.querySelector('.skill-row-number').textContent = String(index + 1).padStart(2, '0');
      row.querySelector('.skill-up').disabled = index === 0;
      row.querySelector('.skill-down').disabled = index === rows.length - 1;
      row.querySelector('.skill-name').setAttribute('aria-label', `Skill ${index + 1} name`);
      updateCategory(row);
    });
    updateSummary();
  }

  const brandIconId = /^(?:logos|simple-icons|devicon|fa7-brands):[a-z0-9][a-z0-9-]{0,80}$/;
  function applyBrandPreview(row, statusText = '') {
    const field=row.querySelector('.skill-brand-icon');
    const preview=row.querySelector('.skill-brand-preview');
    const image=preview?.querySelector('img');
    const text=preview?.querySelector('span');
    const value=field?.value.trim()||'';
    if(!preview||!image||!text)return;
    if(brandIconId.test(value)){
      const [prefix,name]=value.split(':');
      image.src=`https://api.iconify.design/${prefix}/${name}.svg`;
      image.hidden=false;
      text.textContent=statusText||`Icon preview · ${value}`;
      preview.dataset.hasIcon='true';
    }else{
      image.removeAttribute('src');image.hidden=true;
      text.textContent=statusText||'Type a tool name to find its official logo.';
      preview.dataset.hasIcon='false';
    }
  }
  function createRow(name = '', description = '', metadata = {}) {
    const row = document.createElement('article');
    row.className = 'skill-editor-row';
    const heading = document.createElement('div');
    heading.className = 'skill-row-head';
    const number = document.createElement('strong');
    number.className = 'skill-row-number';
    number.textContent = String(list.children.length + 1).padStart(2, '0');
    const controls = document.createElement('div');
    controls.className = 'skill-row-controls';
    controls.append(
      makeButton('↑', 'Move skill up', () => {
        if (row.previousElementSibling) list.insertBefore(row, row.previousElementSibling);
        refreshPositions();
      }),
      makeButton('↓', 'Move skill down', () => {
        if (row.nextElementSibling) list.insertBefore(row, row.nextElementSibling.nextSibling);
        refreshPositions();
      }),
      makeButton('Remove', 'Remove this skill', () => {
        row.remove();
        refreshPositions();
        announce('Skill removed from the editor. Save skills to publish your changes.');
      })
    );
    controls.children[0].classList.add('skill-up');
    controls.children[1].classList.add('skill-down');
    const categoryPreview = document.createElement('span');
    categoryPreview.className = 'skill-category-preview';
    categoryPreview.setAttribute('aria-label', 'Selected public category');
    heading.append(number, categoryPreview, controls);
    const nameLabel = document.createElement('label');
    const nameTitle = document.createElement('span');
    nameTitle.textContent = 'Skill name';
    const nameInput = document.createElement('input');
    nameInput.className = 'skill-name';
    nameInput.type = 'text';
    nameInput.maxLength = 120;
    nameInput.required = true;
    nameInput.setAttribute('list', 'skillSuggestions');
    nameInput.placeholder = 'e.g. Power BI';
    nameInput.value = name;
    nameLabel.append(nameTitle, nameInput);
    const descriptionLabel = document.createElement('label');
    descriptionLabel.className = 'skill-description-field';
    const descriptionTitle = document.createElement('span');
    descriptionTitle.textContent = 'Professional application (optional)';
    const descriptionInput = document.createElement('textarea');
    descriptionInput.className = 'skill-description';
    descriptionInput.rows = 3;
    descriptionInput.maxLength = 300;
    descriptionInput.placeholder = 'How you apply this skill in real projects, e.g. Build executive dashboards and reusable KPI measures.';
    descriptionInput.value = description;
    descriptionInput.setAttribute('aria-label', 'Professional application for ' + (name || 'new skill'));
    descriptionLabel.append(descriptionTitle, descriptionInput);
    const categoryLabel = document.createElement('label');
    categoryLabel.textContent = 'Category';
    const categoryInput = document.createElement('select');
    categoryInput.className = 'skill-category';
    for (const label of ['Automatic', 'Frontend', 'Backend', 'Tools', 'Business intelligence & reporting', 'Data preparation & engineering', 'Analytics & modeling', 'Professional & domain capabilities']) {
      const option = document.createElement('option'); option.value = label === 'Automatic' ? '' : label; option.textContent = label;
      categoryInput.append(option);
    }
    // Preserve pre-existing/custom categories even if they are not in the presets.
    if (metadata.category && ![...categoryInput.options].some(option => option.value === metadata.category)) {
      const custom = document.createElement('option'); custom.value = metadata.category; custom.textContent = metadata.category; categoryInput.append(custom);
    }
    categoryInput.value = metadata.category || '';
    categoryLabel.append(categoryInput);
    const kindLabel=document.createElement('label');kindLabel.textContent='Type';
    const kindInput=document.createElement('select');kindInput.className='skill-kind';
    for(const [value,label] of [['auto','Automatic (legacy)','auto'],['tool','Technical tool'],['capability','Professional capability']]){
      const option=document.createElement('option');option.value=value;option.textContent=label;kindInput.append(option);
    }
    kindInput.value=metadata.kind||'auto';kindLabel.append(kindInput);
    const keywordLabel=document.createElement('label');keywordLabel.textContent='Related project search term (optional)';
    const keywordInput=document.createElement('input');keywordInput.className='skill-project-keyword';keywordInput.maxLength=100;
    keywordInput.placeholder='e.g. Power BI';keywordInput.value=metadata.project_keyword||'';keywordLabel.append(keywordInput);
    const visibleLabel=document.createElement('label');visibleLabel.className='skill-visible-row';
    const visibleInput=document.createElement('input');visibleInput.type='checkbox';visibleInput.className='skill-visible';visibleInput.checked=metadata.visible!==false;
    const visibleText=document.createElement('span');visibleText.textContent='Show publicly';visibleLabel.append(visibleInput,visibleText);
    const proficiencyLabel = document.createElement('label'); proficiencyLabel.textContent = 'Proficiency (legacy, not displayed publicly)';
    const proficiencyInput = document.createElement('input'); proficiencyInput.className = 'skill-proficiency';
    proficiencyInput.type = 'number'; proficiencyInput.min = '0'; proficiencyInput.max = '100'; proficiencyInput.step = '1';
    proficiencyInput.value = Number.isInteger(metadata.proficiency) ? String(metadata.proficiency) : '';
    proficiencyLabel.append(proficiencyInput);
    const iconLabel = document.createElement('label'); iconLabel.textContent = 'Fallback symbol (optional)';
    const iconInput = document.createElement('input'); iconInput.className = 'skill-icon-key'; iconInput.maxLength = 50;
    iconInput.placeholder = 'e.g. code'; iconInput.pattern = '[a-zA-Z0-9_-]*'; iconInput.value = metadata.icon_key || '';
    iconLabel.append(iconInput);
    const brandIconLabel=document.createElement('label');brandIconLabel.className='skill-brand-icon-field';
    const brandIconTitle=document.createElement('span');brandIconTitle.textContent='Official tool icon ID';brandIconLabel.append(brandIconTitle);
    const brandIconInput=document.createElement('input');brandIconInput.className='skill-brand-icon';brandIconInput.type='text';brandIconInput.maxLength=90;
    brandIconInput.placeholder='AI fills this when a match is found';brandIconInput.pattern='(?:logos|simple-icons|devicon|fa7-brands):[a-z0-9][a-z0-9-]{0,80}';brandIconInput.value=metadata.brand_icon||'';
    brandIconInput.setAttribute('aria-label','Official tool icon ID');brandIconLabel.append(brandIconInput);
    const brandPreview=document.createElement('div');brandPreview.className='skill-brand-preview';brandPreview.setAttribute('role','status');
    const brandPreviewImage=document.createElement('img');brandPreviewImage.alt='';brandPreviewImage.hidden=true;brandPreviewImage.width=34;brandPreviewImage.height=34;brandPreviewImage.loading='lazy';
    const brandPreviewText=document.createElement('span');brandPreview.append(brandPreviewImage,brandPreviewText);
    const homeFeatureLabel=document.createElement('label');homeFeatureLabel.className='skill-homepage-feature';
    const homeFeatureInput=document.createElement('input');homeFeatureInput.type='checkbox';homeFeatureInput.className='skill-homepage-featured';const looksLikeCapability=/storytelling|dashboard (development|design)|reporting automation|semantic|kpi|data (cleaning|modelling|modeling)|data analysis|business analysis|data visualization|data visualisation|analytics strategy|project management|data engineering|reporting and|communication/i.test(name)&&metadata.kind!=='tool';
    homeFeatureInput.checked=metadata.homepage_featured===true||(metadata.homepage_featured!==false&&metadata.kind!=='capability'&&!looksLikeCapability);
    const homeFeatureText=document.createElement('span');homeFeatureText.textContent='Show this tool in the homepage icon row';homeFeatureLabel.append(homeFeatureInput,homeFeatureText);
    for (const control of [nameInput, categoryInput, proficiencyInput, iconInput, brandIconInput]) {
      control.addEventListener('input', () => { control.setCustomValidity(''); if (!control.checkValidity()) control.reportValidity(); });
    }
    const primaryFields = document.createElement('div');
    primaryFields.className = 'skill-primary-fields';
    primaryFields.append(nameLabel, kindLabel, categoryLabel, keywordLabel);
    const detailFields = document.createElement('div');
    detailFields.className = 'skill-detail-fields';
    detailFields.append(brandIconLabel, brandPreview, homeFeatureLabel, iconLabel, visibleLabel);
    // Preserve legacy proficiency values during edits without displaying arbitrary skill percentages.
    proficiencyInput.type='hidden';detailFields.append(proficiencyInput);
    row.append(heading, primaryFields, descriptionLabel, detailFields);
    applyBrandPreview(row, metadata.brand_icon ? 'Saved icon · change the tool name to request a new match.' : 'Type a tool name to find its official logo.');
    let iconLookupTimer=0,iconLookupRevision=0,manualBrandIcon=false;
    function updateHomepageFeature(){
      const guessedCapability=kindInput.value==='capability'||(kindInput.value==='auto'&&/storytelling|dashboard (development|design)|reporting automation|semantic|kpi|data (cleaning|modelling|modeling)|data analysis|business analysis|data visualization|data visualisation|analytics strategy|project management|data engineering|reporting and|communication/i.test(nameInput.value));
      homeFeatureLabel.hidden=guessedCapability;
      if(metadata.homepage_featured===undefined)homeFeatureInput.checked=!guessedCapability;
    }
    brandIconInput.addEventListener('input',()=>{manualBrandIcon=true;applyBrandPreview(row,'Manual icon ID. Use a real ID such as logos:microsoft-power-bi.');});
    async function suggestBrandIcon(){
      const requestedName=nameInput.value.trim();
      if(!requestedName||requestedName.length>100||kindInput.value==='capability')return;
      const revision=++iconLookupRevision;manualBrandIcon=false;
      brandPreview.dataset.loading='true';brandPreview.querySelector('span').textContent='AI is finding the official logo…';
      try{
        const sessionResult=await window.supabaseClient?.auth.getSession();
        const accessToken=sessionResult?.data?.session?.access_token;
        if(!accessToken)throw Error('Sign in again to request an AI icon.');
        const response=await fetch('/api/tool-icon',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+accessToken},body:JSON.stringify({toolName:requestedName}),cache:'no-store'});
        const result=await response.json().catch(()=>({}));
        if(revision!==iconLookupRevision||nameInput.value.trim()!==requestedName||manualBrandIcon)return;
        if(!response.ok)throw Error(result.error||'Icon suggestion is unavailable.');
        if(result.iconId&&brandIconId.test(result.iconId)){
          brandIconInput.value=result.iconId;
          applyBrandPreview(row,'AI matched an official logo · '+result.iconId);
        }else{
          brandIconInput.value='';
          applyBrandPreview(row,result.message||'No exact official logo was found. Try the product name, such as SQL Server or PostgreSQL.');
        }
      }catch(error){if(revision===iconLookupRevision&&!manualBrandIcon)applyBrandPreview(row,error.message||'Could not find an icon. You can enter an icon ID manually.');}
      finally{if(revision===iconLookupRevision)delete brandPreview.dataset.loading;}
    }
    nameInput.addEventListener('input', () => { updateCategory(row); updateSummary(); updateHomepageFeature(); window.clearTimeout(iconLookupTimer);iconLookupRevision++;brandIconInput.value='';applyBrandPreview(row);if(nameInput.value.trim())iconLookupTimer=window.setTimeout(suggestBrandIcon,700); });
    kindInput.addEventListener('change',updateHomepageFeature);
    categoryInput.addEventListener('change', () => { updateCategory(row); updateSummary(); });
    updateHomepageFeature();
    if(nameInput.value.trim()&&!metadata.brand_icon&&kindInput.value!=='capability')iconLookupTimer=window.setTimeout(suggestBrandIcon,500);
    list.appendChild(row);
    refreshPositions();
    return row;
  }

  // V58.29: Reuse the original skill editor fields, one draft at a time.
  const savedList=byId('v5829SavedSkills');
  let savedSkills=[];
  let editingName=null;
  let busy=false;
  function resetDraft(){
    editingName=null;list.replaceChildren();createRow();
    saveButton.textContent='Save skill';
  }
  function renderSaved(){
    savedList.replaceChildren();
    byId('v5829SkillCount').textContent=`(${savedSkills.length})`;
    byId('skillsCount').textContent=String(savedSkills.length);
    byId('skillsCategoryCount').textContent=String(new Set(savedSkills.map(x=>x.metadata.category||taxonomy.infer(x.name))).size);
    if(!savedSkills.length){const p=document.createElement('p');p.textContent='No saved skills yet.';savedList.append(p);}
    for(const skill of savedSkills){
      const item=document.createElement('div');item.className='v5829-saved-item';
      const detail=document.createElement('div');detail.className='v5829-saved-detail';
      const name=document.createElement('strong');name.textContent=skill.name;
      const info=document.createElement('small');info.textContent=[skill.metadata.category||taxonomy.infer(skill.name),skill.description].filter(Boolean).join(' · ');
      detail.append(name,info);
      const controls=document.createElement('div');controls.className='v5829-saved-actions';
      controls.append(makeButton('Edit','Edit '+skill.name,()=>{
        if(busy)return;
        editingName=skill.name;list.replaceChildren();createRow(skill.name,skill.description,skill.metadata);
        saveButton.textContent='Update skill';list.querySelector('.skill-name')?.focus();
        announce('Editing '+skill.name+'. Save to update this skill.');
      }),makeButton('Delete','Delete '+skill.name,async()=>{
        if(busy||!window.confirm('Delete '+skill.name+'?'))return;
        busy=true;saveButton.disabled=true;
        try{const next=savedSkills.filter(x=>x.name!==skill.name);await persist(next);savedSkills=next;resetDraft();renderSaved();announce('Skill deleted successfully.');}
        catch(error){announce(error?.message||'Could not delete skill.',true);}
        finally{busy=false;saveButton.disabled=false;}
      }));
      item.append(detail,controls);savedList.append(item);
    }
  }
  function load(profile){
    if(busy)return;
    savedSkills=(Array.isArray(profile?.skills)?profile.skills:[]).filter(x=>typeof x==='string').slice(0,80)
      .map(name=>({name,description:profile.skill_descriptions?.[name]||'',metadata:{...(profile.skill_metadata?.[name]||{})}}));
    resetDraft();renderSaved();
    status.hidden=true;
    window.dispatchEvent(new CustomEvent('portfolio-skills-updated'));
  }
  window.setOwnerSkillsFromProfile=load;
  if(window.currentProfile)load(window.currentProfile);
  else resetDraft();
  // Legacy dashboard shortcuts now focus the existing reusable editor.
  addButton.addEventListener('click',()=>list.querySelector('.skill-name')?.focus());
  byId('goToSkills')?.addEventListener('click',()=>{
    document.querySelector('[data-tab="skills"]')?.click();
    form.scrollIntoView({behavior:'smooth',block:'start'});
  });
  async function persist(entries){
    if(!window.supabaseClient||!window.PORTFOLIO_CONFIG?.ownerEmail)throw Error('Admin configuration is missing.');
    const {data:userData,error:userError}=await window.supabaseClient.auth.getUser();
    if(userError||!userData?.user||userData.user.email?.toLowerCase()!==window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase())throw Error('Sign in with the owner account.');
    const names=entries.map(x=>x.name),descriptions={},metadata={};
    entries.forEach(x=>{if(x.description)descriptions[x.name]=x.description;metadata[x.name]=x.metadata;});
    const {data,error}=await window.supabaseClient.from('portfolio_profile')
      .update({skills:names,skill_descriptions:descriptions,skill_metadata:metadata,updated_at:new Date().toISOString()})
      .eq('id','main').select('id,skills,skill_descriptions,skill_metadata');
    if(error)throw error;
    if(!data||data.length!==1)throw Error('Could not verify saved skills. Check owner permissions.');
    if(JSON.stringify(data[0].skills)!==JSON.stringify(names))throw Error('Saved skills could not be verified.');
    window.currentProfile={...(window.currentProfile||{}),...data[0]};
    window.AdminUnsaved?.markSaved(form);window.PortfolioPublishing?.notify('skills');
    try{localStorage.setItem('portfolio-skills-updated',String(Date.now()));}catch(_){}
    try{const channel=new BroadcastChannel('portfolio-skills');channel.postMessage({type:'skills-updated'});channel.close();}catch(_){}
    window.dispatchEvent(new CustomEvent('portfolio-skills-updated'));
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;
    const row=list.querySelector('.skill-editor-row');if(!row)return;
    const name=row.querySelector('.skill-name').value.trim();
    if(!name){announce('Enter a skill name.',true);row.querySelector('.skill-name').focus();return;}
    const description=row.querySelector('.skill-description').value.trim();
    const rawProficiency=row.querySelector('.skill-proficiency').value.trim();
    const icon_key=row.querySelector('.skill-icon-key').value.trim();
    const brand_icon=row.querySelector('.skill-brand-icon').value.trim();
    if(brand_icon&&!brandIconId.test(brand_icon)){announce('Use a valid official icon ID, such as logos:microsoft-power-bi.',true);return;}
    if(rawProficiency&&(!/^\d{1,3}$/.test(rawProficiency)||Number(rawProficiency)>100)){announce('Proficiency must be between 0 and 100.',true);return;}
    if(icon_key&&!/^[a-zA-Z0-9_-]{1,50}$/.test(icon_key)){announce('Icon key contains invalid characters.',true);return;}
    const metadata={category:row.querySelector('.skill-category').value,proficiency:rawProficiency===''?null:Number(rawProficiency),
      icon_key,brand_icon:row.querySelector('.skill-brand-icon').value.trim(),homepage_featured:row.querySelector('.skill-homepage-featured').checked,
      kind:row.querySelector('.skill-kind').value,visible:row.querySelector('.skill-visible').checked,
      project_keyword:row.querySelector('.skill-project-keyword').value.trim()};
    const next=savedSkills.map(x=>({...x}));
    const entry={name,description,metadata};
    const index=editingName===null?-1:next.findIndex(x=>x.name===editingName);
    if(editingName!==null&&index<0){announce('Original skill no longer exists. Reload and retry.',true);return;}
    if(next.some((x,i)=>i!==index&&x.name.toLocaleLowerCase()===name.toLocaleLowerCase())){announce('This skill is already saved.',true);return;}
    if(index>=0)next[index]=entry;else next.push(entry);
    if(next.length>80){announce('Maximum 80 skills.',true);return;}
    busy=true;saveButton.disabled=true;announce('Saving skill…');
    try{await persist(next);savedSkills=next;resetDraft();renderSaved();announce('Skill saved successfully. The form is ready for the next entry.');}
    catch(error){announce(error?.message||'Could not save skill. Your form has been retained.',true);}
    finally{busy=false;saveButton.disabled=false;}
  });
})();
