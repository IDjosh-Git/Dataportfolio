// Only explicitly verified public objects are redirected. Unknown/private paths keep their existing handling.
(()=>{
'use strict';
const origin='https://portfolio-media.esoterikjoshua-801.workers.dev';
const published=Object.freeze(/* PUBLIC_MAP_START */{}/* PUBLIC_MAP_END */);
const validKey=path=>typeof path==='string'&&path.length<=200&&/^(covers|gallery|profile|branding|reports|certifications|badges)\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|pdf)$/i.test(path)&&!path.split('/').some(p=>!p||p==='.'||p==='..');
function resolve(path){
 if(typeof path==='string'&&/^cdn\/[a-f0-9]{64}\.(png|jpg|webp|pdf)$/.test(path))return origin+'/published/'+path.slice(4);
 if(!validKey(path)||!Object.hasOwn(published,path))return '';
 const file=published[path];
 return /^\/published\/[a-f0-9]{64}\.(png|jpg|webp|pdf)$/.test(file)?origin+file:'';
}
function useSeedHero(image){
 if(!image||location.hostname!=='idjoshportfolio.vercel.app'||location.protocol!=='https:')return;
 const local=image.getAttribute('src'),set=image.getAttribute('srcset');
 if(!local||!/(?:^|\/)assets\/hero-analytics-workspace\.webp$/.test(local))return;
 const remote=origin+'/assets/hero-analytics-workspace.webp';
 image.addEventListener('error',()=>{if(image.src===remote||image.currentSrc===remote){image.src=local;if(set)image.srcset=set;else image.removeAttribute('srcset');}},{once:true,capture:true});
 if(set)image.srcset=set.replace(/(?:^|[ ,])\/assets\/hero-analytics-workspace\.webp(?=\s)/g,m=>m.replace('/assets/hero-analytics-workspace.webp',remote));
 image.src=remote;
}
window.PortfolioCloudMedia=Object.freeze({origin,resolve,validKey,useSeedHero});
})();
