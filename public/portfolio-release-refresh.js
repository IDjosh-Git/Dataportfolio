/* Reload a deployed public document only when its embedded release changes.
   No drafts or private data are transmitted or stored by this controller. */
(()=>{
 'use strict';
 const doc=document, win=window;
 const current=doc.querySelector('meta[name="portfolio-release-id"]')?.content;
 const valid=value=>typeof value==='string'&&/^[a-f0-9]{16,64}$/i.test(value);
 if(!valid(current)||new URLSearchParams(location.search).get('admin_preview')==='1')return;
 const studio=location.pathname==='/owner.html';
 const pollMs=60000, quietMs=8000, minimumCheckMs=5000;
 let target=null,inFlight=null,lastCheck=0,lastInteraction=0,reloading=false,lastAttempt=null,notice=null;
 const id=x=>doc.getElementById(x);
 const isVisible=el=>Boolean(el&&!el.hidden&&!el.closest('[hidden],.hidden')&&el.getClientRects().length);
 const editedForm=form=>Boolean(form&&Array.from(form.elements).some(el=>{
  if(!el.matches('input,textarea,select')||el.disabled||['hidden','submit','button','reset','image'].includes(el.type))return false;
  if(el.type==='checkbox'||el.type==='radio')return el.checked!==el.defaultChecked;
  if(el.type==='file')return Boolean(el.files?.length);
  if(el.tagName==='SELECT'){
   const options=Array.from(el.options);const defaults=options.filter(option=>option.defaultSelected);
   if(el.multiple)return options.some(option=>option.selected!==option.defaultSelected);
   const initial=defaults.at(-1)||options.find(option=>!option.disabled&&!option.closest('optgroup[disabled]'));
   return el.selectedIndex!==(initial?options.indexOf(initial):-1);
  }
  return el.value!==el.defaultValue;
 }));
 function protectedWork(){
  if(doc.hidden||navigator.onLine===false)return true;
  if(studio){
   // Signed-in Studio can run uploads, writes and long-running AI operations.
   // Do not force-reload any authenticated workspace, even when a form is clean.
   if(!isVisible(id('authPanel'))||isVisible(id('adminPanel'))||win.AdminUnsaved?.hasUnsaved?.())return true;
  }
  if(win.PortfolioChatState?.isActive?.()||doc.body.classList.contains('ai-chat-open')||isVisible(id('aiWindow'))||isVisible(id('aiStop'))||id('aiInput')?.disabled||id('aiInput')?.value?.trim())return true;
  if(doc.body.classList.contains('navigation-menu-open')||doc.body.classList.contains('wine-dialog-open')||doc.querySelector('dialog[open], [role="dialog"][aria-modal="true"]:not([hidden])'))return true;
  if([id('contactForm'),id('visitorReviewForm'),studio?id('loginForm'):null].some(editedForm))return true;
  if(doc.querySelector('#contactForm [type="submit"]:disabled,#visitorReviewForm [type="submit"]:disabled'))return true;
  if(studio&&Array.from(doc.querySelectorAll('input[type="password"],input[type="email"]')).some(el=>el.value.trim()))return true;
  if(doc.activeElement?.matches('input,textarea,select,[contenteditable="true"],iframe'))return true;
  if(Array.from(doc.querySelectorAll('video,audio')).some(media=>!media.paused&&!media.ended))return true;
  // Cross-origin video players cannot expose playback state reliably.
  if(Array.from(doc.querySelectorAll('iframe[src*="youtube"],iframe[src*="youtu.be"]')).some(isVisible))return true;
  return false;
 }
 function announce(){
  if(!studio||notice)return;
  notice=doc.createElement('div');notice.setAttribute('role','status');
  notice.id='portfolioReleaseNotice';
  notice.style.cssText='position:fixed;bottom:16px;left:16px;right:16px;max-width:420px;z-index:11990;padding:14px;border-radius:16px;border:1px solid var(--site-line,#777);background:var(--resolved-surface,#20252e);color:var(--resolved-text,#fff);box-shadow:0 8px 30px #0003;font:14px/1.5 system-ui';
  const text=doc.createElement('span');text.textContent='A new version is available. Save your work before refreshing Studio.';
  const button=doc.createElement('button');button.type='button';button.textContent='Refresh Studio';button.style.cssText='display:block;margin-top:8px;padding:9px 12px;border-radius:10px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;font:inherit';
  button.addEventListener('click',()=>{
   if(win.AdminUnsaved?.hasUnsaved?.()||doc.querySelector('[data-unsaved="true"]')){text.textContent='Save your unsaved changes before refreshing Studio.';return;}
   if(!win.confirm('Refresh Studio now? Only continue if uploads, edits and AI tasks are safe to interrupt.'))return;
   reload();
  });
  notice.append(text,button);doc.body.append(notice);
 }
 function reload(){
  if(reloading||!target||target===current||navigator.onLine===false)return;
  // A stale edge response or interrupted navigation must not create reload loops.
  let prior=lastAttempt;
  try{prior=JSON.parse(sessionStorage.getItem('portfolio-release-reload-attempt')||'null')||prior;}catch{}
  if(prior?.target===target&&Date.now()-prior.at<120000)return;
  lastAttempt={target,at:Date.now()};try{sessionStorage.setItem('portfolio-release-reload-attempt',JSON.stringify(lastAttempt));}catch{}
  reloading=true;location.reload();
 }
 function apply(){
  if(!target||target===current||reloading||doc.hidden)return;
  if(studio&&protectedWork()){announce();return;}
  if(protectedWork()||Date.now()-lastInteraction<quietMs)return;
  reload();
 }
 async function check(){
  if(doc.hidden||navigator.onLine===false||reloading)return;
  if(inFlight)return inFlight;
  if(Date.now()-lastCheck<minimumCheckMs){apply();return;}
  lastCheck=Date.now();
  inFlight=(async()=>{
   try{
    const response=await fetch('/delivery-release.json',{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(8000)});
    if(!response.ok)return;
    const release=await response.json(), next=release.releaseId||release.commit;
    if(!valid(next))return;
    target=next===current?null:next;
    if(!target&&notice){notice.remove();notice=null;}
    apply();
   }catch{/* Offline, timeout and malformed responses do not reload the app. */}
   finally{inFlight=null;}
  })();
  return inFlight;
 }
 for(const name of ['pointerdown','keydown','input','change','touchstart'])doc.addEventListener(name,()=>{lastInteraction=Date.now();},{capture:true,passive:true});
 win.addEventListener('focus',()=>void check());
 win.addEventListener('online',()=>void check());
 win.addEventListener('pageshow',()=>void check());
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)void check();});
 win.setInterval(()=>void check(),pollMs);
 win.setInterval(app,5000);
 function app(){if(!doc.hidden)apply();}
 // The build provides a known baseline even if the first request arrives after deployment.
 win.PortfolioReleaseRefresh=Object.freeze({check,current:()=>current,pending:()=>target});
 void check();
})();
