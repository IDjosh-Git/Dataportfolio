(()=>{
'use strict';
function mount(){
 const hero=document.querySelector('#home');const projects=document.querySelector('#projects');const contact=document.querySelector('#contact');if(!hero||!projects||!contact)return;
 if(!document.querySelector('.solara-exact-marquee')){
  const strip=document.createElement('div');strip.className='solara-exact-marquee';strip.setAttribute('aria-label','Analytics specialties');
  const words=['BUSINESS INTELLIGENCE','DATA STORYTELLING','POWER BI','SEMANTIC MODELS','ANALYTICS ENGINEERING','DASHBOARD DESIGN'];
  const track=document.createElement('div');track.className='solara-exact-marquee-track';for(let n=0;n<4;n++){words.forEach((word)=>{const span=document.createElement('span');span.textContent=word;track.appendChild(span);const mark=document.createElement('b');mark.textContent='✳';track.appendChild(mark)})};strip.appendChild(track);hero.after(strip);
 }
 if(!document.querySelector('.solara-exact-intro')){
  const intro=document.createElement('section');intro.className='solara-exact-intro';intro.setAttribute('aria-label','Featured work introduction');intro.innerHTML='<div class="container solara-exact-intro-grid"><div class="solara-exact-kicker">01 / Selected Work</div><div><h2>Selected work with <em>cinematic depth.</em></h2><p>Explore real analytics projects, interactive dashboards, and business intelligence solutions—presented with clear context, thoughtful craft, and measurable business value.</p><a href="#projects" style="color:inherit;font-weight:700;text-underline-offset:7px">Enter the work ↗</a></div></div>';projects.before(intro);
 }
 if(!document.querySelector('.solara-exact-end')){
  const end=document.createElement('section');end.className='solara-exact-end';end.innerHTML='<div class="container"><span class="solara-exact-kicker">Start a project</span><h2>Let’s create something meaningful.</h2><a href="#contact">Get in touch ↗</a></div>';contact.before(end);
 }
 const image=document.querySelector('#publicProfileImage');const about=document.querySelector('#aboutPortraitImage');const fallback=document.querySelector('#aboutPortraitFallback');
 function sync(){if(!image||!about)return;const src=image.currentSrc||image.src;if(!src||!image.complete||image.naturalWidth<1)return;if(about.src!==src)about.src=src;about.hidden=false;about.alt=image.alt||'Professional profile portrait';if(fallback)fallback.hidden=true}
 if(image){image.addEventListener('load',sync);const observer=new MutationObserver(sync);observer.observe(image,{attributes:true,attributeFilter:['src','srcset']});setTimeout(sync,0);setTimeout(sync,1500);setTimeout(sync,6000)}
 if(about)about.addEventListener('error',()=>{about.hidden=true;if(fallback)fallback.hidden=false});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
