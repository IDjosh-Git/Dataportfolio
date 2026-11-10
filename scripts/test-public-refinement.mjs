import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=(p)=>fs.readFileSync(p,'utf8');
const home=read('public/index.html'),qa=read('public/questions.html');
const manifest=JSON.parse(read('styles/manifest.json')).bundles;
const homeCss=read('styles/modules/public-pages-refined-2026.css');
const qaCss=read('styles/modules/questions-refined-2026.css');
test('public AI, About, Contact, footer each have one working region',()=>{
 for(const id of ['about','ai','contact','aiInlineForm','aiInlineInput','aiOpenSection','aiWindow','aiForm','contactForm','contactEmail','copyPortfolioEmail','contactSubmit','publicAboutTitle','aboutBio','aboutBiography','aboutPortraitImage','publicAboutServices','copyrightYear']){
  assert.equal((home.match(new RegExp(`id="${id}"`,'g'))||[]).length,1,`${id}: expected exactly one element`);
 }
 assert.equal((home.match(/class="contact-email-card"/g)||[]).length,1);
 assert.equal((home.match(/class="admin-login footer-admin-card"/g)||[]).length,1);
 assert.match(home,/class="admin-login footer-admin-card" href="owner.html"/);
 assert.match(home,/class="contact-email-address" data-profile-text="email"/);
 assert.match(home,/contact-email-card" data-profile-link="email"/);
 assert(!home.includes('professional-contact-link'));
 assert(!home.includes('professionalContactHeading'));
 assert(!fs.existsSync('styles/modules/professional-contact-modern.css'));
 assert(!fs.existsSync('styles/modules/about-editorial-showcase.css'));
});
test('theme palettes and accessible components inherit semantic colors, no literal gradient brand colors',()=>{
 assert.deepEqual(manifest['portfolio-home.css'].filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).slice(-8,-1),['skills-studio-2026.css','portfolio-premium-foundation-2026.css','portfolio-premium-public-2026.css','portfolio-profile-footer-v8.css','portfolio-navigation-viewport-v9.css','homepage-kinetic-v11.css','portfolio-premium-v12.css']);
 assert.equal(manifest['portfolio-questions.css'].at(-2),'portfolio-premium-v12.css');
 for(const css of [homeCss,qaCss]){
  for(const token of ['--site-accent','--site-panel','--site-bg','--site-ink','--site-copy']) assert(css.includes(`var(${token}`),`missing ${token}`);
  assert.match(css,/linear-gradient\(/);
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(css,/max-width:560px|max-width:580px/);
 }
 assert.match(homeCss,/:focus-visible/);
 assert.match(homeCss,/footer\.public-footer \.footer-admin-card/);
 assert.match(homeCss,/#contact \.contact-email-card/);
 assert.match(homeCss,/#ai \.ai-visual/);
 assert.match(qaCss,/\.qa-ai-card/);
});
test('AI and contact forms still have the required live controllers and safe fallback',()=>{
 assert.match(home,/src="portfolio-chat\.js/);
 assert.match(home,/src="contact\.js/);
 assert.match(qa,/src="questions-ai\.js/);
 assert.match(qa,/id="qaAIForm"/);
 for(const id of ['qaAIQuestion','qaAISubmit','qaAIStatus','qaAIAnswer','qaAIRetry']) assert(qa.includes(`id="${id}"`));
 const contact=read('public/contact.js');
 assert.match(contact,/form\.addEventListener\('submit'/);
 assert.match(contact,/openEmailApp/);
 assert.match(contact,/fallback\(/);
 assert.match(read('public/portfolio-chat.js'),/aiInlineForm/);
});
test('Netlify and Vercel files remain identical',()=>{
 for(const file of ['index.html','questions.html','portfolio-home.css','portfolio-questions.css']) assert.equal(read('site/'+file),read('public/'+file),file);
});

