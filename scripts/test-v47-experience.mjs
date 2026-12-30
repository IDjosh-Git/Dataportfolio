import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(f,'utf8');
const home=read('public/index.html');
const videos=read('public/videos.html');
const contact=read('public/contact.html');
const faq=read('public/questions.html');
const chat=read('public/portfolio-chat.js');
const qa=read('public/portfolio-qa.js');
const gallery=read('public/youtube-gallery.js');
const style=read('styles/shared/portfolio-v47-responsive-experience.css');

test('V47 retains exactly one working portfolio chat and no duplicate homepage composer',()=>{
  assert.equal((home.match(/id="aiWindow"/g)||[]).length,1);
  assert.equal((home.match(/id="aiLauncher"/g)||[]).length,1);
  assert.equal((home.match(/id="aiForm"/g)||[]).length,1);
  for(const old of ['aiInlineForm','aiInlineInput','aiInlineStatus','aiInlineSend']){
    assert.ok(!home.includes(`id="${old}"`),`${old} removed`);
    assert.ok(!chat.includes(old),`${old} has no stale runtime reference`);
  }
  assert.match(chat,/\$\('aiOpenSection'\)\?\.addEventListener\('click',open\)/);
  assert.match(chat,/document\.querySelectorAll\('\[data-ai-open\]'\)/);
  assert.match(home,/id="aiClear"/);
});

test('FAQ displays twelve curated original entries and preserves all sixty source answers',()=>{
  assert.match(qa,/featuredIndices=\[0,1,8,9,12,15,44,45,49,50,51,52\]/);
  assert.equal((qa.match(/"category":"/g)||[]).length,60);
  assert.match(qa,/window\.PortfolioQA=Object\.freeze\(\{questions,getAnswer,matchAnswer\}\)/);
  assert.doesNotMatch(faq,/id="qaAIForm"|id="qaAIQuestion"|id="qaAISubmit"/);
  assert.match(faq,/href="index\.html#ai"/);
  const footer = home.match(/<footer class="[^"]*editorial-site-footer[^"]*"[\s\S]*?<\/footer>/)?.[0];
  assert.equal((footer?.match(/href="\/?questions\.html"/g) || []).length, 1);
  assert.match(home,/>FAQ<\/a>/);
});

test('YouTube retains published data and player across the compact homepage and searchable library',()=>{
  assert.match(home,/id="cinemaFeature"/);
  assert.match(home,/id="homePlaylist"/);
  assert.match(home,/href="\/videos\.html">View all videos/);
  assert.match(videos,/id="youtubeVideoGrid"/);
  assert.match(videos,/id="cinemaDialog"/);
  assert.doesNotMatch(home,/data-cinema-view="filmstrip"/);
  assert.match(gallery,/portfolio_videos\?select=/);
  assert.match(gallery,/img\.loading = 'lazy'/);
  assert.match(gallery,/function buildPlayer\(/);
  assert.match(style,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/);
  assert.match(style,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
  assert.match(style,/grid-template-columns:minmax\(0,1fr\)!important/);
});

test('Contact uses one form with preserved validation, status and fallback handling',()=>{
  assert.equal((contact.match(/id="contactForm"/g)||[]).length,1);
  for(const id of ['contactName','contactEmail','contactSubject','contactMessage','contactSubmit','contactStatus','contactWebsite','contactCaptcha'])assert.match(contact,new RegExp(`id="${id}"`));
  assert.match(contact,/class="v47-contact-layout"/);
  assert.match(contact,/data-profile-link="whatsapp"/);
  assert.match(contact,/data-profile-link="linkedin"/);
  assert.doesNotMatch(contact,/class="contact-brief-guide"/);
  assert.match(read('public/contact.js'),/fetch\('\/api\/contact'/);
  assert.match(read('public/contact.js'),/window\.location\.href=`mailto:/);
  assert.match(read('public/contact.js'),/window\.turnstile/);
});

test('Mobile floating AI stays in a fixed position while an inline launcher remains available',()=>{
  assert.match(contact,/id="aiLauncher"/);
  assert.doesNotMatch(contact,/data-ai-open class="v47-contact-ai-link"/);
  assert.match(contact,/<select id="contactSubject" name="subject">\s*<option value="">/);
  assert.match(contact,/src="v47-contact-ai-guard\.js\?v=/);
  const guard=read('public/v47-contact-ai-guard.js');
  assert.match(guard,/IntersectionObserver/);
  assert.match(guard,/v47-contact-ai-inline/);
  assert.match(style,/#aiLauncher\.ai-launcher:not\(\.ai-launcher-docked\)/);
  assert.match(guard,/setProperty\('visibility', 'visible', 'important'\)/);
  assert.doesNotMatch(guard,/setProperty\('bottom'/);
  const dock=read('public/footer-ai-dock.js');
  assert.match(dock,/IntersectionObserver/);
  assert.match(dock,/setStyle\('position','fixed'\)/);
  assert.doesNotMatch(dock,/addEventListener\('scroll'/);
  assert.doesNotMatch(dock,/appendChild\(launcher\)|insertBefore\(launcher/);
});

test('Design stays theme-aware with keyboard and narrow-screen fallbacks',()=>{
  assert.doesNotMatch(style,/(?:background|color|border-color):\s*#[0-9a-f]{3,8}\b/i);
  assert.match(style,/var\(--site-panel\)/);
  assert.match(style,/@media\(max-width:599px\)/);
  assert.match(style,/@media\(max-width:360px\)/);
  assert.match(style,/@media\(prefers-reduced-motion:reduce\)/);
  assert.match(style,/min-height:44px/);
});

test('V47 preserves Studio source, Vercel project output and Netlify mirror build',()=>{
  assert.match(read('public/owner.html'),/id="profileForm"/);
  assert.match(read('public/owner.html'),/id="adminPanel"/);
  assert.equal(JSON.parse(read('vercel.json')).outputDirectory,'public');
  assert.equal(read('site/questions.html'),faq);
  assert.equal(read('site/index.html'),home);
  assert.match(read('public/owner-youtube.js'),/youtube/);
});
