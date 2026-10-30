/* Progressive-enhancement theme personalities. Failure leaves the base theme untouched. */
(()=>{'use strict';
 const root=document.documentElement;
 const styles={solara:'solara',wine:'wine',orange:'hercules',blue:'unified',midnight:'unified',agency:'unified'};
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const fine=window.matchMedia('(hover: hover) and (pointer: fine)');
 let active='',frame=0,queued=null,observer=null,parallaxFrame=0;
 const cards=()=>Array.from(document.querySelectorAll('.service-card'));
 const theme=()=>styles[root.dataset.palette]||'unified';
 const setTheme=()=>{const next=theme();if(active===next)return;active=next;root.dataset.designTheme=next;cards().forEach(c=>{c.classList.remove('is-persona-visible');if(!reduce.matches&&c.getBoundingClientRect().top<innerHeight)c.classList.add('is-persona-visible')});};
 const pointer=(event)=>{if(active!=='solara'||reduce.matches||!fine.matches)return;const card=event.target.closest('.service-card,.profile-card');if(!card)return;queued={card,x:event.clientX,y:event.clientY};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!queued)return;const r=queued.card.getBoundingClientRect();queued.card.style.setProperty('--pointer-x',`${queued.x-r.left}px`);queued.card.style.setProperty('--pointer-y',`${queued.y-r.top}px`);queued=null})};
 const addFeatures=()=>{
  const profile=document.querySelector('.profile-meta')||document.querySelector('.profile-card');
  if(profile&&!profile.querySelector('.persona-hercules')){const live=document.createElement('div');live.className='persona-live persona-hercules';live.setAttribute('aria-label','Professional focus status');live.innerHTML='<span class="persona-marker" aria-hidden="true"></span><span>ANALYTICS SYSTEMS • ACTIVE</span>';profile.append(live)}
  const header=document.querySelector('.hero-left')||document.querySelector('header');
  if(header&&!header.querySelector('.persona-unified')){const widget=document.createElement('div');widget.className='persona-live persona-unified';const button=document.createElement('button');button.type='button';button.className='persona-button';button.setAttribute('aria-expanded','false');button.textContent='Quick stats +';const count=document.createElement('span');count.hidden=true;count.textContent=`${cards().length} specialties · 4 design modes`;button.addEventListener('click',()=>{count.hidden=!count.hidden;button.setAttribute('aria-expanded',String(!count.hidden));button.textContent=count.hidden?'Quick stats +':'Quick stats −'});widget.append(button,count);header.append(widget)}
  const services=document.querySelector('#services')||document.querySelector('.services-section');
  if(services&&!services.querySelector('.persona-wine')){const item=document.createElement('div');item.className='persona-live persona-wine';const q=document.createElement('span');q.className='persona-wine-quote';q.textContent='“Insight is the art of making complexity clear.”';item.append(q);services.append(item)}
 };
 const setupReveals=()=>{if(!('IntersectionObserver'in window)||reduce.matches){cards().forEach(c=>c.classList.add('is-persona-visible'));return}observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.style.animationDelay=`${Math.min(cards().indexOf(e.target),5)*65}ms`;e.target.classList.add('is-persona-visible');observer.unobserve(e.target)}},{threshold:.12});cards().forEach(c=>observer.observe(c))};
 const onScroll=()=>{if(active!=='wine'||reduce.matches||parallaxFrame)return;parallaxFrame=requestAnimationFrame(()=>{parallaxFrame=0;const el=document.querySelector('#services')||document.querySelector('.services-section');if(!el)return;const rect=el.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;const shift=Math.max(-16,Math.min(16,(innerHeight/2-rect.top)*.025));el.style.setProperty('--wine-parallax',`${shift}px`)})};
 const init=()=>{setTheme();addFeatures();setupReveals();document.addEventListener('pointermove',pointer,{passive:true});window.addEventListener('scroll',onScroll,{passive:true});new MutationObserver(setTheme).observe(root,{attributes:true,attributeFilter:['data-palette']});window.addEventListener('storage',e=>{if(e.key==='idowu-portfolio-palette')requestAnimationFrame(setTheme)});reduce.addEventListener?.('change',()=>{if(reduce.matches){observer?.disconnect();cards().forEach(c=>c.classList.add('is-persona-visible'))}})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
