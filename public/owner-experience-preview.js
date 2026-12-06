/* Read-only projection of the same date saved in the owner profile and used publicly. */
(() => {
 'use strict';
 const input=document.getElementById('experienceStartDate');
 const output=document.getElementById('experienceCalculatedYears');
 if(!input||!output)return;
 function update(){
  const date=input.value;
  const saved=window.currentProfile?.experience_start_date;
  if(date && !window.PortfolioExperience?.readDate(date)){
   output.textContent='Invalid date — enter an actual calendar date.';
   output.dataset.error='true';return;
  }
  const result=window.PortfolioExperience?.display(date,document.getElementById('experience')?.value||'');
  output.textContent=`Calculated (read-only): ${result?.value||'Date unavailable'}${date&&saved!==date?' · Unsaved change':''}`;
  output.dataset.error=String(result?.value==='Start date pending'||result?.value==='Start date not set');
 }
 input.addEventListener('input',update);input.addEventListener('change',update);
 document.getElementById('experience')?.addEventListener('input',update);
 window.addEventListener('portfolio-admin-session-ready',update);
 window.addEventListener('portfolio-admin-profile-loaded',update);
 const observer=new MutationObserver(update);
 // Native owner load assigns input.value without dispatching events.
 window.addEventListener('focus',update);
 window.setTimeout(update,300);window.setTimeout(update,1200);
})();
