(()=>{
  'use strict';
  const card=document.querySelector('#home .profile-card.profile-card-v4');
  if(!card||!window.matchMedia||!window.requestAnimationFrame)return;
  const fine=window.matchMedia('(hover:hover) and (pointer:fine)');
  const reduce=window.matchMedia('(prefers-reduced-motion:reduce)');
  let frame=0,active=false,pointer=null;
  const reset=()=>{
    active=false;pointer=null;
    if(frame){cancelAnimationFrame(frame);frame=0;}
    card.style.removeProperty('--v8-x');card.style.removeProperty('--v8-y');
    card.style.removeProperty('--v8-image-x');card.style.removeProperty('--v8-image-y');
  };
  const update=()=>{
    frame=0;
    if(!pointer||!active||!fine.matches||reduce.matches)return;
    const rect=card.getBoundingClientRect();
    const x=Math.min(1,Math.max(0,(pointer.x-rect.left)/Math.max(rect.width,1)));
    const y=Math.min(1,Math.max(0,(pointer.y-rect.top)/Math.max(rect.height,1)));
    card.style.setProperty('--v8-x',`${(x*100).toFixed(1)}%`);
    card.style.setProperty('--v8-y',`${(y*100).toFixed(1)}%`);
    card.style.setProperty('--v8-image-x',`${((x-.5)*7).toFixed(1)}px`);
    card.style.setProperty('--v8-image-y',`${((y-.5)*5).toFixed(1)}px`);
  };
  card.addEventListener('pointerenter',()=>{active=fine.matches&&!reduce.matches;});
  card.addEventListener('pointermove',event=>{
    if(!active||event.pointerType!=='mouse')return;
    pointer={x:event.clientX,y:event.clientY};
    if(!frame)frame=requestAnimationFrame(update);
  },{passive:true});
  card.addEventListener('pointerleave',reset);
  if(reduce.addEventListener)reduce.addEventListener('change',reset);
  if(fine.addEventListener)fine.addEventListener('change',reset);
})();
