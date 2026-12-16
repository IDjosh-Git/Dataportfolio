/* Private contact endpoint. Never accept the recipient or sender domain from the browser. */
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const limit=new Map();
function clean(v,max){return typeof v==='string'?v.trim().slice(0,max+1):''}
function html(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const mailPattern=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
export async function handleContact(request){
 if(request.method==='GET')return json({ok:true,enabled:!!(process.env.RESEND_API_KEY&&process.env.CONTACT_TO_EMAIL&&process.env.CONTACT_FROM_EMAIL&&(!process.env.TURNSTILE_SECRET_KEY||process.env.TURNSTILE_SITE_KEY)),turnstileSiteKey:(process.env.TURNSTILE_SECRET_KEY&&process.env.TURNSTILE_SITE_KEY)?process.env.TURNSTILE_SITE_KEY:null});
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 if(!process.env.RESEND_API_KEY||!process.env.CONTACT_TO_EMAIL||!process.env.CONTACT_FROM_EMAIL)return json({error:'Email form is not configured yet. Please use the email icon instead.',code:'not_configured'},503);
 const origin=request.headers.get('origin');
 // Same-origin browser requests are expected; optional SITE_ORIGIN can lock to one production domain.
 if(origin){let allowed;try{allowed=(new URL(origin).origin===new URL(request.url).origin)}catch{allowed=false}
  if(process.env.SITE_ORIGIN){try{allowed=allowed&&(origin===new URL(process.env.SITE_ORIGIN).origin)}catch{allowed=false}}
  if(!allowed)return json({error:'Please use the contact form on the portfolio website.'},403);
 }
 if(Number(request.headers.get('content-length')||0)>15000)return json({error:'Message is too long.'},413);
 let raw;try{raw=await request.json()}catch{return json({error:'Invalid request.'},400)}
 if(JSON.stringify(raw).length>15000)return json({error:'Message is too long.'},413);
 // Honeypot silently accepts bot submissions without sending emails.
 if(clean(raw?.website,500))return json({ok:true,message:'Thanks for your message.'});
 const name=clean(raw?.name,90).replace(/[\r\n\x00-\x1f]/g,' '),email=clean(raw?.email,254),subject=clean(raw?.subject,130).replace(/[\r\n\x00-\x1f]/g,' '),message=clean(raw?.message,4000);
 if(!name||name.length>90||!mailPattern.test(email)||email.length>254||subject.length<3||subject.length>130||message.length<10||message.length>4000)return json({error:'Please check your name, email, subject and message.'},400);
 const started=Number(raw?.startedAt);
 if(!Number.isFinite(started)||Date.now()-started<2500||Date.now()-started>86_400_000)return json({error:'Please complete the form again.'},400);
 const ip=(request.headers.get('x-forwarded-for')||request.headers.get('x-nf-client-connection-ip')||'unknown').split(',')[0].trim().slice(0,90);
 const now=Date.now();for(const [k,v] of limit){if(now-v.start>3600000)limit.delete(k)}
 const current=limit.get(ip)||{start:now,count:0};if(current.count>=4)return json({error:'Too many messages. Please try again later.'},429);
 if(process.env.TURNSTILE_SECRET_KEY){
  const token=clean(raw?.turnstileToken,2048);if(!token)return json({error:'Please complete the security check.'},400);
  let validation;try{const form=new URLSearchParams({secret:process.env.TURNSTILE_SECRET_KEY,response:token});if(ip!=='unknown')form.append('remoteip',ip);
   const checked=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:form,signal:AbortSignal.timeout(9000)});validation=await checked.json();
  }catch{return json({error:'Security check temporarily unavailable. Please try again.'},503)}
  if(!validation?.success)return json({error:'Security verification failed. Please retry the check.'},400);
 }
 const payload={from:process.env.CONTACT_FROM_EMAIL,to:[process.env.CONTACT_TO_EMAIL],reply_to:email,subject:`Portfolio enquiry: ${subject}`,text:`New portfolio message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
 html:`<div style="font-family:system-ui,sans-serif;line-height:1.65;color:#183024"><h2>New portfolio enquiry</h2><p><b>Name:</b> ${html(name)}<br><b>Email:</b> ${html(email)}<br><b>Subject:</b> ${html(subject)}</p><p style="white-space:pre-wrap">${html(message)}</p></div>`};
 const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),14000);
 try{
  const provider=await fetch('https://api.resend.com/emails',{method:'POST',signal:ctrl.signal,headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if(!provider.ok){console.error('Contact delivery provider status',provider.status);return json({error:'Email could not be sent. Please try again or use the email link.'},502)}
  current.count++;limit.set(ip,current);
  return json({ok:true,message:'Your message was sent. Thanks for getting in touch!'});
 }catch(e){console.error('Contact send error',e?.name||'error');return json({error:'Email could not be sent right now. Please try the email link.'},502)}finally{clearTimeout(timer)}
}
