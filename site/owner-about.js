/* Owner-only, editable About Me. Existing public profile stays intact until Save. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('aboutEditorForm');
  if (!form) return;
  const btn = $('saveAboutButton');
  const status = $('aboutSaveStatus');
  const bio = $('aboutBioEditor');
  const bioCount = $('aboutBioCount');
  const fields = [...document.querySelectorAll('#aboutSectionFields [data-about-key]')];
  const services = $('aboutServicesEditor');
  const DEFAULT_SERVICES = [
    'Power BI dashboard design and development',
    'DAX measure creation and optimization',
    'Semantic model design',
    'Executive and operational reporting',
    'Analytics project support and portfolio reporting',
    'Data storytelling and presentation structuring'
  ];
  function report(message, isError = false) {
    status.hidden = false;
    status.dataset.error = String(isError);
    status.textContent = message;
  }
  function countWords() {
    const words = bio.value.trim().match(/\S+/gu) || [];
    bioCount.textContent = `${words.length.toLocaleString()} ${words.length === 1 ? 'word' : 'words'} · 500+ words supported`;
  }
  bio.addEventListener('input', countWords);
  function load(profile) {
    if (!profile) return;
    $('aboutTitleEditor').value = profile.about_title || 'Modern analytics work with structure, clarity, and business value.';
    $('aboutIntroEditor').value = profile.about_intro || 'My work spans semantic model development, DAX measure engineering, advanced SVG-based visuals, dashboard design, and data storytelling across multiple industries and client engagements.';
    bio.value = profile.about_bio || profile.short_bio || '';
    services.value = (Array.isArray(profile.about_services) && profile.about_services.length ? profile.about_services : DEFAULT_SERVICES).join('\n');
    $('aboutValueEditor').value = profile.about_value || 'I focus not only on how a report looks, but also on how well it performs, how clearly it tells the story, and how easy it is for users to understand and navigate.';
    const detail = profile.about_sections && typeof profile.about_sections === 'object' && !Array.isArray(profile.about_sections) ? profile.about_sections : {};
    fields.forEach((field) => { field.value = typeof detail[field.dataset.aboutKey] === 'string' ? detail[field.dataset.aboutKey] : ''; });
    countWords();
    status.hidden = true;
  }
  window.setOwnerAboutFromProfile = load;
  if (window.currentProfile) load(window.currentProfile);
  $('copyProfileBio').addEventListener('click', () => {
    const current = $('shortBio')?.value || window.currentProfile?.short_bio || '';
    if (!current.trim()) return report('Your Profile bio is blank. Write it in the Profile tab first.', true);
    bio.value = current;
    countWords();
    report('Profile bio copied into the editor. Click Save About Me to publish it.');
    bio.focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!window.supabaseClient || !window.PORTFOLIO_CONFIG) {
      return report('The Supabase connection has not loaded. Refresh and try again.', true);
    }
    const sections = {};
    for (const field of fields) {
      const value = field.value.trim();
      if (value) sections[field.dataset.aboutKey] = value;
    }
    const payload = {
      about_title: $('aboutTitleEditor').value.trim(),
      about_intro: $('aboutIntroEditor').value.trim(),
      about_bio: bio.value.trim(),
      about_services: [...new Set(services.value.split(/\r?\n/u).map(s => s.trim()).filter(Boolean))],
      about_value: $('aboutValueEditor').value.trim(),
      about_sections: sections,
      updated_at: new Date().toISOString()
    };
    if (payload.about_services.length > 50) return report('Please keep the service list to 50 items or fewer.', true);
    btn.disabled = true;
    report('Saving your About Me sections…');
    try {
      const { data: auth, error: authError } = await window.supabaseClient.auth.getUser();
      if (authError || !auth?.user) throw new Error('Your login session has expired. Sign in again.');
      if (auth.user.email?.toLowerCase() !== window.PORTFOLIO_CONFIG.ownerEmail.toLowerCase()) {
        throw new Error('This account does not have portfolio owner access.');
      }
      const { data, error } = await window.supabaseClient.from('portfolio_profile')
        .update(payload).eq('id', 'main')
        .select('id,about_title,about_intro,about_bio,about_services,about_value,about_sections');
      if (error) {
        if (error.code === '42703' || error.code === 'PGRST204') {
          throw new Error('Missing About Me database column. Run portfolio-skills-about-upgrade.sql once (not the original setup SQL).');
        }
        throw error;
      }
      if (!Array.isArray(data) || data.length !== 1) {
        throw new Error('No profile row was updated. Check the main profile record and your Supabase owner permissions.');
      }
      window.currentProfile = { ...(window.currentProfile || {}), ...data[0] };
      if (typeof window.syncOwnerAboutHeadings === 'function') window.syncOwnerAboutHeadings(window.currentProfile);
      window.AdminUnsaved?.markSaved(form);
      window.PortfolioPublishing?.notify('about');
      report('About Me saved successfully. Your public biography and sections are now updated.');
    } catch (error) {
      report(error?.message || 'Unable to save About Me. Please try again.', true);
    } finally { btn.disabled = false; }
  });
})();
