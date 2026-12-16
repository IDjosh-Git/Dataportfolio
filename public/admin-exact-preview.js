/* Memory-only, same-origin preview using the real public renderer inside a dialog. */
(()=>{'use strict';const form=document.getElementById('projectForm'),button=document.getElementById('openExactProjectPreview');if(!form||!button)return;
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
  const cover=document.getElementById('projectCover')?.files?.[0];if(cover&&cover.type.startsWith('image/')&&cover.size<8_000_000){const reader=new FileReader();reader.onload=()=>{payload.preview_cover_data_url=String(reader.result||'');send();};reader.readAsDataURL(cover);}
 });
})();
