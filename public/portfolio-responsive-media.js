/* Responsive public media. Never transform private, signed, arbitrary or preview URLs. */
(()=>{
 'use strict';
 const host='hotysnqorkqbiconjskl.supabase.co';
 const pathPattern=/^\/storage\/v1\/object\/public\/portfolio-media\/(?:covers|gallery)\/[a-zA-Z0-9_./%-]+\.(?:png|jpe?g|webp|avif)$/i;
 const active=new WeakMap();
 const production=location.protocol==='https:'&&location.hostname==='idjoshportfolio.vercel.app';
 const allowed=[320,640,960,1440];
 function eligible(value){
  try{const u=new URL(value,location.href);return u.protocol==='https:'&&u.hostname===host&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&pathPattern.test(u.pathname)&&!decodeURIComponent(u.pathname).split('/').some(part=>part==='..'||part==='.')&&!/%2f|%5c/i.test(u.pathname);}catch{return false;}
 }
 function optimized(original,width){return '/_vercel/image?url='+encodeURIComponent(original)+'&w='+width+'&q=85';}
 function set(image,original,options={}){
  if(!image||!original)return;
  const prior=active.get(image);if(prior)image.removeEventListener('error',prior,true);
  image.removeAttribute('srcset');image.removeAttribute('sizes');
  image.dataset.originalImage=original;
  if(!production||!eligible(original)){image.src=original;return;}
  const widths=(options.widths||[320,640,960]).filter(w=>allowed.includes(w));
  if(!widths.length){image.src=original;return;}
  function fallback(event){
   // Allow the existing component's failure handler to run only if the original also fails.
   image.removeEventListener('error',fallback,true);active.delete(image);
   event.stopImmediatePropagation();
   image.removeAttribute('srcset');image.removeAttribute('sizes');image.src=original;
  }
  active.set(image,fallback);image.addEventListener('error',fallback,true);
  image.sizes=options.sizes||'(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 400px';
  image.srcset=widths.map(w=>optimized(original,w)+' '+w+'w').join(', ');
  image.src=optimized(original,widths[0]);
 }
 function original(image){return image?.dataset.originalImage||image?.src||'';}
 window.PortfolioResponsiveMedia=Object.freeze({eligible,set,original});
})();
