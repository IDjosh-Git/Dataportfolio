/* Keep the one existing AI launcher available without covering footer access. */
(()=>{
 'use strict';
 const launcher=document.getElementById('aiLauncher');
 const dock=document.getElementById('footerAiDock');
 const footer=document.querySelector('.public-footer .footer-bottom');
 const chat=document.getElementById('aiWindow');
 if(!launcher||!dock||!footer||!chat||!('IntersectionObserver' in window))return;
 // The floating button normally sits immediately before the chat dialog.
 const floatingParent=launcher.parentNode;
 const floatingNext=chat;
 let docked=false;
 function setDocked(next){
  if(docked===next)return;
  docked=next;
  if(next){
   dock.appendChild(launcher);
   launcher.classList.add('ai-launcher-docked');
  }else{
   floatingParent.insertBefore(launcher,floatingNext);
   launcher.classList.remove('ai-launcher-docked');
  }
  document.body.classList.toggle('ai-footer-docked',next);
 }
 const observer=new IntersectionObserver(entries=>{
  // Only dock while the footer controls are visibly on screen.
  setDocked(entries.some(entry=>entry.isIntersecting));
 },{threshold:0});
 observer.observe(footer);
 // If a browser doesn't support this API, the compact footer icon remains
 // accessible through the normal link and the existing chat remains intact.
})();
