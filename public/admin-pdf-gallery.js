/* PDF pages remain private on this device until an explicit project save. */
(()=>{'use strict';
 const input=document.getElementById('projectReport'),enabled=document.getElementById('projectPdfGalleryEnabled'),status=document.getElementById('projectPdfGalleryStatus'),preview=document.getElementById('projectPdfGalleryPreview');
 if(!input||!enabled)return;
 let rendered=[],urls=[],existing=[],generation=0,rendering=false,complete=false,task=null;
 function stopTask(){const active=task;task=null;if(active)void Promise.resolve(active.destroy?.()).catch(()=>{});}
 const say=s=>{status.textContent=s};
 function clear(){rendered=[];complete=false;urls.forEach(url=>URL.revokeObjectURL(url));urls=[];preview.replaceChildren();}
 async function generate(){
  const id=++generation;stopTask();clear();rendering=false;
  const file=input.files?.[0];
  if(!enabled.checked||!file||file.type!=='application/pdf'){say(enabled.checked?'Select a PDF report to generate gallery images.':'PDF gallery disabled.');return;}
  if(file.size>15_000_000){say('PDF is too large (15 MB maximum).');return;}
  rendering=true;let pdf=null,loadingTask=null;
  try{
   say('Rendering PDF pages locally…');
   const pdfjs=await import('./vendor/pdf.mjs');
   if(id!==generation)return;
   pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.mjs',document.baseURI).href;
   const bytes=new Uint8Array(await file.arrayBuffer());if(id!==generation)return;
   task=loadingTask=pdfjs.getDocument({data:bytes});pdf=await loadingTask.promise;
   const count=Math.min(pdf.numPages,12),pages=[];
   for(let pageNo=1;pageNo<=count;pageNo++){
    if(id!==generation)return;
    const page=await pdf.getPage(pageNo),base=page.getViewport({scale:1});
    const viewport=page.getViewport({scale:Math.min(1.7,1300/base.width,1600/base.height)});
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(viewport.width));canvas.height=Math.max(1,Math.round(viewport.height));
    await page.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport}).promise;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.8));
    if(id!==generation)return;if(!blob)throw new Error('Image encoding failed');
    const filename=`${file.name.replace(/\.pdf$/i,'').replace(/[^a-z0-9_-]/gi,'_').slice(0,36)}-page-${pageNo}.jpg`;
    pages.push(new File([blob],filename,{type:'image/jpeg'}));
    const figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption'),url=URL.createObjectURL(blob);
    figure.className='pdf-gallery-page';urls.push(url);image.src=url;image.alt=`PDF page ${pageNo}`;image.loading='lazy';image.decoding='async';
    caption.textContent=`Page ${String(pageNo).padStart(2,'0')}`;figure.append(image,caption);preview.append(figure);
    page.cleanup();canvas.width=canvas.height=0;say(`Rendered ${pageNo} of ${count} pages`);
   }
   if(id!==generation)return;rendered=pages;complete=true;
   say(pdf.numPages>count?`Rendered first ${count} of ${pdf.numPages} pages. Review omitted pages. Save the project to upload.`:`${count} PDF pages ready. Save the project to upload.`);
  }catch(error){if(id===generation){clear();say('Could not render PDF: '+(error.message||error));}}
  finally{try{await loadingTask?.destroy?.();}catch{}if(id===generation){rendering=false;task=null;}}
 }
 function reset(){generation++;stopTask();rendering=false;clear();existing=[];enabled.checked=false;say('');}
 input.addEventListener('change',generate);enabled.addEventListener('change',generate);
 window.addEventListener('portfolio-project-editor-reset',reset);
 window.PortfolioPdfGallery={
  files:()=>enabled.checked&&complete?rendered.slice():[],
  ready:()=>!enabled.checked||!input.files?.[0]||(!rendering&&complete),
  preview:()=>enabled.checked&&complete?urls.slice():[],existing:()=>existing.slice(),reset,
  setExisting:paths=>{existing=Array.isArray(paths)?paths.slice():[];say(existing.length?`${existing.length} existing gallery images will be preserved unless a new PDF gallery is generated.`:'');}
 };
})();
