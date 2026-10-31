/* Owner-only editor for site-wide headings. Changes are stored in portfolio_profile.site_copy. */
(() => {
  'use strict';
  const schema = window.SITE_HEADINGS_SCHEMA;
  const form = document.getElementById('headingsEditorForm');
  const list = document.getElementById('headingsEditorSections');
  const status = document.getElementById('headingsSaveStatus');
  const save = document.getElementById('saveHeadingsButton');
  if (!form || !schema || !list || !status || !save) return;
  const inputs = new Map();
  const search = document.getElementById('headingsSearch');
  const summary = document.getElementById('headingsEditorSummary');
  let dirty = false;
  function markChanged() {
    dirty = true;
    if (summary) summary.textContent = `${schema.length} sections · ${inputs.size} editable fields · Unsaved changes`;
  }
  const expandAll = document.getElementById('headingsExpandAll');
  const collapseAll = document.getElementById('headingsCollapseAll');
  if (expandAll) expandAll.addEventListener('click', () => {
    list.querySelectorAll('.headings-editor-card:not([hidden]), .headings-field-accordion:not([hidden])').forEach(panel => { panel.open = true; });
  });
  if (collapseAll) collapseAll.addEventListener('click', () => {
    list.querySelectorAll('.headings-field-accordion, .headings-editor-card').forEach(panel => { panel.open = false; });
  });
  if (search) search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    list.querySelectorAll('.headings-editor-card').forEach(card => {
      const groupMatch = !query || card.dataset.groupSearch.includes(query);
      let fieldMatches = 0;
      card.querySelectorAll('.headings-field-accordion').forEach(field => {
        const match = !query || groupMatch || field.dataset.search.includes(query);
        field.hidden = !match;
        if (match) {
          fieldMatches++;
          if (query && !groupMatch) field.open = true;
        }
      });
      const match = groupMatch || fieldMatches > 0;
      card.hidden = !match;
      if (match) {
        visible++;
        if (query) card.open = true;
      }
    });
    if (summary) summary.textContent = `${visible} of ${schema.length} sections shown · ${inputs.size} editable fields${dirty ? ' · Unsaved changes' : ''}`;
  });
  let lastProfile = null;
  function show(message, error = false) {
    status.hidden = false;
    status.dataset.error = String(error);
    status.textContent = message;
  }
  function addText(parent, tag, value, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = value;
    parent.appendChild(el);
    return el;
  }
  for (const [groupIndex, group] of schema.entries()) {
    const card = document.createElement('details');
    card.className = 'headings-editor-card';
    card.dataset.groupSearch = [group.name, group.hint].filter(Boolean).join(' ').toLocaleLowerCase();
    const groupSummary = document.createElement('summary');
    groupSummary.className = 'headings-group-summary';
    addText(groupSummary, 'span', group.name, 'headings-group-title');
    addText(groupSummary, 'small', `${group.fields.length} fields`, 'headings-group-count');
    card.appendChild(groupSummary);
    const body = document.createElement('div');
    body.className = 'headings-group-body';
    if (group.hint) addText(body, 'p', group.hint, 'headings-help');
    for (const field of group.fields) {
      const key = field.target || `${group.id}.${field.name}`;
      const fieldPanel = document.createElement('details');
      fieldPanel.className = 'headings-field-accordion';
      fieldPanel.dataset.search = field.label.toLocaleLowerCase();
      const fieldSummary = document.createElement('summary');
      fieldSummary.className = 'headings-field-summary';
      addText(fieldSummary, 'span', field.label, 'headings-field-title');
      const preview = addText(fieldSummary, 'small', field.fallback || 'Not set', 'headings-field-preview');
      fieldPanel.appendChild(fieldSummary);
      const label = document.createElement('label');
      label.className = 'headings-field';
      addText(label, 'span', field.label, 'headings-visually-hidden');
      const id = `heading-${group.id}-${field.name}`;
      const input = document.createElement((field.name === 'subtitle' || /^d[1-4]$/.test(field.name) || /Text$/.test(field.name) || ['contactNote','description'].includes(field.name)) ? 'textarea' : 'input');
      input.id = id;
      if (input.tagName === 'INPUT') input.type = 'text';
      else input.rows = group.id === 'hero' ? 4 : 3;
      input.maxLength = field.max;
      input.placeholder = key === 'hero.subtitle' ? 'Uses the Profile introduction unless you enter something here.' : (field.fallback || 'Optional');
      input.autocomplete = 'off';
      label.appendChild(input);
      const count = addText(label, 'small', `0/${field.max} characters`, 'headings-count');
      function updateFieldPreview() {
        const value = input.value.trim().replace(/\s+/g, ' ');
        preview.textContent = value ? (value.length > 100 ? value.slice(0, 97) + '…' : value) : (key === 'hero.subtitle' ? 'Uses Profile introduction' : field.optional ? 'Not set' : 'Original wording');
      }
      input.addEventListener('input', () => { count.textContent = `${input.value.length}/${field.max} characters`; updateFieldPreview(); markChanged(); });
      updateFieldPreview();
      inputs.set(key, input);
      fieldPanel.appendChild(label);
      body.appendChild(fieldPanel);
    }
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'headings-reset';
    reset.textContent = 'Restore this section’s original wording';
    reset.addEventListener('click', () => {
      for (const field of group.fields) {
        const key = field.target || `${group.id}.${field.name}`;
        const input = inputs.get(key);
        input.value = key === 'hero.subtitle' || field.optional ? '' : field.fallback;
        input.dispatchEvent(new Event('input'));
      }
      show(`Original wording restored for ${group.name}. Click Save all website content to publish.`);
    });
    body.appendChild(reset);
    card.appendChild(body);
    if (groupIndex === 0) card.open = true;
    list.appendChild(card);
  }
  if (summary) summary.textContent = `${schema.length} sections · ${inputs.size} editable fields`;
  function load(profile) {
    if (!profile) return;
    lastProfile = profile;
    const copy = profile.site_copy && typeof profile.site_copy === 'object' && !Array.isArray(profile.site_copy) ? profile.site_copy : {};
    for (const group of schema) for (const field of group.fields) {
      const key = field.target || `${group.id}.${field.name}`;
      let value = Object.hasOwn(copy, key) && typeof copy[key] === 'string' ? copy[key] : field.fallback;
      if ((key === 'hero.subtitle' || field.optional) && !Object.hasOwn(copy,key)) value = '';
      if (key === 'about.title') value = profile.about_title || field.fallback;
      if (key === 'about.subtitle') value = profile.about_intro || field.fallback;
      const input = inputs.get(key);
      input.value = value;
      input.dispatchEvent(new Event('input'));
      if (key === 'hero.subtitle' && !value.trim()) {
        input.placeholder = (profile.short_bio || '').trim().slice(0,300) || 'Uses the introduction in the Profile tab unless overridden.';
      }
    }
    status.hidden = true;
    dirty = false;
    if (summary) summary.textContent = `${schema.length} sections · ${inputs.size} editable fields`;
  }
  window.syncOwnerAboutHeadings = (about) => {
    if (!about) return;
    lastProfile = {...(lastProfile || {}),about_title:about.about_title,about_intro:about.about_intro};
    [['about.title','about_title'],['about.subtitle','about_intro']].forEach(([inputKey,profileKey])=>{
      const el=inputs.get(inputKey);
      if (el) { el.value=about[profileKey] || ''; el.dispatchEvent(new Event('input')); }
    });
  };
  window.setOwnerHeadingsFromProfile = load;
  window.refreshOwnerHeadingsIfClean = () => { if (!dirty && window.currentProfile) load(window.currentProfile); };
  if (window.currentProfile) load(window.currentProfile);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const client = window.supabaseClient;
    const config = window.PORTFOLIO_CONFIG;
    if (!client || !config) return show('Supabase has not loaded. Refresh the page and sign in.',true);
    const copy = {...(lastProfile?.site_copy && typeof lastProfile.site_copy === 'object' ? lastProfile.site_copy : {})};
    const special = {};
    for (const group of schema) for (const field of group.fields) {
      const key = field.target || `${group.id}.${field.name}`;
      const value = inputs.get(key).value.trim();
      if (value.length > field.max) return show(`${group.name}: ${field.label} is too long.`,true);
      if (key === 'about.title') special.about_title = value;
      else if (key === 'about.subtitle') special.about_intro = value;
      else if (value && (field.optional || value !== field.fallback)) copy[key] = value;
      else delete copy[key];
    }
    if (JSON.stringify(copy).length > 52000) return show('The headings are too long. Shorten some text before saving.',true);
    save.disabled = true;
    show('Saving your website content…');
    try {
      const {data: session,error:authError} = await client.auth.getUser();
      if (authError || !session?.user) throw new Error('Your session has expired. Sign in again.');
      if (session.user.email?.toLowerCase() !== config.ownerEmail.toLowerCase()) throw new Error('This account is not the portfolio owner.');
      // Merge only fields managed by this editor into the current DB copy, preserving
      // homepage feature selection and other owner settings saved in another tab.
      const {data:latest,error:readError}=await client.from('portfolio_profile')
        .select('site_copy,updated_at').eq('id','main').single();
      if(readError||!latest)throw readError||new Error('Current site content could not be loaded.');
      const fresh={...(latest.site_copy||{})};
      for(const group of schema) for(const field of group.fields){
        const key=field.target || `${group.id}.${field.name}`;
        if(Object.hasOwn(copy,key))fresh[key]=copy[key];else delete fresh[key];
      }
      const {data,error} = await client.from('portfolio_profile')
        .update({site_copy:fresh,...special,updated_at:new Date().toISOString()})
        .eq('id','main').eq('updated_at',latest.updated_at).select('id,site_copy,about_title,about_intro');
      if (error) {
        if (error.code === '42703' || error.code === 'PGRST204' || error.code === 'PGRST205') {
          throw new Error('The Site Headings database column is missing. Run portfolio-headings-upgrade.sql from the ZIP, then try again.');
        }
        throw error;
      }
      if (!Array.isArray(data) || data.length !== 1) throw new Error('No profile was updated. Check the main profile record and your access permissions.');
      window.currentProfile = {...(lastProfile || {}), ...data[0]};
      lastProfile = window.currentProfile;
      // Keep About Me fields in the other tab synchronized in this same session.
      const aboutTitle = document.getElementById('aboutTitleEditor');
      const aboutIntro = document.getElementById('aboutIntroEditor');
      if (aboutTitle) aboutTitle.value = data[0].about_title || '';
      if (aboutIntro) aboutIntro.value = data[0].about_intro || '';
      dirty = false;
      if (summary) summary.textContent = `${schema.length} sections · ${inputs.size} editable fields`;
      show('Website content saved successfully. Refresh your public website to see the changes.');
    } catch (error) { show(error?.message || 'Could not save website content.',true); }
    finally { save.disabled = false; }
  });
})();
