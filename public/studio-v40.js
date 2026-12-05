/* V40 Studio presentation only. The established forms own all validation, database writes,
   notifications and publishing; this module never writes data or changes saved content. */
(() => {
  'use strict';
  const ready = () => {
    const panel = document.getElementById('adminPanel');
    const tabs = [...document.querySelectorAll('#adminTabList [data-tab]')];
    const current = document.getElementById('studioCurrentPageLabel');
    const dock = document.getElementById('studioSaveDock');
    const actions = document.getElementById('studioSaveDockActions');
    const status = document.getElementById('studioSaveDockStatus');
    if (!panel || !tabs.length || !dock || !actions || !status) return;
    const compact = window.matchMedia('(max-width: 1000px)');
    const saveIds = {
      profileForm: 'saveProfileButton', homepageEditorForm: 'homeSaveBtn',
      homepageStatsForm: 'saveHomepageStats', studioServicesForm: 'studioServicesSave',
      aboutEditorForm: 'saveAboutButton', skillsEditorForm: 'saveSkillsButton',
      headingsEditorForm: 'saveHeadingsButton', projectForm: 'projectSubmitBtn',
      youtubeChannelForm: 'youtubeChannelSave', ownerVideoForm: 'ownerVideoSubmit'
    };
    const originals = Object.entries(saveIds).map(([formId,buttonId]) => ({
      form: document.getElementById(formId), original: document.getElementById(buttonId)
    })).filter(item => item.form && item.original);
    // Used by the dock only; original submit buttons remain the single source of truth.
    let pendingForm = null;
    let pendingTimer;
    const setBusy = form => {
      pendingForm = form;
      status.textContent = 'Saving…';
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => {
        if (pendingForm === form && form.dataset.unsaved === 'true') {
          pendingForm = null;
          status.textContent = 'Save not confirmed. Check the form message.';
          refresh();
        }
      }, 12000);
    };
    function refresh() {
      const selected = tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
      const label = selected?.querySelector('.tab-label')?.textContent?.trim() || 'Dashboard';
      if (current) current.textContent = label;
      const page = selected?.dataset.tab ? document.getElementById(`panel-${selected.dataset.tab}`) : null;
      const dirty = originals.filter(({form}) => form.dataset.unsaved === 'true' && !form.hidden && page?.contains(form));
      originals.forEach(({original}) => original.classList.remove('studio-dock-covered'));
      if (!compact.matches || panel.classList.contains('hidden') || !dirty.length) {
        dock.hidden = true;
        actions.replaceChildren();
        return;
      }
      dock.hidden = false;
      status.textContent = pendingForm && dirty.some(({form}) => form === pendingForm)
        ? 'Saving…' : 'Unsaved changes';
      const existing = new Map([...actions.querySelectorAll('[data-save-form]')].map(button => [button.dataset.saveForm, button]));
      const nextControls = [];
      for (const {form,original} of dirty) {
        const control = existing.get(form.id) || document.createElement('button');
        const firstRender = !control.dataset.saveForm;
        control.dataset.saveForm = form.id;
        control.type = 'button';
        control.className = 'btn btn-primary studio-dock-button';
        control.textContent = original.textContent.trim().replace(/↗/g, '').trim() || 'Save changes';
        control.disabled = original.disabled;
        control.setAttribute('aria-label', control.textContent + ' for ' + (form.closest('.tab-page')?.querySelector('h2')?.textContent || 'this form'));
        if (firstRender) control.addEventListener('click', () => {
          if (original.disabled) return;
          setBusy(form);
          // Submit the original form/button; browser validation and existing Supabase handlers own saving.
          if (typeof form.requestSubmit === 'function') form.requestSubmit(original);
          else original.click();
          refresh();
        });
        nextControls.push(control);
        original.classList.add('studio-dock-covered');
      }
      // Reuse the exact button elements: replacing them during pointerdown loses clicks on touch screens.
      if (actions.children.length !== nextControls.length || nextControls.some((button,i) => actions.children[i] !== button)) {
        actions.replaceChildren(...nextControls);
      }
    }
    const update = () => {
      if (pendingForm && pendingForm.dataset.unsaved !== 'true') {
        pendingForm = null;clearTimeout(pendingTimer);
      }
      refresh();
    };
    window.addEventListener('portfolio-admin-dirty-change', update);
    compact.addEventListener('change', refresh);
    tabs.forEach(tab => tab.addEventListener('click', () => requestAnimationFrame(refresh)));
    // Multiple form controllers asynchronously disable buttons or reveal editors.
    const observer = new MutationObserver(() => {
      if (!dock.hidden || panel.classList.contains('hidden')) refresh();
    });
    observer.observe(panel, {attributes:true,attributeFilter:['class']});
    originals.forEach(({form,original}) => {
      observer.observe(form, {attributes:true,attributeFilter:['hidden']});
      observer.observe(original, {attributes:true,attributeFilter:['disabled']});
    });
    observer.observe(document.getElementById('adminTabList'), {attributes:true,subtree:true,attributeFilter:['aria-selected']});
    refresh();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, {once:true}); else ready();
})();
