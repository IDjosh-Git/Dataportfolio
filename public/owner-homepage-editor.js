/* Owner homepage editor: reuse portfolio_profile.site_copy and published projects. */
(() => {
 'use strict';
 const form=document.getElementById('homepageEditorForm');if(!form)return;
 const status=document.getElementById('homeEditorStatus');
 const save=document.getElementById('homeSaveBtn');
 const imageFile=document.getElementById('heroWorkspaceImageFile');
 const imageUrl=form.elements.namedItem('hero.backgroundImageUrl');
 let uploadedImage=null;
 const select=document.getElementById('homeFeaturedProject');
 const hint=document.getElementById('homeFeaturedHint');
 const preview=document.getElementById('homeDraftPreview');
 const badge=document.getElementById('homeDirtyBadge');
 const introText=document.getElementById('homeIntroEffectiveText');
 const introSource=document.getElementById('homeIntroSource');
 const introCopy=document.getElementById('homeIntroCopy');
 const homepageOverview=document.getElementById('homepageEditorOverview');
 const homepagePage=document.getElementById('homeEditorPage');
 const homepageStatsPage=document.getElementById('homeEditorStats');
 const homepagePageTitle=document.getElementById('homeEditorPageTitle');
 const homepagePageDescription=document.getElementById('homeEditorPageDescription');
 const homepageShortcuts=[...(homepageOverview?.querySelectorAll('[data-homepage-section]')||[])];
 const homepageTabs=[...(homepagePage?.querySelectorAll('[data-homepage-tab]')||[])];
 const homepageEditors=[...document.querySelectorAll('[data-homepage-editor]')];
 const homepageSections={
   hero:{title:'Hero',description:'Edit the opening headline, introduction, and buttons visitors see first.'},
   profile:{title:'Profile card',description:'Adjust the name, supporting line, location, and labels shown beside your homepage introduction.'},
   featured:{title:'Featured project',description:'Choose the published case study visitors see, or set up weekly rotation.'},
   reportProcess:{title:'How I Build Reports',description:'Edit the steps visitors see between Featured Work and YouTube.'},
   stats:{title:'Quick stats',description:'Manage the three metrics shown on your homepage.'}
 };
 let lastHomepageShortcut=null;
 let activeHomepageSection=null;
 function showHomepageSection(name,focusTarget=null){
   const overview=name==='overview';
   if(!overview&&!homepageSections[name])return;
   if(!overview)activeHomepageSection=name;
   if(homepageOverview)homepageOverview.hidden=!overview;
   if(homepagePage)homepagePage.hidden=overview;
   if(form)form.hidden=overview||name==='stats';
   if(homepageStatsPage)homepageStatsPage.hidden=name!=='stats';
   for(const section of homepageEditors)section.hidden=section.dataset.homepageEditor!==name;
   const selectedTab=homepageTabs.find(tab=>tab.dataset.homepageTab===activeHomepageSection);
   for(const tab of homepageTabs)tab.setAttribute('aria-pressed',String(tab===selectedTab));
   for(const button of homepageShortcuts){
     const selected=button.dataset.homepageSection===activeHomepageSection;
     if(selected){
       button.dataset.selected='true';
       button.setAttribute('aria-current','page');
     }else{
       delete button.dataset.selected;
       button.removeAttribute('aria-current');
     }
   }
   if(selectedTab)lastHomepageShortcut=homepageShortcuts.find(button=>button.dataset.homepageSection===activeHomepageSection)||lastHomepageShortcut;
   if(!overview){
     homepagePageTitle.textContent=homepageSections[name].title;
     homepagePageDescription.textContent=homepageSections[name].description;
   }
   const panel=document.getElementById('panel-homepage');
   const pageHeading=panel?.querySelector(':scope > .ad-page-heading');
   if(pageHeading)pageHeading.hidden=!overview;
   panel?.classList.toggle('is-editing-homepage-section',!overview);
   (focusTarget||(overview?lastHomepageShortcut:homepagePageTitle))?.focus();
 }
 function effectiveIntroduction(override='') {
   return window.PortfolioHeroIntro?.resolve(override,lastProfile?.short_bio) ||
     override || 'I build Power BI dashboards, semantic models and DAX measures that turn complex data into clear decisions.';
 }
 function showEffectiveIntro(){
   if(!lastProfile)return;
   const override=String(initial['hero.subtitle']||'');
   introText.textContent=effectiveIntroduction(override);
   introSource.textContent=override && !window.PortfolioHeroIntro?.isIncomplete(override)
     ? 'Published introduction · custom homepage text'
     : 'Published introduction · derived from Public Profile';
   introCopy.hidden = !!form.elements.namedItem('hero.subtitle').value.trim();
 }
 function showDirty(){
   if(badge){badge.textContent=busy?'Saving homepage…':dirty?'Unsaved homepage changes':'Homepage is up to date';badge.dataset.state=busy?'saving':dirty?'dirty':'saved';}
   const overviewStatus=document.getElementById('homeOverviewStatus');
   if(overviewStatus)overviewStatus.textContent=busy?'Saving homepage…':dirty?'Unsaved homepage changes':'Homepage is up to date';
 }
 const profileKeys = ['homepage.profileName','homepage.profileLocation',
  'homepage.profileEyebrow','homepage.profileLink','homepage.profileFallback','homepage.profileWatermark',
  'homepage.profileSupportingMode','homepage.profileSupportingFact'];
 const profileLimits = {'homepage.profileName':120,'homepage.profileLocation':110,
  'homepage.profileEyebrow':110,'homepage.profileLink':80,'homepage.profileFallback':140,'homepage.profileWatermark':80,
  'homepage.profileSupportingMode':6,'homepage.profileSupportingFact':120};
 const processFields={"homepage.reportProcess.title":90,"homepage.reportProcess.1.title":75,"homepage.reportProcess.1.body":240,"homepage.reportProcess.2.title":75,"homepage.reportProcess.2.body":240,"homepage.reportProcess.3.title":75,"homepage.reportProcess.3.body":240};
 const curatedKeys = ['projects.curated.1', 'projects.curated.2', 'projects.curated.3'];
 const keys=[...curatedKeys,'hero.title','hero.highlight','hero.subtitle','hero.backgroundImageUrl','hero.workButton','hero.contactButton','homepage.featuredProjectId','homepage.featuredVisible',...profileKeys,...Object.keys(processFields)];
 const defaults={
  ...Object.fromEntries(curatedKeys.map((key,index)=>[key,["5776436b-88a0-4c5a-a85b-b2e306d391dd","5460cdee-ef9e-44f2-9903-93f31f3551ee","30252fc8-9b3a-4329-a8ea-7cee72fb105f"][index]])),
  'hero.title':'Data Analyst & Power BI Developer','hero.highlight':'Clear reports for business decisions',
  'hero.subtitle':'','hero.backgroundImageUrl':'','hero.workButton':'View Projects ↗', 'hero.contactButton':'Contact Me',
  'homepage.featuredProjectId':'', 'homepage.featuredVisible':'show',
  ...{"homepage.reportProcess.title":"How I Build Reports","homepage.reportProcess.1.title":"Define the decision","homepage.reportProcess.1.body":"Start with the business question, who needs the answer, and what they need to decide.","homepage.reportProcess.2.title":"Build and validate the model","homepage.reportProcess.2.body":"Structure the data, write the DAX measures, and check the results against the source before relying on them.","homepage.reportProcess.3.title":"Design for the reader","homepage.reportProcess.3.body":"Put the key answer first, then give readers the comparisons and detail they need to investigate."},
  ...Object.fromEntries(profileKeys.map(key=>[key,key==='homepage.profileSupportingMode'?'auto':'']))
 };
 let loaded=false,busy=false,dirty=false,initial={},projects=[],lastProfile=null;
 function tell(message,error=false){status.textContent=message;status.dataset.error=String(error);const overviewStatus=document.getElementById('homeOverviewStatus');if(overviewStatus)overviewStatus.textContent=message;}
 function clean(v,max){return typeof v==='string'&&v.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(v);}
 function values(){
  const obj={};for(const key of keys)obj[key]=form.elements.namedItem(key)?.value.trim()??'';
  const curated = curatedKeys.map(key => obj[key]).filter(Boolean);
  if (new Set(curated).size !== curated.length) throw Error('Choose a different project for each curated position.');
  if (curated.some(id => !projects?.some(project => String(project.id) === id && project.is_published))) throw Error('Curated positions must use published projects.');
  if(!clean(obj['hero.title'],160)||!obj['hero.title'])throw Error('Enter a hero headline (up to 160 characters).');
  if(!clean(obj['hero.highlight'],160)||!obj['hero.highlight'])throw Error('Enter a hero subheading (up to 160 characters).');
  if(!clean(obj['hero.subtitle'],1200))throw Error('The introduction cannot exceed 1,200 characters.');
  if (obj['hero.backgroundImageUrl']) {
   try {
    const image = new URL(obj['hero.backgroundImageUrl']);
    if (!clean(obj['hero.backgroundImageUrl'],2048) || image.protocol !== 'https:' || image.username || image.password) throw Error();
   } catch { throw Error('Enter a public HTTPS URL for the hero workspace image.'); }
  }
  for(const key of ['hero.workButton','hero.contactButton'])if(!clean(obj[key],80)||!obj[key])throw Error('Both call-to-action buttons need a label (up to 80 characters).');
  for(const key of profileKeys)if(!clean(obj[key],profileLimits[key]))throw Error('Profile card text is too long or contains unsupported characters.');
  if(!['auto','custom','hidden'].includes(obj['homepage.profileSupportingMode']))throw Error('Select how the supporting line should appear.');
  if(obj['homepage.profileSupportingMode']==='custom'&&!obj['homepage.profileSupportingFact'])throw Error('Enter a custom supporting line, or choose Automatic or Hidden.');
  if(obj['homepage.featuredProjectId']!=='__weekly__' && obj['homepage.featuredProjectId']&&!projects.some(project=>String(project.id)===obj['homepage.featuredProjectId']&&project.is_published))throw Error('Choose a currently published project or the weekly rotation.');
  if(!['show','hide'].includes(obj['homepage.featuredVisible']))throw Error('Choose whether to show or hide the featured project.');
  for (const [key,max] of Object.entries(processFields)) if (!clean(obj[key],max) || !obj[key]) throw Error('Complete the report process headings and descriptions.');
  return obj;
 }
 async function withTimeout(request,title){
  if(window.AdminWorkspace?.withTimeout)return window.AdminWorkspace.withTimeout(request,10000,title);
  return Promise.race([request,new Promise((_,reject)=>setTimeout(()=>reject(Error(title+' timed out')),10000))]);
 }
 async function prepareHeroImage(file){
  const mb=1024*1024;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP image.');
  if(file.size>30*mb)throw Error('The hero background image must be 30 MB or smaller.');
  if(file.size<=5*mb)return file;

  const bitmap=await createImageBitmap(file).catch(()=>{throw Error('Could not open this image. Choose a valid JPG, PNG or WebP file.');});
  try{
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('2d');
    if(!context)throw Error('Could not prepare the hero background image.');
    const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.82));
    if(!blob||blob.type!=='image/webp'||blob.size>5*mb)throw Error('Could not optimize this image for upload. Try exporting it as WebP.');
    return new File([blob],'hero-background.webp',{type:blob.type});
  }finally{bitmap.close();}
 }
 async function ownerClient(){
  const client=window.supabaseClient;const config=window.PORTFOLIO_CONFIG;
  if(!client||!config)throw Error('Supabase configuration is unavailable.');
  const {data,error}=await withTimeout(client.auth.getUser(),'Session verification');
  if(error||!data?.user||data.user.email?.toLowerCase()!==config.ownerEmail?.toLowerCase())throw Error('Sign in with the portfolio owner account to edit the homepage.');
  return client;
 }
 function currentCopy(profile){return profile?.site_copy&&typeof profile.site_copy==='object'&&!Array.isArray(profile.site_copy)?profile.site_copy:{};}
 function supportingLine(copy={}){
  const mode=copy['homepage.profileSupportingMode']||'auto';
  if(mode==='hidden')return '';
  if(mode==='custom')return String(copy['homepage.profileSupportingFact']||'').trim();
  const source=[lastProfile?.short_bio||'',lastProfile?.about_bio||''].join(' ');
  return /Zen Analytics Hub/i.test(source)&&/co[- ]lead|facilitator|instructor/i.test(source)
    ? 'Teaching & mentoring · Zen Analytics Hub'
    : /semantic model/i.test(source)&&/\bDAX\b/i.test(source)
      ? 'Specialty · Semantic models & DAX' : '';
 }
 function updateSupportingEditor(){
  const mode=form.elements.namedItem('homepage.profileSupportingMode')?.value||'auto';
  const customRow=document.getElementById('homeProfileFactCustomRow');
  const customField=form.elements.namedItem('homepage.profileSupportingFact');
  if(customRow)customRow.hidden=mode!=='custom';
  if(customField)customField.required=mode==='custom';
  const note=document.getElementById('homeProfileFactPreview');
  if(note)note.textContent= 'Homepage preview: '+(supportingLine({
    'homepage.profileSupportingMode':mode,
    'homepage.profileSupportingFact':customField?.value||''
  })||'No supporting line');
 }

 function updateProjects(items){
  projects=Array.isArray(items)?items:[];
  const previous=select.value||initial['homepage.featuredProjectId']||'';
  select.replaceChildren(new Option('Feature first published project (stable default)',''),new Option('Rotate published projects weekly','__weekly__'));
  for(const project of projects.filter(p=>p.is_published&&p.id&&p.title))select.add(new Option(project.title,String(project.id)));
  if(previous && previous!=='__weekly__' && !projects.some(p=>String(p.id)===previous&&p.is_published)){
    select.add(new Option('Previously selected project is missing or unpublished',previous));
    hint.textContent='The saved selection is unavailable or unpublished. Choose another published project, or select the stable default.';
    hint.dataset.error='true';
  } else {hint.textContent='Pin your strongest published project; weekly rotation is optional.';hint.dataset.error='false';}
  select.value=previous;
  for (const key of curatedKeys) {
    const field = form.elements.namedItem(key);
    const selected = field.dataset.optionsReady ? field.value : initial[key] || '';
    field.replaceChildren(new Option('Leave empty', ''));
    for (const project of projects.filter(item => item.is_published && item.id && item.title)) {
      field.add(new Option(project.title, String(project.id)));
    }
    if (selected && ![...field.options].some(option => option.value === selected)) {
      field.add(new Option('Unavailable project — choose a replacement', selected));
    }
    field.value = selected;
    field.dataset.optionsReady = 'true';
  }
  updateOverview();
 }
 function updateOverview(){
  const metric=document.getElementById('overviewCaseStudyStatus');
  const label=document.getElementById('overviewCaseStudyLabel');
  const description=document.getElementById('overviewCaseStudyDescription');
  const mode=document.getElementById('overviewCaseStudyMode');
  const publicLink=document.getElementById('overviewCaseStudyPublicLink');
  if(!metric||!label||!description)return;
  if(!lastProfile){metric.textContent='Loading…';label.textContent='Waiting for profile settings';return;}
  if(!Array.isArray(projects)){metric.textContent='Unavailable';label.textContent='Project library could not load';return;}
  const answer=window.PortfolioFeatureSelection?.resolve(projects,currentCopy(lastProfile));
  if(answer?.status==='missing'||answer?.status==='unpublished'){
    mode.textContent=answer.status==='unpublished'?'Pinned project is unpublished':'Pinned project was removed';
    description.textContent='The saved selection cannot be displayed publicly. Choose a published project in Homepage editor or enable weekly rotation.';
  }else mode.textContent=answer?.mode==='manual'?'Featured project remains stable':'Automatically rotated each week';
  if(currentCopy(lastProfile)['homepage.featuredVisible']==='hide'){
    mode.textContent='Spotlight is hidden in homepage settings';
    description.textContent='The homepage spotlight will not appear publicly until you choose Show featured project.';
  }
  if(!answer?.project){metric.textContent='No published projects';label.textContent='Select or publish an existing project';description.textContent='There is no published project to feature yet. Publish an existing project in Manage Projects.';return;}
  metric.textContent=answer?.status==='published'?'Published':'Needs attention';
  label.textContent=answer.project.title;
  if(answer.status==='published')description.textContent=answer.project.summary||'Published project. No summary has been added.';
  if(publicLink)publicLink.href='case-study.html?id='+encodeURIComponent(String(answer.project.id));
 }
 async function load(){
  if(busy||document.getElementById('adminPanel')?.classList.contains('hidden'))return;
  if(loaded && dirty)return; // Preserve this editor's unsaved changes when re-entering.
  busy=true;save.disabled=true;tell('Loading published homepage settings…');
  try{
    const client=await ownerClient();
    const [profileResponse,projectResponse]=await Promise.all([
      withTimeout(client.from('portfolio_profile').select('id,site_copy,name,professional_title,location,short_bio,about_bio,updated_at').eq('id','main').single(),'Homepage settings'),
      withTimeout(client.from('portfolio_projects').select('id,title,summary,is_published,created_at').order('sort_order',{ascending:true}),'Published projects')
    ]);
    if(profileResponse.error||!profileResponse.data)throw profileResponse.error||Error('Homepage profile record not found.');
    if(projectResponse.error)throw projectResponse.error;
    lastProfile=profileResponse.data;
    const copy=currentCopy(lastProfile);
    initial={};for(const key of keys){
      const current=typeof copy[key]==='string'?copy[key]:defaults[key];
      initial[key]=current;
      const field = form.elements.namedItem(key);
      if (curatedKeys.includes(key)) delete field.dataset.optionsReady;
      else field.value=current;
    }
    updateProjects(projectResponse.data||[]);
    updateSupportingEditor();
    dirty=false;loaded=true;showEffectiveIntro();showDirty();tell('Homepage loaded. Save to publish your changes.');
  }catch(error){loaded=false;tell((error.message||'Homepage data unavailable')+' — existing public content has not been changed.',true);}
  finally{busy=false;save.disabled=!loaded;}
 }
 function makePreview(){
  const current=values();preview.hidden=false;
  document.getElementById('homePreviewTitle').textContent=current['hero.title'];
  document.getElementById('homePreviewSubheading').textContent=current['hero.highlight'];
  document.getElementById('homePreviewIntro').textContent=effectiveIntroduction(current['hero.subtitle']);
  document.getElementById('homePreviewProjects').textContent=current['hero.workButton'];
  document.getElementById('homePreviewContact').textContent=current['hero.contactButton'];
  const project=window.PortfolioFeatureSelection?.resolve(projects,current)?.project;
  const fallback=window.PortfolioFeatureSelection?.resolve(projects,{})?.project;
  document.getElementById('homePreviewFeature').textContent=current['homepage.featuredVisible']==='hide'?'Spotlight is hidden':project?'Featured project: '+project.title:'No published project to feature';
  document.getElementById('homePreviewProfileName').textContent=current['homepage.profileName']||lastProfile?.name||'Portfolio owner';
  document.getElementById('homePreviewProfileTitle').textContent=lastProfile?.professional_title||'Not specified';
  document.getElementById('homePreviewProfileLocation').textContent=current['homepage.profileLocation']||('Based in '+(lastProfile?.location||''));
  document.getElementById('homePreviewProfileLink').textContent=(current['homepage.profileLink']||'Meet the analyst')+' ↗';
  document.getElementById('homePreviewProfileFact').textContent=supportingLine(current);
 }
 document.getElementById('homeGoToProfilePhoto')?.addEventListener('click',()=>{
  document.getElementById('tab-profile')?.click();
  document.getElementById('profilePicture')?.focus();
 });
 homepageOverview?.addEventListener('click',event=>{
   const button=event.target.closest('[data-homepage-section]');
   if(!button||!homepageOverview.contains(button))return;
   lastHomepageShortcut=button;
   showHomepageSection(button.dataset.homepageSection);
 });
 homepagePage?.querySelector('.homepage-editor-tabs')?.addEventListener('click',event=>{
   const button=event.target.closest('[data-homepage-tab]');
   if(!button||!homepageTabs.includes(button))return;
   showHomepageSection(button.dataset.homepageTab,button);
 });
 homepagePage?.querySelector('[data-homepage-back]')?.addEventListener('click',()=>{
   showHomepageSection('overview',lastHomepageShortcut);
 });
 form.addEventListener('input',()=>{dirty=true;showDirty();updateSupportingEditor();});
 form.addEventListener('change',()=>{dirty=true;showDirty();updateSupportingEditor();});
 introCopy?.addEventListener('click',()=>{
   form.elements.namedItem('hero.subtitle').value=effectiveIntroduction(initial['hero.subtitle']);
   form.elements.namedItem('hero.subtitle').dispatchEvent(new Event('input',{bubbles:true}));
   form.elements.namedItem('hero.subtitle').focus();
   tell('Introduction copied into your draft. It is not published until you save the homepage.');
 });
 document.getElementById('homePreviewBtn').addEventListener('click',()=>{try{makePreview();tell('Draft preview updated (not published).');}catch(error){tell(error.message,true);}});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy||!loaded)return;
  let chosen;try{chosen=values();}catch(error){tell(error.message,true);return;}
  const selectedImage=imageFile.files[0];
  busy=true;save.disabled=true;imageFile.disabled=true;imageUrl.disabled=true;
  showDirty();tell('Saving homepage settings…');
  try{
    const client=await ownerClient();
    const {data:fresh,error:readError}=await withTimeout(client.from('portfolio_profile').select('id,site_copy,updated_at').eq('id','main').single(),'Checking latest homepage settings');
    if(readError||!fresh)throw readError||Error('Profile record was not found.');
    const live=currentCopy(fresh);const original=currentCopy(lastProfile);
    for(const key of keys){if((live[key]??'')!==(original[key]??''))throw Error('Homepage was updated in another session. Reload before saving to avoid overwriting changes.');}
    if(selectedImage){
      if(uploadedImage?.file!==selectedImage){
        tell('Uploading hero background image…');
        const path=await uploadToBucket(await prepareHeroImage(selectedImage),'profile');
        const {data:publicImage}=client.storage.from('portfolio-media').getPublicUrl(path);
        uploadedImage={file:selectedImage,url:publicImage.publicUrl};
      }
      chosen['hero.backgroundImageUrl']=uploadedImage.url;
      tell('Publishing homepage settings…');
    }
    const merged={...live};
    for(const key of keys){if(key==='hero.subtitle'||key==='hero.backgroundImageUrl'||key==='homepage.featuredProjectId'||profileKeys.includes(key)){if(chosen[key])merged[key]=chosen[key];else delete merged[key];}
      else merged[key]=chosen[key];}
    const patch={site_copy:merged,updated_at:new Date().toISOString()};
    const query=client.from('portfolio_profile').update(patch).eq('id','main').eq('updated_at',fresh.updated_at).select('id,site_copy,updated_at').single();
    const {data,error}=await withTimeout(query,'Publishing homepage');
    if(error||!data)throw error||Error('The homepage changed while saving. Reload and try again.');
    const saved=currentCopy(data);
    for(const key of keys)if((saved[key]??'')!==(chosen[key]??''))throw Error('Could not verify saved homepage data. Reload the editor.');
    imageUrl.value=saved['hero.backgroundImageUrl']||'';
    imageFile.value='';
    uploadedImage=null;
    lastProfile={...lastProfile,...data};initial=chosen;dirty=false;updateSupportingEditor();showEffectiveIntro();
    if(window.currentProfile)window.currentProfile={...window.currentProfile,site_copy:saved,updated_at:data.updated_at};
    window.AdminUnsaved?.markSaved(form);
    window.refreshOwnerHeadingsIfClean?.();
    window.PortfolioPublishing?.notify('homepage');
    updateOverview();tell('Homepage published. Save Quick stats separately.');
    preview.hidden=true;
  }catch(error){tell(error.message||'Save failed. No changes were confirmed.',true);}
  finally{busy=false;save.disabled=!loaded;imageFile.disabled=false;imageUrl.disabled=false;showDirty();}
 });
 window.addEventListener('portfolio-admin-session-ready',()=>{loaded=false;load();});
 window.addEventListener('portfolio-content-published',e=>{if(e.detail?.kind==='profile'&&!dirty&&!busy){loaded=false;void load();}});
 window.addEventListener('portfolio-projects-updated',e=>{if(Array.isArray(e.detail?.projects))updateProjects(e.detail.projects);});
 window.addEventListener('portfolio-admin-load-error',e=>{if(e.detail?.source==='projects'){
   projects=null;const metric=document.getElementById('overviewCaseStudyStatus');
   if(metric)metric.textContent='Unavailable';
   const label=document.getElementById('overviewCaseStudyLabel');if(label)label.textContent='Project data could not load. Refresh workspace to retry.';
 }});
 select.addEventListener('change',updateOverview);
 // A restored session can finish loading before deferred editors subscribe.
 // Initialise an already visible workspace as well as listening for later sign-ins.
 if(!document.getElementById('adminPanel')?.classList.contains('hidden'))void load();
})();
