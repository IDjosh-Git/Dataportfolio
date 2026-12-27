// This UI prepares local files only. It does not send private data or Cloudflare credentials to the browser.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const button=$('cloudMediaPrepare');
if(!button)return;
const status=$('cloudMediaStatus');
const supported=new Set(['image/png','image/jpeg','image/webp','application/pdf']);
const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','application/pdf':'pdf'};
async function optimize(file){
 if(!file.type.startsWith('image/')||file.size<250000||!window.createImageBitmap)return file;
 let bitmap;try{
  bitmap=await createImageBitmap(file);const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
  const blob=await new Promise(ok=>canvas.toBlob(ok,'image/webp',0.86));
  return blob?.type==='image/webp'&&blob.size<file.size?blob:file;
 }catch{return file;}finally{bitmap?.close();}
}
button.addEventListener('click',async()=>{
 if(button.disabled)return;
 const path=$('cloudMediaPath').value.trim(),file=$('cloudMediaFile').files[0];
 if(!window.PortfolioCloudMedia?.validKey(path)||!file||!supported.has(file.type)||file.size<1||file.size>20*1024*1024||!$('cloudMediaConfirm').checked){status.textContent='Enter a valid public storage path, choose an image or PDF up to 20 MiB, and confirm it is public.';return;}
 if((file.type==='application/pdf')!==/\.pdf$/i.test(path)){status.textContent='The selected file and public path must both be a PDF or both be images.';return;}
 button.disabled=true;
 try{
  const blob=await optimize(file),bytes=new Uint8Array(await blob.arrayBuffer());
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
  const pkg={version:1,publicConfirmed:true,sourcePath:path,mediaType:blob.type,bytes:bytes.length,sha256:hash,base64:btoa(binary)};
  const url=URL.createObjectURL(new Blob([JSON.stringify(pkg)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='portfolio-public-'+hash.slice(0,12)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  status.textContent='Publishing package prepared locally ('+Math.ceil(bytes.length/1024)+' KiB). It is not yet published. Use the reviewed Cloudflare deployment workflow.';
 }catch{status.textContent='Could not prepare this file. Try a smaller valid image or PDF.';}finally{button.disabled=false;}
});
})();
