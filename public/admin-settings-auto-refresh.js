// Only refresh safe read-only views; never reload a form or page while editing.
(()=>{
 const live=()=>location.origin==='https://idjoshportfolio.vercel.app'&&!document.hidden&&document.getElementById('authPanel')?.classList.contains('hidden')&&!document.getElementById('adminPanel')?.classList.contains('hidden');
 let running=false,last=0;
 const status=s=>{const e=document.getElementById('workspaceAutoRefreshStatus');if(e)e.textContent=s;};
 async function refresh(){
  if(!live()||running||Date.now()-last<60000)return;
  const active=document.querySelector('#adminPanel .tab-page:not([hidden])');
  if(!active||!['overview','manage','settings'].includes(active.dataset.page))return;
  if(document.getElementById('studioSaveDock')&&!document.getElementById('studioSaveDock').hidden)return;
  if(document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return;
  running=true;last=Date.now();
  try{if(typeof window.loadProjects==='function')await window.loadProjects();status('Workspace automatically refreshed at '+new Date().toLocaleTimeString()+'. Editing forms are preserved.');}
  catch{status('Workspace refresh interrupted; retrying automatically.');}finally{running=false;}
 }
 if(location.origin==='https://idjoshportfolio.vercel.app'){
  window.addEventListener('focus',()=>void refresh());window.addEventListener('online',()=>void refresh());
  window.addEventListener('portfolio-admin-session-ready',()=>void refresh());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});
  setInterval(()=>void refresh(),120000);
 }
})();
