/* Skills editor: retains existing text[] order and saves editable descriptions in jsonb. */
(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const form = byId('skillsEditorForm');
  if (!form) return;
  const list = byId('skillEditorRows');
  const addButton = byId('addSkillRow');
  const saveButton = byId('saveSkillsButton');
  const status = byId('skillsSaveStatus');
  const fallbackDescriptions = {
    'Power BI': 'Interactive dashboards, executive reporting, and business-focused visual analytics.',
    'DAX': 'Measures, KPIs, custom logic, variance analysis, and advanced analytical calculations.',
    'Power Query (M)': 'Data shaping, transformation, cleaning, and preparation for reliable reporting.',
    'Excel': 'Structured analysis, validation, reporting support, and data preparation workflows.',
    'TMDL': 'Semantic model definition and structured Power BI model development.',
    'Semantic Modeling': 'Clean, reusable analytical models designed for clarity and performance.',
    'Data Storytelling': 'Turning analysis into clear narratives, insights, and business actions.'
  };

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

  function refreshPositions() {
    [...list.children].forEach((row, index, rows) => {
      row.querySelector('.skill-row-number').textContent = String(index + 1).padStart(2, '0');
      row.querySelector('.skill-up').disabled = index === 0;
      row.querySelector('.skill-down').disabled = index === rows.length - 1;
      row.querySelector('.skill-name').setAttribute('aria-label', `Skill ${index + 1} name`);
      row.querySelector('.skill-description').setAttribute('aria-label', `Skill ${index + 1} description`);
    });
  }

  function createRow(name = '', description = '') {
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
    heading.append(number, controls);
    const nameLabel = document.createElement('label');
    const nameTitle = document.createElement('span');
    nameTitle.textContent = 'Skill name';
    const nameInput = document.createElement('input');
    nameInput.className = 'skill-name';
    nameInput.type = 'text';
    nameInput.maxLength = 120;
    nameInput.required = true;
    nameInput.placeholder = 'e.g. Power BI';
    nameInput.value = name;
    nameLabel.append(nameTitle, nameInput);
    const descriptionLabel = document.createElement('label');
    const descriptionTitle = document.createElement('span');
    descriptionTitle.textContent = 'Description shown beneath this skill';
    const descriptionInput = document.createElement('textarea');
    descriptionInput.className = 'skill-description';
    descriptionInput.rows = 3;
    descriptionInput.maxLength = 2500;
    descriptionInput.placeholder = 'Explain what you do with this skill and how it helps clients or teams.';
    descriptionInput.value = description;
    descriptionLabel.append(descriptionTitle, descriptionInput);
    row.append(heading, nameLabel, descriptionLabel);
    list.appendChild(row);
    refreshPositions();
    return row;
  }

  function load(profile) {
    list.replaceChildren();
    const descriptions = profile && profile.skill_descriptions && typeof profile.skill_descriptions === 'object' && !Array.isArray(profile.skill_descriptions)
      ? profile.skill_descriptions : {};
    const skills = Array.isArray(profile?.skills) ? profile.skills : [];
    for (const name of skills) {
      if (typeof name !== 'string') continue;
      createRow(name, typeof descriptions[name] === 'string' ? descriptions[name] : (fallbackDescriptions[name] || ''));
    }
    if (!skills.length) announce('No skills yet. Click Add skill to create your first one.');
    else status.hidden = true;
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
    byId('skillsEditorForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const rows = [...list.querySelectorAll('.skill-editor-row')];
    const names = [];
    const descriptions = {};
    const seen = new Set();
    for (const row of rows) {
      const name = row.querySelector('.skill-name').value.trim();
      const description = row.querySelector('.skill-description').value.trim();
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
      if (description) descriptions[name] = description;
    }
    saveButton.disabled = true;
    announce('Saving skills and descriptions…');
    try {
      const { data: userData, error: userError } = await window.supabaseClient.auth.getUser();
      if (userError || !userData?.user) throw new Error('Your session has expired. Please sign in again.');
      if (userData.user.email?.toLowerCase() !== window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase()) {
        throw new Error('This account does not have owner access.');
      }
      const { data, error } = await window.supabaseClient
        .from('portfolio_profile')
        .update({ skills: names, skill_descriptions: descriptions, updated_at: new Date().toISOString() })
        .eq('id', 'main')
        .select('id,skills,skill_descriptions');
      if (error) {
        if (error.code === '42703' || error.code === 'PGRST204') {
          throw new Error('The skill_descriptions database column is missing. Run portfolio-skills-upgrade.sql from the ZIP once, then retry.');
        }
        throw error;
      }
      if (!data || data.length !== 1) throw new Error('No profile was updated. Check your Supabase owner permissions.');
      window.currentProfile = { ...(window.currentProfile || {}), ...data[0] };
      load(window.currentProfile);
      announce(`Saved ${names.length} ${names.length === 1 ? 'skill' : 'skills'} successfully. Refresh the public website to see your changes.`);
    } catch (error) {
      announce(error?.message || 'Unable to save skills. Please retry.', true);
    } finally {
      saveButton.disabled = false;
    }
  });
})();
