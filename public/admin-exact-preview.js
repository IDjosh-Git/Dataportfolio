/* Memory-only, same-origin preview using the real public renderer inside a dialog. */
(()=>{'use strict';const form=document.getElementById('projectForm'),button=document.getElementById('openExactProjectPreview');if(!form||!button)return;
 const allowedImageTypes=new Set(['image/png','image/jpeg','image/webp']);
 function bindImagePreview(inputId,previewId,imageId,statusId){
  const input=document.getElementById(inputId),preview=document.getElementById(previewId),status=document.getElementById(statusId);
  if(!input||!preview||!status)return()=>{};
  const image=document.createElement('img');image.id=imageId;image.alt='';image.setAttribute('aria-hidden','true');image.decoding='async';preview.append(image);
  let objectUrl='';
  function clear(){if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl='';image.removeAttribute('src');preview.hidden=true;status.textContent='';status.removeAttribute('data-state')}
  input.addEventListener('change',()=>{
   clear();const file=input.files?.[0];if(!file)return;
   if(!allowedImageTypes.has(file.type)){status.textContent='Choose a PNG, JPG or WebP image.';status.dataset.state='error';return}
   if(file.size>5*1024*1024){status.textContent='Choose an image no larger than 5 MB.';status.dataset.state='error';return}
   objectUrl=URL.createObjectURL(file);image.src=objectUrl;preview.hidden=false;
   status.textContent=`Preview only · ${file.name}. Save to upload it.`;status.dataset.state='preview';
  });
  return clear;
 }
 const clearCoverPreview=bindImagePreview('projectCover','projectCoverPreview','projectCoverPreviewImage','projectCoverPreviewStatus');
 const clearProfilePreview=bindImagePreview('profilePicture','profilePicturePreview','profilePicturePreviewImage','profilePicturePreviewStatus');
 window.addEventListener('portfolio-project-editor-reset',clearCoverPreview);
 window.addEventListener('portfolio-profile-picture-saved',clearProfilePreview);
 window.addEventListener('pagehide',()=>{clearCoverPreview();clearProfilePreview()});
 const val=id=>document.getElementById(id)?.value?.trim()||'';let existing={},dialog=null,interval=0,timeout=0;
 window.PortfolioProjectPreview={setExisting:project=>{existing=project||{};}};
 window.addEventListener('portfolio-project-editor-reset',()=>{existing={};});
 function draft(){const case_study={};for(const field of window.PortfolioCaseStudyFields.keys)case_study[field]=val('caseField_'+field);case_study.impact_verified=document.getElementById('caseField_impact_verified')?.checked===true;
  return {id:val('editingProjectId')||'draft',title:val('projectTitle')||'Untitled project',category:val('projectCategory'),summary:val('projectSummary'),description:val('projectDescription'),project_date:val('projectDate'),tools:val('projectTools').split(',').map(s=>s.trim()).filter(Boolean),external_url:val('projectUrl'),case_study,cover_path:document.getElementById('removeCurrentCover')?.checked?null:existing.cover_path||null,report_path:document.getElementById('removeCurrentReport')?.checked?null:existing.report_path||null,media_gallery:window.PortfolioPdfGallery?.existing()||[],preview_gallery_urls:window.PortfolioPdfGallery?.preview()||[],is_published:false};
 }
 function close(){clearInterval(interval);clearTimeout(timeout);if(dialog){dialog.remove();dialog=null;}button.focus();}
 button.addEventListener('click',()=>{
  if(dialog)close();const payload=draft();
  dialog=document.createElement('dialog');dialog.className='ad-exact-preview';dialog.setAttribute('aria-label','Unpublished public case-study preview');
  const toolbar=document.createElement('div');toolbar.className='ad-preview-toolbar';const label=document.createElement('strong');label.textContent='Public page preview · unpublished';const exit=document.createElement('button');exit.type='button';exit.textContent='Close preview';exit.addEventListener('click',close);toolbar.append(label,exit);
  const frame=document.createElement('iframe');frame.title='Unpublished public case-study page';frame.src='/case-study.html?admin_preview=1';dialog.append(toolbar,frame);document.body.append(dialog);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  const current=dialog;const send=()=>{if(dialog===current&&dialog.open)frame.contentWindow?.postMessage({type:'portfolio-admin-preview',project:payload},location.origin);};
  frame.addEventListener('load',send);dialog.showModal();exit.focus();interval=setInterval(send,350);timeout=setTimeout(()=>clearInterval(interval),12000);
  const cover=document.getElementById('projectCover')?.files?.[0];if(cover&&allowedImageTypes.has(cover.type)&&cover.size<=5*1024*1024){const reader=new FileReader();reader.onload=()=>{payload.preview_cover_data_url=String(reader.result||'');send();};reader.readAsDataURL(cover);}
 });
})();
