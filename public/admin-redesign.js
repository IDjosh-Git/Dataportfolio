/* Portfolio Studio: composed editing workspaces over the original bound controls. */
(()=>{'use strict';
 const root=document.getElementById('adminPanel');if(!root||root.classList.contains('admin-redesign'))return;
 root.classList.add('admin-redesign');
 const $=id=>document.getElementById(id);
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const icons={overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',homepage:'m3 10 9-7 9 7 M5 9v12h14V9 M9 21v-8h6v8',services:'M12 3v18 M3 12h18 M5.6 5.6l12.8 12.8 M5.6 18.4 18.4 5.6',about:'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4z M13 7a3 3 0 0 1 3-3h5v14h-4a4 4 0 0 0-4 3',skills:'m8 5-6 7 6 7 M16 5l6 7-6 7 M14 3l-4 18',profile:'M20 21a8 8 0 0 0-16 0 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8',headings:'M3 4h18 M12 4v17 M8 21h8',project:'M12 5v14 M5 12h14',manage:'M3 5h7l2 2h9v14H3z',reviews:'M21 15a3 3 0 0 1-3 3H8l-5 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3z M7 8h10 M7 12h7',youtube:'m9 8 7 4-7 4z M3 5h18v14H3z',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2'};
 function icon(key){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.6');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',icons[key]||icons.overview);svg.append(p);return svg;}
 const pages={
  overview:['Dashboard','Dashboard','Track your portfolio activity and manage what visitors see.'],
  homepage:['Homepage','Homepage','Edit the content and featured work on your public homepage.'],
  services:['Services','Show how you can help.','Define the four services that connect your expertise to a visitor’s needs.','Write for your next client',['Use a short, recognisable service name.','Explain the outcome in plain language.','Keep tags focused on the skills behind the service.']],
  about:['About','Tell the story behind your work.','Give visitors the context, approach and perspective behind your portfolio.','A story with substance',['Start with what you do and why it matters.','Use the longer biography for your journey and approach.','Optional sections stay hidden when left empty.']],
  skills:['Skills & tools','Make your capabilities easy to understand.','Organise the tools you use and explain where they fit into your work.','Keep your toolbox focused',['Prioritise skills demonstrated by your projects.','Group related tools so visitors can scan them.','Visibility and order control the public presentation.']],
  profile:['Identity & contact','Put a person behind the portfolio.','Manage your public identity, contact details and professional credentials.','Your public identity',['Use the same professional title across your portfolio.','Only enter contact details you want visitors to see.','Profile details and certifications have separate save actions.']],
  headings:['Page copy','Give every section a clear voice.','Edit the labels and supporting copy throughout the public website.','Write for clarity',['Choose a page group before editing its fields.','Keep labels short and descriptions useful.','Preview the public section after saving.']],
  project:['Project editor','Turn your work into a clear case study.','Build the story, attach evidence and review the exact public page before publishing.','Create, review, publish',['Write the story using the six editor sections.','AI can help with evidence-backed drafting.','Save privately first, then review publication details.']],
  manage:['Project library','Curate the work you share.','Find, edit and preview your published projects and private drafts.','A considered portfolio',['Use Drafts to find work still in progress.','Open Edit to change the original project.','Delete removes the project and its associated files.']],
  reviews:['Visitor reviews','Make room for thoughtful feedback.','Review submissions and decide which feedback appears on your case studies.','Moderate with confidence',['Pending reviews stay private until approved.','Use project and status filters to focus the queue.','Only approved feedback on published work is public.']],
  youtube:['Video library','Share what you know.','Connect your channel and curate tutorials alongside your project work.','Curate your video collection',['Set the channel link separately from individual videos.','Use clear titles and a useful description.','A video appears publicly only when publishing is enabled.']],
  settings:['Settings','Keep your workspace in good shape.','Review the site connection, appearance and deployment information.','Know what each action changes',['Content saves update your database records.','Appearance changes affect the published website.','A code deployment is separate from saving content.']]
 };
 const tabs=[...root.querySelectorAll('#adminTabList [data-tab]')];
 for(const tab of tabs){const mark=tab.querySelector('.admin-nav-icon');if(mark)mark.replaceChildren(icon(tab.dataset.tab));}
 const brand=root.querySelector('.admin-rail-brand');if(brand){const mark=brand.querySelector('.admin-rail-mark');mark?.replaceChildren(icon('overview'));const strong=brand.querySelector('strong');if(strong)strong.textContent='Portfolio Studio';const small=brand.querySelector('small');if(small)small.textContent='YOUR CONTENT WORKSPACE';}
 // The original shell, navigation and event-bound form elements remain live.
 const top=root.querySelector('.admin-top');if(top){const intro=top.firstElementChild;intro?.classList.add('ad-top-identity');const crumb=make('span','ad-breadcrumb','Workspace / Overview');crumb.id='adBreadcrumb';intro?.append(crumb);}
 for(const [key,data] of Object.entries(pages)){
  const panel=$('panel-'+key);if(!panel)continue;panel.dataset.workspace=key;
  panel.querySelector(':scope > .admin-v52-context')?.remove();
  const oldHead=panel.querySelector(':scope > .admin-section-heading,:scope > .about-editor-intro,:scope > .section-head-light');if(oldHead)oldHead.classList.add('ad-legacy-heading');
  const head=make('header','ad-page-heading');const copy=make('div','ad-page-heading-copy');
  if(data[0]!==data[1])copy.append(make('span','ad-kicker',data[0]));
  copy.append(make('h2','',data[1]),make('p','',data[2]));head.append(copy);
  const dashboardActions=panel.querySelector(':scope > .dashboard-actions');
  if(dashboardActions)head.append(dashboardActions);
  else {
   const actions=make('div','ad-page-actions');const publicLink=make('a','ad-button ad-button-secondary','View public section');const target=tabs.find(t=>t.dataset.tab===key)?.dataset.publicTarget;publicLink.href=/^#[a-z0-9-]+$/i.test(target||'')?'/'+target:'/';publicLink.target='_blank';publicLink.rel='noopener noreferrer';actions.append(publicLink);head.append(actions);
  }
  const body=make('div','ad-page-body');for(const child of [...panel.children])body.append(child);
  const layout=make('div','ad-page-layout');layout.append(body);
  if(data[4]){
   const guide=make('aside','ad-page-guide');guide.append(make('span','ad-kicker','A LITTLE GUIDANCE'),make('h3','',data[3]));const list=make('ol');data[4].forEach(text=>list.append(make('li','',text)));guide.append(list);layout.append(guide);
  }
  panel.append(head,layout);
 }
 function groupFields(formId,title,description,selectors){const form=$(formId);if(!form)return;const labels=[];for(const selector of selectors){for(const input of form.querySelectorAll(selector)){const label=input.closest('label');if(label&&form.contains(label)&&!labels.includes(label))labels.push(label);}}if(!labels.length)return;const card=make('section','ad-editor-card');card.append(make('h3','',title),make('p','ad-card-description',description));const fields=make('div','ad-card-fields');card.append(fields);let anchor=labels[0];while(anchor.parentElement!==form)anchor=anchor.parentElement;form.insertBefore(card,anchor);labels.forEach(label=>fields.append(label));}
 // Individual editing pages receive intentional field groups, rather than one long form.
 groupFields('profileForm','Personal details','The essentials visitors will recognise.',['#profileName','#professionalTitle','#location','#shortBio','#profilePicture']);
 groupFields('profileForm','Ways to connect','These details are visible on your public portfolio.',['#publicEmail','#phone','#linkedin','#github','#cvUrl']);
 groupFields('profileForm','Professional background','Use verified experience and credentials.',['#experience','#experienceStartDate','#education','#industries','#certification']);
 groupFields('aboutEditorForm','A clear introduction','Start with a headline and a short introduction.',['#aboutTitleEditor','#aboutIntroEditor']);
 groupFields('aboutEditorForm','Your professional story','Give your work context, in your own voice.',['#aboutBioEditor']);
 const ai=root.querySelector('#projectForm .ai-draft-panel')||$('aiDraftTitle')?.closest('section');
 if(ai){const fold=make('details','ad-ai-workspace');const summary=make('summary');summary.append(icon('skills'),make('span','','Draft with AI'),make('small','','Optional · source-based assistance'));ai.before(fold);fold.append(summary,ai);}
 const library=$('adminProjects');if(library){
  const tools=make('div','ad-library-tools');const label=make('label','ad-library-search','Find a project');const search=make('input');search.type='search';search.placeholder='Search title, category or summary…';search.id='adProjectSearch';label.append(search);
  const filterLabel=make('label','','Visibility');const filter=make('select');filter.id='adProjectVisibility';for(const [value,text] of [['all','All projects'],['published','Published'],['draft','Drafts']]){const o=make('option','',text);o.value=value;filter.append(o);}filterLabel.append(filter);const count=make('span','ad-library-count');count.id='adProjectCount';count.setAttribute('role','status');tools.append(label,filterLabel,count);library.before(tools);const empty=make('p','ad-empty-state','No projects match these filters.');empty.hidden=true;library.after(empty);
  const apply=()=>{const records=window.portfolioProjectsSnapshot||[];const query=search.value.trim().toLowerCase();let shown=0,total=0;for(const card of library.querySelectorAll('.manage-card')){const id=card.querySelector('[data-edit-project]')?.dataset.editProject;if(!id)continue;total++;const project=records.find(p=>String(p.id)===id);const visibility=project?project.is_published? 'published':'draft':null;card.hidden=!card.textContent.toLowerCase().includes(query)||(filter.value!=='all'&&visibility!==filter.value);if(!card.hidden)shown++;}count.textContent=`${shown} of ${total} projects`;empty.hidden=shown>0||!total;};search.addEventListener('input',apply);filter.addEventListener('change',apply);new MutationObserver(apply).observe(library,{childList:true});window.addEventListener('portfolio-projects-updated',()=>queueMicrotask(apply));apply();
 }
 for(const mark of root.querySelectorAll('#panel-overview [data-dashboard-icon]'))mark.append(icon(mark.dataset.dashboardIcon));
 const update=()=>{const active=tabs.find(t=>t.getAttribute('aria-selected')==='true');if($('adBreadcrumb'))$('adBreadcrumb').textContent='Workspace / '+(pages[active?.dataset.tab]?.[0]||'Overview');};
 tabs.forEach(tab=>new MutationObserver(update).observe(tab,{attributes:true,attributeFilter:['aria-selected']}));update();
 window.PortfolioAdminDesign=Object.freeze({version:'53',sections:Object.keys(pages)});
 window.PortfolioStudioStartup?.designReady();
})();
