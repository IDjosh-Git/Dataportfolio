/* Keep the assistant fixed to the viewport while browsing, then anchor it to the footer slot. */
(()=>{
 'use strict';
 const launcher=document.getElementById('aiLauncher');
 const dock=document.getElementById('footerAiDock');
 const chat=document.getElementById('aiWindow');
 if(!launcher||!dock||!chat)return;
 // A transform on the root element changes the containing block for every fixed
 // descendant. Keep public-page pointer and hover effects from pushing this
 // viewport launcher below the page while it is in floating mode.
 document.documentElement.style.setProperty('transform','none','important');
 document.documentElement.style.setProperty('translate','none','important');
 let docked=false;
 let frame=0;
 const smallScreen=()=>window.matchMedia('(max-width: 760px)').matches;
 const setStyle=(name,value)=>launcher.style.setProperty(name,value,'important');
 const dockStyles=['width','min-width','max-width','height','min-height','padding','border-radius','margin','display','grid-template-columns','justify-items','align-items'];
 function restoreFloatingStyles(){
  for(const name of [...dockStyles,'position','top','right','bottom','left'])launcher.style.removeProperty(name);
  // Keep the floating launcher icon-only at every viewport width.
  for(const [name,value] of Object.entries({
   width:'46px',minWidth:'46px',maxWidth:'46px',height:'46px',minHeight:'46px',
   padding:'0',display:'grid',gridTemplateColumns:'1fr',justifyItems:'center',alignItems:'center'
  }))setStyle(name.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value);
  const scrollbarGap=Math.max(0,window.innerWidth-document.documentElement.clientWidth);
  setStyle('position','fixed');
  setStyle('top','auto');
  setStyle('left','auto');
  setStyle('right',Math.max(0,(smallScreen()?12:23)-scrollbarGap)+'px');
  setStyle('bottom','calc('+(smallScreen()?12:22)+'px + env(safe-area-inset-bottom, 0px))');
 }
 function placeInDock(){
  frame=0;
  if(!docked)return;
  const dockRect=dock.getBoundingClientRect();
  setStyle('position','absolute');
  setStyle('top',(window.scrollY+dockRect.top)+'px');
  setStyle('left',(window.scrollX+dockRect.left)+'px');
  setStyle('right','auto');
  setStyle('bottom','auto');
  for(const [name,value] of Object.entries({
   width:'44px',minWidth:'44px',maxWidth:'44px',height:'44px',minHeight:'44px',
   padding:'0',borderRadius:'12px',margin:'0',display:'grid',gridTemplateColumns:'1fr',justifyItems:'center',alignItems:'center'
  }))setStyle(name.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value);

 }
 function scheduleDockPlacement(){
  if(frame)return;
  frame=requestAnimationFrame(placeInDock);
 }
 function setDocked(next){
  if(docked===next)return;
  docked=next;
  launcher.classList.toggle('ai-launcher-docked',next);
  document.body.classList.toggle('ai-footer-docked',next);
  if(next)scheduleDockPlacement();
  else restoreFloatingStyles();
 }
 restoreFloatingStyles();
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   const entry=entries.find(item=>item.target===dock);
   setDocked(Boolean(entry?.isIntersecting&&entry.intersectionRect.width>0&&entry.intersectionRect.height>0));
  },{threshold:0});
  observer.observe(dock);
 }
 if('ResizeObserver' in window){
  const resizeObserver=new ResizeObserver(()=>{if(docked)scheduleDockPlacement();});
  resizeObserver.observe(document.body);
 }
 window.addEventListener('resize',()=>{if(docked)scheduleDockPlacement();else restoreFloatingStyles();},{passive:true});
 window.visualViewport?.addEventListener('resize',()=>{if(docked)scheduleDockPlacement();else restoreFloatingStyles();},{passive:true});
})();