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
  const groupingPanel = byId('skillGroupingPanel');
  const groupingList = byId('skillGroupingPreview');
  const groupingButton = byId('groupExistingToolSkills');
  const taxonomy = window.PortfolioSkills;
  if (!taxonomy) { console.error('Skills taxonomy failed to load.'); return; }
  function announce(message, error = false) {
    status.hidden = false;
    status.textContent = message;
    status.dataset.error = String(error);
  }

  async function svgToPng(svg) {
    if (typeof svg !== 'string' || !/^<svg[\s>]/i.test(svg.trim()) || svg.length > 24000) throw Error('The brand image was not available.');
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = url;
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(Error('Could not read the brand image.')); });
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 96;
      const context = canvas.getContext('2d');
      const scale = Math.min(82 / image.naturalWidth, 82 / image.naturalHeight);
      const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
      context.drawImage(image, (96 - width) / 2, (96 - height) / 2, width, height);
      return canvas.toDataURL('image/png');
    } finally { URL.revokeObjectURL(url); }
  }

  async function autofillTool(row, button) {
    const nameInput = row.querySelector('.skill-name');
    const name = nameInput.value.trim();
    if (!name) { announce('Enter a tool name first.', true); nameInput.focus(); return; }
    if (!window.supabaseClient) { announce('Admin configuration is missing.', true); return; }
    button.disabled = true;
    const original = button.textContent;
    button.textContent = 'Finding details…';
    announce('AI is finding the tool details and brand icon…');
    try {
      const { data, error } = await window.supabaseClient.auth.getSession();
      const token = data?.session?.access_token;
      if (error || !token) throw Error('Sign in again to use AI tool details.');
      const response = await fetch('/api/tool-enrich', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
        body: JSON.stringify({ name, description: row.querySelector('.skill-description').value.trim() })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(result.error || 'AI could not complete the tool details.');
      nameInput.value = result.name || name;
      const relatedSkillsInput = row.querySelector('.skill-related-skills');
      if (Array.isArray(result.related_skills)) relatedSkillsInput.value = result.related_skills.join('\n');
      const description = row.querySelector('.skill-description');
      description.value = result.professional_application || '';
      description.setAttribute('aria-label', 'Professional application for ' + nameInput.value);
      const category = row.querySelector('.skill-category');
      if (result.category && ![...category.options].some(option => option.value === result.category)) {
        const option = document.createElement('option'); option.value = result.category; option.textContent = result.category; category.append(option);
      }
      category.value = result.category || 'Tools';
      row.querySelector('.skill-kind').value = result.kind || 'tool';
      row.querySelector('.skill-kind').dispatchEvent(new Event('change', { bubbles: true }));
      row.querySelector('.skill-project-keyword').value = result.project_keyword || nameInput.value;
      row.querySelector('.skill-icon-key').value = result.icon_slug || '';
      const png = typeof result.icon_png === 'string' && result.icon_png.startsWith('data:image/png;base64,')
        ? result.icon_png : result.icon_svg ? await svgToPng(result.icon_svg) : '';
      if (png) {
        row.dataset.iconPng = png;
        const preview = row.querySelector('.skill-brand-preview');
        preview.querySelector('img').src = png;
        preview.hidden = false;
      }
      updateCategory(row); updateSummary();
      announce(png
        ? 'AI filled the tool details, related skills and PNG brand icon. Review everything, then save.'
        : 'AI filled the details and related skills, but could not find a brand PNG. Check the icon key and try again.', !png);
    } catch (error) { announce(error?.message || 'AI could not complete the tool details.', true); }
    finally { button.disabled = false; button.textContent = original; }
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

  const groupingRules = [
    { names:['dax','dax measures','data analysis expressions'], targets:[/power\s*bi/i,/excel/i] },
    { names:['semantic model','semantic models','semantic modeling','semantic modelling','semantic modeling and design','semantic modelling and design'], targets:[/power\s*bi/i,/excel/i] },
    { names:['svg data visualization','svg data visualisation','svg visualization','svg visualisation','svg visuals','data visualization using svg','data visualisation using svg'], targets:[/power\s*bi/i,/excel/i] },
    { names:['data model','data modeling','data modelling','tabular modeling','tabular modelling','tmdl','tabular model definition language'], targets:[/power\s*bi/i,/excel/i] },
    { names:['dashboard design','dashboard development','data visualization','data visualisation'], targets:[/power\s*bi/i,/tableau/i] },
    { names:['excel formulas','spreadsheet formulas','pivot table','pivot tables','pivottables','lookup formulas','excel lookup formulas','xlookup','vlookup','index match','sumifs','pivot charts'], targets:[/excel/i] },
    { names:['sql querying','sql queries','sql joins','sql query writing','common table expressions','ctes','sql window functions','window functions','query optimization','query optimisation'], targets:[/^sql$|sql server/i] },
    { names:['pandas','python pandas','numpy','python scripting'], targets:[/python/i] }
  ];
  function normalizedSkillKey(value) { return String(value||'').toLocaleLowerCase().replace(/[^a-z0-9]/g,''); }
  function isToolEntry(entry) {
    return entry?.metadata?.kind==='tool' || /power\s*bi|microsoft\s*excel|\bexcel\b|\bpower\s*query\b|\bsql\b|tableau|\bpython\b|databricks|snowflake|postgres|mysql|mongodb|\bazure\b|\baws\b|github|docker/i.test(entry?.name||'');
  }
  function buildGroupingPlan(entries) {
    const candidates=new Map();
    function addCandidate(skill,description,sourceIndex=null) {
      const value=String(skill||'').trim();
      if(!value)return;
      const key=normalizedSkillKey(value);
      const rule=groupingRules.find(item=>item.names.some(name=>normalizedSkillKey(name)===key));
      if(!rule)return;
      const candidate=candidates.get(key)||{skill:value,description:description||'',sourceIndexes:new Set(),rule};
      if(!candidate.description&&description)candidate.description=description;
      if(Number.isInteger(sourceIndex))candidate.sourceIndexes.add(sourceIndex);
      candidates.set(key,candidate);
    }
    entries.forEach((entry,index)=>{
      if(!entry?.name)return;
      if(!isToolEntry(entry))addCandidate(entry.name,entry.description,index);
      if(isToolEntry(entry)&&Array.isArray(entry.metadata?.related_skills)){
        entry.metadata.related_skills.forEach(skill=>addCandidate(skill,entry.metadata.related_skill_descriptions?.[skill]));
      }
    });
    const plan=[];
    for(const candidate of candidates.values()){
      const targets=entries.filter(entry=>isToolEntry(entry)&&candidate.rule.targets.some(pattern=>pattern.test(entry.name)));
      const parents=targets.filter(parent=>!(parent.metadata?.related_skills||[]).some(skill=>normalizedSkillKey(skill)===normalizedSkillKey(candidate.skill))).map(parent=>parent.name);
      if(candidate.sourceIndexes.size||parents.length)plan.push({skill:candidate.skill,description:candidate.description,sourceIndexes:[...candidate.sourceIndexes],parents,targets:targets.map(entry=>entry.name)});
    }
    return plan;
  }
  function refreshGroupingPanel() {
    if(!groupingPanel||!groupingList||!groupingButton)return;
    const plan=buildGroupingPlan(savedSkills);
    groupingList.replaceChildren();
    plan.forEach(item=>{
      const li=document.createElement('li');
      const skill=document.createElement('strong');skill.textContent=item.skill;
      const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent=' → ';
      const parents=document.createElement('span');parents.textContent=item.parents.length?item.parents.join(', '):'already under '+item.targets.join(', ');
      li.append(skill,arrow,parents);groupingList.append(li);
    });
    groupingPanel.hidden=!plan.length;
    groupingButton.disabled=busy||!plan.length;
    groupingButton.textContent=plan.length===1?'Apply 1 tool skill update':`Apply ${plan.length} tool skill updates`;
  }
  async function groupExistingSkills() {
    if(busy)return;
    const plan=buildGroupingPlan(savedSkills);
    if(!plan.length){refreshGroupingPanel();return;}
    const next=savedSkills.map(entry=>({...entry,metadata:{...entry.metadata,
      related_skills:Array.isArray(entry.metadata.related_skills)?[...entry.metadata.related_skills]:[],
      related_skill_descriptions:{...(entry.metadata.related_skill_descriptions||{})}
    }}));
    const removed=new Set();
    for(const item of plan){
      for(const parentName of item.parents){
        const parent=next.find(entry=>entry.name===parentName);
        if(!parent)continue;
        if(!parent.metadata.related_skills.some(value=>normalizedSkillKey(value)===normalizedSkillKey(item.skill)))parent.metadata.related_skills.push(item.skill);
        if(item.description)parent.metadata.related_skill_descriptions[item.skill]=item.description;
      }
      item.sourceIndexes.forEach(index=>removed.add(index));
    }
    const grouped=next.filter((_,index)=>!removed.has(index));
    busy=true;saveButton.disabled=true;groupingButton.disabled=true;announce('Updating skill assignments under their tools…');
    try{
      await persist(grouped);savedSkills=grouped;resetDraft();renderSaved();
      announce(`Updated ${plan.length} tool skill assignment${plan.length===1?'':'s'}.`);
    }catch(error){announce(error?.message||'Could not group the existing skills. Your saved list is unchanged.',true);}
    finally{busy=false;saveButton.disabled=false;refreshGroupingPanel();}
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
      makeButton('↑', 'Move entry up', () => {
        if (row.previousElementSibling) list.insertBefore(row, row.previousElementSibling);
        refreshPositions();
      }),
      makeButton('↓', 'Move entry down', () => {
        if (row.nextElementSibling) list.insertBefore(row, row.nextElementSibling.nextSibling);
        refreshPositions();
      }),
      makeButton('Remove', 'Remove this tool or capability', () => {
        row.remove();
        refreshPositions();
        announce('Entry removed from the editor. Save to publish your changes.');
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
    nameTitle.textContent = metadata.kind === 'capability' ? 'Capability name' : 'Tool name';
    const nameInput = document.createElement('input');
    nameInput.className = 'skill-name';
    nameInput.type = 'text';
    nameInput.maxLength = 120;
    nameInput.required = true;
    nameInput.setAttribute('list', 'skillSuggestions');
    nameInput.placeholder = metadata.kind === 'capability' ? 'e.g. Data storytelling' : 'e.g. Power BI';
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
    kindInput.value=metadata.kind||(name?'auto':'tool');kindLabel.append(kindInput);
    const keywordLabel=document.createElement('label');keywordLabel.textContent='Related project search term (optional)';
    const keywordInput=document.createElement('input');keywordInput.className='skill-project-keyword';keywordInput.maxLength=100;
    keywordInput.placeholder='e.g. Power BI';keywordInput.value=metadata.project_keyword||'';keywordLabel.append(keywordInput);
    const relatedSkillsLabel=document.createElement('label');relatedSkillsLabel.className='skill-related-skills-field';
    const relatedSkillsTitle=document.createElement('span');relatedSkillsTitle.textContent='Skills within this tool';
    const relatedSkillsInput=document.createElement('textarea');relatedSkillsInput.className='skill-related-skills';relatedSkillsInput.rows=3;
    relatedSkillsInput.maxLength=1000;relatedSkillsInput.placeholder='One skill per line, e.g.\nDAX\nData modelling\nDashboard development';
    relatedSkillsInput.value=Array.isArray(metadata.related_skills)?metadata.related_skills.join('\n'):'';
    relatedSkillsLabel.append(relatedSkillsTitle,relatedSkillsInput);
    const isToolKind=()=>kindInput.value==='tool'||(kindInput.value==='auto'&&!/storytelling|dashboard (development|design)|reporting automation|semantic|kpi|data (cleaning|modelling|modeling)|data analysis|business analysis|data visualization|data visualisation|analytics strategy|project management|data engineering|reporting and|communication|training|facilitation|teaching|mentoring|advanced analytics integration/i.test(nameInput.value));
    const updateKindFields=()=>{
      const tool=isToolKind();relatedSkillsLabel.hidden=!tool;
      nameTitle.textContent=tool?'Tool name':'Capability name';
      nameInput.placeholder=tool?'e.g. Power BI':'e.g. Data storytelling';
      aiButton.setAttribute('aria-label',tool?'Auto-fill tool details and related skills':'Auto-fill capability details');
      saveButton.textContent=(editingName===null?'Save ':'Update ')+(tool?'tool':'capability');
    };
    kindInput.addEventListener('change',updateKindFields);
    const visibleLabel=document.createElement('label');visibleLabel.className='skill-visible-row';
    const visibleInput=document.createElement('input');visibleInput.type='checkbox';visibleInput.className='skill-visible';visibleInput.checked=metadata.visible!==false;
    const visibleText=document.createElement('span');visibleText.textContent='Show publicly';visibleLabel.append(visibleInput,visibleText);
    const proficiencyLabel = document.createElement('label'); proficiencyLabel.textContent = 'Proficiency (legacy, not displayed publicly)';
    const proficiencyInput = document.createElement('input'); proficiencyInput.className = 'skill-proficiency';
    proficiencyInput.type = 'number'; proficiencyInput.min = '0'; proficiencyInput.max = '100'; proficiencyInput.step = '1';
    proficiencyInput.value = Number.isInteger(metadata.proficiency) ? String(metadata.proficiency) : '';
    proficiencyLabel.append(proficiencyInput);
    const iconLabel = document.createElement('label'); iconLabel.textContent = 'Icon key (optional)';
    const iconInput = document.createElement('input'); iconInput.className = 'skill-icon-key'; iconInput.maxLength = 50;
    iconInput.placeholder = 'e.g. code'; iconInput.pattern = '[a-zA-Z0-9_-]*'; iconInput.value = metadata.icon_key || '';
    iconLabel.append(iconInput);
    row.dataset.iconPng = typeof metadata.icon_png === 'string' && metadata.icon_png.startsWith('data:image/png;base64,') ? metadata.icon_png : '';
    row.dataset.relatedSkillDescriptions = JSON.stringify(metadata.related_skill_descriptions||{});
    const brandPreview = document.createElement('span'); brandPreview.className = 'skill-brand-preview'; brandPreview.hidden = !row.dataset.iconPng;
    const brandPreviewImage = document.createElement('img'); brandPreviewImage.alt = ''; brandPreviewImage.width = 32; brandPreviewImage.height = 32;
    if (row.dataset.iconPng) brandPreviewImage.src = row.dataset.iconPng;
    brandPreview.append(brandPreviewImage);
    const aiButton = makeButton('✦ Auto-fill with AI', 'Auto-fill tool details with AI', () => autofillTool(row, aiButton));
    aiButton.classList.add('skill-ai-autofill');
    const toolActions = document.createElement('div'); toolActions.className = 'skill-ai-tools'; toolActions.append(aiButton, brandPreview);
    for (const control of [nameInput, categoryInput, proficiencyInput, iconInput]) {
      control.addEventListener('input', () => { control.setCustomValidity(''); if (!control.checkValidity()) control.reportValidity(); });
    }
    const primaryFields = document.createElement('div');
    primaryFields.className = 'skill-primary-fields';
    primaryFields.append(nameLabel, kindLabel, categoryLabel, keywordLabel, relatedSkillsLabel);
    const detailFields = document.createElement('div');
    detailFields.className = 'skill-detail-fields';
    detailFields.append(iconLabel, visibleLabel, toolActions);
    // Preserve legacy proficiency values during edits without displaying arbitrary skill percentages.
    proficiencyInput.type='hidden';detailFields.append(proficiencyInput);
    row.append(heading, primaryFields, descriptionLabel, detailFields);
    nameInput.addEventListener('input', () => { updateCategory(row); updateSummary(); updateKindFields(); });
    categoryInput.addEventListener('change', () => { updateCategory(row); updateSummary(); });
    updateKindFields();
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
    saveButton.textContent='Save tool';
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
      if(skill.metadata.kind!=='capability'&&Array.isArray(skill.metadata.related_skills)&&skill.metadata.related_skills.length){
        const nested=document.createElement('span');nested.className='v5829-related-skill-list';
        const nestedLabel=document.createElement('strong');nestedLabel.textContent='Skills';
        const nestedItems=document.createElement('span');
        [...new Set(skill.metadata.related_skills.map(value=>String(value||'').trim()).filter(Boolean))].slice(0,15).forEach(label=>{
          const chip=document.createElement('span');chip.textContent=label;
          chip.title=skill.metadata.related_skill_descriptions?.[label]||'';
          nestedItems.append(chip);
        });
        nested.append(nestedLabel,nestedItems);detail.append(nested);
      }
      if(skill.metadata.kind!=='capability'&&Array.isArray(skill.metadata.related_skills)&&skill.metadata.related_skills.length){
        const nested=document.createElement('span');nested.className='v5829-related-skill-list';
        const nestedLabel=document.createElement('strong');nestedLabel.textContent='Skills';
        const nestedItems=document.createElement('span');
        [...new Set(skill.metadata.related_skills.map(value=>String(value||'').trim()).filter(Boolean))].slice(0,15).forEach(label=>{
          const chip=document.createElement('span');chip.textContent=label;nestedItems.append(chip);
        });
        nested.append(nestedLabel,nestedItems);detail.append(nested);
      }
      const controls=document.createElement('div');controls.className='v5829-saved-actions';
      controls.append(makeButton('Edit','Edit '+skill.name,()=>{
        if(busy)return;
        editingName=skill.name;list.replaceChildren();createRow(skill.name,skill.description,skill.metadata);
        saveButton.textContent='Update '+(skill.metadata.kind==='capability'?'capability':'tool');list.querySelector('.skill-name')?.focus();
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
    refreshGroupingPanel();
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
  groupingButton?.addEventListener('click',groupExistingSkills);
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
    if(!name){announce('Enter a tool or capability name.',true);row.querySelector('.skill-name').focus();return;}
    const description=row.querySelector('.skill-description').value.trim();
    const rawProficiency=row.querySelector('.skill-proficiency').value.trim();
    const icon_key=row.querySelector('.skill-icon-key').value.trim();
    const relatedSkills=[...new Set(row.querySelector('.skill-related-skills').value.split(/\n/).map(value=>value.trim()).filter(Boolean))].slice(0,15);
    let relatedSkillDescriptions={};
    try{const existing=JSON.parse(row.dataset.relatedSkillDescriptions||'{}');relatedSkillDescriptions=Object.fromEntries(relatedSkills.filter(value=>existing[value]).map(value=>[value,existing[value]]));}catch(_){}
    if(rawProficiency&&(!/^\d{1,3}$/.test(rawProficiency)||Number(rawProficiency)>100)){announce('Proficiency must be between 0 and 100.',true);return;}
    if(icon_key&&!/^[a-zA-Z0-9_-]{1,50}$/.test(icon_key)){announce('Icon key contains invalid characters.',true);return;}
    const metadata={category:row.querySelector('.skill-category').value,proficiency:rawProficiency===''?null:Number(rawProficiency),
      icon_key,kind:row.querySelector('.skill-kind').value,visible:row.querySelector('.skill-visible').checked,
      project_keyword:row.querySelector('.skill-project-keyword').value.trim(),
      related_skills:relatedSkills,related_skill_descriptions:relatedSkillDescriptions,
      icon_png:row.dataset.iconPng||''};
    const next=savedSkills.map(x=>({...x}));
    const entry={name,description,metadata};
    const index=editingName===null?-1:next.findIndex(x=>x.name===editingName);
    if(editingName!==null&&index<0){announce('Original skill no longer exists. Reload and retry.',true);return;}
    if(next.some((x,i)=>i!==index&&x.name.toLocaleLowerCase()===name.toLocaleLowerCase())){announce('This skill is already saved.',true);return;}
    if(index>=0)next[index]=entry;else next.push(entry);
    if(next.length>80){announce('Maximum 80 tools and capabilities.',true);return;}
    busy=true;saveButton.disabled=true;announce('Saving skill…');
    try{await persist(next);savedSkills=next;resetDraft();renderSaved();announce('Tool and related skills saved successfully. The form is ready for the next entry.');}
    catch(error){announce(error?.message||'Could not save skill. Your form has been retained.',true);}
    finally{busy=false;saveButton.disabled=false;}
  });
})();
