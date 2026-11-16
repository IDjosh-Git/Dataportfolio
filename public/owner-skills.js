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
    const iconLabel = document.createElement('label'); iconLabel.textContent = 'Icon key (optional)';
    const iconInput = document.createElement('input'); iconInput.className = 'skill-icon-key'; iconInput.maxLength = 50;
    iconInput.placeholder = 'e.g. code'; iconInput.pattern = '[a-zA-Z0-9_-]*'; iconInput.value = metadata.icon_key || '';
    iconLabel.append(iconInput);
    for (const control of [nameInput, categoryInput, proficiencyInput, iconInput]) {
      control.addEventListener('input', () => { control.setCustomValidity(''); if (!control.checkValidity()) control.reportValidity(); });
    }
    const primaryFields = document.createElement('div');
    primaryFields.className = 'skill-primary-fields';
    primaryFields.append(nameLabel, kindLabel, categoryLabel, keywordLabel);
    const detailFields = document.createElement('div');
    detailFields.className = 'skill-detail-fields';
    detailFields.append(iconLabel, visibleLabel);
    // Preserve legacy proficiency values during edits without displaying arbitrary skill percentages.
    proficiencyInput.type='hidden';detailFields.append(proficiencyInput);
    row.append(heading, primaryFields, descriptionLabel, detailFields);
    nameInput.addEventListener('input', () => { updateCategory(row); updateSummary(); });
    categoryInput.addEventListener('change', () => { updateCategory(row); updateSummary(); });
    list.appendChild(row);
    refreshPositions();
    return row;
  }

  function load(profile) {
    window.dispatchEvent(new CustomEvent("portfolio-skills-updated"));
    list.replaceChildren();
    const skills = Array.isArray(profile?.skills) ? profile.skills : [];
    if (skills.length > 80) announce('Only the first 80 skills can be managed here.', true);
    for (const name of skills.slice(0, 80)) {
      if (typeof name !== 'string') continue;
      createRow(name, typeof profile.skill_descriptions?.[name] === 'string' ? profile.skill_descriptions[name] : '', profile.skill_metadata?.[name] || {});
    }
    if (!skills.length) announce('No skills yet. Click Add skill to create your first one.');
    else if (skills.length <= 80) status.hidden = true;
  }

  // The main dashboard initializes asynchronously; support either load order.
  window.setOwnerSkillsFromProfile = load;
  if (window.currentProfile) load(window.currentProfile);

  addButton.addEventListener('click', () => {
    if (list.children.length >= 80) {
      announce('You can publish up to 80 individual skills.', true);
      return;
    }
    const row = createRow();
    row.querySelector('.skill-name').focus();
  });

  byId('goToSkills')?.addEventListener('click', () => {
    document.querySelector('[data-tab="skills"]')?.click();
    byId('skillsEditorForm')?.scrollIntoView({ behavior: window.matchMedia('(max-width: 1000px)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const rows = [...list.querySelectorAll('.skill-editor-row')];
    const names = [];
    const seen = new Set();
    const descriptions = {};
    const metadata = {};
    for (const row of rows) {
      const name = row.querySelector('.skill-name').value.trim();
      if (!name) {
        row.querySelector('.skill-name').focus();
        announce('Each skill needs a name. Remove any unused blank row.', true);
        return;
      }
      const identity = name.toLocaleLowerCase();
      if (seen.has(identity)) {
        row.querySelector('.skill-name').focus();
        announce(`Duplicate skill: ${name}. Each skill must have a unique name.`, true);
        return;
      }
      seen.add(identity);
      names.push(name);
      const description = row.querySelector('.skill-description').value.trim();
      if (description) descriptions[name] = description;
      const category = row.querySelector('.skill-category').value;
      const rawProficiency = row.querySelector('.skill-proficiency').value.trim();
      const kind=row.querySelector('.skill-kind').value;
      const visible=row.querySelector('.skill-visible').checked;
      const project_keyword=row.querySelector('.skill-project-keyword').value.trim();
      const icon_key = row.querySelector('.skill-icon-key').value.trim();
      if (rawProficiency && (!/^\d{1,3}$/.test(rawProficiency) || Number(rawProficiency) > 100)) {
        announce(`Proficiency for ${name} must be a whole number from 0 to 100.`, true);
        row.querySelector('.skill-proficiency').focus(); return;
      }
      if (icon_key && !/^[a-zA-Z0-9_-]{1,50}$/.test(icon_key)) {
        announce(`Icon key for ${name} may only contain letters, numbers, dashes and underscores.`, true);
        row.querySelector('.skill-icon-key').focus(); return;
      }
      metadata[name] = { category, proficiency: rawProficiency === '' ? null : Number(rawProficiency), icon_key, kind, visible, project_keyword };
    }
    if (!window.supabaseClient || !window.PORTFOLIO_CONFIG?.ownerEmail) { announce('Admin configuration is missing. Check your Supabase settings.', true); return; }
    saveButton.disabled = true;
    announce('Saving skills…');
    try {
      const { data: userData, error: userError } = await window.supabaseClient.auth.getUser();
      if (userError || !userData?.user) throw new Error('Your session has expired. Please sign in again.');
      if (userData.user.email?.toLowerCase() !== window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase()) {
        throw new Error('This account does not have owner access.');
      }
      const { data, error } = await window.supabaseClient
        .from('portfolio_profile')
        .update({ skills: names, skill_descriptions: descriptions, skill_metadata: metadata, updated_at: new Date().toISOString() })
        .eq('id', 'main')
        .select('id,skills,skill_descriptions,skill_metadata');
      if (error) {
        throw error;
      }
      if (!data || data.length !== 1) throw new Error('No profile was updated. Check your Supabase owner permissions.');
      window.currentProfile = { ...(window.currentProfile || {}), ...data[0] };
      load(window.currentProfile);
      window.AdminUnsaved?.markSaved(form);
      window.PortfolioPublishing?.notify('skills');
      announce(`Saved ${names.length} ${names.length === 1 ? 'skill' : 'skills'} successfully. The portfolio will reflect the update automatically.`);
      try { localStorage.setItem('portfolio-skills-updated', String(Date.now())); } catch (_) {}
      try { const channel = new BroadcastChannel('portfolio-skills'); channel.postMessage({type:'skills-updated'}); channel.close(); } catch (_) {}
    } catch (error) {
      announce(error?.message || 'Unable to save skills. Please retry.', true);
    } finally {
      saveButton.disabled = false;
    }
  });
})();
