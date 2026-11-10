import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(p,'utf8');
const manifest = JSON.parse(read('styles/manifest.json')).bundles;

test('V12 premium finish is the last token-driven layer on all five routes',()=>{
 for(const [bundle,layers] of Object.entries(manifest)){
  assert.equal(layers.filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).at(-2),'portfolio-premium-v12.css',bundle);
  assert.equal(layers.filter(s=>s==='portfolio-premium-v12.css').length,1,bundle);
  assert(read('public/'+bundle).includes('/* --- portfolio-premium-v12.css --- */'));
 }
 const css=read('styles/modules/portfolio-premium-v12.css');
 for(const selector of ['#publicProjectsGrid>.project','#cinemaDialog.cinema-dialog','#ownerVideoDialog','#adminPanel .admin-navigation-rail','#adminPanel .owner-video-card']) assert(css.includes(selector),selector);
 for(const term of ['prefers-reduced-motion:reduce','max-width:760px','max-width:390px','color-mix(in srgb','--site-accent','--admin-primary']) assert(css.includes(term),term);
});

test('public gallery has click-to-play pop-up for poster, title and watch button',()=>{
 const video=read('public/youtube-gallery.js');
 for(const key of ["dialog.showModal()",'youtube-nocookie.com/embed',"screen.replaceChildren()",'cinema-tile__title-button','cinema-tile__watch',"frame.addEventListener('load'"]) assert(video.includes(key),key);
 assert(video.includes('titleButton.addEventListener(\'click\',()=>play('));
 assert(video.includes('watch.addEventListener(\'click\',()=>play('));
 assert(video.includes("const external = el('a','cinema-tile__external'"));
 assert(video.includes("external.target = '_blank'; external.rel = 'noopener noreferrer'"));
});

test('private video preview is opt-in, validated, keyboard-dismissible, and stops on close',()=>{
 const owner=read('public/owner-youtube.js');
 for(const key of ['ownerVideoDialog','owner-video-preview','owner-video-preview-pasted',"previewDialog.addEventListener('cancel'",'previewScreen.replaceChildren()','previewDialog.showModal()','https://www.youtube-nocookie.com/embed/',"/^[\\w-]{11}$/"]) assert(owner.includes(key),key);
 assert(owner.includes(".from('portfolio_videos')"),'existing owner publishing interface retained');
});

test('local icon system loads with all pages and does not load an icon CDN',()=>{
 const icons=read('public/premium-icons-v12.js');
 for(const i of ['dashboard','projects','skills','video','settings','lock','star','mail']) assert(icons.includes(i),i);
 assert(!icons.includes('https://'),'icons should be self-contained');
 for(const page of ['index.html','owner.html','case-study.html','questions.html','reset-password.html']){
  assert(read('public/'+page).includes('premium-icons-v12.js'),page);
  assert.equal(read('public/'+page),read('site/'+page),page);
 }
});

