/* Enhances the existing tab controller; does not replace save/auth/database code. */
(()=>{function init(){const panel=document.getElementById('adminPanel'),toggle=document.getElementById('adminMobileNavToggle'),rail=document.getElementById('adminNavigationRail'),tabs=[...document.querySelectorAll('#adminTabList [role="tab"]')],current=document.getElementById('adminMobileCurrent');if(!panel||!toggle||!rail||!tabs.length)return;
function setOpen(open){rail.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));}
function sync(){const selected=tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs.find(t=>t.classList.contains('active'))||tabs[0];if(current&&selected)current.textContent=selected.querySelector('.tab-label')?.textContent.trim()||selected.textContent.trim();}
toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
tabs.forEach(t=>t.addEventListener('click',()=>{requestAnimationFrame(()=>{sync();if(window.matchMedia('(max-width:850px)').matches&&t.getAttribute('aria-selected')==='true')setOpen(false);});}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){setOpen(false);toggle.focus();}});
document.addEventListener('click',e=>{if(window.matchMedia('(max-width:850px)').matches&&toggle.getAttribute('aria-expanded')==='true'&&!rail.contains(e.target)&&!toggle.contains(e.target))setOpen(false);});
window.matchMedia('(min-width:851px)').addEventListener('change',e=>{if(e.matches)setOpen(false);});
new MutationObserver(sync).observe(document.getElementById('adminTabList'),{attributes:true,attributeFilter:['aria-selected','class'],subtree:true});sync();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();})();
