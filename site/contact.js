(()=>{
 'use strict';
 const form=document.getElementById('contactForm'),button=document.getElementById('contactSubmit'),status=document.getElementById('contactStatus'),captcha=document.getElementById('contactCaptcha');
 if(!form||!button||!status)return;
 let enabled=false,siteKey='',widgetId=null,startedAt=Date.now();
 const primary='Send message <svg class="button-icon" aria-hidden="true"><use href="#social-mail"></use></svg>';
 const compose='Open email app <svg class="button-icon" aria-hidden="true"><use href="#social-mail"></use></svg>';
 function message(text,tone=''){status.textContent=text;status.className='contact-status'+(tone?' '+tone:'');}
 function fallback(text){enabled=false;button.disabled=false;button.innerHTML=compose;if(captcha)captcha.hidden=true;message(text||'Direct sending is not configured yet. This button opens your email app with your message ready to send.');}
 function loadTurnstile(key){
  if(!key)return;
  captcha.hidden=false;
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
  script.onload=()=>{if(window.turnstile)widgetId=window.turnstile.render(captcha,{sitekey:key,theme:'dark'});else fallback('Security check did not start. Use your email app to send your message.');};
  script.onerror=()=>fallback('Security check could not load. You can still send your message through your email app.');
  document.head.appendChild(script);
 }
 // No dead / permanently disabled form when a static deployment omits serverless functions.
 fallback('Checking direct email service…');
 fetch('/api/contact',{cache:'no-store',signal:AbortSignal.timeout(7000)}).then(r=>r.ok?r.json():null).then(data=>{
  enabled=Boolean(data?.enabled);siteKey=data?.turnstileSiteKey||'';
  if(enabled){button.disabled=false;button.innerHTML=primary;message('Secure form ready. Submit to send directly from this website.');loadTurnstile(siteKey);}
  else fallback('Direct email is not configured on this host. Complete the form to open your email app, then press Send there.');
 }).catch(()=>fallback('Direct email service is not deployed. Complete the form to open your email app, then press Send there.'));
 function openEmailApp(){
  const email=document.querySelector('[data-profile-link="email"]')?.getAttribute('href')?.replace(/^mailto:/,'').split('?')[0]||'';
  if(!email){message('No recipient email is listed. Please use the contact icons.','error');return;}
  const subject=form.elements.subject.value.trim(),body=`Hello,\n\n${form.elements.message.value.trim()}\n\nFrom: ${form.elements.name.value.trim()}\nReply email: ${form.elements.email.value.trim()}`;
  // This opens a compose window; only the visitor can press Send in their mail app.
  window.location.href=`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  message('Your email app should open with your message. Review it and press Send there; the website has not sent it.');
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!form.reportValidity()||button.disabled)return;
  if(!enabled){openEmailApp();return;}
  const token=siteKey&&window.turnstile&&widgetId!==null?window.turnstile.getResponse(widgetId):'';
  if(siteKey&&!token){message('Please complete the security check first.','error');return;}
  button.disabled=true;message('Sending your message…');
  try{
   const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),body:JSON.stringify({name:form.elements.name.value,email:form.elements.email.value,subject:form.elements.subject.value,message:form.elements.message.value,website:form.elements.website.value,startedAt,turnstileToken:token})});
   const body=await response.json().catch(()=>({error:'Email service did not return a response.'}));
   if(!response.ok||!body.ok){message(body.error||'The message was not sent. You can use the email icon instead.','error');return;}
   form.reset();startedAt=Date.now();message('Your message was sent successfully. Thank you!','success');
  }catch(error){message(error?.name==='TimeoutError'?'The email service took too long. Delivery is unconfirmed; try again or use the email link.':'Network error: delivery was not confirmed. Please try again or use the email icon.','error');}
  finally{if(siteKey&&window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId);button.disabled=false;}
 });
})();
